import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface LoadingProps {
  /** 加载提示文字 */
  text?: string;
  /** 容器高度，默认 h-64 */
  className?: string;
  /** 模式：spin 转圈 / text 纯文字（默认）/ skeleton 骨架屏 */
  variant?: 'spin' | 'text' | 'skeleton';
  /** skeleton 模式下的子元素占位 */
  children?: ReactNode;
}

const sizeClass = 'h-64';

/**
 * 统一的加载占位组件。
 *
 * - variant=text:  仅居中文字（与现有 9+ 处 `<p>加载中...</p>` 等价）
 * - variant=spin:  居中转圈 + 可选文字
 * - variant=skeleton: 把 children 套上脉冲动画（用于详情页骨架）
 */
export function Loading({ text = '加载中...', className, variant = 'text', children }: LoadingProps) {
  if (variant === 'skeleton') {
    return <div className={cn('animate-pulse', className)}>{children}</div>;
  }

  if (variant === 'spin') {
    return (
      <div className={cn('flex items-center justify-center', sizeClass, className)}>
        <div className="flex flex-col items-center gap-2 text-[var(--color-text-secondary)]">
          <Loader2 className="w-6 h-6 animate-spin text-[var(--color-brand)]" />
          <span className="text-sm">{text}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center justify-center', sizeClass, className)}>
      <p className="text-[var(--color-text-secondary)]">{text}</p>
    </div>
  );
}
