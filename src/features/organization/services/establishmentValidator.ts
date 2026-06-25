/**
 * 编制导入数据校验器
 *
 * V1.4 新增：支持新增/调整两种模式的导入数据校验：
 * - 必填字段、格式校验（年月 YYYY-MM / 名额 / 日期）
 * - 业务规则（临时编制起止日期）
 * - 名称存在性（部门全路径 / 职位）
 * - 重复检查（与已有编制对比）
 *
 * 返回结构化的 RowValidationResult 供 StepPreview 渲染错误标红 + Tooltip。
 *
 * V1.4 字段口径：
 * - 部门字段 = 「部门全路径」(华翔集团-华翔科技-研发部-前端组)
 * - 年月字段 = 「年月」(2026-12)
 */

import type { ParsedRow } from '@/lib/xlsx';
import type { ImportMode } from '../components/import/templates';

/** 单条错误 */
export interface ValidationError {
  /** 字段（中文表头名） */
  field: string;
  /** 错误类型 */
  code:
    | 'required'           // 必填缺失
    | 'invalid_format'     // 格式错误
    | 'invalid_range'      // 范围错误
    | 'business_rule'      // 业务规则违反
    | 'department_not_found'  // 部门不存在
    | 'position_not_found'    // 职位不存在
    | 'duplicate';         // 重复（与已有编制冲突）
  /** 错误消息（用户友好） */
  message: string;
}

/** 单行校验结果 */
export interface RowValidationResult {
  /** 原始行数据 */
  row: ParsedRow;
  /** 错误列表 */
  errors: ValidationError[];
  /** 是否有效（无错误） */
  valid: boolean;
  /** 是否为重复项（与已有编制冲突，可选择覆盖或跳过） */
  duplicate?: {
    existingId: string;
    action: 'overwrite' | 'skip' | null;
  };
  /** 是否被剔除 */
  excluded?: boolean;
}

// ============================================================
// 校验规则配置
// ============================================================

const VALID_REASONS = ['业务扩张', '业务收缩', '自然流动', '其他'];
const VALID_TYPES = ['正式编制', '临时编制'];

/** YYYY-MM-DD 格式校验 */
function isValidDate(str: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(str);
  return !isNaN(d.getTime());
}

/**
 * 解析「年月」字段（如 2026-12、2026-7）
 * 返回 [year, month]，解析失败返回 [NaN, NaN]
 */
function parseYearMonth(value: string): [number, number] {
  if (!value) return [NaN, NaN];
  const match = value.match(/^(\d{4})-(\d{1,2})$/);
  if (!match) return [NaN, NaN];
  return [parseInt(match[1], 10), parseInt(match[2], 10)];
}

// ============================================================
// 名称存在性查询接口（mock 实现，生产环境替换为真实 API）
// ============================================================

export interface NameLookup {
  /** 部门路径是否存在于系统中（华翔集团-华翔科技-研发部） */
  hasDepartment(path: string): boolean;
  /** 职位名称是否存在于系统中 */
  hasPosition(name: string): boolean;
  /** 是否有同名编制（按部门路径+职位+年+月） */
  hasExistingEstablishment(
    departmentPath: string,
    positionName: string,
    year: number,
    month: number
  ): boolean;
}

/** 默认实现：从 api.ts 引入 mock 数据（运行时注入） */
export const createMockLookup = (deps: {
  departmentPaths: Set<string>;
  positionNames: Set<string>;
  existingKeys: Set<string>;
}): NameLookup => ({
  hasDepartment: (path) => deps.departmentPaths.has(path),
  hasPosition: (name) => deps.positionNames.has(name),
  hasExistingEstablishment: (deptPath, pos, year, month) =>
    deps.existingKeys.has(`${deptPath}::${pos}::${year}::${month}`),
});

// ============================================================
// 校验函数
// ============================================================

/**
 * 校验单行数据（新增模式）
 */
