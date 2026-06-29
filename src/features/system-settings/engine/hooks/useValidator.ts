/**
 * useValidator Hook（M2 引擎层）
 *
 * 监听 value + field.validators，实时返回校验结果
 */

import { useMemo } from 'react';
import type { FieldLibrary } from '../../types/field';
import { validateAll, type ValidationResult } from '../utils/validate';

export function useValidator(
  field: FieldLibrary,
  value: unknown
): ValidationResult {
  return useMemo(() => {
    return validateAll(value, field.validators, field.label);
  }, [field.validators, field.label, value]);
}
