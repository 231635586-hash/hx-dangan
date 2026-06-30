/**
 * FieldLibraryPage · 字段库页面（M3 · v3.3 拖拽完整版）
 *
 * 整体布局（钉钉截图）：
 *  ┌─────────────────────────────────────────────────────┐
 *  │ PageHeader  员工档案字段设置          [+ 分组]      │
 *  │ ─────────────────────────────────────────────────── │
 *  │ [🟢员工档案] [🟠入职登记] [🔵个人信息展示]             │
 *  │ ─────────────────────────────────────────────────── │
 *  │ ▾ 系统信息 (3)   (...拖拽手把... [+ 字段])              │
 *  │ ▾ 基本信息 (12)  (拖拽手把 + 顺序调整 [+ 字段])        │
 *  │    │ 姓名  文本  ...  编辑 停用                          │
 *  │    │ 邮箱  文本  ...  编辑 停用                          │
 *  │ ▸ 工作信息 (10)                                       │
 *  │ ...                                                  │
 *  └─────────────────────────────────────────────────────┘
 *
 * v3.3 拖拽设计：
 *  - 每个分组有自己的「顺序调整」按钮（互斥：只能 1 个组进入拖动模式）
 *  - 进入后：[取消] [保存] 按钮 + 「已调整 N 项」inline 在 header
 *  - 字段行显示拖拽手把 + 可上下拖动（调整 sortOrder）
 *  - 外层也支持拖动分组 header 调整分组顺序
 */

import React, { useMemo } from 'react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ToastContainer, showToast } from '@/components/ui/Toast';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useFieldLibraryPage } from './hooks/useFieldLibraryPage';
import { ScenarioCards } from './components/ScenarioCards';
import { SortableGroupTable } from './components/SortableGroupTable';
import { SortableFieldList } from './components/SortableFieldList';
import { RightNav } from './components/RightNav';
import { FieldEditModal } from './components/FieldEditModal';
import { NewGroupModal } from './components/NewGroupModal';
import { EditGroupModal } from './components/EditGroupModal';
import styles from './FieldLibraryPage.module.css';

