/**
 * label → code 转换工具（v3.2）
 *
 * 字段编辑弹窗里不再让用户填 code，
 * 改为：从 label 自动用 pinyin-pro 生成 snake_case，
 * 在已有 codes 中去重（如重复则追加短后缀）。
 *
 * 例：
 *   "民族" → "minzu"
 *   "已育" → "yiyu"
 *   "党员" → "dangyuan"
 *   （重复时）"民族" + 已存在 "minzu" → "minzu_2"
 */

import { pinyin } from 'pinyin-pro';

/**
 * 将中文 label 转为 snake_case code
 */
export function slugifyLabel(label: string): string {
  if (!label) return '';
  // 用 pinyin-pro 转为拼音串（去声调）
  let pinyinStr = pinyin(label, {
    toneType: 'none',
    separator: '',
    type: 'string',
  }).trim();

  // 把拼音中的空格 / 中文标点等转为下划线或删除
  pinyinStr = pinyinStr
    .replace(/[\s　]+/g, '_') // 空格
    .replace(/[^a-zA-Z0-9_]/g, '') // 删除非字母数字下划线
    .toLowerCase();

  // 多字拼音可能产生连续下划线，清理
  pinyinStr = pinyinStr.replace(/_+/g, '_').replace(/^_|_$/g, '');

  // 如果全是数字 / 空（极端情况，例如 label 是纯标点）
  if (!pinyinStr || /^\d+$/.test(pinyinStr)) {
    return `field_${Date.now().toString(36)}`;
  }

  // 必须在开头是字母（snake_case 约束）
  if (!/^[a-z]/.test(pinyinStr)) {
    pinyinStr = `f_${pinyinStr}`;
  }

  return pinyinStr;
}

/**
 * 在已有 codes 列表中找唯一 code（重复追加 _2, _3 ...）
 */
export function ensureUniqueCode(
  baseCode: string,
  existingCodes: string[]
): string {
  const set = new Set(existingCodes);
  if (!set.has(baseCode)) return baseCode;

  let i = 2;
  while (set.has(`${baseCode}_${i}`)) {
    i += 1;
  }
  return `${baseCode}_${i}`;
}
