/**
 * FieldTableRow (v3.3 重构 · 非拖拽场景使用)
 *
 * 包装 FieldRowCells + tr；
 * SortableFieldRow 用于拖拽场景，本组件用于普通场景。
 *
 * v3.7.3 加 onToggleInterviewVisibility prop（O 职级 / M+P 职级）
 */

import React from 'react';
import type { FieldLibrary } from '../../types/field';
import { FieldRowCells } from './FieldRowCells';

export interface FieldTableRowProps {
  field: FieldLibrary;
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
  /** 点击「停用」时触发（弹出二次确认） */
  onRequestDeactivate: (field: FieldLibrary) => void;
  /** 点击「启用」时直接触发（无需确认） */
  onToggleActive: (fieldId: string) => Promise<void> | void;
  /** 点击「删除」时触发（弹出二次确认，仅非核心字段） */
  onRequestDelete: (field: FieldLibrary) => void;
}

export const FieldTableRow: React.FC<FieldTableRowProps> = ({
  field,
  onToggleProperty,
  onToggleInterviewVisibility,
  onUpdateLabel,
  onEdit,
  onRequestDeactivate,
  onToggleActive,
  onRequestDelete,
}) => {
  return (
    <tr
      className={`border-t border-[var(--color-border)] hover:bg-gray-50 ${
        !field.isActive ? 'opacity-50 bg-gray-50' : ''
      }`}
    >
      <FieldRowCells
        field={field}
        onToggleProperty={onToggleProperty}
        onToggleInterviewVisibility={onToggleInterviewVisibility}
        onUpdateLabel={onUpdateLabel}
        onEdit={onEdit}
        onRequestDeactivate={onRequestDeactivate}
        onToggleActive={onToggleActive}
        onRequestDelete={onRequestDelete}
        // 非拖拽场景：开关可点
        draggable={false}
      />
    </tr>
  );
};