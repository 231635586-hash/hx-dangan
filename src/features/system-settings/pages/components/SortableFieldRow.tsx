/**
 * SortableFieldRow (v3.3 拖拽版)
 *
 * 包 tr + 拖拽手把列 + FieldRowCells（其他 td 内容）
 * 仅在所属组的 isDraggingGroup=true 时响应拖拽
 */

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import type { FieldLibrary } from '../../types/field';
import { FieldRowCells } from './FieldRowCells';

export interface SortableFieldRowProps {
  field: FieldLibrary;
  /** 该字段所在组是否处于顺序调整模式（仅此时手把 + 拖拽激活） */
  draggable: boolean;
  onToggleProperty: (
    fieldId: string,
    prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
    value: boolean
  ) => Promise<void> | void;
  /** v3.7.3 切换字段在面试登记表的可见性（O 职级 或 M/P 职级） */
  onToggleInterviewVisibility: (
    fieldId: string,
    type: 'O' | 'MP',
    value: boolean
  ) => Promise<void> | void;
  onUpdateLabel: (fieldId: string, label: string) => Promise<void> | void;
  onEdit: (field: FieldLibrary) => void;
  onRequestDeactivate: (field: FieldLibrary) => void;
  onToggleActive: (fieldId: string) => Promise<void> | void;
  onRequestDelete: (field: FieldLibrary) => void;
}

export const SortableFieldRow: React.FC<SortableFieldRowProps> = (props) => {
  const {
    field,
    draggable,
    onToggleProperty,
    onToggleInterviewVisibility,
    onUpdateLabel,
    onEdit,
    onRequestDeactivate,
    onToggleActive,
    onRequestDelete,
  } = props;

  const sortable = useSortable({
    id: field.id,
    disabled: !draggable,
  });

  const style = {
    transform: CSS.Transform.toString(sortable.transform),
    transition: sortable.transition,
  };

  return (
    <tr
      ref={sortable.setNodeRef}
      style={style}
      className={`${sortable.isDragging ? 'opacity-50 bg-blue-50' : ''} ${
        !field.isActive ? 'opacity-50' : ''
      }`}
    >
      {/* 拖拽手把列：仅在可拖拽时渲染（不预留占位） */}
      {draggable && (
        <td className="py-2.5 px-1 w-6">
          <span
            {...sortable.listeners}
            {...sortable.attributes}
            className="inline-flex p-1 text-[var(--color-text-disabled)] hover:text-[var(--color-text-secondary)] cursor-grab active:cursor-grabbing touch-none"
            title="拖拽调整顺序"
          >
            <GripVertical className="w-4 h-4" />
          </span>
        </td>
      )}
      {/* 共用其他所有 td */}
      <FieldRowCells
        field={field}
        onToggleProperty={onToggleProperty}
        onToggleInterviewVisibility={onToggleInterviewVisibility}
        onUpdateLabel={onUpdateLabel}
        onEdit={onEdit}
        onRequestDeactivate={onRequestDeactivate}
        onToggleActive={onToggleActive}
        onRequestDelete={onRequestDelete}
        draggable={draggable}
      />
    </tr>
  );
};
