/**
 * Textarea 字段（多行文本）
 */

import React from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const TextareaWidget: React.FC<WidgetProps> = ({
  field,
  mode,
  value,
  onChange,
  error,
}) => {
  const isReadonly = mode === 'readonly';

  if (isReadonly) {
    return (
      <div className="text-sm text-[var(--color-text-primary)] py-1 whitespace-pre-wrap">
        {value != null && value !== '' ? String(value) : (
          <span className="text-[var(--color-text-disabled)]">（未填写）</span>
        )}
      </div>
    );
  }

  return (
    <textarea
      value={value != null ? String(value) : ''}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={field.helpText}
      rows={3}
      maxLength={field.validators.find((v) => v.type === 'maxLength')?.value ?? 1000}
      className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y ${
        error ? 'border-red-500' : 'border-[var(--color-border)]'
      }`}
    />
  );
};
