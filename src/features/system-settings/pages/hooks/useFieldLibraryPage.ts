/**
 * FieldLibraryPage 状态管理 Hook（M3）
 *
 * 数据流：
 * - 加载所有字段 + 分组
 * - 三场景命中字段数实时统计
 * - 行内三开关立即生效（异步持久化）
 * - 新增 / 编辑 / 停用 操作
 * - 分组展开 / 折叠状态
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FieldLibrary, FieldGroup } from '../../types/field';
import { fieldApi } from '../../services/fieldApi';
import { groupApi } from '../../services/groupApi';

export type SceneKey = 'profile' | 'onboarding' | 'personalShow';

export interface ScenarioStats {
  profile: number;
  onboarding: number;
  personalShow: number;
  total: number;
  active: number;
}

export const useFieldLibraryPage = () => {
  const [fields, setFields] = useState<FieldLibrary[]>([]);
  const [groups, setGroups] = useState<FieldGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI 状态
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [editingField, setEditingField] = useState<FieldLibrary | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [newGroupModalOpen, setNewGroupModalOpen] = useState(false);
  const [sortMode, setSortMode] = useState(false);

  // 停用确认弹窗状态
  const [pendingDeactivate, setPendingDeactivate] = useState<FieldLibrary | null>(null);

  // ============ 数据加载 ============

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fRes, gRes] = await Promise.all([
        fieldApi.list(),
        groupApi.list(),
      ]);
      if (fRes.code === 0) setFields(fRes.data);
      else setError(fRes.message ?? '字段加载失败');
      if (gRes.code === 0) setGroups(gRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ============ 派生数据 ============

  const scenarioStats: ScenarioStats = useMemo(() => {
    return {
      profile: fields.filter((f) => f.isActive && f.displayInProfile).length,
      onboarding: fields.filter((f) => f.isActive && f.displayInOnboarding).length,
      personalShow: fields.filter((f) => f.isActive && f.displayInPersonalShow).length,
      total: fields.length,
      active: fields.filter((f) => f.isActive).length,
    };
  }, [fields]);

  const fieldsByGroup = useMemo(() => {
    const map = new Map<string, FieldLibrary[]>();
    groups.forEach((g) => map.set(g.id, []));
    fields.forEach((f) => {
      const list = map.get(f.groupId);
      if (list) list.push(f);
    });
    // 排序
    map.forEach((list) => list.sort((a, b) => a.sortOrder - b.sortOrder));
    return map;
  }, [fields, groups]);

  // ============ 操作 ============

  /**
   * 行内三开关立即生效（PRD AC-5.1.6-03）
   * 乐观更新：本地立即更新 + 后台持久化
   */
  const toggleFieldProperty = useCallback(
    async (
      fieldId: string,
      prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
      value: boolean
    ) => {
      setFields((prev) =>
        prev.map((f) => (f.id === fieldId ? { ...f, [prop]: value } : f))
      );
      const res = await fieldApi.update(fieldId, { [prop]: value } as Partial<FieldLibrary>);
      if (res.code !== 0) {
        // 回滚
        setFields((prev) =>
          prev.map((f) => (f.id === fieldId ? { ...f, [prop]: !value } : f))
        );
        throw new Error(res.message ?? '更新失败');
      }
    },
    []
  );

  /**
   * 行内编辑 label（双击进入编辑模式）
   */
  const updateFieldLabel = useCallback(
    async (fieldId: string, label: string) => {
      setFields((prev) =>
        prev.map((f) => (f.id === fieldId ? { ...f, label } : f))
      );
      const res = await fieldApi.update(fieldId, { label });
      if (res.code !== 0) {
        throw new Error(res.message ?? '更新失败');
      }
    },
    []
  );

  /**
   * 切换启用 / 停用（启用：直接调用；停用：需先弹二次确认 → 见 requestDeactivate）
   */
  const toggleActive = useCallback(async (fieldId: string) => {
    const field = fields.find((f) => f.id === fieldId);
    if (!field) return;
    const newActive = !field.isActive;

    // 核心字段不可停用（防御）
    if (field.isSystem && !newActive) {
      throw new Error('核心字段不可停用');
    }

    setFields((prev) =>
      prev.map((f) => (f.id === fieldId ? { ...f, isActive: newActive } : f))
    );
    const res = await fieldApi.toggleActive(fieldId, newActive);
    if (res.code !== 0) {
      setFields((prev) =>
        prev.map((f) => (f.id === fieldId ? { ...f, isActive: !newActive } : f))
      );
      throw new Error(res.message ?? '操作失败');
    }
  }, [fields]);

  /**
   * 请求停用（打开二次确认弹窗）
   */
  const requestDeactivate = useCallback((field: FieldLibrary) => {
    if (field.isSystem) {
      throw new Error('核心字段不可停用');
    }
    setPendingDeactivate(field);
  }, []);

  /**
   * 取消停用确认
   */
  const cancelDeactivate = useCallback(() => {
    setPendingDeactivate(null);
  }, []);

  /**
   * 确认停用（关闭弹窗 + 真正调用 toggleActive）
   */
  const confirmDeactivate = useCallback(async () => {
    if (!pendingDeactivate) return;
    const fieldId = pendingDeactivate.id;
    setPendingDeactivate(null);
    try {
      await toggleActive(fieldId);
    } catch (err) {
      // 由调用方捕获
      throw err;
    }
  }, [pendingDeactivate, toggleActive]);

  /**
   * 分组折叠 / 展开
   */
  const toggleGroupCollapse = useCallback((groupId: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  /**
   * 新增分组
   */
  const createNewGroup = useCallback(
    async (label: string) => {
      const code = label
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_');
      const sortOrder = groups.length;
      const res = await groupApi.create({
        code,
        label,
        sortOrder,
        isPreset: false,
      });
      if (res.code === 0 && res.data) {
        setGroups((prev) => [...prev, res.data]);
        return res.data;
      }
      throw new Error(res.message ?? '创建失败');
    },
    [groups.length]
  );

  /**
   * 打开字段编辑弹窗
   */
  const openFieldEditor = useCallback((field: FieldLibrary | null) => {
    setEditingField(field);
    setEditModalOpen(true);
  }, []);

  /**
   * 关闭字段编辑弹窗
   */
  const closeFieldEditor = useCallback(() => {
    setEditingField(null);
    setEditModalOpen(false);
  }, []);

  /**
   * 字段保存（来自弹窗）
   */
  const saveField = useCallback(
    async (fieldData: FieldLibrary) => {
      const isNew = !fields.find((f) => f.id === fieldData.id);
      if (isNew) {
        const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = fieldData;
        void _id; void _c; void _u;
        const res = await fieldApi.create(rest as Omit<FieldLibrary, 'id' | 'createdAt' | 'updatedAt'>);
        if (res.code === 0 && res.data) {
          setFields((prev) => [...prev, res.data]);
          return res.data;
        }
        throw new Error(res.message ?? '创建失败');
      } else {
        const res = await fieldApi.update(fieldData.id, fieldData);
        if (res.code === 0 && res.data) {
          setFields((prev) =>
            prev.map((f) => (f.id === fieldData.id ? res.data : f))
          );
          return res.data;
        }
        throw new Error(res.message ?? '更新失败');
      }
    },
    [fields]
  );

  return {
    // 数据
    fields,
    groups,
    fieldsByGroup,
    scenarioStats,
    // 状态
    loading,
    error,
    collapsedGroups,
    editingField,
    editModalOpen,
    newGroupModalOpen,
    sortMode,
    pendingDeactivate,
    // 操作
    setSortMode,
    setNewGroupModalOpen,
    openFieldEditor,
    closeFieldEditor,
    toggleFieldProperty,
    updateFieldLabel,
    toggleActive,
    requestDeactivate,
    cancelDeactivate,
    confirmDeactivate,
    toggleGroupCollapse,
    createNewGroup,
    saveField,
    loadData,
  };
};
