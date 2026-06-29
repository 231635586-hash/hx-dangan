/**
 * FieldLibraryPage · 字段库页面（M3 钉钉式统一配置页）
 *
 * 整体布局（钉钉截图）：
 *  ┌─────────────────────────────────────────────────────┐
 *  │ PageHeader  员工档案字段设置          [字段授权]      │
 *  │ Subtitle:   以下字段设置用于...  [分组排序][+分组]    │
 *  │ ─────────────────────────────────────────────────── │
 *  │ [🟢员工档案] [🟠入职登记] [🔵个人信息展示]             │
 *  │ ─────────────────────────────────────────────────── │
 *  │ ▾ 系统信息 (3)                              [主表]   │
 *  │ ▾ 基本信息 (12)                  [顺序调整][+字段]  │
 *  │ ▸ 工作信息 (10)                                       │
 *  │ ...                                                  │
 *  └─────────────────────────────────────────────────────┘
 */

import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Upload, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ToastContainer, showToast } from '@/components/ui/Toast';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useFieldLibraryPage } from './hooks/useFieldLibraryPage';
import { ScenarioCards } from './components/ScenarioCards';
import { FieldGroupTable } from './components/FieldGroupTable';
import { RightNav } from './components/RightNav';
import { FieldEditModal } from './components/FieldEditModal';
import { NewGroupModal } from './components/NewGroupModal';
import styles from './FieldLibraryPage.module.css';

export const FieldLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    fields,
    groups,
    fieldsByGroup,
    scenarioStats,
    loading,
    error,
    collapsedGroups,
    editingField,
    editModalOpen,
    newGroupModalOpen,
    sortMode,
    pendingDeactivate,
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
  } = useFieldLibraryPage();

  // 字段数（按 groupId）
  const fieldCountByGroup = useMemo(() => {
    const m = new Map<string, number>();
    groups.forEach((g) => {
      const list = fieldsByGroup.get(g.id) ?? [];
      m.set(g.id, list.length);
    });
    return m;
  }, [groups, fieldsByGroup]);

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-3">
          重新加载
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* PageHeader */}
      <div className="px-6 py-4 bg-white border-b border-[var(--color-border)] flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium text-[var(--color-text-primary)]">
            员工档案字段设置
          </h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            以下字段设置用于「员工档案」「入职登记表」「个人信息展示」等场景
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => navigate('/settings/fields/permission')}
        >
          <Shield className="w-4 h-4 mr-2" />
          字段授权
        </Button>
      </div>

      {/* 操作栏：分组排序 / 新建分组 */}
      <div className="px-6 py-2 bg-white border-b border-[var(--color-border)] flex items-center justify-end gap-2">
        <Button
          variant="secondary"
          onClick={() => setSortMode(!sortMode)}
          className={sortMode ? 'bg-blue-50' : ''}
        >
          {sortMode ? '完成排序' : '分组排序'}
        </Button>
        <Button onClick={() => setNewGroupModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新建分组
        </Button>
      </div>

      {/* 图例栏 */}
      <div className={styles.legendBar}>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.legendDotNormal}`} />
          <span>场景可见</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.legendDotEmpty}`} />
          <span>已停用</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendDot} ${styles.legendDotLocked}`} />
          <span>核心字段</span>
        </div>
        <div className="ml-auto">
          {sortMode && (
            <span className="text-amber-600 text-xs">
              ✨ 排序模式（v1.0.9 启用拖拽，本版本仅显示提示）
            </span>
          )}
        </div>
      </div>

      {/* 主内容 */}
      <div className={styles.scrollArea}>
        <div className={styles.main}>
          {loading ? (
            <div className="p-8 text-center text-sm text-[var(--color-text-secondary)]">
              加载中...
            </div>
          ) : (
            <>
              {/* 三大场景卡片 */}
              <ScenarioCards stats={scenarioStats} />

              {/* 分组列表 */}
              {groups.map((group, idx) => (
                <div
                  id={`group-${group.id}`}
                  key={group.id}
                  data-order={idx}
                >
                  <FieldGroupTable
                    group={group}
                    fields={fieldsByGroup.get(group.id) ?? []}
                    collapsed={collapsedGroups.has(group.id)}
                    sortMode={sortMode}
                    onToggleCollapse={() => toggleGroupCollapse(group.id)}
                    onToggleProperty={toggleFieldProperty}
                    onUpdateLabel={updateFieldLabel}
                    onEdit={(f) => openFieldEditor(f)}
                    onRequestDeactivate={(f) => requestDeactivate(f)}
                    onToggleActive={async (id) => {
                      try {
                        await toggleActive(id);
                      } catch (err) {
                        showToast(
                          err instanceof Error ? err.message : '操作失败',
                          'error'
                        );
                      }
                    }}
                  />
                </div>
              ))}

              {groups.length === 0 && (
                <div className={styles.empty}>
                  <p className="text-sm text-[var(--color-text-disabled)]">
                    暂无分组，点击右上角「新建分组」开始
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* 右侧快速导航 */}
        {!loading && groups.length > 0 && (
          <div className={styles.sidebar}>
            <RightNav groups={groups} fieldCountByGroup={fieldCountByGroup} />
          </div>
        )}
      </div>

      {/* 弹窗：字段编辑 */}
      <FieldEditModal
        open={editModalOpen}
        field={editingField}
        groups={groups}
        allFields={fields}
        onClose={closeFieldEditor}
        onSubmit={async (data) => {
          await saveField(data);
          showToast(editingField ? '字段更新成功' : '字段创建成功', 'success');
        }}
      />

      {/* 弹窗：新建分组 */}
      <NewGroupModal
        open={newGroupModalOpen}
        onClose={() => setNewGroupModalOpen(false)}
        onSubmit={async (label) => {
          const newGroup = await createNewGroup(label);
          showToast(`分组「${label}」创建成功`, 'success');
          return newGroup;
        }}
      />

      {/* 弹窗：停用确认（V3 二次判断）*/}
      <ConfirmModal
        open={!!pendingDeactivate}
        title="停用字段"
        description={
          pendingDeactivate ? (
            <div className="space-y-2">
              <p>
                停用后该字段将不会出现在<span className="font-semibold text-[var(--color-text-primary)]">「花名册」</span>和<span className="font-semibold text-[var(--color-text-primary)]">「员工档案」</span>中。
              </p>
              <p>该字段已填写的内容不会删除，再次启用后正常显示。</p>
            </div>
          ) : null
        }
        confirmText="确认停用"
        cancelText="取消"
        danger
        onClose={cancelDeactivate}
        onConfirm={async () => {
          await confirmDeactivate();
          showToast('字段已停用', 'success');
        }}
      />

      <ToastContainer />
    </div>
  );
};

export default FieldLibraryPage;
