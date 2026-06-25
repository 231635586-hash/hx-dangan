import { Download, FileSpreadsheet, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { downloadTemplate } from '@/lib/xlsx';
import { getTemplate } from './templates';
import type { ImportMode } from './templates';

interface StepTemplateDownloadProps {
  mode: ImportMode;
}

/**
 * 步骤② 模板下载
 *
 * 展示模板说明、字段定义、必填规则，提供一键下载按钮。
 */
export const StepTemplateDownload = ({ mode }: StepTemplateDownloadProps) => {
  const template = getTemplate(mode);

  return (
    <div className="space-y-4">
      {/* 顶部说明 + 下载按钮 */}
      <div className="flex items-start justify-between p-4 bg-[var(--color-surface-bg)] rounded-lg">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-md bg-[var(--color-brand-bg)] flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5 text-[var(--color-brand)]" />
          </div>
          <div>
            <div className="text-sm font-medium text-[var(--color-text-primary)]">
              {template.title}
            </div>
            <div className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-md">
              {template.description}
            </div>
          </div>
        </div>
        <Button variant="primary" onClick={() => downloadTemplate(template)}>
          <Download className="w-4 h-4 mr-2" />
          下载模板
        </Button>
      </div>

      {/* 字段说明 */}
      <div className="border border-[var(--color-border)] rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 bg-[var(--color-surface-bg)] border-b border-[var(--color-border)] flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-[var(--color-text-secondary)]" />
          <span className="text-sm font-medium">字段说明</span>
          <span className="text-xs text-[var(--color-text-secondary)]">
            （标红 <span className="text-[var(--color-status-danger)]">*</span> 为必填）
          </span>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-[var(--color-surface-bg)] text-[var(--color-text-secondary)]">
            <tr>
              <th className="px-4 py-2 text-left font-medium w-32">字段</th>
              <th className="px-4 py-2 text-left font-medium">说明</th>
              <th className="px-4 py-2 text-center font-medium w-20">必填</th>
            </tr>
          </thead>
          <tbody>
            {template.columns.map((col) => (
              <tr key={col.field} className="border-t border-[var(--color-border)]">
                <td className="px-4 py-2 font-medium text-[var(--color-text-primary)]">
                  {col.header}
                  {col.required && (
                    <span className="text-[var(--color-status-danger)] ml-0.5">*</span>
                  )}
                </td>
                <td className="px-4 py-2 text-[var(--color-text-secondary)]">
                  {col.help ?? '-'}
                  {col.placeholder && (
                    <span className="ml-2 text-xs italic">示例：{col.placeholder}</span>
                  )}
                </td>
                <td className="px-4 py-2 text-center">
                  {col.required ? (
                    <span className="text-xs text-[var(--color-status-danger)]">是</span>
                  ) : (
                    <span className="text-xs text-[var(--color-text-secondary)]">否</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 温馨提示 */}
      <div className="text-xs text-[var(--color-text-secondary)] bg-[var(--color-status-info-bg)] p-3 rounded-lg border border-[var(--color-status-info)]/30">
        <strong>温馨提示：</strong>
        请按模板格式填写后再上传。第一行为表头，从第二行开始为数据行；
        临时编制的「起效日期」「失效日期」为条件必填；
        「原名额」留空时系统会自动查询当前名额。
      </div>
    </div>
  );
};