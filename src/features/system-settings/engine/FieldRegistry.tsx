/**
 * 字段类型注册表 + Widget 字典（M2 引擎层）
 *
 * v1.0.8 简化 7 种字段类型 → 7 个 Widget 组件
 *
 * 使用方式：
 *   const Widget = FieldRegistry.get(field.type);
 *   <Widget field={...} value={...} onChange={...} />
 */

import type { ComponentType } from 'react';
import type { FieldLibrary, FieldType } from '../types/field';
import { TextWidget } from './widgets/TextWidget';
import { TextareaWidget } from './widgets/TextareaWidget';
import { SelectWidget } from './widgets/SelectWidget';
import { DateWidget } from './widgets/DateWidget';
import { NumberWidget } from './widgets/NumberWidget';
import { FileWidget } from './widgets/FileWidget';
import { ComputedWidget } from './widgets/ComputedWidget';

/** 统一 Widget 接口 */
export interface WidgetProps {
  field: FieldLibrary;
  mode: 'edit' | 'readonly';
  value?: unknown;
  onChange?: (value: unknown) => void;
  /** 选项类字段的级联过滤后的 options */
  adjustedOptions?: FieldLibrary['options'];
  error?: string;
}

type WidgetMap = Record<FieldType, ComponentType<WidgetProps>>;

const widgets: WidgetMap = {
  text: TextWidget,
  textarea: TextareaWidget,
  select: SelectWidget,
  date: DateWidget,
  number: NumberWidget,
  file: FileWidget,
  computed: ComputedWidget,
};

export const FieldRegistry = {
  /**
   * 根据字段 type 获取对应 Widget 组件
   */
  get(type: FieldType): ComponentType<WidgetProps> {
    return widgets[type] ?? TextWidget;
  },

  /**
   * 获取所有支持的类型
   */
  list(): FieldType[] {
    return Object.keys(widgets) as FieldType[];
  },

  /**
   * 检查类型是否支持
   */
  has(type: FieldType): boolean {
    return type in widgets;
  },
};

export default FieldRegistry;
