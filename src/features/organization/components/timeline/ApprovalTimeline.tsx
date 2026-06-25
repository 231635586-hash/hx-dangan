import type { ReactNode } from 'react';
import {
  Send,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  RefreshCw,
  Clock,
  FileEdit,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/utils';

/**
 * 审批时间线节点类型
 *
 * V1.4：覆盖编制审批全生命周期
 * - submit：提交节点
 * - approve：审批节点（通过/驳回）
 * - effective：生效节点
 * - abnormal：异常节点（撤回/驳回重提）
 */
export type TimelineNodeType =
  | 'submit'
  | 'approve_pass'
  | 'approve_reject'
  | 'effective'
  | 'withdraw'
  | 'resubmit';

/** 单条时间线节点数据 */
export interface TimelineItem {
  /** 节点类型 */
  type: TimelineNodeType;
  /** 操作人 */
  operator: string;
  /** 操作时间 ISO 字符串 */
  timestamp: string;
  /** 动作描述（如"提交申请"、"审批通过"） */
  action: string;
  /** 审批意见 / 备注 */
  comment?: string;
  /** 扩展元数据（如生效名额、撤回原因等） */
  metadata?: Record<string, string | number>;
}

interface ApprovalTimelineProps {
  items: TimelineItem[];
  /** 空状态文案 */
  emptyText?: string;
  /** 紧凑模式：去除部分留白 */
  compact?: boolean;
}

/** 节点配置 */
const NODE_CONFIG: Record<
  TimelineNodeType,
  {
    label: string;
    icon: ReactNode;
    colorClass: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  submit: {
    label: '提交',
    icon: <Send className="w-3.5 h-3.5" />,
    colorClass: 'text-[var(--color-brand)]',
    bgClass: 'bg-[var(--color-brand-bg)]',
    borderClass: 'border-[var(--color-brand)]',
  },
  approve_pass: {
    label: '通过',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    colorClass: 'text-[var(--color-status-success)]',
    bgClass: 'bg-[var(--color-status-success-bg)]',
    borderClass: 'border-[var(--color-status-success)]',
  },
  approve_reject: {
    label: '驳回',
    icon: <XCircle className="w-3.5 h-3.5" />,
    colorClass: 'text-[var(--color-status-danger)]',
    bgClass: 'bg-[var(--color-status-danger-bg)]',
    borderClass: 'border-[var(--color-status-danger)]',
  },
  effective: {
    label: '生效',
    icon: <Sparkles className="w-3.5 h-3.5" />,
    colorClass: 'text-purple-600',
    bgClass: 'bg-purple-50',
    borderClass: 'border-purple-500',
  },
  withdraw: {
    label: '撤回',
    icon: <RotateCcw className="w-3.5 h-3.5" />,
    colorClass: 'text-[var(--color-status-warning)]',
    bgClass: 'bg-[var(--color-status-warning-bg)]',
    borderClass: 'border-[var(--color-status-warning)]',
  },
  resubmit: {
    label: '重提',
    icon: <RefreshCw className="w-3.5 h-3.5" />,
    colorClass: 'text-[var(--color-status-warning)]',
    bgClass: 'bg-[var(--color-status-warning-bg)]',
    borderClass: 'border-[var(--color-status-warning)]',
  },
};

/** 类型归一化：把原始 4 类语义映射到具体 6 种节点类型 */
function normalizeType(item: TimelineItem): TimelineNodeType {
  return item.type;
}

/**
 * 通用审批时间线组件
 *
 * V1.4：用于审批记录 Modal 与编制详情 Drawer 双入口。
 * - 4 大类节点：提交、审批（通过/驳回）、生效、异常（撤回/重提）
 * - 颜色区分（蓝/绿/红/紫/橙）
 * - 节点间连线，垂直时间轴布局
 */
export const ApprovalTimeline = ({
  items,
  emptyText = '暂无审批记录',
  compact = false,
}: ApprovalTimelineProps) => {
  if (items.length === 0) {
    return (
      <div className="text-center text-sm text-[var(--color-text-secondary)] py-6">
        <Clock className="w-5 h-5 mx-auto mb-1.5 opacity-40" />
        {emptyText}
      </div>
    );
  }

  return (
    <div className="relative">
      {items.map((item, idx) => {
        const type = normalizeType(item);
        const config = NODE_CONFIG[type];
        const isLast = idx === items.length - 1;

        return (
          <div key={idx} className="relative flex gap-3 pb-4 last:pb-0">
            {/* 左侧时间轴：图标 + 连线 */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center border-2 flex-shrink-0 z-10',
                  config.bgClass,
                  config.borderClass
                )}
              >
                <span className={config.colorClass}>{config.icon}</span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    'w-0.5 flex-1 mt-1',
                    compact ? 'min-h-[24px]' : 'min-h-[40px]',
                    'bg-[var(--color-border)]'
                  )}
                />
              )}
            </div>

            {/* 右侧内容 */}
            <div className="flex-1 min-w-0 -mt-0.5">
              {/* 头部：动作 + 时间 */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-xs font-medium px-1.5 py-0.5 rounded',
                      config.bgClass,
                      config.colorClass
                    )}
                  >
                    {config.label}
                  </span>
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">
                    {item.action}
                  </span>
                </div>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  {formatDate(item.timestamp)}
                </span>
              </div>

              {/* 操作人 */}
              <div className="text-xs text-[var(--color-text-secondary)] mt-1 flex items-center gap-1">
                <FileEdit className="w-3 h-3" />
                操作人：{item.operator}
              </div>

              {/* 意见 */}
              {item.comment && (
                <div className="mt-1.5 px-2 py-1.5 bg-[var(--color-surface-bg)] rounded text-xs text-[var(--color-text-primary)] border-l-2 border-[var(--color-border)]">
                  {item.comment}
                </div>
              )}

              {/* 扩展元数据 */}
              {item.metadata && Object.keys(item.metadata).length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
                  {Object.entries(item.metadata).map(([key, value]) => (
                    <span
                      key={key}
                      className="px-1.5 py-0.5 bg-[var(--color-surface-bg)] rounded text-[var(--color-text-secondary)]"
                    >
                      {key}：<strong className="text-[var(--color-text-primary)]">{value}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};