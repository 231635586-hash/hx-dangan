/**
 * FieldTableRow 字段行（M3 字段库表格内联编辑）
 *
 * 表格内：
 * - LabelCell 内联编辑 label（双击进入 Input）
 * - TypeCell 显示「系统」（核心字段）/ type 名（非核心）
 * - 三开关：入职表显示 / 必填 / 个人可见
 * - 操作：编辑 / 停用
 */

import React, { useEffect, useRef, useState } from 'react';
import type { FieldLibrary } from '../../../types/field';
import { InlineSwitch } from './InlineSwitch';

export interface FieldTableRowProps {
  field: FieldLibrary;
  onToggleProperty: (
    prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
    value: boolean
  ) => Promise<void> | void;
  onUpdateLabel: (label: string) => Promise<void> | void;
  onEdit: () => void;
  onToggleActive: () => Promise<void> | void;
}

const typeLabels: Record<string, string> = {
  text: '文本',
  textarea: '长文本',
  select: '选项',
  date: '时间',
  number: '数字',
  file: '上传',
  computed: '计算',
};

export const FieldTableRow: React.FC<FieldTableRowProps> = ({
  field,
  onToggleProperty,
  onUpdateLabel,
  onEdit,
  onToggleActive,
}) => {
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelDraft, setLabelDraft] = useState(field.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingLabel && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingLabel]);

  const commitLabel = async () => {
    setEditingLabel(false);
    const trimmed = labelDraft.trim();
    if (!trimmed || trimmed === field.label) {
      setLabelDraft(field.label);
      return;
    }
    try {
      await onUpdateLabel(trimmed);
    } catch (err) {
      console.error('Update label failed:', err);
      setLabelDraft(field.label);
    }
  };

  const showField = field.isActive;

  return (
    <tr
      className={`border-t border-[var(--color-border)] hover:bg-gray-50 ${
        !showField ? 'opacity-50 bg-gray-50' : ''
      }`}
    >
      <td className="py-2.5 px-3 text-sm">
        {editingLabel ? (
          <input
            ref={inputRef}
            type="text"
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitLabel();
              if (e.key === 'Escape') {
                setLabelDraft(field.label);
                setEditingLabel(false);
              }
            }}
            className="px-2 py-1 border rounded text-sm w-full"
          />
        ) : (
          <span
            onDoubleClick={() => setEditingLabel(true)}
            className="cursor-text hover:bg-blue-50 px-1 py-0.5 rounded"
            title="双击编辑"
          >
            {field.label}
          </span>
        )}
      </td>
      <td className="py-2.5 px-3 text-sm">
        {field.isSystem ? (
          <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-50 text-blue-600 border border-blue-200">
            系统
          </span>
        ) : (
          <span className="text-[var(--color-text-secondary)]">
            {typeLabels[field.type] ?? field.type}
          </span>
        )}
      </td>
      <td className="py-2.5 px-3 text-sm text-center">
        <InlineSwitch
          checked={field.displayInOnboarding}
          onChange={(v) => onToggleProperty('displayInOnboarding', v)}
          ariaLabel="入职表显示"
        />
      </td>
      <td className="py-2.5 px-3 text-sm text-center">
        <InlineSwitch
          checked={field.requiredInOnboarding}
          disabled={!field.displayInOnboarding}
          onChange={(v) => onToggleProperty('requiredInOnboarding', v)}
          ariaLabel="员工必填"
        />
      </td>
      <td className="py-2.5 px-3 text-sm text-center">
        <InlineSwitch
          checked={field.displayInPersonalShow}
          onChange={(v) => onToggleProperty('displayInPersonalShow', v)}
          ariaLabel="个人可见"
        />
      </td>
      <td className="py-2.5 px-3 text-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="text-blue-500 hover:text-blue-600 hover:underline"
          >
            编辑
          </button>
          {field.isSystem ? (
            <span className="text-xs text-[var(--color-text-disabled)]">
              核心字段不可停用
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onToggleActive()}
              className={
                field.isActive
                  ? 'text-red-500 hover:text-red-600 hover:underline'
                  : 'text-blue-500 hover:text-blue-600 hover:underline'
              }
            >
              {field.isActive ? '停用' : '启用'}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
};
