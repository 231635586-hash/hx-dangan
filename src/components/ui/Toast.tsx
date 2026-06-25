/**
 * Toast 组件（兼容层）
 * 真实实现在 ./ToastContext.tsx；本文件仅做向后兼容 re-export。
 *
 * 升级说明：
 * 1. 全局只需在 App 顶层挂一份 <GlobalToastContainer />，旧页面里的 <ToastContainer ... /> 可保留也可删除
 * 2. showToast() 改为走 Context 派发（保证 <ToastProvider> 包裹了调用方）
 * 3. useToast() 兼容返回旧形状 { toasts, addToast, removeToast }
 */
export {
  ToastProvider,
  useToastContext as useToast,
  GlobalToastContainer,
  showToast,
  type Toast,
  type ToastType,
} from './ToastContext';

import { GlobalToastContainer } from './ToastContext';

/**
 * 兼容层：旧代码可继续传 toasts/onRemove props，本组件实际不渲染（由 GlobalToastContainer 统一负责）。
 */
export function ToastContainer(_props?: {
  toasts?: unknown;
  onRemove?: (id: string) => void;
}) {
  return <GlobalToastContainer />;
}
