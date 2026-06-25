import { useMemo } from 'react';
import { Layers, AlertTriangle } from 'lucide-react';
import type { RowValidationResult } from '../../services/establishmentValidator';
import { getTemplate, type ImportMode } from './templates';

interface AggregatedGroup {
  /** 部门 */
  department: string;
  /** 职位 */
  position: string;
  /** 该组下的行索引列表 */
  rowIndexes: number[];
}

interface StepConfirmProps {
  mode: ImportMode;
  results: RowValidationResult[];
}

/**
 * 步骤⑤ 确认提交（智能聚合）
 *
 * V1.4：
 * - 仅显示通过校验的行
 * - 按「部门+职位」分组聚合为审批任务
 * - 顶部展示总览统计
 * - 重复项默认跳过（用户在步骤④已选择）
 */
export const StepConfirm = ({ mode, results }: StepConfirmProps) => {
  const template = getTemplate(mode);

  const validResults = useMemo(
    () => results.filter((r) => r.valid && !r.excluded && !r.duplicate),
    [results]
  );

  const duplicateResults = useMemo(
    () => results.filter((r) => r.valid && r.duplicate),
    [results]
  );

  const groups = useMemo<AggregatedGroup[]>(() => {
    const map = new Map<string, AggregatedGroup>();
    validResults.forEach((r) => {
      const dept = r.row.values['部门全路径'] || '(空)';
      const pos = r.row.values['职位'] || '(空)';
      const key = `${dept}::${pos}`;
      if (!map.has(key)) {
        map.set(key, { department: dept, position: pos, rowIndexes: [] });
      }
      map.get(key)!.rowIndexes.push(r.row.rowIndex);
    });
    return Array.from(map.values());
  }, [validResults]);

  return (
    <div className="space-y-4">
      {/* 摘要 */}
      <div className="p-4 bg-[var(--color-status-info-bg)] border border-[var(--color-status-info)]/30 rounded-lg">
        <div className="flex items-center gap-2 text-sm text-[var(--color-text-primary)]">
          <Layers className="w-4 h-4 text-[var(--color-brand)]" />
          <span>
            检测到 <strong className="text-[var(--color-brand)]">{groups.length}</strong> 个审批任务，
            共 <strong>{validResults.length}</strong> 行变更
          </span>
        </div>
        <div className="text-xs text-[var(--color-text-secondary)] mt-1.5 ml-6">
          按「部门+职位」智能聚合：同部门同职位的变更将合并为同一个审批任务，由主管一次性审批。
        </div>
      </div>

      {/* 重复项提示 */}
      {duplicateResults.length > 0 && (
        <div className="p-3 bg-[var(--color-status-warning-bg)]/50 border border-[var(--color-status-warning)]/30 rounded-lg flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)]">
            <AlertTriangle className="w-3.5 h-3.5 text-[var(--color-status-warning)] flex-shrink-0 mt-0.5" />
            <span>
              检测到 <strong className="text-[var(--color-status-warning)]">{duplicateResults.length}</strong> 行与已有编制重复，默认将跳过。如需覆盖请返回上一步操作。
            </span>
          </div>
        </div>
      )}

      {/* 任务列表 */}
      <div className="space-y-2 max-h-80 overflow-auto">
        {groups.length === 0 ? (
          <div className="text-center text-sm text-[var(--color-text-secondary)] py-8">
            没有可提交的数据
          </div>
        ) : (
          groups.map((group, idx) => (
            <div
              key={`${group.department}-${group.position}-${idx}`}
              className="p-3 bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-lg flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-[var(--color-brand-bg)] flex items-center justify-center">
                  <Layers className="w-4 h-4 text-[var(--color-brand)]" />
                </div>
                <div>
                  <div className="text-sm font-medium text-[var(--color-text-primary)]">
                    {group.department} / {group.position}
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)]">
                    共 {group.rowIndexes.length} 行变更（行号：
                    {group.rowIndexes.join('、')}
                    ）
                  </div>
                </div>
              </div>
              <div className="text-xs text-[var(--color-text-secondary)]">
                模板：{template.title}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};