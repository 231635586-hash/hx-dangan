/**
 * Text 字段（单行文本）
 */

import React from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const TextWidget: React.FC<WidgetProps> = ({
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

  return (
    <input
      type="text"
      value={value != null ? String(value) : ''}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={field.helpText}
      disabled={false}
      maxLength={field.validators.find((v) => v.type === 'maxLength')?.value ?? 128}
      className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
        error ? 'border-red-500' : 'border-[var(--color-border)]'
      }`}
    />
  );
};
