/**
 * useFieldLinkage Hook（M2 引擎层）
 *
 * 应用选项级联：返回过滤后的 options
 */

import { useMemo } from 'react';
import type { FieldLibrary } from '../../types/field';
import { applyCascade } from '../utils/cascade';

export function useFieldLinkage(
  field: FieldLibrary,
  formValues: Record<string, unknown> | undefined
): FieldLibrary['options'] {
  return useMemo(() => {
    return applyCascade(field.options, formValues);
  }, [field.options, formValues]);
}
