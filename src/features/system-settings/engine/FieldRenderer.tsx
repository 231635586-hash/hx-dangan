/**
 * FieldRenderer 核心组件（M2 引擎层 · v3.2 简化）
 *
 * v3.2 决策：取消选项级联动，options 直接来自 field.options.items
 *
 * 调度顺序：
 * 1. 权限过滤（usePermissionFilter）→ 字段是否可见 / 是否打码 / 是否可编辑
 * 2. 校验（useValidator）→ 实时校验当前值
 * 3. Widget 渲染（FieldRegistry.get(type)）
 *
 * 用法：
 *   <FieldRenderer
 *     field={field}
 *     mode="edit"
 *     value={profile[field.code]}
 *     onChange={(v) => update(field.code, v)}
 *     userRole="hr_admin"
 *   />
 */

import React from 'react';
import type { FieldLibrary, RoleKey } from '../types/field';
import { FieldRegistry, type WidgetProps } from './FieldRegistry';
import { usePermissionFilter } from './hooks/usePermissionFilter';
import { useValidator } from './hooks/useValidator';

export interface FieldRendererProps {
  field: FieldLibrary;
  mode: 'edit' | 'readonly';
  value?: unknown;
  onChange?: (value: unknown) => void;
  userRole: RoleKey;
  /** v3.2 已废弃，保留为可选以兼容旧调用；不再做级联过滤 */
  formValues?: Record<string, unknown>;
  selfOwn?: boolean;
  error?: string;
  labelClassName?: string;
  className?: string;
}

export const FieldRenderer: React.FC<FieldRendererProps> = ({
  field,
  mode,
  value,
  onChange,
  userRole,
  selfOwn = true,
  error: externalError,
  labelClassName = 'text-sm font-medium text-[var(--color-text-secondary)]',
  className = '',
}) => {
  // 1. 权限过滤
  const permResult = usePermissionFilter(field, userRole, value, selfOwn);

  if (!permResult.allowed) {
    return null;
  }

  // 2. 校验
  const validation = useValidator(field, value);
  const error = externalError ?? validation.error;

  // 计算字段强制 readonly
  const effectiveMode = field.type === 'computed' ? 'readonly' : mode;

  // editability='readonly' 时强制 readonly
  const finalMode: 'edit' | 'readonly' =
    effectiveMode === 'edit' &&
    permResult.editability !== 'editable' &&
    permResult.editability !== 'self'
      ? 'readonly'
      : effectiveMode;

  const Widget = FieldRegistry.get(field.type);

  const widgetProps: WidgetProps = {
    field,
    mode: finalMode,
    value: finalMode === 'readonly' ? permResult.adjustedValue : value,
    onChange,
    // v3.2：options 直接从 field.options.items（不级联）
    adjustedOptions: field.options,
    error,
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className={labelClassName}>
        {field.label}
        {finalMode === 'edit' && isFieldRequired(field) && (
          <span className="text-red-500 ml-1">*</span>
        )}
      </label>
      <Widget {...widgetProps} />
      {error && finalMode === 'edit' && (
        <span className="text-xs text-red-500">{error}</span>
      )}
      {field.helpText && finalMode === 'edit' && !error && (
        <span className="text-xs text-[var(--color-text-disabled)]">
          {field.helpText}
        </span>
      )}
    </div>
  );
};

function isFieldRequired(field: FieldLibrary): boolean {
  return field.validators.some((v) => v.type === 'required');
}

export default FieldRenderer;