export function validateCreateRow(
  row: ParsedRow,
  lookup: NameLookup
): RowValidationResult {
  const errors: ValidationError[] = [];
  const v = row.values;

  // 1. 必填：部门全路径、职位、年月、编制名额、原因、编制类型
  const requiredFields = ['部门全路径', '职位', '年月', '编制名额', '调整原因', '编制类型'];
  requiredFields.forEach((field) => {
    if (!v[field] || v[field].trim() === '') {
      errors.push({
        field,
        code: 'required',
        message: `${field}不能为空`,
      });
    }
  });

  // 2. 年月格式（YYYY-MM / YYYY-M）
  const yearMonthRaw = v['年月'];
  const [year, month] = parseYearMonth(yearMonthRaw);
  if (yearMonthRaw) {
    if (isNaN(year) || isNaN(month)) {
      errors.push({
        field: '年月',
        code: 'invalid_format',
        message: '格式须为 YYYY-MM，例如 2026-12',
      });
    } else {
      if (year < 2000 || year > 2100) {
        errors.push({ field: '年月', code: 'invalid_range', message: '年份须在 2000-2100 之间' });
      }
      if (month < 1 || month > 12) {
        errors.push({ field: '年月', code: 'invalid_range', message: '月份须在 1-12 之间' });
      }
    }
  }

  // 3. 名额格式
  const quota = parseInt(v['编制名额'], 10);
  if (v['编制名额'] && (isNaN(quota) || quota <= 0)) {
    errors.push({ field: '编制名额', code: 'invalid_range', message: '名额须为正整数' });
  }

  // 4. 原因合法性
  if (v['调整原因'] && !VALID_REASONS.includes(v['调整原因'])) {
    errors.push({
      field: '调整原因',
      code: 'invalid_format',
      message: `原因须为：${VALID_REASONS.join('、')}`,
    });
  }

  // 5. 编制类型合法性
  const type = v['编制类型'];
  if (type && !VALID_TYPES.includes(type)) {
    errors.push({
      field: '编制类型',
      code: 'invalid_format',
      message: `编制类型须为：${VALID_TYPES.join('、')}`,
    });
  }

  // 6. 临时编制的起止日期校验
  if (type === '临时编制') {
    const startDate = v['起效日期']?.trim();
    const endDate = v['失效日期']?.trim();

    if (!startDate) {
      errors.push({
        field: '起效日期',
        code: 'required',
        message: '临时编制必须填写起效日期',
      });
    } else if (!isValidDate(startDate)) {
      errors.push({
        field: '起效日期',
        code: 'invalid_format',
        message: '日期格式须为 YYYY-MM-DD',
      });
    }

    if (!endDate) {
      errors.push({
        field: '失效日期',
        code: 'required',
        message: '临时编制必须填写失效日期',
      });
    } else if (!isValidDate(endDate)) {
      errors.push({
        field: '失效日期',
        code: 'invalid_format',
        message: '日期格式须为 YYYY-MM-DD',
      });
    }

    if (startDate && endDate && isValidDate(startDate) && isValidDate(endDate)) {
      if (endDate < startDate) {
        errors.push({
          field: '失效日期',
          code: 'business_rule',
          message: '失效日期必须晚于或等于起效日期',
        });
      }
    }
  }

  // 7. 部门全路径存在性
  if (v['部门全路径'] && !lookup.hasDepartment(v['部门全路径'])) {
    errors.push({
      field: '部门全路径',
      code: 'department_not_found',
      message: `系统中不存在部门路径「${v['部门全路径']}」，请按 集团-子公司-部门 格式填写`,
    });
  }

  // 8. 职位名称存在性
  if (v['职位'] && !lookup.hasPosition(v['职位'])) {
    errors.push({
      field: '职位',
      code: 'position_not_found',
      message: `系统中不存在职位「${v['职位']}」`,
    });
  }

  // 9. 重复检查（仅在所有格式校验通过时进行）
  const hasFormatError = errors.some(
    (e) => e.code === 'required' || e.code === 'invalid_format' || e.code === 'invalid_range'
  );
  const isDuplicate =
    !hasFormatError &&
    v['部门全路径'] &&
    v['职位'] &&
    !isNaN(year) &&
    !isNaN(month) &&
    lookup.hasExistingEstablishment(v['部门全路径'], v['职位'], year, month);

  return {
    row,
    errors,
    valid: errors.length === 0,
    duplicate: isDuplicate
      ? { existingId: '', action: null }
      : undefined,
  };
}

