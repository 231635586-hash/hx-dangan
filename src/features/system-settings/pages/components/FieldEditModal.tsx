/**
 * FieldEditModal 字段编辑弹窗（M3）
 *
 * 用于编辑字段的：
 * - code（新建时可改，已有核心字段锁定）
 * - label
 * - type
 * - 分组
 * - 默认值
 * - 帮助文案
 * - 选项（仅 select 类型）
 *   含级联配置：trigger_field + rules
 * - 校验规则
 */

import React, { useState, useEffect } from 'react';
import { Plus, X, Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { FieldLibrary, FieldGroup, FieldType, FieldOptionItem, FieldOptionCascade } from '../../../types/field';

export interface FieldEditModalProps {
  open: boolean;
  field: FieldLibrary | null; // null = 新建
  groups: FieldGroup[];
  allFields: FieldLibrary[]; // 用于配置级联的 trigger_field
  onClose: () => void;
  onSubmit: (data: FieldLibrary) => Promise<unknown>;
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

/**
 * 选项级联动模板快捷（v3.1）
 * 用户选 trigger_field 后，一键应用常用规则，无需手填 JSON
 */
const cascadeTemplates: Array<{
  id: string;
  name: string;
  triggerField: string;
  rules: FieldOptionCascade['rules'];
}> = [
  {
    id: 'party-member-cascade',
    name: '「党员/非党员」联动',
    triggerField: 'is_party_member',
    rules: [
      { when: true, visibleOptions: ['party_member', 'probationary', 'league_member', 'democratic'] },
      { when: false, visibleOptions: ['league_member', 'mass'] },
    ],
  },
  {
    id: 'foreign-cascade',
    name: '「外籍/中国籍」联动',
    triggerField: 'is_foreign',
    rules: [
      { when: true, visibleOptions: ['foreign_1', 'foreign_2'] },
      { when: false, visibleOptions: ['mainland', 'hk', 'macau', 'taiwan'] },
    ],
  },
  {
    id: 'marital-cascade',
    name: '「已婚 / 未婚」联动',
    triggerField: 'marital_status',
    rules: [
      { when: 'married', visibleOptions: ['married'] },
      { when: 'single', visibleOptions: [] },
    ],
  },
];

export const FieldEditModal: React.FC<FieldEditModalProps> = ({
  open,
  field,
  groups,
  allFields,
  onClose,
  onSubmit,
}) => {
  const isNew = !field;
  const [code, setCode] = useState('');
  const [label, setLabel] = useState('');
  const [type, setType] = useState<FieldType>('text');
  const [groupId, setGroupId] = useState('');
  const [helpText, setHelpText] = useState('');
  const [defaultValue, setDefaultValue] = useState('');
  // v3.1 改造：选项从 textarea 改为数组，结构化编辑
  const [options, setOptions] = useState<FieldOptionItem[]>([]);
  // v3.1 改造：级联折叠默认收起，提供模板快捷
  const [cascadeEnabled, setCascadeEnabled] = useState(false);
  const [cascadeTrigger, setCascadeTrigger] = useState<string>('');
  const [cascadeRules, setCascadeRules] = useState<FieldOptionCascade['rules']>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 初始化表单
  useEffect(() => {
    if (!open) return;
    if (field) {
      setCode(field.code);
      setLabel(field.label);
      setType(field.type);
      setGroupId(field.groupId);
      setHelpText(field.helpText ?? '');
      setDefaultValue(
        field.defaultValue != null ? String(field.defaultValue) : ''
      );
      setOptions(field.options?.items ?? []);
      const cascade = field.options?.cascade;
      setCascadeEnabled(!!cascade);
      setCascadeTrigger(cascade?.triggerField ?? '');
      setCascadeRules(cascade?.rules ?? []);
    } else {
      // 新建
      setCode('');
      setLabel('');
      setType('text');
      setGroupId(groups[0]?.id ?? '');
      setHelpText('');
      setDefaultValue('');
      setOptions([]);
      setCascadeEnabled(false);
      setCascadeTrigger('');
      setCascadeRules([]);
    }
    setError(null);
  }, [open, field, groups]);

  const isCore = field?.isSystem ?? false;

  // 选项 value 重复检测（用于顶部警告条）
  const dupValues = (() => {
    const seen = new Set<string>();
    const dups = new Set<string>();
    options.forEach((o) => {
      const v = o.value.trim();
      if (!v) return;
      if (seen.has(v)) dups.add(v);
      seen.add(v);
    });
    return Array.from(dups);
  })();

  const dupValueHint =
    dupValues.length > 0 ? (
      <p className="text-xs text-red-500 mt-1">
        ⚠️ 重复的 value：{dupValues.join('、')}（value 不可重复）
      </p>
    ) : null;

  const handleSubmit = async () => {
    // 校验
    if (!code.trim()) {
      setError('字段 code 不能为空');
      return;
    }
    if (!label.trim()) {
      setError('字段 label 不能为空');
      return;
    }
    if (!groupId) {
      setError('请选择分组');
      return;
    }
    // 校验 code 格式
    if (!/^[a-z][a-z0-9_]*$/.test(code)) {
      setError('字段 code 只能包含小写字母、数字、下划线，且以字母开头');
      return;
    }

    // 解析 options（仅 select 类型）· v3.1 直接从数组构建
    let parsedOptions: FieldLibrary['options'] | undefined;
    if (type === 'select') {
      const validOptions = options.filter(
        (o) => o.value.trim() && o.label.trim()
      );
      if (validOptions.length === 0) {
        setError('选项至少需要 1 项（value 与 label 都必填）');
        return;
      }
      // value 唯一性校验
      const seen = new Set<string>();
      for (const o of validOptions) {
        if (seen.has(o.value)) {
          setError(`选项 value 不可重复：${o.value}`);
          return;
        }
        seen.add(o.value);
      }
      parsedOptions = { items: validOptions };

      // 级联配置（仅在启用级联时尝试）
      if (cascadeEnabled) {
        if (!cascadeTrigger) {
          setError('请选择触发字段（trigger_field）');
          return;
        }
        if (cascadeRules.length === 0) {
          setError('请添加至少 1 条级联规则');
          return;
        }
        parsedOptions.cascade = {
          triggerField: cascadeTrigger,
          rules: cascadeRules,
        };
      }
    }

    setSubmitting(true);
    try {
      const finalData: FieldLibrary = {
        id: field?.id ?? 'temp-' + Date.now(),
        code: code.trim(),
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

  // 可作为 trigger_field 的字段（其他 select 类字段）
  const triggerCandidates = allFields.filter(
    (f) => f.type === 'select' && f.id !== field?.id
  );

  return (
    <Modal
      open={open}
      onClose={() => !submitting && onClose()}
      title={isNew ? '新建字段' : `编辑字段：${field?.label}`}
      width={560}
      footer={
        <div className="flex justify-end gap-2">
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
        {/* 基础信息 */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">字段 code</label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="snake_case，如 nationality"
              disabled={isCore && !isNew}
            />
            <p className="text-xs text-[var(--color-text-disabled)] mt-1">
              snake_case，创建后不可改
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">显示名称</label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="如 民族"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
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
          <div>
            <label className="block text-sm font-medium mb-1">所属分组</label>
            <Select
              value={groupId}
              onChange={(e) => setGroupId(e.target.value)}
              options={groups.map((g) => ({ value: g.id, label: g.label }))}
              className="w-full"
            />
          </div>
        </div>

        {/* 帮助文案与默认值 */}
        <div>
          <label className="block text-sm font-medium mb-1">帮助文案</label>
          <Input
            value={helpText}
            onChange={(e) => setHelpText(e.target.value)}
            placeholder="如：身份证号以 18 位数字或 X 结尾"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">默认值</label>
          <Input
            value={defaultValue}
            onChange={(e) => setDefaultValue(e.target.value)}
            placeholder="可选"
          />
        </div>

        {/* 选项配置（仅 select 类型）· v3.1 行内表格 UI */}
        {type === 'select' && (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">
                  选项
                  <span className="text-xs text-[var(--color-text-disabled)] ml-2 font-normal">
                    value（后端存储值，不可重复）· label（界面显示文本）
                  </span>
                </label>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setOptions((prev) => [
                      ...prev,
                      { value: '', label: '' },
                    ])
                  }
                >
                  <Plus className="w-3 h-3 mr-1" />
                  新增选项
                </Button>
              </div>

              {/* 表头 */}
              <div className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 px-2 py-1 text-xs text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                <span>#</span>
                <span>value</span>
                <span>label（显示文本）</span>
                <span></span>
              </div>

              {/* 选项行 */}
              <div className="space-y-1.5 mt-2">
                {options.length === 0 ? (
                  <div className="text-center py-6 text-sm text-[var(--color-text-disabled)] border border-dashed border-[var(--color-border)] rounded">
                    暂无选项，点击右上「新增选项」开始
                  </div>
                ) : (
                  options.map((opt, idx) => {
                    const dupValue = opt.value.trim() &&
                      options.filter((o, i) => i !== idx && o.value === opt.value).length > 0;
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 items-center"
                      >
                        <span className="text-xs text-[var(--color-text-disabled)] text-center">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={opt.value}
                          onChange={(e) => {
                            const next = [...options];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setOptions(next);
                          }}
                          placeholder="如：party"
                          className={`px-2 py-1.5 border rounded text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            dupValue
                              ? 'border-red-400 bg-red-50'
                              : 'border-[var(--color-border)]'
                          }`}
                        />
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => {
                            const next = [...options];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setOptions(next);
                          }}
                          placeholder="如：党员"
                          className="px-2 py-1.5 border border-[var(--color-border)] rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = options.filter((_, i) => i !== idx);
                            setOptions(next);
                          }}
                          className="p-1 text-[var(--color-text-disabled)] hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                          title="删除此选项"
                          aria-label="删除选项"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )}
                {dupValueHint}
              </div>

              <p className="text-xs text-[var(--color-text-disabled)] mt-2">
                提示：value 一旦保存不可修改（数据存储依赖），label 可随时修改
              </p>
            </div>

            {/* 选项级联动 · v3.1 默认折叠 + 模板快捷 */}
            <details className="border-t pt-4 group">
              <summary className="cursor-pointer text-sm font-medium flex items-center gap-2 select-none">
                <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-100 text-blue-700 border border-blue-200">
                  高级
                </span>
                选项级联动
                <span className="text-xs text-[var(--color-text-disabled)] font-normal">
                  （默认收起，根据其他字段值过滤本字段选项）
                </span>
              </summary>

              <div className="mt-3 space-y-3 pl-3 border-l-2 border-blue-100">
                {/* 启用开关 */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cascadeEnabled}
                    onChange={(e) => setCascadeEnabled(e.target.checked)}
                    className="w-4 h-4 accent-blue-500"
                  />
                  <span className="text-sm">启用本字段的选项级联动</span>
                </label>

                {cascadeEnabled && (
                  <>
                    {/* 触发字段选择 */}
                    <div>
                      <label className="block text-xs font-medium mb-1 text-[var(--color-text-secondary)]">
                        触发字段（trigger_field）
                      </label>
                      <Select
                        value={cascadeTrigger}
                        onChange={(e) => {
                          setCascadeTrigger(e.target.value);
                          setCascadeRules([]); // 切换 trigger 后清空规则
                        }}
                        options={[
                          { value: '', label: '请选择字段...' },
                          ...triggerCandidates.map((f) => ({
                            value: f.code,
                            label: `${f.label}（${f.code}）`,
                          })),
                        ]}
                        className="w-full"
                      />
                    </div>

                    {/* 模板快捷 */}
                    {cascadeTrigger && (
                      <div>
                        <div className="flex items-center gap-1.5 mb-2">
                          <Sparkles className="w-3 h-3 text-blue-500" />
                          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                            一键应用模板
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {cascadeTemplates
                            .filter((tpl) => tpl.triggerField === cascadeTrigger)
                            .map((tpl) => (
                              <button
                                key={tpl.id}
                                type="button"
                                onClick={() => {
                                  setCascadeRules(tpl.rules);
                                }}
                                className="px-2 py-1 text-xs bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 transition-colors"
                              >
                                {tpl.name}
                              </button>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* 规则可视化编辑 */}
                    {cascadeTrigger && (
                      <div>
                        <label className="block text-xs font-medium mb-2 text-[var(--color-text-secondary)]">
                          联动规则
                          <span className="text-xs text-[var(--color-text-disabled)] ml-2 font-normal">
                            当触发字段值 = when 时，显示以下选项
                          </span>
                        </label>
                        {cascadeRules.length === 0 && (
                          <div className="text-center py-4 text-sm text-[var(--color-text-disabled)] border border-dashed border-[var(--color-border)] rounded mb-2">
                            暂无规则，点击上方模板或下方「+ 新增规则」
                          </div>
                        )}
                        <div className="space-y-2">
                          {cascadeRules.map((rule, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 p-2 bg-gray-50 rounded border border-[var(--color-border)]"
                            >
                              <span className="text-xs px-2 py-1 bg-white border border-[var(--color-border)] rounded">
                                当 =
                              </span>
                              <input
                                type="text"
                                value={JSON.stringify(rule.when)}
                                onChange={(e) => {
                                  try {
                                    const next = [...cascadeRules];
                                    next[idx] = {
                                      ...next[idx],
                                      when: JSON.parse(e.target.value || 'null'),
                                    };
                                    setCascadeRules(next);
                                  } catch {
                                    /* ignore parse error until valid */
                                  }
                                }}
                                placeholder='如：true 或 "male"'
                                className="flex-1 px-2 py-1 border border-[var(--color-border)] rounded text-sm font-mono"
                              />
                              <span className="text-xs px-2 py-1 bg-white border border-[var(--color-border)] rounded">
                                显示
                              </span>
                              <input
                                type="text"
                                value={rule.visibleOptions.join(',')}
                                onChange={(e) => {
                                  const arr = e.target.value
                                    .split(',')
                                    .map((v) => v.trim())
                                    .filter(Boolean);
                                  const next = [...cascadeRules];
                                  next[idx] = {
                                    ...next[idx],
                                    visibleOptions: arr,
                                  };
                                  setCascadeRules(next);
                                }}
                                placeholder="party,league"
                                className="flex-1 px-2 py-1 border border-[var(--color-border)] rounded text-sm font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setCascadeRules(cascadeRules.filter((_, i) => i !== idx));
                                }}
                                className="p-1 text-[var(--color-text-disabled)] hover:text-red-500 hover:bg-red-50 rounded"
                                title="删除规则"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCascadeRules([
                              ...cascadeRules,
                              { when: true, visibleOptions: [] },
                            ]);
                          }}
                          className="mt-2 px-3 py-1 text-xs border border-[var(--color-border)] rounded hover:bg-gray-50"
                        >
                          <Plus className="w-3 h-3 inline mr-1" />
                          新增规则
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </details>
          </div>
        )}
      </div>
    </Modal>
  );
};
