/**
 * SortableGroupTable (v3.3 拖拽版)
 *
 * 包装 FieldGroupTable + 可拖拽的 group header
 * 由 FieldLibraryPage 在外层 DndContext + SortableContext 中调用
 */

import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check, X, GripVertical, Edit2, Trash2 } from 'lucide-react';
import type { FieldGroup, FieldLibrary, FieldType } from '../../../types/field';
import { FieldGroupTable } from './FieldGroupTable';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/Toast';

export interface SortableGroupTableProps {
  group: FieldGroup;
  fields: FieldLibrary[];
  collapsed: boolean;
  /** 该分组是否处于「顺序调整」模式（互斥：只能 0 或 1 个分组进入） */
  isDraggingGroup: boolean;
  /** 是否隐藏【顺序调整】按钮（其他组在被拖动组激活时） */
  buttonsDisabled?: boolean;
  onToggleCollapse: () => void;
  onToggleProperty: (
    fieldId: string,
    prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
    value: boolean
  ) => Promise<void>;
  onUpdateLabel: (fieldId: string, label: string) => Promise<void>;
  onEdit: (field: FieldLibrary) => void;
  onRequestDeactivate: (field: FieldLibrary) => void;
  onToggleActive: (fieldId: string) => Promise<void>;
  /** 进入「顺序调整」模式（互斥） */
  onEnterDrag: () => void;
  /** 退出「顺序调整」模式 */
  onExitDrag: () => void;
  /** 保存顺序（清空 dirty 状态） */
  onSaveOrder: () => Promise<void>;
  /** 取消/撤销顺序修改（回到原顺序） */
  onCancelOrder: () => void;
  /** 分组重命名（双击 header / hover ✏️ icon） */
  onRenameGroup: (newLabel: string) => Promise<void>;
  /** 删除分组 */
  onDeleteGroup: () => Promise<void>;
  /** 是否有字段被修改顺序（用于显示「已调 N 项」）*/
  dirtyFieldCount: number;
}

