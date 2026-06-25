import { useRef, useState } from 'react';
import { Upload, FileSpreadsheet, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { showToast } from '@/components/ui/Toast';
import {
  MAX_FILE_SIZE,
  formatFileSize,
  isValidXlsxFile,
  parseXlsxFile,
} from '@/lib/xlsx';
import { getTemplate, type ImportMode } from './templates';
import type { ParsedRow } from '@/lib/xlsx';

interface StepFileUploadProps {
  mode: ImportMode;
  onParsed: (rows: ParsedRow[]) => void;
}

const ACCEPT = '.xlsx,.xlsm';

/**
 * 步骤③ 文件上传
 *
 * 支持点击选择与拖拽上传，校验格式与大小后自动解析。
 */
export const StepFileUpload = ({ mode, onParsed }: StepFileUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const template = getTemplate(mode);

  const handleFile = async (selected: File) => {
    if (!isValidXlsxFile(selected)) {
      showToast('仅支持 .xlsx 格式文件', 'error');
      return;
    }
    if (selected.size > MAX_FILE_SIZE) {
      showToast(`文件大小不能超过 ${formatFileSize(MAX_FILE_SIZE)}`, 'error');
      return;
    }

    setFile(selected);
    setParsing(true);
    try {
      const { rows } = await parseXlsxFile(selected, template);
      if (rows.length === 0) {
        showToast('文件内容为空，请检查后重新上传', 'info');
        setFile(null);
        return;
      }
      showToast(`成功解析 ${rows.length} 行数据`, 'success');
      onParsed(rows);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '文件解析失败';
      showToast(msg, 'error');
      setFile(null);
    } finally {
      setParsing(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) handleFile(selected);
    // 重置 input value，允许上传同名文件
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleFile(dropped);
  };

  const handleRemove = () => {
    setFile(null);
    onParsed([]);
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPT}
        onChange={handleInputChange}
        className="hidden"
      />

      {/* 拖拽区 */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !parsing && fileInputRef.current?.click()}
        className={[
          'border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors',
          dragOver
            ? 'border-[var(--color-brand)] bg-[var(--color-brand-bg)]'
            : 'border-[var(--color-border-strong)] bg-[var(--color-surface-bg)] hover:border-[var(--color-brand)]',
          parsing && 'pointer-events-none opacity-60',
        ].join(' ')}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-full bg-[var(--color-brand-bg)] flex items-center justify-center">
            <Upload className="w-6 h-6 text-[var(--color-brand)]" />
          </div>
          <div className="text-sm font-medium text-[var(--color-text-primary)]">
            {parsing ? '正在解析...' : '点击或拖拽文件到此处上传'}
          </div>
          <div className="text-xs text-[var(--color-text-secondary)]">
            支持 .xlsx 格式，文件大小不超过 {formatFileSize(MAX_FILE_SIZE)}
          </div>
          <Button variant="secondary" size="sm" className="mt-2" type="button">
            选择文件
          </Button>
        </div>
      </div>

      {/* 已选文件 */}
      {file && (
        <div className="flex items-center justify-between p-4 bg-[var(--color-brand-bg)] border border-[var(--color-brand)]/30 rounded-lg">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-[var(--color-brand)]" />
            <div>
              <div className="text-sm font-medium text-[var(--color-text-primary)]">
                {file.name}
              </div>
              <div className="text-xs text-[var(--color-text-secondary)]">
                {formatFileSize(file.size)}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleRemove();
            }}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};