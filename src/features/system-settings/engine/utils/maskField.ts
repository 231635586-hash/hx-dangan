/**
 * 字段值打码工具（M2 引擎层 · PermissionFilter 用）
 *
 * 三档打码：
 * - none: 原值
 * - middle: 中间打码（如 138****8888）
 * - full: 全部打码（如 ******）
 */

import type { FieldMaskType } from '../../types/field';

/**
 * 对字符串值进行打码
 */
export function maskValue(
  value: unknown,
  maskType: FieldMaskType | undefined
): unknown {
  if (value == null || value === '') return value;
  if (!maskType || maskType === 'none') return value;

  const str = String(value);

  if (maskType === 'full') {
    return '*'.repeat(Math.min(str.length, 8));
  }

  if (maskType === 'middle') {
    // 中间打码：保留前 3 + 后 4（如手机号）
    if (str.length <= 7) return '*'.repeat(str.length);
    const start = str.slice(0, 3);
    const end = str.slice(-4);
    const middleLen = str.length - 7;
    return `${start}${'*'.repeat(middleLen)}${end}`;
  }

  return value;
}
