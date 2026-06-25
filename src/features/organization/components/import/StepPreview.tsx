import { useMemo } from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Download, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { downloadErrorReport } from '@/lib/xlsx';
import {
  summarizeResults,
  type RowValidationResult,
} from '../../services/establishmentValidator';
import { getTemplate, type ImportMode } from './templates';

interface StepPreviewProps {
  mode: ImportMode;
  results: RowValidationResult[];
  onChange: (results: RowValidationResult[]) => void;
}

/**
 * 步骤④ 解析预览（完整版）
 *
 * V1.4 强化：
 * - 顶部统计：合法 / 错误 / 重复 / 剔除
 * - 错误行标红 + 行内 Tooltip
 * - 重复项标灰 + 单条剔除
 * - 全部跳过重复项 + 错误报告下载
 */
export const StepPreview = ({ mode, results, onChange }: StepPreviewProps) => {
  const template = getTemplate(mode);
  const summary = useMemo(() => summarizeResults(results), [results]);
  const errorRows = useMemo(() => results.filter((r) => !r.valid), [results]);
  const duplicateRows = useMemo(() => results.filter((r) => r.duplicate && !r.excluded), [results]);

  /** 获取某行某字段的错误 */
  const getFieldError = (result: RowValidationResult, field: string) =>
    result.errors.find((e) => e.field === field);

  /** 剔除单行 */
  const excludeRow = (rowIndex: number) => {
    onChange(
      results.map((r) => (r.row.rowIndex === rowIndex ? { ...r, excluded: true } : r))
    );
  };

  /** 全部跳过重复项 */
  const skipAllDuplicates = () => {
    onChange(
      results.map((r) => (r.duplicate ? { ...r, duplicate: { ...r.duplicate, action: 'skip' as const } } : r))
    );
  };

  /** 下载错误报告 */
  const handleDownloadErrorReport = () => {
    downloadErrorReport(
      errorRows.map((r) => ({
        rowIndex: r.row.rowIndex,
        errors: r.errors.map((e) => `${e.field}：${e.message}`),
        values: r.row.values,
      })),
      template
    );
  };

  return (
    <div className="space-y-3">
      {/* 顶部统计摘要 */}
      <div className="flex items-center justify-between p-3 bg-[var(--color-surface-bg)] rounded-lg border border-[var(--color-border)]">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--color-text-secondary)]">总计</span>
            <strong className="text-[var(--color-text-primary)]">{summary.total}</strong>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-status-success)]" />
            <span className="text-[var(--color-text-secondary)]">合法</span>
            <strong className="text-[var(--color-status-success)]">{summary.valid}</strong>
          </div>
          {summary.invalid > 0 && (
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-[var(--color-status-danger)]" />
              <span className="text-[var(--color-text-secondary)]">错误</span>
              <strong className="text-[var(--color-status-danger)]">{summary.invalid}</strong>
            </div>
          )}
          {summary.duplicate > 0 && (
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[var(--color-status-warning)]" />
              <span className="text-[var(--color-text-secondary)]">重复</span>
              <strong className="text-[var(--color-status-warning)]">{summary.duplicate}</strong>
            </div>
          )}
          {summary.excluded > 0 && (
            <div className="flex items-center gap-1.5">
              <SkipForward className="w-3.5 h-3.5 text-[var(--color-text-disabled)]" />
              <span className="text-[var(--color-text-secondary)]">已剔除</span>
              <strong className="text-[var(--color-text-disabled)]">{summary.excluded}</strong>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {errorRows.length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleDownloadErrorReport}>
              <Download className="w-3.5 h-3.5 mr-1" />
              错误报告
            </Button>
          )}
          {duplicateRows.length > 0 && (
            <Button variant="secondary" size="sm" onClick={skipAllDuplicates}>
              <SkipForward className="w-3.5 h-3.5 mr-1" />
              全部跳过重复
            </Button>
          )}
        </div>
      </div>

      {/* 数据表 */}
      <div className="max-h-[420px] overflow-auto border border-[var(--color-border)] rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-bg)] sticky top-0 z-10">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)] w-12">
                #
              </th>
              {template.columns.map((col) => (
                <th
                  key={col.field}
                  className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)]"
                >
                  {col.header}
                  {col.required && (
                    <span className="text-[var(--color-status-danger)] ml-0.5">*</span>
                  )}
                </th>
              ))}
              <th className="px-3 py-2 text-left font-medium text-[var(--color-text-secondary)] w-32">
                状态
              </th>
              <th className="px-3 py-2 text-center font-medium text-[var(--color-text-secondary)] w-20">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => {
              const { row, valid, duplicate, excluded, errors } = result;

              // 状态底色
              const rowClass = cn(
                'border-t border-[var(--color-border)] transition-colors',
                excluded && 'opacity-40 line-through',
                !excluded && !valid && 'bg-[var(--color-status-danger-bg)]/40',
                !excluded && valid && duplicate && 'bg-[var(--color-status-warning-bg)]/40',
                !excluded && valid && !duplicate && 'hover:bg-[var(--color-surface-bg)]'
              );

              return (
                <tr key={row.rowIndex} className={rowClass}>
                  <td className="px-3 py-2 text-[var(--color-text-secondary)]">
                    {row.rowIndex}
                  </td>
                  {template.columns.map((col) => {
                    const fieldError = getFieldError(result, col.header);
                    return (
                      <td
                        key={col.field}
                        className={cn(
                          'px-3 py-2 relative',
                          fieldError && !excluded && 'bg-[var(--color-status-danger-bg)]'
                        )}
                        title={fieldError ? fieldError.message : undefined}
                      >
                        {row.values[col.header] || (
                          <span className="text-[var(--color-text-disabled)]">-</span>
                        )}
                        {fieldError && !excluded && (
                          <span className="ml-1 inline-flex items-center text-[var(--color-status-danger)]">
                            <AlertCircle className="w-3 h-3" />
                          </span>
                        )}
                      </td>
                    );
                  })}

                  {/* 状态徽标 */}
                  <td className="px-3 py-2">
                    {excluded ? (
                      <span className="text-xs text-[var(--color-text-disabled)]">已剔除</span>
                    ) : !valid ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--color-status-danger)]">
                        <AlertCircle className="w-3 h-3" />
                        {errors.length} 个错误
                      </span>
                    ) : duplicate ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--color-status-warning)]">
                        <AlertTriangle className="w-3 h-3" />
                        已存在
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--color-status-success)]">
                        <CheckCircle2 className="w-3 h-3" />
                        合法
                      </span>
                    )}
                  </td>

                  {/* 操作 */}
                  <td className="px-3 py-2 text-center">
                    {!excluded && (!valid || duplicate) && (
                      <button
                        type="button"
                        onClick={() => excludeRow(row.rowIndex)}
                        className="text-xs text-[var(--color-brand)] hover:underline"
                      >
                        剔除
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 错误明细列表 */}
      {errorRows.length > 0 && (
        <details className="bg-[var(--color-status-danger-bg)]/30 border border-[var(--color-status-danger)]/30 rounded-lg">
          <summary className="px-3 py-2 cursor-pointer text-sm font-medium text-[var(--color-status-danger)]">
            错误明细（{errorRows.length} 行）
          </summary>
          <div className="px-3 pb-3 space-y-1">
            {errorRows.map((r) => (
              <div key={r.row.rowIndex} className="text-xs text-[var(--color-text-secondary)]">
                <strong className="text-[var(--color-status-danger)]">第 {r.row.rowIndex} 行：</strong>
                {r.errors.map((e, idx) => (
                  <span key={idx}>
                    {e.field} - {e.message}
                    {idx < r.errors.length - 1 ? '；' : ''}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
};