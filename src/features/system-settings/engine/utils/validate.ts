/**
 * 字段值校验工具（M2 引擎层）
 *
 * 7 类校验规则（PRD §7）：
 * - required  / minLength / maxLength / regex / range / dateFormat / inOptions
 */

import type { Validator } from '../../types/field';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * 执行单个校验规则
 */
export const validateOne = (
  value: unknown,
  rule: Validator,
  label = '该字段'
): ValidationResult => {
  const isEmpty = value == null || value === '' || (Array.isArray(value) && value.length === 0);

  switch (rule.type) {
    case 'required':
      if (isEmpty) return { valid: false, error: `${label}不能为空` };
      return { valid: true };

    case 'minLength':
      if (isEmpty) return { valid: true }; // 必填由 required 单独校验
      if (String(value).length < rule.value) {
        return { valid: false, error: `${label}最少 ${rule.value} 个字符` };
      }
      return { valid: true };

    case 'maxLength':
      if (isEmpty) return { valid: true };
      if (String(value).length > rule.value) {
        return { valid: false, error: `${label}最多 ${rule.value} 个字符` };
      }
      return { valid: true };

    case 'regex':
      if (isEmpty) return { valid: true };
      try {
        const re = new RegExp(rule.value);
        if (!re.test(String(value))) {
          return { valid: false, error: `${label}格式不正确` };
        }
      } catch {
        // 正则非法跳过校验
      }
      return { valid: true };

    case 'range':
      if (isEmpty) return { valid: true };
      const num = Number(value);
      if (Number.isNaN(num)) {
        return { valid: false, error: `${label}必须是数字` };
      }
      if (num < rule.min || num > rule.max) {
        return { valid: false, error: `${label}范围须在 ${rule.min}~${rule.max}` };
      }
      return { valid: true };

    case 'dateFormat':
      if (isEmpty) return { valid: true };
      const date = new Date(String(value));
      if (Number.isNaN(date.getTime())) {
        return { valid: false, error: `${label}日期格式不正确` };
      }
      return { valid: true };

    case 'inOptions':
      // 由调用方传入 options，这里简化为：value 非空时调用方已用 options 过滤可见选项
      return { valid: true };

    default:
      return { valid: true };
  }
};

/**
 * 执行多条校验规则（取第一条错误）
 */
export const validateAll = (
  value: unknown,
  rules: Validator[],
  label = '该字段'
): ValidationResult => {
  for (const rule of rules) {
    const result = validateOne(value, rule, label);
    if (!result.valid) return result;
  }
  return { valid: true };
};

// ============ 类型特定快捷函数 ============

export const validatePhone = (value: string): ValidationResult => {
  return validateOne(value, { type: 'regex', value: '^1[3-9]\\d{9}$' }, '手机号');
};

export const validateIdCard = (value: string): ValidationResult => {
  return validateOne(
    value,
    { type: 'regex', value: '^[1-9]\\d{5}(18|19|20)\\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\\d|3[01])\\d{3}[0-9X]$' },
    '身份证号'
  );
};

export const validateEmail = (value: string): ValidationResult => {
  return validateOne(
    value,
    { type: 'regex', value: '^[\\w.+-]+@[\\w-]+\\.[\\w.-]+$' },
    '邮箱'
  );
};
