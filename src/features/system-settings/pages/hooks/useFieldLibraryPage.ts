/**
 * FieldLibraryPage 状态管理 Hook（M3 · v3.3 含拖拽）
 *
 * 数据流：
 * - 加载所有字段 + 分组
 * - 三场景命中字段数实时统计
 * - 行内三开关立即生效（异步持久化）
 * - 新增 / 编辑 / 停用 操作
 * - 分组展开 / 折叠状态
 * - **v3.3 拖拽**：分组顺序 + 组内字段顺序调整（互斥模式）
 * - **v3.3 分组编辑**：重命名 / 删除
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FieldLibrary, FieldGroup } from '../../types/field';
import { fieldApi } from '../../services/fieldApi';
import { groupApi } from '../../services/groupApi';

export type SceneKey = 'profile' | 'onboarding' | 'personalShow' | 'interviewO' | 'interviewMP';

export interface ScenarioStats {
  profile: number;
  onboarding: number;
  personalShow: number;
  /** v3.7.3 面试登记表 - O 职级（普工/操作工）启用字段数 */
  interviewO: number;
  /** v3.7.3 面试登记表 - M/P 职级（管理岗/专业岗共享）启用字段数 */
  interviewMP: number;
  /** v3.7.3.2 5 张场景卡中"必填"字段数（字段在该场景下可见 且 requiredInOnboarding=true） */
  profileRequired: number;
  onboardingRequired: number;
  personalShowRequired: number;
  interviewORequired: number;
  interviewMPRequired: number;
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
  // 物理删除二次确认状态（仅非核心字段）
  const [pendingDelete, setPendingDelete] = useState<FieldLibrary | null>(null);

  // 编辑分组弹窗状态（v3.3.4）
  const [editingGroup, setEditingGroup] = useState<FieldGroup | null>(null);

  // ===== v3.3 拖拽状态 =====
  /** 当前正在「顺序调整」的分组 ID（互斥：只能 0 或 1 个组处于此状态） */
  const [draggingGroupId, setDraggingGroupId] = useState<string | null>(null);
  /** 拖动期间草稿的字段顺序（key=groupId, value=该组字段新顺序的 id 列表） */
  const [draftFieldOrder, setDraftFieldOrder] = useState<Map<string, string[]>>(new Map());
  /** 拖动期间草稿的分组顺序（id 列表） */
  const [draftGroupOrder, setDraftGroupOrder] = useState<string[] | null>(null);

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
      // v3.7.3 面试登记表字段数（按职级过滤可见 + 启用）；undefined 时按默认 true 计算
      interviewO: fields.filter((f) => f.isActive && (f.interviewVisibleO ?? true)).length,
      interviewMP: fields.filter((f) => f.isActive && (f.interviewVisibleMP ?? true)).length,
      // v3.7.3.2 5 张场景卡的"必填"字段数：在该场景下可见 且 requiredInOnboarding=true
      profileRequired: fields.filter(
        (f) => f.isActive && f.displayInProfile && f.requiredInOnboarding
      ).length,
      onboardingRequired: fields.filter(
        (f) => f.isActive && f.displayInOnboarding && f.requiredInOnboarding
      ).length,
      personalShowRequired: fields.filter(
        (f) => f.isActive && f.displayInPersonalShow && f.requiredInOnboarding
      ).length,
      interviewORequired: fields.filter(
        (f) => f.isActive && (f.interviewVisibleO ?? true) && f.requiredInOnboarding
      ).length,
      interviewMPRequired: fields.filter(
        (f) => f.isActive && (f.interviewVisibleMP ?? true) && f.requiredInOnboarding
      ).length,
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
   * v3.7.3 切换字段在面试登记表的可见性（O 职级 或 M/P 职级）
   * 乐观更新：本地立即更新 + 后台持久化
   */
  const toggleInterviewVisibility = useCallback(
    async (fieldId: string, type: 'O' | 'MP', value: boolean) => {
      const prop = type === 'O' ? 'interviewVisibleO' : 'interviewVisibleMP';
      setFields((prev) =>
        prev.map((f) => (f.id === fieldId ? { ...f, [prop]: value } : f))
      );
      const res = await fieldApi.toggleInterviewVisibility(fieldId, type, value);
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

  // ===== v3.3 派生数据：考虑拖拽后的草稿顺序 =====

  /** 拖动后的有效分组顺序（draftGroupOrder 优先） */
  const effectiveGroups = useMemo(() => {
    if (draftGroupOrder) {
      const map = new Map(groups.map((g) => [g.id, g]));
      return draftGroupOrder
        .map((id) => map.get(id))
        .filter((g): g is FieldGroup => !!g);
    }
    return groups;
  }, [groups, draftGroupOrder]);

  /** 拖动后的有效每组字段顺序（draftFieldOrder 优先） */
  const effectiveFieldsByGroup = useMemo(() => {
    const map = new Map<string, FieldLibrary[]>();
    groups.forEach((g) => map.set(g.id, []));
    fields.forEach((f) => {
      const list = map.get(f.groupId);
      if (list) list.push(f);
    });
    map.forEach((list) => list.sort((a, b) => a.sortOrder - b.sortOrder));

    if (draftFieldOrder.size > 0) {
      map.forEach((list, groupId) => {
        const draft = draftFieldOrder.get(groupId);
        if (!draft) return;
        const fm = new Map(list.map((f) => [f.id, f]));
        const reordered = draft
          .map((id) => fm.get(id))
          .filter((f): f is FieldLibrary => !!f);
        // 追加不在 draft 中的字段（防御）
        const presentIds = new Set(draft);
        reordered.push(...list.filter((f) => !presentIds.has(f.id)));
        map.set(groupId, reordered);
      });
    }
    return map;
  }, [groups, fields, draftFieldOrder]);

  /** 当前正在拖动组中已调整的字段数（用于「已调整 N 项」提示） */
  const dirtyFieldCount = useMemo(() => {
    if (!draggingGroupId) return 0;
    const orig = (fieldsByGroup.get(draggingGroupId) ?? []).map((f) => f.id);
    const draft = draftFieldOrder.get(draggingGroupId) ?? orig;
    let count = 0;
    for (let i = 0; i < Math.max(orig.length, draft.length); i++) {
      if (orig[i] !== draft[i]) count += 1;
    }
    return count;
  }, [draggingGroupId, draftFieldOrder, fieldsByGroup]);

  /** draggableGroupsMap：每个分组当时的 fields 列表（用于内层 DndContext） */
  const groupFieldsMap = useMemo(() => {
    const m = new Map<string, FieldLibrary[]>();
    effectiveGroups.forEach((g) => m.set(g.id, effectiveFieldsByGroup.get(g.id) ?? []));
    return m;
  }, [effectiveGroups, effectiveFieldsByGroup]);

  // ===== v3.3 拖拽操作 =====

  /** 进入「顺序调整」模式（互斥：同一时间只能一个分组处于此模式） */
  const enterDrag = useCallback((groupId: string) => {
    setDraggingGroupId(groupId);
    // 初始化 draft 为当前顺序（首份拷贝，未做修改时 dirty 计数 = 0）
    const current = (effectiveFieldsByGroup.get(groupId) ?? []).map((f) => f.id);
    setDraftFieldOrder((prev) => {
      const next = new Map(prev);
      next.set(groupId, current);
      return next;
    });
  }, [effectiveFieldsByGroup]);

  /** 退出「顺序调整」模式（不保存） */
  const exitDrag = useCallback(() => {
    setDraggingGroupId(null);
    setDraftFieldOrder((prev) => {
      const next = new Map(prev);
      next.clear();
      return next;
    });
  }, []);

  /** 在草稿中调整某组的字段顺序（@dnd-kit onDragEnd 调用） */
  const onSortEndField = useCallback(
    (groupId: string, newOrder: string[]) => {
      setDraftFieldOrder((prev) => {
        const next = new Map(prev);
        next.set(groupId, newOrder);
        return next;
      });
    },
    []
  );

  /** 在草稿中调整分组顺序（外层 @dnd-kit onDragEnd 调用） */
  const onSortEndGroup = useCallback((newOrder: string[]) => {
    setDraftGroupOrder(newOrder);
  }, []);

  /** 保存顺序 */
  const saveOrder = useCallback(async () => {
    if (!draggingGroupId) return;

    // 1. 保存组内字段新顺序
    const draft = draftFieldOrder.get(draggingGroupId);
    if (draft) {
      const updates: Promise<unknown>[] = [];
      draft.forEach((id, idx) => {
        updates.push(fieldApi.reorderField(id, idx, draggingGroupId));
      });
      await Promise.all(updates);
    }

    // 2. 如果分组顺序有改动
    if (draftGroupOrder) {
      const updates = draftGroupOrder.map((id, idx) => ({
        id,
        sortOrder: idx,
      }));
      await groupApi.reorder(updates);
    }

    // 3. 重置 draft + 退出拖拽
    setDraftFieldOrder(new Map());
    setDraftGroupOrder(null);
    setDraggingGroupId(null);

    // 4. 重新拉数据（从 mock 同步）
    await loadData();
  }, [draggingGroupId, draftFieldOrder, draftGroupOrder, loadData]);

  /** 取消 / 撤销所有改动 */
  const cancelOrder = useCallback(() => {
    exitDrag();
  }, [exitDrag]);

  // ===== v3.3 分组编辑（v3.3.4 改为弹窗触发） =====

  /**
   * 重命名分组
   */
  const renameGroup = useCallback(async (groupId: string, newLabel: string) => {
    const res = await groupApi.update(groupId, { label: newLabel });
    if (res.code === 0 && res.data) {
      setGroups((prev) => prev.map((g) => (g.id === groupId ? res.data : g)));
      return;
    }
    throw new Error(res.message ?? '重命名失败');
  }, []);

  /**
   * 打开编辑分组弹窗（v3.3.4 新版：触发 EditGroupModal）
   */
  const openEditGroup = useCallback((groupId: string) => {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;
    if (group.isPreset) {
      // 预置分组不允许修改（防御性检查）
      throw new Error('预置分组不可修改');
    }
    setEditingGroup(group);
  }, [groups]);

  /** 关闭编辑分组弹窗 */
  const closeEditGroup = useCallback(() => {
    setEditingGroup(null);
  }, []);

  /** 保存重命名 */
  const saveEditGroup = useCallback(
    async (newLabel: string) => {
      if (!editingGroup) return;
      await renameGroup(editingGroup.id, newLabel);
    },
    [editingGroup, renameGroup]
  );

  /**
   * 删除分组（仅非预置 + 字段为 0 时允许）
   */
  const deleteGroup = useCallback(async (groupId: string) => {
    const group = groups.find((g) => g.id === groupId);
    if (!group) throw new Error('分组不存在');
    if (group.isPreset) throw new Error('预置分组不可删除');
    const count = (fieldsByGroup.get(groupId) ?? []).length;
    if (count > 0) throw new Error('分组下存在字段，不可删除');

    const res = await groupApi.remove(groupId);
    if (res.code !== 0) {
      throw new Error(res.message ?? '删除失败');
    }
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    // 清理折叠状态
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      next.delete(groupId);
      return next;
    });
  }, [groups, fieldsByGroup]);

  // ===== v3.3 字段删除 =====

  /**
   * 删除字段
   */
  const deleteField = useCallback(async (fieldId: string) => {
    const res = await fieldApi.remove(fieldId);
    if (res.code !== 0) {
      throw new Error(res.message ?? '删除失败');
    }
    setFields((prev) => prev.filter((f) => f.id !== fieldId));
  }, []);

  /**
   * 请求物理删除（打开二次确认弹窗）
   * 防御规则（v3.7 产品决策）：
   *  · 预置字段（isCustom=false）一律不可删除，仅可停用
   *  · 自定义字段必须先「停用」才能删除（防止误删活跃数据）
   */
  const requestDelete = useCallback((field: FieldLibrary) => {
    if (!field.isCustom) {
      throw new Error('预置字段不可删除，仅可停用');
    }
    if (field.isActive) {
      throw new Error('请先停用字段后再删除');
    }
    setPendingDelete(field);
  }, []);

  /** 取消删除确认 */
  const cancelDelete = useCallback(() => {
    setPendingDelete(null);
  }, []);

  /** 确认删除（关闭弹窗 + 真正调用 deleteField） */
  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) return;
    const fieldId = pendingDelete.id;
    setPendingDelete(null);
    try {
      await deleteField(fieldId);
    } catch (err) {
      throw err;
    }
  }, [pendingDelete, deleteField]);

  // ===== v3.6 新增字段（分组 header ＋ 新增字段 触发） =====

  /**
   * 在指定分组下"创建"一个字段（弹窗打开即创建 stub，由 user 编辑 label/type 后保存）。
   * 锁定 groupId 到当前组（v3.6 决策：预填且不可改）。
   */
  const openNewFieldInGroup = useCallback((groupId: string) => {
    const newFieldStub: FieldLibrary = {
      id: 'new-' + Date.now().toString(36),
      code: '', // 服务端按 label 转拼音自动生成
      label: '',
      type: 'text', // 默认 text
      groupId, // 锁定当前组
      sortOrder: 999,
      displayInProfile: true,
      displayInOnboarding: false,
      requiredInOnboarding: false,
      displayInPersonalShow: false,
      isSystem: false,
      // v3.7 用户新建字段：标记为自定义（允许停用+删除）
      isCustom: true,
      isActive: true,
      validators: [],
      options: undefined,
      defaultValue: undefined,
      helpText: undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingField(newFieldStub);
    setEditModalOpen(true);
  }, []);

  /** v3.6: 锁定 groupId（新增字段时为当前组，不可改） */
  const lockGroupId: string | undefined = useMemo(() => {
    // 仅"新建"模式（id 以 'new-' 开头）时锁定
    if (editingField && editingField.id.startsWith('new-')) {
      return editingField.groupId;
    }
    return undefined;
  }, [editingField]);

  return {
    // 数据
    fields,
    groups,
    fieldsByGroup,
    effectiveGroups,
    effectiveFieldsByGroup,
    groupFieldsMap,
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
    pendingDelete,
    editingGroup,
    draggingGroupId,
    draftFieldOrder,
    draftGroupOrder,
    dirtyFieldCount,
    // 操作
    setSortMode,
    setNewGroupModalOpen,
    openFieldEditor,
    closeFieldEditor,
    toggleFieldProperty,
    updateFieldLabel,
    // v3.7.3 面试登记表可见性切换
    toggleInterviewVisibility,
    toggleActive,
    requestDeactivate,
    cancelDeactivate,
    confirmDeactivate,
    requestDelete,
    cancelDelete,
    confirmDelete,
    toggleGroupCollapse,
    createNewGroup,
    saveField,
    loadData,
    // v3.3 拖拽
    enterDrag,
    exitDrag,
    onSortEndField,
    onSortEndGroup,
    saveOrder,
    cancelOrder,
    // v3.3 分组编辑
    renameGroup,
    openEditGroup,
    closeEditGroup,
    saveEditGroup,
    deleteGroup,
    // v3.3 字段删除
    deleteField,
    // v3.6 新增字段（分组锁定）
    openNewFieldInGroup,
    lockGroupId,
  };
};
