/**
 * FieldEditModal 字段编辑弹窗（M3 · v3.2 简化版）
 *
 * v3.2 产品决策（用户确认）：
 * ① 取消【选项级联动】功能（PRD 决策④ 由「仅选项级联」改为「无联动」）
 * ② 新增选项不需要 value，value 自动 = label（用户实际只用中文）
 * ③ 字段 code 不用显示，弹窗中无 code 输入框
 *    - 创建字段：自动用 label 转拼音 + 已有 codes 去重
 *    - 编辑字段：code 不可改（与之前一致）
 *
 * 用户使用流程：
 *   用户在弹窗里只填 label / type / 分组 / helpText / 默认值
 *   如果是 select 类型：编辑选项（每个选项一行 label 输入）
 *   系统自动处理：code 生成 + 选项 value 自动
 */

import React, { useState, useEffect } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import type { FieldLibrary, FieldGroup, FieldType, FieldOptionItem } from '../../../types/field';
import { slugifyLabel, ensureUniqueCode } from '../../utils/slugify';

export interface FieldEditModalProps {
  open: boolean;
  field: FieldLibrary | null; // null = 新建
  groups: FieldGroup[];
  allFields: FieldLibrary[]; // 用于取已有 codes（新建时去重）
  onClose: () => void;
  onSubmit: (data: FieldLibrary) => Promise<unknown>;
  onDelete?: () => Promise<void>; // 仅编辑时可选
  /** v3.6: 锁定所属分组（新增字段预填当前组时不可改） */
  lockGroupId?: string;
}

const TYPE_OPTIONS: Array<{ value: FieldType; label: string }> = [
  { value: 'text', label: '文本' },
  { value: 'textarea', label: '长文本' },
  { value: 'select', label: '选项' },
  { value: 'date', label: '时间' },
  { value: 'number', label: '数字' },
  { value: 'file', label: '上传' },
  { value: 'computed', label: '计算（只读）' },
];

