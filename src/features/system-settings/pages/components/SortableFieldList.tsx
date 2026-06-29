/**
 * SortableFieldList（v3.3 拖拽版）
 *
 * 内层 SortableContext：某个分组内部的字段列表。
 * - 该分组进入「顺序调整」模式时（draggable=true），行内出现拖拽手把，字段可上下拖。
 * - 拖动时仅本地更新顺序（保存时才提交）。
 */

import React from 'react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import type { FieldLibrary } from '../../../types/field';
import { SortableFieldRow } from './SortableFieldRow';

export interface SortableFieldListProps {
  groupId: string;
  fields: FieldLibrary[];
  /** 该组是否进入拖动模式 */
  draggable: boolean;
  onToggleProperty: (
    fieldId: string,
    prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
    value: boolean
  ) => Promise<void> | void;
  onUpdateLabel: (fieldId: string, label: string) => Promise<void> | void;
  onEdit: (field: FieldLibrary) => void;
  onRequestDeactivate: (field: FieldLibrary) => void;
  onToggleActive: (fieldId: string) => Promise<void> | void;
  /** 排序结束回调（外层） */
  onSortEnd: (newOrder: string[]) => void;
}

export const SortableFieldList: React.FC<SortableFieldListProps> = (props) => {
  const {
    fields,
    draggable,
    onToggleProperty,
    onUpdateLabel,
    onEdit,
    onRequestDeactivate,
    onToggleActive,
    onSortEnd,
  } = props;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = fields.findIndex((f) => f.id === active.id);
    const newIndex = fields.findIndex((f) => f.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(fields.map((f) => f.id), oldIndex, newIndex);
    onSortEnd(next);
  };

  // 折叠时不渲染（父级已经判断）
  if (fields.length === 0) {
    return (
      <div className="px-4 py-6 text-center text-sm text-[var(--color-text-disabled)] border-t border-[var(--color-border)] bg-white rounded-b-lg">
        该分组暂无字段
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={fields.map((f) => f.id)}
        strategy={verticalListSortingStrategy}
      >
        <table className="w-full bg-white rounded-b-lg">
          <thead className="bg-gray-50 text-xs text-[var(--color-text-secondary)]">
            <tr>
              {draggable && <th className="py-2 px-2 w-8" />}
              <th className="py-2 px-3 text-left font-normal" style={{ width: '24%' }}>
                字段名称
              </th>
              <th className="py-2 px-3 text-left font-normal" style={{ width: '10%' }}>
                类型
              </th>
              <th className="py-2 px-3 text-center font-normal" style={{ width: '12%' }}>
                入职表显示
              </th>
              <th className="py-2 px-3 text-center font-normal" style={{ width: '10%' }}>
                必填
              </th>
              <th className="py-2 px-3 text-center font-normal" style={{ width: '12%' }}>
                个人可见
              </th>
              <th className="py-2 px-3 text-left font-normal" style={{ width: '14%' }}>
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field) => (
              <SortableFieldRow
                key={field.id}
                field={field}
                draggable={draggable}
                onToggleProperty={onToggleProperty}
                onUpdateLabel={onUpdateLabel}
                onEdit={onEdit}
                onRequestDeactivate={onRequestDeactivate}
                onToggleActive={onToggleActive}
              />
            ))}
          </tbody>
        </table>
      </SortableContext>
    </DndContext>
  );
};
