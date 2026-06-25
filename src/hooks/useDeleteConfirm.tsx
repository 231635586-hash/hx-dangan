import { useState, useCallback } from 'react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/Toast';

interface ApiResponse {
  code: number;
  message?: string;
  data?: unknown;
}

interface UseDeleteConfirmOptions<T> {
  /** 删除 API；返回 code === 0 视为成功 */
  onDelete: (item: T) => Promise<ApiResponse> | ApiResponse;
  /** 取名称用于确认文案和 Toast */
  getName?: (item: T) => string;
  /** 删除成功后的回调（通常用于刷新列表） */
  onSuccess?: () => void;
  /** 文案前缀，默认"删除" */
  label?: string;
}

interface DeleteConfirmDialogProps<T> {
  target: T;
  open: boolean;
  label: string;
  getName: (item: T) => string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

function DeleteConfirmDialog<T>({
  target,
  open,
  label,
  getName,
  onClose,
  onConfirm,
}: DeleteConfirmDialogProps<T>) {
  const name = getName(target);
  const tip = label === '删除' ? '该操作不可恢复。' : '';
  return (
    <ConfirmModal
      open={open}
      title={`${label}确认`}
      description={`确定要${label}"${name}"吗？${tip}`}
      danger
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}

/**
 * 删除确认 Hook：把"confirm 弹窗 + 调 API + 成功/失败 Toast"三件套封装好。
 *
 * 用法：
 *   const { confirmDialog, ask } = useDeleteConfirm({
 *     onDelete: (item) => deleteDepartment(item.id),
 *     getName: (item) => item.name,
 *     onSuccess: refresh,
 *   });
 *   ...
 *   <Button onClick={() => ask(dept)}>删除</Button>
 *   {confirmDialog}
 */
export function useDeleteConfirm<T>({
  onDelete,
  getName = (item: T) => {
    const obj = item as unknown as Record<string, unknown> | null | undefined;
    return obj ? String(obj.name ?? '') : '';
  },
  onSuccess,
  label = '删除',
}: UseDeleteConfirmOptions<T>) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<T | null>(null);
  const { addToast } = useToast();

  const ask = useCallback((item: T) => {
    setTarget(item);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setTarget(null);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!target) return;
    const name = getName(target);
    const res = await onDelete(target);
    if (res.code === 0) {
      addToast(`"${name}"${label}成功`, 'success');
      onSuccess?.();
      close();
    } else {
      addToast(res.message || `${label}失败`, 'error');
    }
  }, [target, getName, onDelete, addToast, onSuccess, close, label]);

  const confirmDialog = target ? (
    <DeleteConfirmDialog<T>
      target={target}
      open={open}
      label={label}
      getName={getName}
      onClose={close}
      onConfirm={handleConfirm}
    />
  ) : null;

  return { confirmDialog, ask, close };
}
