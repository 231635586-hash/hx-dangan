/**
 * File 字段（文件上传 · v1.0.8 简化版）
 */

import React, { useRef } from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const FileWidget: React.FC<WidgetProps> = ({
  field,
  mode,
  value,
  onChange,
  error,
}) => {
  const isReadonly = mode === 'readonly';
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (isReadonly) {
    const fileName = value != null ? String(value) : '';
    return (
      <div className="text-sm text-[var(--color-text-primary)] py-1">
        {fileName ? (
          <span className="text-[var(--color-link)] underline cursor-pointer">
            {fileName}
          </span>
        ) : (
          <span className="text-[var(--color-text-disabled)]">（未上传）</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            // v1.0.8 mock：只存文件名
            onChange?.(file.name);
          }
        }}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className={`px-3 py-2 border rounded text-sm hover:bg-gray-50 ${
          error ? 'border-red-500' : 'border-[var(--color-border)]'
        }`}
      >
        选择文件
      </button>
      <span className="text-sm text-[var(--color-text-secondary)]">
        {value != null && value !== '' ? String(value) : '未选择文件'}
      </span>
    </div>
  );
};