/**
 * 校验单行数据（调整模式）
 */
export function validateAdjustRow(
  row: ParsedRow,
  lookup: NameLookup
): RowValidationResult {
  const errors: ValidationError[] = [];
  const v = row.values;

  // 1. 必填：部门全路径、职位、年月、新名额、原因
  const requiredFields = ['部门全路径', '职位', '年月', '新名额', '调整原因'];
  requiredFields.forEach((field) => {
    if (!v[field] || v[field].trim() === '') {
      errors.push({
        field,
        code: 'required',
        message: `${field}不能为空`,
      });
    }
  });

  // 2. 年月格式
  const yearMonthRaw = v['年月'];
  const [year, month] = parseYearMonth(yearMonthRaw);
  if (yearMonthRaw) {
    if (isNaN(year) || isNaN(month)) {
      errors.push({
        field: '年月',
        code: 'invalid_format',
        message: '格式须为 YYYY-MM，例如 2026-12',
      });
    } else {
      if (year < 2000 || year > 2100) {
        errors.push({ field: '年月', code: 'invalid_range', message: '年份须在 2000-2100 之间' });
      }
      if (month < 1 || month > 12) {
        errors.push({ field: '年月', code: 'invalid_range', message: '月份须在 1-12 之间' });
      }
    }
  }

  // 3. 新名额格式
  const newQuota = parseInt(v['新名额'], 10);
  if (v['新名额'] && (isNaN(newQuota) || newQuota <= 0)) {
    errors.push({ field: '新名额', code: 'invalid_range', message: '新名额须为正整数' });
  }

  // 4. 原名额格式（选填）
  if (v['原名额'] && v['原名额'].trim() !== '') {
    const oldQuota = parseInt(v['原名额'], 10);
    if (isNaN(oldQuota) || oldQuota < 0) {
      errors.push({ field: '原名额', code: 'invalid_format', message: '原名额须为非负整数' });
    }
  }

  // 5. 原因合法性
  if (v['调整原因'] && !VALID_REASONS.includes(v['调整原因'])) {
    errors.push({
      field: '调整原因',
      code: 'invalid_format',
      message: `原因须为：${VALID_REASONS.join('、')}`,
    });
  }

  // 6. 部门全路径存在性
  if (v['部门全路径'] && !lookup.hasDepartment(v['部门全路径'])) {
    errors.push({
      field: '部门全路径',
      code: 'department_not_found',
      message: `系统中不存在部门路径「${v['部门全路径']}」，请按 集团-子公司-部门 格式填写`,
    });
  }

  // 7. 职位名称存在性
  if (v['职位'] && !lookup.hasPosition(v['职位'])) {
    errors.push({
      field: '职位',
      code: 'position_not_found',
      message: `系统中不存在职位「${v['职位']}」`,
    });
  }

  return {
    row,
    errors,
    valid: errors.length === 0,
  };
}

/**
 * 批量校验入口
 */
export function validateRows(
  mode: ImportMode,
  rows: ParsedRow[],
  lookup: NameLookup
): RowValidationResult[] {
  return rows.map((row) =>
    mode === 'create' ? validateCreateRow(row, lookup) : validateAdjustRow(row, lookup)
  );
}

/**
 * 统计校验结果
 */
export function summarizeResults(results: RowValidationResult[]): {
  total: number;
  valid: number;
  invalid: number;
  duplicate: number;
  excluded: number;
} {
  return {
    total: results.length,
    valid: results.filter((r) => r.valid && !r.duplicate && !r.excluded).length,
    invalid: results.filter((r) => !r.valid).length,
    duplicate: results.filter((r) => r.duplicate && !r.excluded).length,
    excluded: results.filter((r) => r.excluded).length,
  };
}
