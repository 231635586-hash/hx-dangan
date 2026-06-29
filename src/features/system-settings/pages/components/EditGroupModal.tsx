/**
 * EditGroupModal 编辑分组弹窗（v3.3.4）
 *
 * 取代原「双击 header 重命名」交互，改为：
 * - 点击 [✏️ 编辑分组] 按钮触发
 * - 弹窗输入新名称 + 取消/保存
 * - 预置分组在父级按钮处禁用,本弹窗只接收实际可编辑的组
 */

import React, { useState, useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { FieldGroup } from '../../../types/field';

export interface EditGroupModalProps {
  open: boolean;
  group: FieldGroup | null; // null = 不显示
  onClose: () => void;
  onSubmit: (newLabel: string) => Promise<void>;
}

export const EditGroupModal: React.FC<EditGroupModalProps> = ({
  open,
  group,
  onClose,
  onSubmit,
}) => {
  const [label, setLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 初始化
  useEffect(() => {
    if (open && group) {
      setLabel(group.label);
      setError(null);
    }
  }, [open, group]);

  const handleSubmit = async () => {
    if (!group) return;
    const trimmed = label.trim();
    if (!trimmed) {
      setError('分组名不能为空');
      return;
    }
    if (trimmed.length > 30) {
      setError('分组名最多 30 字');
      return;
    }
    if (trimmed === group.label) {
      // 没变化,直接关闭
      onClose();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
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
      title="编辑分组"
      width={420}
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

      <div className="space-y-3">
        <label className="block text-sm font-medium text-[var(--color-text-secondary)]">
          分组名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !submitting) handleSubmit();
            if (e.key === 'Escape' && !submitting) onClose();
          }}
          placeholder="新的分组名"
          maxLength={30}
          autoFocus
          className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error ? 'border-red-500' : 'border-[var(--color-border)]'
          }`}
        />
        <p className="text-xs text-[var(--color-text-disabled)]">
          提示：分组 code 由系统管理,重命名不影响数据存储
        </p>
      </div>
    </Modal>
  );
};
