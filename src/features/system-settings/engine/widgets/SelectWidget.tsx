/**
 * Select 字段（下拉/单选 · 含选项级联动）
 *
 * 接收 adjustedOptions 作为级联过滤后的 options.items
 */

import React from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const SelectWidget: React.FC<WidgetProps> = ({
  field,
  mode,
  value,
  onChange,
  adjustedOptions,
  error,
}) => {
  const items = adjustedOptions?.items ?? field.options?.items ?? [];
  const isReadonly = mode === 'readonly';

  if (isReadonly) {
    const found = items.find((i) => i.value === value);
    return (
      <div className="text-sm text-[var(--color-text-primary)] py-1">
        {found ? found.label : (
          <span className="text-[var(--color-text-disabled)]">（未选择）</span>
        )}
      </div>
    );
  }

  return (
    <select
      value={value != null ? String(value) : ''}
      onChange={(e) => onChange?.(e.target.value)}
      className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white ${
        error ? 'border-red-500' : 'border-[var(--color-border)]'
      }`}
    >
      <option value="">请选择...</option>
      {items.map((item) => (
        <option key={item.value} value={item.value}>
          {item.label}
        </option>
      ))}
    </select>
  );
};