export const FieldEditModal: React.FC<FieldEditModalProps> = ({
  open,
  field,
  groups,
  allFields,
  onClose,
  onSubmit,
  onDelete,
  lockGroupId,
}) => {
  const isNew = !field;
  const [label, setLabel] = useState('');
  const [type, setType] = useState<FieldType>('text');
  const [groupId, setGroupId] = useState('');
  const [helpText, setHelpText] = useState('');
  const [defaultValue, setDefaultValue] = useState('');
  // v3.2 选项只有 label（value 自动 = label）
  const [optionLabels, setOptionLabels] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const isCore = field?.isSystem ?? false;
  const canDelete = !!field && !isCore && !submitting && !!onDelete;

  // 初始化表单
  useEffect(() => {
    if (!open) return;
    if (field) {
      setLabel(field.label);
      setType(field.type);
      setGroupId(field.groupId);
      setHelpText(field.helpText ?? '');
      setDefaultValue(
        field.defaultValue != null ? String(field.defaultValue) : ''
      );
      // 从已有的 items 提取 label（value = label，所以直接用 label）
      setOptionLabels(field.options?.items?.map((i) => i.label) ?? []);
    } else {
      // 新建
      setLabel('');
      setType('text');
      setGroupId(groups[0]?.id ?? '');
      setHelpText('');
      setDefaultValue('');
      setOptionLabels([]);
    }
    setError(null);
  }, [open, field, groups]);

  const handleDelete = async () => {
    if (!onDelete) return;
    setConfirmDeleteOpen(false);
    setSubmitting(true);
    try {
      await onDelete();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    // 校验
    if (!label.trim()) {
      setError('字段名称不能为空');
      return;
    }
    if (!groupId) {
      setError('请选择分组');
      return;
    }

    // 校验选项（仅 select 类型）· v3.2 简化：只校验 label 非空 + 不重复
    let parsedOptions: FieldLibrary['options'] | undefined;
    if (type === 'select') {
      const validLabels = optionLabels.map((l) => l.trim()).filter(Boolean);
      if (validLabels.length === 0) {
        setError('选项至少需要 1 项');
        return;
      }
      // label 唯一性（value = label，所以 label 不重复）
      const seen = new Set<string>();
      for (const l of validLabels) {
        if (seen.has(l)) {
          setError(`选项名称不可重复：${l}`);
          return;
        }
        seen.add(l);
      }
      // value 自动 = label
      parsedOptions = {
        items: validLabels.map((l) => ({ value: l, label: l })),
      };
    }

    // 自动生成 code（仅新建时）
    let finalCode = field?.code ?? '';
    if (isNew) {
      const baseCode = slugifyLabel(label.trim());
      if (!baseCode) {
        setError('无法从名称生成字段 code，请换个名称');
        return;
      }
      const existingCodes = allFields.map((f) => f.code);
      finalCode = ensureUniqueCode(baseCode, existingCodes);
    }

    setSubmitting(true);
    try {
      const finalData: FieldLibrary = {
        id: field?.id ?? 'temp-' + Date.now(),
        code: finalCode,
        label: label.trim(),
        type,
        groupId,
        sortOrder: field?.sortOrder ?? 999,
        displayInProfile: field?.displayInProfile ?? true,
        displayInOnboarding: field?.displayInOnboarding ?? false,
        requiredInOnboarding: field?.requiredInOnboarding ?? false,
        displayInPersonalShow: field?.displayInPersonalShow ?? false,
        isSystem: isCore,
        isActive: field?.isActive ?? true,
        validators: field?.validators ?? [],
        options: parsedOptions,
        defaultValue: defaultValue.trim() || undefined,
        helpText: helpText.trim() || undefined,
        createdAt: field?.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await onSubmit(finalData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !submitting && onClose()}
      title={isNew ? '新建字段' : `编辑字段：${field?.label}`}
      width={520}
      footer={
        <div className="flex justify-end items-center w-full gap-2">
          {canDelete && (
            <Button
              variant="ghost"
              onClick={() => setConfirmDeleteOpen(true)}
              disabled={submitting}
              className="text-red-500 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              删除字段
            </Button>
          )}
          <span className="flex-1" />
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? '保存中...' : '保存'}
          </Button>
        </div>
      }
    >
      {error && (
        <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* 显示名称 */}
        <div>
          <label className="block text-sm font-medium mb-1">
            字段名称 <span className="text-red-500">*</span>
          </label>
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="如：民族"
            maxLength={128}
            autoFocus
          />
          {isNew && label.trim() && (
            <p className="text-xs text-[var(--color-text-disabled)] mt-1">
              code 将自动生成为：
              <span className="ml-1 font-mono text-blue-600">
                {slugifyLabel(label.trim())}
              </span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* 字段类型 */}
          <div>
            <label className="block text-sm font-medium mb-1">字段类型</label>
            <Select
              value={type}
              onChange={(e) => setType(e.target.value as FieldType)}
              disabled={isCore && !isNew}
              options={TYPE_OPTIONS}
              className="w-full"
            />
            {isCore && !isNew && (
              <p className="text-xs text-amber-600 mt-1">
                核心字段 type 不可改
              </p>
            )}
          </div>
          {/* 所属分组 */}
          <div>
            <label className="block text-sm font-medium mb-1">
              所属分组
              {lockGroupId && (
                <span className="ml-2 text-xs text-[var(--color-text-disabled)] font-normal">
                  （v3.6: 由该分组的「新增字段」触发，锁定）
                </span>
              )}
            </label>
            <Select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              options={groups.map((g) => ({ value: g.id, label: g.label }))}
              disabled={!!lockGroupId}
              className="w-full"
            />
          </div>
        </div>

        {/* 帮助文案 */}
        <div>
          <label className="block text-sm font-medium mb-1">帮助文案</label>
          <Input
            value={helpText}
            onChange={(e) => setHelpText(e.target.value)}
            placeholder="如：身份证号以 18 位数字或 X 结尾"
            maxLength={512}
          />
        </div>

        {/* 默认值 */}
        <div>
          <label className="block text-sm font-medium mb-1">默认值</label>
          <Input
            value={defaultValue}
            onChange={(e) => setDefaultValue(e.target.value)}
            placeholder="可选"
          />
        </div>

        {/* 选项配置（仅 select 类型） · v3.2 简化：每个选项只有 label */}
        {type === 'select' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">
                选项
                <span className="text-xs text-[var(--color-text-disabled)] ml-2 font-normal">
                  选项名称即为存储值（value 与 label 相同）
                </span>
              </label>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setOptionLabels((prev) => [...prev, ''])}
              >
                <Plus className="w-3 h-3 mr-1" />
                新增选项
              </Button>
            </div>

            {optionLabels.length === 0 ? (
              <div className="text-center py-6 text-sm text-[var(--color-text-disabled)] border border-dashed border-[var(--color-border)] rounded">
                暂无选项，点击右上「新增选项」开始
              </div>
            ) : (
              <div className="space-y-1.5">
                {/* 表头 */}
                <div className="grid grid-cols-[40px_1fr_40px] gap-2 px-2 py-1 text-xs text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  <span>#</span>
                  <span>选项名称</span>
                  <span></span>
                </div>
                {optionLabels.map((opt, idx) => {
                  const dup =
                    opt.trim() &&
                    optionLabels.filter(
                      (o, i) => i !== idx && o.trim() === opt.trim()
                    ).length > 0;
                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-[40px_1fr_40px] gap-2 items-center"
                    >
                      <span className="text-xs text-[var(--color-text-disabled)] text-center">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...optionLabels];
                          next[idx] = e.target.value;
                          setOptionLabels(next);
                        }}
                        placeholder="如：群众"
                        className={`px-2 py-1.5 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          dup
                            ? 'border-red-400 bg-red-50'
                            : 'border-[var(--color-border)]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setOptionLabels(
                            optionLabels.filter((_, i) => i !== idx)
                          );
                        }}
                        className="p-1 text-[var(--color-text-disabled)] hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        title="删除此选项"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
                {(() => {
                  const seen = new Set<string>();
                  const dups: string[] = [];
                  optionLabels.forEach((o) => {
                    const t = o.trim();
                    if (!t) return;
                    if (seen.has(t)) dups.push(t);
                    seen.add(t);
                  });
                  return dups.length > 0 ? (
                    <p className="text-xs text-red-500 mt-1">
                      ⚠️ 重复：{Array.from(new Set(dups)).join('、')}
                    </p>
                  ) : null;
                })()}
              </div>
            )}
            <p className="text-xs text-[var(--color-text-disabled)] mt-2">
              提示：选项名称即存储 key（重复时系统检测提示；删除会清除数据库中的对应值）
            </p>
          </div>
        )}
      </div>

      {/* 删除字段二次确认 */}
      <ConfirmModal
        open={confirmDeleteOpen}
        title="删除字段"
        description={
          field ? (
            <div className="space-y-2">
              <p>
                确定要删除字段 <span className="font-semibold text-[var(--color-text-primary)]">「{field.label}」</span> 吗？
              </p>
              <p>已有数据中此字段的值会被清除（不可恢复），请确认后再操作。</p>
            </div>
          ) : null
        }
        confirmText="确认删除"
        cancelText="取消"
        danger
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </Modal>
  );
};