export const FieldLibraryPage: React.FC = () => {
  const {
    fields,
    groups,
    fieldsByGroup,
    effectiveGroups,
    groupFieldsMap,
    scenarioStats,
    loading,
    error,
    collapsedGroups,
    editingField,
    editModalOpen,
    newGroupModalOpen,
    pendingDeactivate,
    pendingDelete,
    editingGroup,
    draggingGroupId,
    dirtyFieldCount,
    setNewGroupModalOpen,
    openFieldEditor,
    closeFieldEditor,
    toggleFieldProperty,
    // v3.7.3 切换字段在面试登记表的可见性
    toggleInterviewVisibility,
    updateFieldLabel,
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
    // v3.3 分组编辑（v3.3.4 新版走弹窗）
    renameGroup,
    openEditGroup,
    closeEditGroup,
    saveEditGroup,
    deleteGroup,
    deleteField,
    // v3.6 新增字段（分组锁定）
    openNewFieldInGroup,
    lockGroupId,
  } = useFieldLibraryPage();

  // 字段数（按 groupId）— 使用原始顺序保证 RightNav 高亮正确
  const fieldCountByGroup = useMemo(() => {
    const m = new Map<string, number>();
    groups.forEach((g) => {
      const list = fieldsByGroup.get(g.id) ?? [];
      m.set(g.id, list.length);
    });
    return m;
  }, [groups, fieldsByGroup]);

  // @dnd-kit sensors（指针 + 键盘）
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  /**
   * 外层分组排序结束
   */
  const handleGroupDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = effectiveGroups.findIndex((g) => g.id === active.id);
    const newIndex = effectiveGroups.findIndex((g) => g.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(effectiveGroups.map((g) => g.id), oldIndex, newIndex);
    onSortEndGroup(next);
    // 注意：分组排序在保存时才提交；本地状态立即更新
  };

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

  const isAnyGroupDragging = draggingGroupId !== null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleGroupDragEnd}
    >
      <div className={styles.page}>
        {/* PageHeader */}
        <div className="px-6 py-4 bg-white border-b border-[var(--color-border)] flex items-center justify-between">
          <div>
            <h1 className="text-xl font-medium text-[var(--color-text-primary)]">
              人员档案配置
            </h1>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">
              以下字段设置用于「员工档案」「入职登记表」「个人信息展示」等场景
            </p>
          </div>
        </div>

        {/* 操作栏：新建分组 + 全局拖拽提示 */}
        <div className="px-6 py-2 bg-white border-b border-[var(--color-border)] flex items-center justify-between">
          <div className="text-xs text-[var(--color-text-secondary)]">
            {isAnyGroupDragging ? (
              <span className="text-amber-600">
                ✨ 拖拽模式中（仅「{effectiveGroups.find((g) => g.id === draggingGroupId)?.label}」组的字段可拖动；其他组的操作已锁定）
              </span>
            ) : (
              <div className="flex flex-col gap-0.5">
                <span>提示：系统字段不允许删除和停用</span>
                <span>提示：系统内置菜单分组不允许编辑</span>
              </div>
            )}
          </div>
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

                {/* 分组列表：外层 SortableContext（仅分组排序） */}
                <SortableContext
                  items={effectiveGroups.map((g) => g.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {effectiveGroups.map((group) => (
                    <div
                      id={`group-${group.id}`}
                      key={group.id}
                      data-order={group.sortOrder}
                    >
                      <SortableGroupTable
                        group={group}
                        fields={groupFieldsMap.get(group.id) ?? []}
                        collapsed={collapsedGroups.has(group.id)}
                        isDraggingGroup={draggingGroupId === group.id}
                        buttonsDisabled={isAnyGroupDragging && draggingGroupId !== group.id}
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
                        onEnterDrag={() => enterDrag(group.id)}
                        onExitDrag={exitDrag}
                        onSaveOrder={() =>
                          saveOrder().catch((err) =>
                            showToast(
                              err instanceof Error ? err.message : '保存失败',
                              'error'
                            )
                          )
                        }
                        onCancelOrder={cancelOrder}
                        onOpenEditGroup={() => {
                          try {
                            openEditGroup(group.id);
                          } catch (err) {
                            showToast(
                              err instanceof Error ? err.message : '无法编辑',
                              'error'
                            );
                          }
                        }}
                        onAddField={() => {
                          try {
                            openNewFieldInGroup(group.id);
                          } catch (err) {
                            showToast(
                              err instanceof Error ? err.message : '无法新增',
                              'error'
                            );
                          }
                        }}
                        onDeleteGroup={() =>
                          deleteGroup(group.id).catch((err) =>
                            showToast(
                              err instanceof Error ? err.message : '删除失败',
                              'error'
                            )
                          )
                        }
                        dirtyFieldCount={dirtyFieldCount}
                      />
                      {/* 字段列表（拖拽列表，仅在非折叠时显示） */}
                      {!collapsedGroups.has(group.id) && (
                        <SortableFieldList
                          groupId={group.id}
                          fields={groupFieldsMap.get(group.id) ?? []}
                          draggable={draggingGroupId === group.id}
                          onToggleProperty={toggleFieldProperty}
                          // v3.7.3 面试登记表可见性切换
                          onToggleInterviewVisibility={async (fieldId, type, value) => {
                            try {
                              await toggleInterviewVisibility(fieldId, type, value);
                            } catch (err) {
                              showToast(
                                err instanceof Error ? err.message : '操作失败',
                                'error'
                              );
                            }
                          }}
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
                          onRequestDelete={(f) => {
                            try {
                              requestDelete(f);
                            } catch (err) {
                              showToast(
                                err instanceof Error ? err.message : '无法删除',
                                'error'
                              );
                            }
                          }}
                          onSortEnd={(newOrder) => onSortEndField(group.id, newOrder)}
                        />
                      )}
                    </div>
                  ))}
                </SortableContext>

                {effectiveGroups.length === 0 && (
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
          {!loading && effectiveGroups.length > 0 && (
            <div className={styles.sidebar}>
              <RightNav groups={effectiveGroups} fieldCountByGroup={fieldCountByGroup} />
            </div>
          )}
        </div>

        {/* 弹窗：字段编辑 */}
        <FieldEditModal
          open={editModalOpen}
          field={editingField}
          groups={groups}
          allFields={fields}
          lockGroupId={lockGroupId}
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

        {/* 弹窗：编辑分组（v3.3.4） */}
        <EditGroupModal
          open={!!editingGroup}
          group={editingGroup}
          onClose={() => {
            closeEditGroup();
            // 如果改名成功,刷新数据
            loadData().catch(() => {});
          }}
          onSubmit={async (label) => {
            await saveEditGroup(label);
            showToast(`分组已重命名为「${label}」`, 'success');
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

        {/* 弹窗：物理删除确认（v3.7 新增）*/}
        <ConfirmModal
          open={!!pendingDelete}
          title="删除字段"
          description={
            pendingDelete ? (
              <div className="space-y-2">
                <p>
                  确定要删除字段 <span className="font-semibold text-[var(--color-text-primary)]">「{pendingDelete.label}」</span> 吗？
                </p>
                <p className="text-red-600">
                  该操作不可恢复，已填写的历史数据中此字段的值会被清除。
                </p>
              </div>
            ) : null
          }
          confirmText="确认删除"
          cancelText="取消"
          danger
          onClose={cancelDelete}
          onConfirm={async () => {
            const label = pendingDelete?.label;
            await confirmDelete();
            showToast(`字段「${label}」已删除`, 'success');
          }}
        />

        <ToastContainer />
      </div>
    </DndContext>
  );
};

export default FieldLibraryPage;
