import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode, ReactElement } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

// —— 全局派发层：让 showToast() 在没有 Provider 上下文时也能通过订阅者队列发送 ——
type Listener = (toast: Omit<Toast, 'id'>) => void;
const listeners = new Set<Listener>();
let pushDirect: ((message: string, type: ToastType) => void) | null = null;

export function showToast(message: string, type: ToastType = 'info') {
  // 优先：当前有 Provider，走 Context 派发
  if (pushDirect) {
    pushDirect(message, type);
    return;
  }
  // 兜底：通知所有监听者（一般用于 Provider 还未挂载时的早期调用）
  listeners.forEach((fn) => fn({ message, type }));
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const addToast = useCallback((message: string, type: ToastType = 'info') => {
    idRef.current += 1;
    const id = `toast-${idRef.current}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 注册 Context 派发 + 订阅兜底
  useEffect(() => {
    pushDirect = (message, type) => {
      idRef.current += 1;
      const id = `toast-${idRef.current}`;
      setToasts((prev) => [...prev, { id, message, type }]);
    };
    const fallback: Listener = ({ message, type }) => {
      idRef.current += 1;
      const id = `toast-${idRef.current}`;
      setToasts((prev) => [...prev, { id, message, type }]);
    };
    listeners.add(fallback);
    return () => {
      if (pushDirect) pushDirect = null;
      listeners.delete(fallback);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToastContext() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    // 兜底：在没有 Provider 的子树中调用时返回空操作，避免崩溃
    return {
      toasts: [],
      addToast: () => undefined,
      removeToast: () => undefined,
    } satisfies ToastContextValue;
  }
  return ctx;
}

const iconMap: Record<ToastType, ReactElement> = {
  success: <CheckCircle className="w-5 h-5 text-[var(--color-status-success)]" />,
  error: <AlertCircle className="w-5 h-5 text-[var(--color-status-danger)]" />,
  info: <Info className="w-5 h-5 text-[var(--color-status-info)]" />,
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onRemove, 3000);
    return () => clearTimeout(timer);
  }, [onRemove]);

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-lg shadow-[var(--shadow-dropdown)] animate-toast-in"
    >
      {iconMap[toast.type]}
      <span className="text-sm text-[var(--color-text-primary)] flex-1">{toast.message}</span>
      <button
        onClick={onRemove}
        className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

/**
 * 全局 Toast 容器，请在 App 顶层挂载一份
 */
export function GlobalToastContainer() {
  const { toasts, removeToast } = useToastContext();
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}
