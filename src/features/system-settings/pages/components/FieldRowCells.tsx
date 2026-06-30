/**
 * FieldRowCells (v3.3 重构)
 *
 * 抽出 FieldTableRow 中的所有 <td> 单元渲染逻辑，
 * 供 FieldTableRow（非拖拽）和 SortableFieldRow（拖拽）共用。
 *
 * 本身渲染 <tr> 内的 8 个单元格（不含 tr 包裹）：
 *  label | type | 入职表显示 | 必填 | 个人可见 | 操作
 */

import React, { useEffect, useRef, useState } from 'react';
import type { FieldLibrary, FieldType } from '../../types/field';
import { InlineSwitch } from './InlineSwitch';
import { showToast } from '@/components/ui/Toast';

export interface FieldRowCellsProps {
  field: FieldLibrary;
  onToggleProperty: (
    fieldId: string,
    prop: 'displayInProfile' | 'displayInOnboarding' | 'requiredInOnboarding' | 'displayInPersonalShow',
    value: boolean
  ) => Promise<void> | void;
  /** v3.7.3 切换字段在面试登记表的可见性（O 职级 或 M/P 职级） */
  onToggleInterviewVisibility: (
    fieldId: string,
    type: 'O' | 'MP',
    value: boolean
  ) => Promise<void> | void;
  onUpdateLabel: (fieldId: string, label: string) => Promise<void> | void;
  onEdit: (field: FieldLibrary) => void;
  /** 点击「停用」时触发（弹出二次确认） */
  onRequestDeactivate: (field: FieldLibrary) => void;
  /** 点击「启用」时直接触发（无需确认） */
  onToggleActive: (fieldId: string) => Promise<void> | void;
  /** 点击「删除」时触发（弹出二次确认，仅非核心字段） */
  onRequestDelete: (field: FieldLibrary) => void;
  /** 是否处于顺序调整模式（拖拽模式下开关不可点） */
  draggable?: boolean;
}

const typeLabels: Record<FieldType | string, string> = {
  text: '文本',
  textarea: '长文本',
  select: '选项',
  date: '时间',
  number: '数字',
  file: '上传',
  computed: '计算',
};

