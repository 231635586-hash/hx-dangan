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
import { Plus, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { FieldLibrary, FieldGroup, FieldType } from '../../types/field';
import { slugifyLabel, ensureUniqueCode } from '../../utils/slugify';

export interface FieldEditModalProps {
  open: boolean;
  field: FieldLibrary | null; // null = 新建
  groups: FieldGroup[];
  allFields: FieldLibrary[]; // 用于取已有 codes（新建时去重）
  onClose: () => void;
  onSubmit: (data: FieldLibrary) => Promise<unknown>;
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
  // v3.7.3 面试登记表可见性（默认值见 presets.ts INTERVIEW_DEFAULT_VISIBILITY）
  const [interviewVisibleO, setInterviewVisibleO] = useState(true);
  const [interviewVisibleMP, setInterviewVisibleMP] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCore = field?.isSystem ?? false;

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
      // v3.7.3 面试登记表可见性（编辑时保留原值；undefined 时按默认 true）
      setInterviewVisibleO(field.interviewVisibleO ?? true);
      setInterviewVisibleMP(field.interviewVisibleMP ?? true);
    } else {
      // 新建
      setLabel('');
      setType('text');
      setGroupId(groups[0]?.id ?? '');
      setHelpText('');
      setDefaultValue('');
      setOptionLabels([]);
      // v3.7.3 新建字段默认 O 和 M/P 都可见（HR 可在弹窗中关闭）
      setInterviewVisibleO(true);
      setInterviewVisibleMP(true);
    }
    setError(null);
  }, [open, field, groups]);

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
        // v3.7.3 面试登记表可见性（来自弹窗 state）
        interviewVisibleO,
        interviewVisibleMP,
        isSystem: isCore,
        // v3.7 修复：保留 isCustom 标志
        //  · 新建（openNewFieldInGroup 触发）：stub.isCustom=true → ?? true
        //  · 编辑现有字段：保留原值（true=自定义，false/undefined=预置）
        isCustom: field?.isCustom ?? true,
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
            <label className="block text-sm font-medium mb-1">所属分组</label>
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

        {/* v3.7.3 面试登记表可见性（O 职级 + M/P 职级） */}
        <div>
          <label className="block text-sm font-medium mb-2">
            面试登记表可见性
            <span className="text-xs text-[var(--color-text-disabled)] ml-2 font-normal">
              控制此字段是否出现在候选人面试登记表
            </span>
          </label>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={interviewVisibleO}
                onChange={(e) => setInterviewVisibleO(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm">
                <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-purple-50 text-purple-600 border border-purple-200 mr-1">
                  O
                </span>
                用于 O 职级（普工/操作工）面试登记
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={interviewVisibleMP}
                onChange={(e) => setInterviewVisibleMP(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm">
                <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-pink-50 text-pink-600 border border-pink-200 mr-1">
                  M/P
                </span>
                用于 M/P 职级（管理岗/专业岗）面试登记
              </span>
            </label>
          </div>
        </div>
      </div>
    </Modal>
  );
};
