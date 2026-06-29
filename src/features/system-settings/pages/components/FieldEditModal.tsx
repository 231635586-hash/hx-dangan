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
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { FieldLibrary, FieldGroup, FieldType } from '../../../types/field';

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
  const [optionsText, setOptionsText] = useState('');
  const [cascadeTrigger, setCascadeTrigger] = useState<string>('');
  const [cascadeRulesText, setCascadeRulesText] = useState('');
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
      if (field.options?.items) {
        setOptionsText(
          field.options.items.map((i) => `${i.value}=${i.label}`).join('\n')
        );
      } else {
        setOptionsText('');
      }
      setCascadeTrigger(field.options?.cascade?.triggerField ?? '');
      if (field.options?.cascade?.rules) {
        setCascadeRulesText(
          field.options.cascade.rules
            .map((r) => `${JSON.stringify(r.when)} → [${r.visibleOptions.join(',')}]`)
            .join('\n')
        );
      } else {
        setCascadeRulesText('');
      }
    } else {
      // 新建
      setCode('');
      setLabel('');
      setType('text');
      setGroupId(groups[0]?.id ?? '');
      setHelpText('');
      setDefaultValue('');
      setOptionsText('');
      setCascadeTrigger('');
      setCascadeRulesText('');
    }
    setError(null);
  }, [open, field, groups]);

  const isCore = field?.isSystem ?? false;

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

    // 解析 options（仅 select 类型）
    let parsedOptions: FieldLibrary['options'] | undefined;
    if (type === 'select' && optionsText.trim()) {
      try {
        const items = optionsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [value, ...labelParts] = line.split('=');
            return { value: value.trim(), label: labelParts.join('=').trim() };
          })
          .filter((i) => i.value && i.label);
        if (items.length === 0) {
          setError('选项至少需要 1 项');
          return;
        }
        parsedOptions = { items };

        // 级联配置
        if (cascadeTrigger && cascadeRulesText.trim()) {
          try {
            const rules = cascadeRulesText
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
              .map((line) => {
                const match = line.match(/^(.+?)\s*→\s*\[(.+)\]$/);
                if (!match) throw new Error(`规则格式错误：${line}`);
                const when = JSON.parse(match[1].trim());
                const visibleOptions = match[2]
                  .split(',')
                  .map((v) => v.trim())
                  .filter(Boolean);
                return { when, visibleOptions };
              });
            parsedOptions.cascade = {
              triggerField: cascadeTrigger,
              rules,
            };
          } catch (err) {
            setError(`级联规则解析失败：${err instanceof Error ? err.message : '未知错误'}`);
            return;
          }
        }
      } catch (err) {
        setError(`选项解析失败：${err instanceof Error ? err.message : '未知错误'}`);
        return;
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

        {/* 选项配置（仅 select 类型） */}
        {type === 'select' && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">
                选项
                <span className="text-xs text-[var(--color-text-disabled)] ml-2 font-normal">
                  每行一个：value=label
                </span>
              </label>
              <textarea
                value={optionsText}
                onChange={(e) => setOptionsText(e.target.value)}
                rows={4}
                placeholder={
                  '例如：\nmass=群众\nleague=共青团员\nparty=党员'
                }
                className="w-full px-3 py-2 border border-[var(--color-border)] rounded text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center gap-2 mb-2">
                <label className="text-sm font-medium">选项级联动</label>
                <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded bg-blue-100 text-blue-700 border border-blue-200">
                  高级
                </span>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] mb-3">
                根据其他字段的值，过滤本字段可见的选项
              </p>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-medium mb-1 text-[var(--color-text-secondary)]">
                    触发字段（trigger_field）
                  </label>
                  <Select
                    value={cascadeTrigger}
                    onChange={(e) => setCascadeTrigger(e.target.value)}
                    options={[
                      { value: '', label: '（不使用级联）' },
                      ...triggerCandidates.map((f) => ({
                        value: f.code,
                        label: `${f.label}（${f.code}）`,
                      })),
                    ]}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-[var(--color-text-secondary)]">
                    规则（每行一条：when → [visible_options]）
                  </label>
                  <textarea
                    value={cascadeRulesText}
                    onChange={(e) => setCascadeRulesText(e.target.value)}
                    rows={3}
                    placeholder={
                      '例如：\ntrue → [party, probationary, league]\nfalse → [league, mass]'
                    }
                    className="w-full px-3 py-2 border border-[var(--color-border)] rounded text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
