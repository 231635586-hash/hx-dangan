/**
 * Date 字段（日期选择）
 */

import React from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const DateWidget: React.FC<WidgetProps> = ({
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
        {value != null && value !== '' ? String(value).slice(0, 10) : (
          <span className="text-[var(--color-text-disabled)]">（未填写）</span>
        )}
      </div>
    );
  }

  return (
    <input
      type="date"
      value={value != null ? String(value).slice(0, 10) : ''}
      onChange={(e) => onChange?.(e.target.value)}
      className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        error ? 'border-red-500' : 'border-[var(--color-border)]'
      }`}
    />
  );
};
