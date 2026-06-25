import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FilterBarProps {
  /** 任意筛选控件：SearchInput / Select / DateRange / 重置按钮等 */
  children: ReactNode;
  className?: string;
}

/**
 * 列表页统一的筛选条容器。
 *
 * 视觉规范：浅灰底（surface-bg）+ 底部 1px 边框 + 内边距 px-6 py-3。
 * 内部分两段：搜索区（w-[280px]/[320px]）+ 筛选区（flex 1 横向排列）。
 */
export function FilterBar({ children, className }: FilterBarProps) {
  return (
    <div
      className={cn(
        'px-6 py-3 border-b border-[var(--color-border)] bg-[var(--color-surface-bg)]',
        className
      )}
    >
      <div className="flex items-center gap-4 flex-wrap">{children}</div>
    </div>
  );
}

/**
 * 筛选条中的"标签 + 控件"组合单元。
 * 用法：<FilterField label="状态:"><Select ... /></FilterField>
 */
interface FilterFieldProps {
  label?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FilterField({ label, children, className }: FilterFieldProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {label && (
        <span className="text-sm text-[var(--color-text-secondary)] shrink-0">{label}</span>
      )}
      {children}
    </div>
  );
}
