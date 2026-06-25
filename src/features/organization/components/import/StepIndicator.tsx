import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StepConfig {
  /** 步骤序号（从 1 开始） */
  index: number;
  /** 步骤标题 */
  title: string;
  /** 步骤说明 */
  description?: string;
}

interface StepIndicatorProps {
  steps: StepConfig[];
  /** 当前激活步骤序号（从 1 开始） */
  current: number;
  /** 已完成的步骤序号列表 */
  completed?: number[];
  /** 点击步骤切换（可选） */
  onStepClick?: (index: number) => void;
}

/**
 * 向导顶部步骤指示器
 *
 * 显示 5 步流程的进度，支持已完成态绿色对勾、当前态蓝色高亮、待办态灰色。
 */
export const StepIndicator = ({
  steps,
  current,
  completed = [],
  onStepClick,
}: StepIndicatorProps) => {
  return (
    <div className="w-full">
      <div className="flex items-center">
        {steps.map((step, idx) => {
          const isCompleted = completed.includes(step.index);
          const isCurrent = step.index === current;
          const isClickable =
            onStepClick && (isCompleted || step.index < current);

          return (
            <div key={step.index} className="flex items-center flex-1 last:flex-none">
              {/* 步骤圆点 */}
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick?.(step.index)}
                className={cn(
                  'flex flex-col items-center gap-1.5 transition-all',
                  isClickable && 'cursor-pointer hover:opacity-80',
                  !isClickable && 'cursor-default'
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-colors',
                    isCompleted &&
                      'bg-[var(--color-status-success)] border-[var(--color-status-success)] text-white',
                    isCurrent &&
                      !isCompleted &&
                      'bg-[var(--color-brand-bg)] border-[var(--color-brand)] text-[var(--color-brand)]',
                    !isCurrent &&
                      !isCompleted &&
                      'bg-[var(--color-surface-bg)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                  )}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step.index}
                </div>
                <div className="text-center">
                  <div
                    className={cn(
                      'text-xs font-medium whitespace-nowrap',
                      isCurrent && 'text-[var(--color-brand)]',
                      isCompleted && 'text-[var(--color-status-success)]',
                      !isCurrent && !isCompleted && 'text-[var(--color-text-secondary)]'
                    )}
                  >
                    {step.title}
                  </div>
                </div>
              </button>

              {/* 连接线 */}
              {idx < steps.length - 1 && (
                <div className="flex-1 mx-2 -mt-5">
                  <div
                    className={cn(
                      'h-0.5 transition-colors',
                      completed.includes(step.index + 1) || step.index < current
                        ? 'bg-[var(--color-status-success)]'
                        : 'bg-[var(--color-border)]'
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};