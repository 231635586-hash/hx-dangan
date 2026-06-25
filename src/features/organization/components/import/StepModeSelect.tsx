import { Plus, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MODE_LABELS, MODE_DESCRIPTIONS, type ImportMode } from './templates';

interface StepModeSelectProps {
  value: ImportMode;
  onChange: (mode: ImportMode) => void;
}

/**
 * 步骤① 模式选择
 *
 * 让用户在「新增编制」「发起调整」之间选择，决定后续模板与流程。
 * 入口默认模式时仍可手动切换。
 */
export const StepModeSelect = ({ value, onChange }: StepModeSelectProps) => {
  const options: Array<{ mode: ImportMode; icon: React.ElementType; tag: string }> = [
    { mode: 'create', icon: Plus, tag: '推荐' },
    { mode: 'adjust', icon: Edit3, tag: '灵活' },
  ];

  return (
    <div className="space-y-4">
      <div className="text-sm text-[var(--color-text-secondary)]">
        请选择本次批量导入的业务场景。选择不同模式，加载的模板列和提交逻辑会有所不同。
      </div>

      <div className="grid grid-cols-2 gap-3">
        {options.map(({ mode, icon: Icon, tag }) => {
          const selected = value === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onChange(mode)}
              className={cn(
                'p-4 rounded-lg border-2 text-left transition-all',
                selected
                  ? 'border-[var(--color-brand)] bg-[var(--color-brand-bg)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-card)] hover:border-[var(--color-border-strong)]'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'w-8 h-8 rounded-md flex items-center justify-center',
                      selected
                        ? 'bg-[var(--color-brand)] text-white'
                        : 'bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)]'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={cn(
                      'text-sm font-semibold',
                      selected
                        ? 'text-[var(--color-brand)]'
                        : 'text-[var(--color-text-primary)]'
                    )}
                  >
                    {MODE_LABELS[mode]}
                  </span>
                </div>
                <span
                  className={cn(
                    'text-xs px-2 py-0.5 rounded',
                    selected
                      ? 'bg-[var(--color-brand)] text-white'
                      : 'bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)]'
                  )}
                >
                  {tag}
                </span>
              </div>
              <div className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                {MODE_DESCRIPTIONS[mode]}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};