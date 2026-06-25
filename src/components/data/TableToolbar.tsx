import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

export interface TableToolbarAction {
  key: string;
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  /** 默认为 secondary */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** 按钮尺寸，默认 md */
  size?: 'sm' | 'md' | 'lg';
  /** 是否禁用 */
  disabled?: boolean;
}

interface TableToolbarProps {
  actions: TableToolbarAction[];
  className?: string;
}

/**
 * 列表页统一操作栏：刷新 / 导入 / 导出 / 新增 4 类操作的标准化容器。
 *
 * 用法：
 *   <TableToolbar actions={[
 *     { key: 'refresh', label: '刷新', icon: <RefreshCw />, onClick: load },
 *     { key: 'add', label: '新增', icon: <Plus />, onClick: handleAdd, variant: 'primary' },
 *   ]} />
 */
export function TableToolbar({ actions, className }: TableToolbarProps) {
  return (
    <div className={`flex items-center gap-2 ${className ?? ''}`}>
      {actions.map((action) => (
        <Button
          key={action.key}
          variant={action.variant ?? 'secondary'}
          size={action.size ?? 'md'}
          onClick={action.onClick}
          disabled={action.disabled}
          icon={action.icon}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
