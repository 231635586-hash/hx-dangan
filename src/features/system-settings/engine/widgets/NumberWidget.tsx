/**
 * Number 字段（数字输入）
 */

import React from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const NumberWidget: React.FC<WidgetProps> = ({
  field,
  mode,
  value,
  onChange,
  error,
}) => {
  const isReadonly = mode === 'readonly';

  if (isReadonly) {
    return (
      <div className="text-sm text-[var(--color-text-primary)] py-1">
        {value != null && value !== '' ? String(value) : (
          <span className="text-[var(--color-text-disabled)]">（未填写）</span>
        )}
      </div>
    );
  }

  // 查找 range 校验规则
  const range = field.validators.find((v) => v.type === 'range');
  const min = range?.type === 'range' ? range.min : undefined;
  const max = range?.type === 'range' ? range.max : undefined;

  return (
    <input
      type="number"
      value={value != null ? Number(value) : ''}
      onChange={(e) => {
        const v = e.target.value;
        if (v === '') onChange?.('');
        else onChange?.(Number(v));
      }}
      min={min}
      max={max}
      step={1}
      className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        error ? 'border-red-500' : 'border-[var(--color-border)]'
      }`}
    />
  );
};
