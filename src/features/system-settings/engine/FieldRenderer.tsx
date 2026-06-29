/**
 * FieldRenderer 核心组件（M2 引擎层）
 *
 * 调度顺序：
 * 1. 权限过滤（usePermissionFilter）→ 字段是否可见 / 是否打码 / 是否可编辑
 * 2. 选项级联（useFieldLinkage）→ 当 trigger_field 变化时过滤本字段 options
 * 3. 校验（useValidator）→ 实时校验当前值
 * 4. Widget 渲染（FieldRegistry.get(type)）
 *
 * 用法：
 *   <FieldRenderer
 *     field={field}
 *     mode="edit"
 *     value={profile[field.code]}
 *     onChange={(v) => update(field.code, v)}
 *     userRole="hr_admin"
 *     formValues={profile}
 *   />
 */

import React from 'react';
import type { FieldLibrary, RoleKey } from '../types/field';
import { FieldRegistry, type WidgetProps } from './FieldRegistry';
import { usePermissionFilter } from './hooks/usePermissionFilter';
import { useFieldLinkage } from './hooks/useFieldLinkage';
import { useValidator } from './hooks/useValidator';

export interface FieldRendererProps {
  field: FieldLibrary;
  mode: 'edit' | 'readonly';
  value?: unknown;
  onChange?: (value: unknown) => void;
  userRole: RoleKey;
  formValues?: Record<string, unknown>;
  selfOwn?: boolean;
  error?: string; // 外部传入的错误（如表单级校验失败）
  labelClassName?: string;
  className?: string;
}

export const FieldRenderer: React.FC<FieldRendererProps> = ({
  field,
  mode,
  value,
  onChange,
  userRole,
  formValues,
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

  // 2. 选项级联
  const adjustedOptions = useFieldLinkage(field, formValues);

  // 3. 校验
  const validation = useValidator(field, value);
  const error = externalError ?? validation.error;

  // 4. 渲染
  // 计算字段强制 readonly
  const effectiveMode = field.type === 'computed' ? 'readonly' : mode;

  // editability='readonly' 时强制 mode 为 readonly（除非用户传入 edit override）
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
    adjustedOptions,
    error,
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label className={labelClassName}>
        {field.label}
        {/* 必填字段红星（仅 edit 模式） */}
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

/**
 * 是否必填（v1.0.8：检查 validators 数组中是否有 required）
 */
function isFieldRequired(field: FieldLibrary): boolean {
  return field.validators.some((v) => v.type === 'required');
}

export default FieldRenderer;
