import { useCallback, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { showToast } from '@/components/ui/Toast';
import { StepIndicator } from './StepIndicator';
import { StepModeSelect } from './StepModeSelect';
import { StepTemplateDownload } from './StepTemplateDownload';
import { StepFileUpload } from './StepFileUpload';
import { StepPreview } from './StepPreview';
import { StepConfirm } from './StepConfirm';
import { MODE_LABELS, type ImportMode } from './templates';
import type { ParsedRow } from '@/lib/xlsx';
import {
  validateRows,
  type RowValidationResult,
  summarizeResults,
} from '../../services/establishmentValidator';
import { getEstablishmentLookup } from '../../services/establishmentLookup';

interface EstablishmentImportWizardProps {
  open: boolean;
  /** 入口默认模式（可被步骤①切换） */
  defaultMode: ImportMode;
  onClose: () => void;
  /** 提交回调：传入已校验通过的行数据，返回成功/失败数 */
  onSubmit: (
    mode: ImportMode,
    validRows: ParsedRow[]
  ) => Promise<{ success: number; failed: number }>;
}

/** 五个步骤的配置 */
const STEPS = [
  { index: 1, title: '选择模式' },
  { index: 2, title: '下载模板' },
  { index: 3, title: '上传文件' },
  { index: 4, title: '解析预览' },
  { index: 5, title: '确认提交' },
] as const;

/**
 * 编制导入五步向导容器
 *
 * V1.4 完整版：
 * - 五步流程贯通
 * - 步骤③ 解析后立即运行校验
 * - 步骤④ 错误标红 + Tooltip + 重复检查 + 剔除
 * - 步骤⑤ 仅展示通过校验的行
 * - 提交时传入合法行数据
 */
export const EstablishmentImportWizard = ({
  open,
  defaultMode,
  onClose,
  onSubmit,
}: EstablishmentImportWizardProps) => {
  const [step, setStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [mode, setMode] = useState<ImportMode>(defaultMode);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [results, setResults] = useState<RowValidationResult[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // 重置状态（弹窗关闭或重新打开时）
  const reset = useCallback(() => {
    setStep(1);
    setCompletedSteps([]);
    setMode(defaultMode);
    setRows([]);
    setResults([]);
    setSubmitting(false);
  }, [defaultMode]);

  const handleClose = () => {
    reset();
    onClose();
  };

  /** 步骤③ 文件解析后立即运行校验 */
  const handleParsed = useCallback(
    (parsedRows: ParsedRow[]) => {
      setRows(parsedRows);
      const lookup = getEstablishmentLookup();
      const validationResults = validateRows(mode, parsedRows, lookup);
      setResults(validationResults);
    },
    [mode]
  );

  const goNext = () => {
    // 步骤③ → 步骤④：要求文件已上传
    if (step === 3 && rows.length === 0) {
      showToast('请先上传文件', 'info');
      return;
    }
    // 步骤④ → 步骤⑤：要求至少有一行通过校验
    if (step === 4) {
      const summary = summarizeResults(results);
      if (summary.valid === 0) {
        showToast('没有可提交的数据，请修正错误或剔除无效行', 'info');
        return;
      }
    }
    if (!completedSteps.includes(step)) {
      setCompletedSteps([...completedSteps, step]);
    }
    setStep(step + 1);
  };

  const goPrev = () => setStep(Math.max(1, step - 1));

  const handleStepClick = (target: number) => {
    // 只能回退到已完成的步骤或当前步骤
    if (target <= step || completedSteps.includes(target - 1)) {
      setStep(target);
    }
  };

  const handleSubmit = async () => {
    // 仅提交 valid && !excluded && (duplicate 跳过) 的行
    const validRows = results
      .filter((r) => r.valid && !r.excluded)
      .filter((r) => !r.duplicate || r.duplicate.action === 'skip')
      .filter((r) => !r.duplicate)
      .map((r) => r.row);

    setSubmitting(true);
    try {
      const result = await onSubmit(mode, validRows);
      showToast(
        `提交完成：成功 ${result.success} 条，失败 ${result.failed} 条，等待审批`,
        result.failed === 0 ? 'success' : 'info'
      );
      handleClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '提交失败';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const title = useMemo(
    () => `批量${MODE_LABELS[mode]} · 编制导入`,
    [mode]
  );

  return (
    <Modal open={open} title={title} onClose={handleClose} size="lg">
      <div className="space-y-5">
        {/* 步骤指示器 */}
        <div className="pb-2">
          <StepIndicator
            steps={[...STEPS]}
            current={step}
            completed={completedSteps}
            onStepClick={handleStepClick}
          />
        </div>

        {/* 步骤内容 */}
        <div className="min-h-[300px]">
          {step === 1 && <StepModeSelect value={mode} onChange={setMode} />}
          {step === 2 && <StepTemplateDownload mode={mode} />}
          {step === 3 && <StepFileUpload mode={mode} onParsed={handleParsed} />}
          {step === 4 && (
            <StepPreview mode={mode} results={results} onChange={setResults} />
          )}
          {step === 5 && (
            <StepConfirm mode={mode} results={results} />
          )}
        </div>

        {/* 底部操作栏 */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            取消
          </Button>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button variant="secondary" onClick={goPrev} disabled={submitting}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                上一步
              </Button>
            )}
            {step < STEPS.length ? (
              <Button onClick={goNext}>
                下一步
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} loading={submitting}>
                确认提交
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};