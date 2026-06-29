/**
 * Computed 字段（计算字段 · 只读）
 *
 * v1.0.8 简化：仅展示「计算中」提示，实际计算逻辑在 v1.0.9 实现
 * 现在显示「占位」值 + 「系统计算」徽章
 */

import React from 'react';
import type { WidgetProps } from '../FieldRegistry';

export const ComputedWidget: React.FC<WidgetProps> = ({
  field,
  mode: _mode,
  value,
  onChange: _onChange,
}) => {
  // 计算字段始终只读，与 mode 无关
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-[var(--color-text-primary)] py-1">
        {value != null && value !== '' ? String(value) : '—'}
      </span>
      <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-100 text-blue-700 border border-blue-200">
        系统计算
      </span>
    </div>
  );
};
