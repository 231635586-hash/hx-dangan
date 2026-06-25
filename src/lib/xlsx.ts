/**
 * SheetJS（xlsx）封装
 *
 * V1.4 批量导入编制：统一的 Excel 解析与导出工具。
 * - 解析：忽略空行，按表头映射到对象数组
 * - 导出：根据模板列定义生成 Sheet，附带示例数据与列宽
 */

import * as XLSX from 'xlsx';
import type { ImportTemplate } from '@/features/organization/components/import/templates';

export interface ParsedRow {
  /** 行号（从 1 开始，对应 Excel 数据行，不含表头） */
  rowIndex: number;
  /** 以表头为键的原始值 */
  values: Record<string, string>;
}

/**
 * 解析用户上传的 .xlsx 文件
 *
 * @param file - 用户选择的 File 对象
 * @param template - 当前模式对应的模板
 * @returns 解析后的行数据
 */
export async function parseXlsxFile(
  file: File,
  template: ImportTemplate
): Promise<{ rows: ParsedRow[]; totalSheets: number }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  // 优先取与模板同名 Sheet，否则取第一个
  const targetSheetName =
    workbook.SheetNames.find((n) => n === template.sheetName) ?? workbook.SheetNames[0];
  if (!targetSheetName) {
    throw new Error('Excel 文件不包含任何工作表');
  }

  const sheet = workbook.Sheets[targetSheetName];
  const rawRows = XLSX.utils.sheet_to_json<string[]>(sheet, {
    header: 1,
    defval: '',
    blankrows: false,
    raw: false, // 所有单元格都转为字符串，便于后续校验
  });

  if (rawRows.length === 0) {
    return { rows: [], totalSheets: workbook.SheetNames.length };
  }

  // 第一行为表头
  const headers = (rawRows[0] as string[]).map((h) => String(h ?? '').trim());
  const dataRows = rawRows.slice(1);

  const rows: ParsedRow[] = [];
  dataRows.forEach((rawRow, idx) => {
    const arr = rawRow as string[];
    const values: Record<string, string> = {};
    headers.forEach((header, colIdx) => {
      values[header] = String(arr[colIdx] ?? '').trim();
    });

    // 跳过完全空行
    const isEmpty = Object.values(values).every((v) => !v);
    if (isEmpty) return;

    rows.push({
      rowIndex: idx + 1, // 行号从 1 开始
      values,
    });
  });

  return { rows, totalSheets: workbook.SheetNames.length };
}

/**
 * 生成模板 Excel 并触发浏览器下载
 *
 * @param template - 模板定义
 */
export function downloadTemplate(template: ImportTemplate): void {
  // 第一行：表头
  const headers = template.columns.map((c) => c.header);
  // 后续行：示例数据
  const dataRows = template.examples.map((example) =>
    template.columns.map((c) => example[c.header] ?? '')
  );

  const worksheetData = [headers, ...dataRows];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // 设置列宽
  worksheet['!cols'] = template.columns.map((c) => ({
    wch: c.width ?? 14,
  }));

  // 加粗表头 + 灰色背景
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let col = range.s.c; col <= range.e.c; col++) {
    const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
    const cell = worksheet[cellAddress];
    if (cell) {
      cell.s = {
        font: { bold: true, color: { rgb: 'FFFFFFFF' } },
        fill: { fgColor: { rgb: 'FF4472C4' } },
        alignment: { horizontal: 'center', vertical: 'center' },
      };
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, template.sheetName);

  // 写入并触发下载
  XLSX.writeFile(workbook, `${template.title}.xlsx`);
}

/**
 * 导出错误报告 Excel
 *
 * @param errors - 错误行列表
 * @param template - 当前模板
 */
export function downloadErrorReport(
  errors: Array<{ rowIndex: number; errors: string[]; values: Record<string, string> }>,
  template: ImportTemplate
): void {
  const headers = [...template.columns.map((c) => c.header), '错误信息'];
  const dataRows = errors.map((err) => [
    ...template.columns.map((c) => err.values[c.header] ?? ''),
    err.errors.join('；'),
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
  worksheet['!cols'] = [
    ...template.columns.map((c) => ({ wch: c.width ?? 14 })),
    { wch: 40 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '错误报告');

  XLSX.writeFile(workbook, `${template.title}-错误报告-${formatDateForFile(new Date())}.xlsx`);
}

function formatDateForFile(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${y}${m}${d}${h}${min}`;
}

/**
 * 校验文件类型
 */
export function isValidXlsxFile(file: File): boolean {
  const validExtensions = ['.xlsx', '.xlsm'];
  const fileName = file.name.toLowerCase();
  return validExtensions.some((ext) => fileName.endsWith(ext));
}

/**
 * 文件大小格式化
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** 文件大小上限：5MB */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;