import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useToast } from './Toast';

interface ConfirmModalProps {
  open: boolean;
  title?: string;
  description?: React.ReactNode;
  /** 确认按钮文案，默认"确定" */
  confirmText?: string;
  /** 取消按钮文案，默认"取消" */
  cancelText?: string;
  /** 危险操作（删除等）会用 danger 红色按钮 */
  danger?: boolean;
  /** 异步 onConfirm 返回 Promise；抛错则保持弹窗 */
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
  /** loading 态受控（可选） */
  loading?: boolean;
}

/**
 * 通用确认弹窗（替代 window.confirm）。
 *
 * 用法：
 *   <ConfirmModal
 *     open={open}
 *     title="删除部门"
 *     description={`确定要删除部门"${name}"吗？`}
 *     danger
 *     onClose={() => setOpen(false)}
 *     onConfirm={async () => { await api.delete(); setOpen(false); }}
 *   />
 */
export function ConfirmModal({
  open,
  title = '确认操作',
  description,
  confirmText = '确定',
  cancelText = '取消',
  danger = false,
  onConfirm,
  onClose,
  loading: controlledLoading,
}: ConfirmModalProps) {
  const [internalLoading, setInternalLoading] = useState(false);
  const { addToast } = useToast();
  const loading = controlledLoading ?? internalLoading;

  const handleConfirm = async () => {
    try {
      setInternalLoading(true);
      await onConfirm();
      // onClose 由调用方在 onConfirm 内完成；这里不强制关闭以便失败时保持弹窗
    } catch (err) {
      addToast(err instanceof Error ? err.message : '操作失败', 'error');
    } finally {
      setInternalLoading(false);
    }
  };

  return (
    <Modal open={open} title={title} onClose={onClose} size="sm">
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              danger
                ? 'bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger)]'
                : 'bg-[var(--color-brand-light)] text-[var(--color-brand)]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1 pt-1.5 text-sm text-[var(--color-text-primary)]">
            {description}
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={handleConfirm}
            loading={loading}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
