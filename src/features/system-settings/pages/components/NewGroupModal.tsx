/**
 * NewGroupModal 新增分组弹窗（M3）
 */

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export interface NewGroupModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (label: string) => Promise<unknown>;
}

export const NewGroupModal: React.FC<NewGroupModalProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const [label, setLabel] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const trimmed = label.trim();
    if (!trimmed) {
      setError('分组名不能为空');
      return;
    }
    if (trimmed.length > 30) {
      setError('分组名最多 30 字');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      setLabel('');
      setError(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setLabel('');
      setError(null);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="新建分组"
      width={420}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            取消
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !label.trim()}>
            {submitting ? '创建中...' : '确定'}
          </Button>
        </div>
      }
    >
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
          }}
          placeholder="如：绩效记录"
          maxLength={30}
          className={`w-full px-3 py-2 border rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error ? 'border-red-500' : 'border-[var(--color-border)]'
          }`}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        <p className="text-xs text-[var(--color-text-disabled)]">
          提示：code 将由系统从 label 自动生成（snake_case），创建后不可改
        </p>
      </div>
    </Modal>
  );
};
