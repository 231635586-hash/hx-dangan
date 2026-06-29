/**
 * 选项级联动工具（M2 引擎层）
 *
 * PRD 决策④：联动仅选项级联，不建独立规则引擎
 * 当 trigger_field 变化时，本字段的 options.items 自动过滤
 */

import type { FieldOptions, FieldOptionItem } from '../../types/field';

/**
 * 应用选项级联：返回过滤后的选项
 *
 * @param options 字段的 options（必须包含 cascade）
 * @param formValues 当前表单所有字段值（含 trigger_field 的值）
 * @returns 过滤后的 FieldOptions（cascade 保留供 Inspector 编辑）
 */
export function applyCascade(
  options: FieldOptions | undefined,
  formValues: Record<string, unknown> | undefined
): FieldOptions | undefined {
  if (!options?.cascade) return options;

  const { triggerField, rules } = options.cascade;
  const triggerValue = formValues?.[triggerField];

  // 找不到触发字段值时不应用级联（保持原样）
  if (triggerValue == null) return options;

  const matchedRule = rules.find((r) => r.when === triggerValue);
  if (!matchedRule) {
    // 不匹配的规则：返回空选项（避免出错选项被选）
    return { ...options, items: [] };
  }

  const filteredItems: FieldOptionItem[] = options.items.filter((item) =>
    matchedRule.visibleOptions.includes(item.value)
  );

  return { ...options, items: filteredItems };
}

/**
 * 获取级联可见选项的 value 集合（用于 select 的"我当前能看到什么"判断）
 */
export function getCascadedValues(
  options: FieldOptions | undefined,
  formValues: Record<string, unknown> | undefined
): string[] {
  const applied = applyCascade(options, formValues);
  return (applied?.items ?? []).map((i) => i.value);
}
