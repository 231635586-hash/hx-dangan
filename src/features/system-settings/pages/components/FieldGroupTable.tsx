/**
 * FieldGroupTable 分组表（M3 字段库 · 单个分组的字段列表）
 */

import React from 'react';
import type { FieldLibrary, FieldGroup } from '../../types/field';
import { FieldTableRow } from './FieldTableRow';
import { ChevronDown, ChevronRight } from 'lucide-react';

export interface FieldGroupTableProps {
  group: FieldGroup;
  fields: FieldLibrary[];
  collapsed: boolean;
  /** v3.7: 请求物理删除（仅自定义字段） */
  onRequestDelete?: (field: FieldLibrary) => void;
  onToggleCollapse: () => void;
  onToggleProperty: (
    fieldId: string,
    prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
    value: boolean
  ) => Promise<void>;
  onUpdateLabel: (fieldId: string, label: string) => Promise<void>;
  onEdit: (field: FieldLibrary) => void;
  /** 请求停用（触发二次确认弹窗） */
  onRequestDeactivate: (field: FieldLibrary) => void;
  /** 启用（无需确认） */
  onToggleActive: (fieldId: string) => Promise<void>;
}

export const FieldGroupTable: React.FC<FieldGroupTableProps> = ({
  group,
  fields,
  collapsed,
  onRequestDelete,
  onToggleCollapse,
  onToggleProperty,
  onUpdateLabel,
  onEdit,
  onRequestDeactivate,
  onToggleActive,
}) => {
  return (
    <div className="bg-white rounded-lg border border-[var(--color-border)] mb-4">
      <div
        className="flex items-center px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100"
        onClick={onToggleCollapse}
      >
        {collapsed ? (
          <ChevronRight className="w-4 h-4 mr-2 text-[var(--color-text-secondary)]" />
        ) : (
          <ChevronDown className="w-4 h-4 mr-2 text-[var(--color-text-secondary)]" />
        )}
        <h3 className="text-sm font-medium text-[var(--color-text-primary)]">
          {group.label}
        </h3>
        <span className="ml-2 text-xs text-[var(--color-text-secondary)]">
          {fields.length} 个字段
        </span>
      </div>
      {!collapsed && (
        <table className="w-full">
          <thead className="bg-gray-50 text-xs text-[var(--color-text-secondary)]">
            <tr>
              <th className="py-2 px-3 text-left font-normal" style={{ width: '24%' }}>
                字段名称
              </th>
              <th className="py-2 px-3 text-left font-normal" style={{ width: '10%' }}>
                类型
              </th>
              <th className="py-2 px-3 text-center font-normal" style={{ width: '12%' }}>
                入职表显示
              </th>
              <th className="py-2 px-3 text-center font-normal" style={{ width: '10%' }}>
                必填
              </th>
              <th className="py-2 px-3 text-center font-normal" style={{ width: '12%' }}>
                个人可见
              </th>
              <th className="py-2 px-3 text-left font-normal" style={{ width: '14%' }}>
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-sm text-[var(--color-text-disabled)]">
                  该分组暂无字段
                </td>
              </tr>
            ) : (
              fields.map((field) => (
                <FieldTableRow
                  key={field.id}
                  field={field}
                  onToggleProperty={(prop, value) => onToggleProperty(field.id, prop as 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow', Boolean(value))}
                  onUpdateLabel={(label) => onUpdateLabel(field.id, label)}
                  onEdit={() => onEdit(field)}
                  onRequestDeactivate={() => onRequestDeactivate(field)}
                  onToggleActive={() => onToggleActive(field.id)}
                  onRequestDelete={(f) => onRequestDelete?.(f)}
                />
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};
