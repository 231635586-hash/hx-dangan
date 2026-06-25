import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  /** 页面主标题 */
  title: string;
  /** 副标题/统计说明，例如 "共 100 条记录" */
  description?: ReactNode;
  /** 右侧操作按钮组 */
  extra?: ReactNode;
  /** 左侧额外元素（标签、徽章等），位于 title 之后 */
  prefix?: ReactNode;
  className?: string;
}

/**
 * 列表页/详情页统一头部：标题 + 描述 + 右侧操作区。
 *
 * 视觉规范：白色卡片底 + 底部 1px 边框 + 内边距 px-6 py-4。
 */
export function PageHeader({ title, description, extra, prefix, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface-card)]',
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="text-lg font-semibold text-[var(--color-text-primary)] truncate">{title}</h1>
        {prefix}
        {description && (
          <span className="text-sm text-[var(--color-text-secondary)] truncate">
            {description}
          </span>
        )}
      </div>
      {extra && <div className="flex items-center gap-3 flex-shrink-0">{extra}</div>}
    </div>
  );
}