export const SortableGroupTable: React.FC<SortableGroupTableProps> = (props) => {
  const {
    group,
    fields,
    collapsed,
    isDraggingGroup,
    buttonsDisabled,
    onToggleCollapse,
    onToggleProperty,
    onUpdateLabel,
    onEdit,
    onRequestDeactivate,
    onToggleActive,
    onEnterDrag,
    onExitDrag,
    onSaveOrder,
    onCancelOrder,
    onRenameGroup,
    onDeleteGroup,
    dirtyFieldCount,
  } = props;

  const sortable = useSortable({ id: group.id });
  const { addToast } = useToast();
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelDraft, setLabelDraft] = useState(group.label);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
    opacity: sortable.isDragging ? 0.6 : 1,
  };

  const canDelete = !group.isPreset && fields.length === 0;

  const commitRename = async () => {
    setEditingLabel(false);
    const trimmed = labelDraft.trim();
    if (!trimmed || trimmed === group.label) {
      setLabelDraft(group.label);
      return;
    }
    try {
      await onRenameGroup(trimmed);
      addToast(`分组已重命名为「${trimmed}」`, 'success');
    } catch (err) {
      setLabelDraft(group.label);
      addToast(err instanceof Error ? err.message : '重命名失败', 'error');
    }
  };

  const triggerSave = async () => {
    try {
      await onSaveOrder();
      addToast('顺序已保存', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : '保存失败', 'error');
    }
  };

  const triggerDelete = async () => {
    setConfirmDelete(false);
    try {
      await onDeleteGroup();
      addToast(`分组「${group.label}」已删除`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : '删除失败', 'error');
    }
  };

  return (
    <>
      <div style={style} ref={sortable.setNodeRef} className="relative">
        {/* header 中显示拖拽手把（在拖动时） */}
        {isDraggingGroup && (
          <div
            className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-l"
            aria-hidden
          />
        )}

        {/* 折叠按钮 + 分组名 */}
        <div
          className="flex items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100"
          onClick={() => {
            // header 点击仅在没有进入拖拽模式时触发折叠
            if (!isDraggingGroup) onToggleCollapse();
          }}
        >
          {/* 拖拽手把（始终可见于分组左侧，hover 高亮） */}
          <span
            {...sortable.listeners}
            {...sortable.attributes}
            className="mr-2 p-1 text-[var(--color-text-disabled)] hover:text-[var(--color-text-secondary)] cursor-grab active:cursor-grabbing touch-none"
            title="拖拽调整分组顺序"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="w-4 h-4" />
          </span>

          {editingLabel ? (
            <input
              type="text"
              autoFocus
              value={labelDraft}
              onChange={(e) => setLabelDraft(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') {
                  setLabelDraft(group.label);
                  setEditingLabel(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              className="text-sm font-medium px-1 border border-blue-500 rounded outline-none"
              maxLength={30}
            />
          ) : (
            <h3
              className="text-sm font-medium text-[var(--color-text-primary)] group/label"
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditingLabel(true);
              }}
              title="双击重命名"
            >
              {group.label}
              {!group.isPreset && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingLabel(true);
                  }}
                  className="ml-1.5 inline-flex p-0.5 text-[var(--color-text-disabled)] hover:text-blue-500 opacity-0 group-hover/label:opacity-100 transition-opacity"
                  title="编辑分组名"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              )}
            </h3>
          )}

          <span className="ml-2 text-xs text-[var(--color-text-secondary)]">
            {fields.length} 个字段
          </span>

          <div className="ml-auto flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {isDraggingGroup ? (
              <>
                {dirtyFieldCount > 0 && (
                  <span className="text-xs text-amber-600">已调整 {dirtyFieldCount} 项</span>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onCancelOrder}
                  title="撤销当前组的所有顺序调整"
                >
                  <X className="w-3 h-3 mr-1" />
                  取消
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={triggerSave}
                  disabled={dirtyFieldCount === 0}
                >
                  <Check className="w-3 h-3 mr-1" />
                  保存
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onExitDrag}
                  title="退出顺序调整"
                >
                  <X className="w-3 h-3" />
                </Button>
              </>
            ) : (
              <>
                {!group.isPreset && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    disabled={!canDelete}
                    className={`p-1 rounded ${
                      canDelete
                        ? 'text-[var(--color-text-disabled)] hover:text-red-500 hover:bg-red-50'
                        : 'text-gray-300 cursor-not-allowed'
                    }`}
                    title={
                      canDelete
                        ? '删除分组'
                        : group.isPreset
                        ? '预置分组不可删除'
                        : '分组有字段时不可删除'
                    }
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onEnterDrag}
                  disabled={buttonsDisabled}
                  title={buttonsDisabled ? '其他组正在调整中' : ''}
                >
                  顺序调整
                </Button>
              </>
            )}
          </div>
        </div>

        {/* 字段表（仅未折叠时显示） */}
        {!collapsed && (
          <FieldGroupTable
            group={group}
            fields={fields}
            collapsed={collapsed}
            sortMode={isDraggingGroup}
            onToggleCollapse={onToggleCollapse}
            onToggleProperty={onToggleProperty}
            onUpdateLabel={onUpdateLabel}
            onEdit={onEdit}
            onRequestDeactivate={onRequestDeactivate}
            onToggleActive={onToggleActive}
          />
        )}

        {collapsed && (
          <div className="px-4 py-2 text-xs text-[var(--color-text-disabled)] border-t border-[var(--color-border)] bg-white rounded-b-lg">
            （已折叠，共 {fields.length} 个字段）
          </div>
        )}
      </div>

      {/* 删除分组二次确认 */}
      <ConfirmModal
        open={confirmDelete}
        title="删除分组"
        description={
          <div className="space-y-2">
            <p>
              确定要删除分组 <span className="font-semibold text-[var(--color-text-primary)]">「{group.label}」</span> 吗？
            </p>
            <p>该操作不可恢复。</p>
          </div>
        }
        confirmText="确认删除"
        cancelText="取消"
        danger
        onClose={() => setConfirmDelete(false)}
        onConfirm={triggerDelete}
      />
    </>
  );
};