export const FieldRowCells: React.FC<FieldRowCellsProps> = ({
  field,
  onToggleProperty,
  onToggleInterviewVisibility,
  onUpdateLabel,
  onEdit,
  onRequestDeactivate,
  onToggleActive,
  onRequestDelete,
  draggable = false,
}) => {
  const [editingLabel, setEditingLabel] = useState(false);
  const [labelDraft, setLabelDraft] = useState(field.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingLabel && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingLabel]);

  const commitLabel = async () => {
    setEditingLabel(false);
    const trimmed = labelDraft.trim();
    if (!trimmed || trimmed === field.label) {
      setLabelDraft(field.label);
      return;
    }
    try {
      await onUpdateLabel(field.id, trimmed);
    } catch (err) {
      console.error('Update label failed:', err);
      setLabelDraft(field.label);
    }
  };

  const showField = field.isActive;

  return (
    <>
      {/* 字段名称 */}
      <td className="py-2.5 px-3 text-sm text-left" style={{ width: '18%' }}>
        {editingLabel ? (
          <input
            ref={inputRef}
            type="text"
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            onBlur={commitLabel}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitLabel();
              if (e.key === 'Escape') {
                setLabelDraft(field.label);
                setEditingLabel(false);
              }
            }}
            className="px-2 py-1 border rounded text-sm w-full"
          />
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <span
              onDoubleClick={() => setEditingLabel(true)}
              className="cursor-text hover:bg-blue-50 px-1 py-0.5 rounded"
              title="双击编辑"
            >
              {field.label}
            </span>
            {/* 自定义字段标识（仅用户通过「新增字段」创建的字段 · v3.7） */}
            {field.isCustom && (
              <span
                className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-purple-50 text-purple-600 border border-purple-200 flex-shrink-0"
                title="由「新增字段」创建的自定义字段（可停用+删除）"
              >
                自定义
              </span>
            )}
          </span>
        )}
      </td>

      {/* 类型 */}
      <td className="py-2.5 px-3 text-sm text-left" style={{ width: '7%' }}>
        {field.isSystem ? (
          <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-50 text-blue-600 border border-blue-200">
            系统
          </span>
        ) : (
          <span className="text-[var(--color-text-secondary)]">
            {typeLabels[field.type] ?? field.type}
          </span>
        )}
      </td>

      {/* 入职表显示 */}
      <td className="py-2.5 px-3 text-sm text-center" style={{ width: '10%' }}>
        <InlineSwitch
          checked={field.displayInOnboarding}
          onChange={(v) => onToggleProperty(field.id, 'displayInOnboarding', v)}
          ariaLabel="入职表显示"
        />
      </td>

      {/* 必填 - v3.7.3.1 解耦：开关始终可点，开启时自动联动「入职表显示」 */}
      <td className="py-2.5 px-3 text-sm text-center" style={{ width: '8%' }}>
        <InlineSwitch
          checked={field.requiredInOnboarding}
          // v3.7.3.1 移除 disabled 联动：必填开关始终可点
          // 当用户开启必填但「入职表显示」为 false 时，自动联动开启
          onChange={async (v) => {
            try {
              if (v && !field.displayInOnboarding) {
                // 用户开启必填，但入职表未显示 → 自动联动开启
                await onToggleProperty(field.id, 'displayInOnboarding', true);
                showToast(
                  `已自动开启「${field.label}」的入职表显示（必填需配合）`,
                  'info'
                );
              }
              await onToggleProperty(field.id, 'requiredInOnboarding', v);
            } catch (err) {
              showToast(
                err instanceof Error ? err.message : '操作失败',
                'error'
              );
            }
          }}
          ariaLabel="员工必填"
        />
      </td>

      {/* 个人可见 */}
      <td className="py-2.5 px-3 text-sm text-center" style={{ width: '10%' }}>
        <InlineSwitch
          checked={field.displayInPersonalShow}
          onChange={(v) => onToggleProperty(field.id, 'displayInPersonalShow', v)}
          ariaLabel="个人可见"
        />
      </td>

      {/* v3.7.3 面试-O 职级（普工/操作工）可见 */}
      <td className="py-2.5 px-2 text-sm text-center" style={{ width: '7%' }}>
        <InlineSwitch
          checked={field.interviewVisibleO ?? true}
          disabled={draggable}
          onChange={(v) => onToggleInterviewVisibility(field.id, 'O', v)}
          ariaLabel="面试-O 职级可见"
        />
      </td>

      {/* v3.7.3 面试-M/P 职级（管理岗/专业岗）可见 */}
      <td className="py-2.5 px-2 text-sm text-center" style={{ width: '7%' }}>
        <InlineSwitch
          checked={field.interviewVisibleMP ?? true}
          disabled={draggable}
          onChange={(v) => onToggleInterviewVisibility(field.id, 'MP', v)}
          ariaLabel="面试-M/P 职级可见"
        />
      </td>

      {/* 操作 */}
      <td className="py-2.5 px-3 text-sm text-left whitespace-nowrap" style={{ width: '20%', minWidth: 180 }}>
        <div className="flex items-center gap-2 flex-nowrap">
          <button
            type="button"
            onClick={() => onEdit(field)}
            disabled={!showField}
            title={!showField ? '已停用字段不可编辑，请先启用' : ''}
            className={
              showField
                ? 'text-blue-500 hover:text-blue-600 hover:underline cursor-pointer flex-shrink-0'
                : 'text-gray-300 cursor-not-allowed flex-shrink-0'
            }
          >
            编辑
          </button>
          {field.isSystem ? null : showField ? (
            <button
              type="button"
              onClick={() => onRequestDeactivate(field)}
              className="text-red-500 hover:text-red-600 hover:underline cursor-pointer flex-shrink-0"
            >
              停用
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleActive(field.id)}
              className="text-blue-500 hover:text-blue-600 hover:underline cursor-pointer flex-shrink-0"
            >
              启用
            </button>
          )}
          {/* 删除按钮：仅自定义（isCustom）+ 已停用字段可物理删除（v3.7）
              · 预置字段一律仅可停用，不显示删除
              · 启用中自定义字段先走「停用」流程，停用后才能删除 */}
          {field.isCustom && !showField && (
            <button
              type="button"
              onClick={() => onRequestDelete(field)}
              title="彻底删除该字段（含历史数据）"
              className="text-red-500 hover:text-red-600 hover:underline cursor-pointer flex-shrink-0"
            >
              删除
            </button>
          )}
        </div>
      </td>
    </>
  );
};
