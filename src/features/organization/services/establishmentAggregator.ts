/**
 * 编制导入聚合器
 *
 * V1.4 新增：按「部门全路径+职位」智能聚合导入行，
 * 为后端提交准备聚合后的任务结构。
 */

import type { ParsedRow } from '@/lib/xlsx';
import type { ImportMode } from '../components/import/templates';
import type { CreateEstablishmentParams, AdjustEstablishmentParams } from '../types';

/** 聚合后的单个任务 */
export interface AggregatedTask {
  /** 部门全路径（华翔集团-华翔科技-研发部-前端组） */
  department: string;
  /** 职位 */
  position: string;
  /** 包含的行号列表 */
  rowIndexes: number[];
  /** 该任务下的操作项（已转换为 API 参数） */
  operations: Array<CreateEstablishmentParams | AdjustEstablishmentParams>;
}

export interface AggregationResult {
  tasks: AggregatedTask[];
  totalRows: number;
  totalTasks: number;
}

/** 解析原因字符串为枚举 */
function parseReason(reason: string): 'business_expansion' | 'business_contraction' | 'natural_turnover' | 'other' {
  const map: Record<string, 'business_expansion' | 'business_contraction' | 'natural_turnover' | 'other'> = {
    '业务扩张': 'business_expansion',
    '业务收缩': 'business_contraction',
    '自然流动': 'natural_turnover',
    '其他': 'other',
  };
  return map[reason] ?? 'other';
}

/** 解析编制类型 */
function parseType(typeStr: string): 'formal' | 'temp' {
  return typeStr === '临时编制' ? 'temp' : 'formal';
}

/** 解析「年月」(YYYY-MM) → [year, month]，解析失败返回 [NaN, NaN] */
function parseYearMonth(value: string): [number, number] {
  if (!value) return [NaN, NaN];
  const match = value.match(/^(\d{4})-(\d{1,2})$/);
  if (!match) return [NaN, NaN];
  return [parseInt(match[1], 10), parseInt(match[2], 10)];
}

/**
 * 将 Excel 行转换为创建参数
 */
function toCreateParams(row: ParsedRow): CreateEstablishmentParams {
  const v = row.values;
  const type = parseType(v['编制类型'] || '正式编制');
  const [year, month] = parseYearMonth(v['年月']);
  return {
    departmentId: v['部门全路径'],
    positionId: v['职位'],
    year,
    month,
    quota: parseInt(v['编制名额'], 10),
    reason: parseReason(v['调整原因']),
    remark: v['调整说明'],
    type,
    startDate: type === 'temp' ? v['起效日期'] : undefined,
    endDate: type === 'temp' ? v['失效日期'] : undefined,
  };
}

/**
 * 将 Excel 行转换为调整参数
 *
 * 注：departmentId/positionId/year/month 在提交前由 handleImportWizard
 * 根据「部门全路径+职位+年月」解析后注入到 payload，本聚合器只负责组行号和准备
 * 可由后端按 deptPath+pos+year+month 关联建立 establishmentId 的最小参数。
 */
function toAdjustParams(row: ParsedRow): AdjustEstablishmentParams {
  const v = row.values;
  return {
    establishmentId: '', // 由后端按 deptPath+pos+year+month 查询后回填
    newQuota: parseInt(v['新名额'], 10),
    reason: parseReason(v['调整原因']),
    remark: v['调整说明'],
  };
}

/**
 * 按部门全路径+职位聚合行数据
 */
export function aggregateRows(mode: ImportMode, rows: ParsedRow[]): AggregationResult {
  const map = new Map<string, AggregatedTask>();

  rows.forEach((row) => {
    const dept = row.values['部门全路径'] || '(空)';
    const pos = row.values['职位'] || '(空)';
    const key = `${dept}::${pos}`;

    if (!map.has(key)) {
      map.set(key, {
        department: dept,
        position: pos,
        rowIndexes: [],
        operations: [],
      });
    }
    const task = map.get(key)!;
    task.rowIndexes.push(row.rowIndex);
    task.operations.push(mode === 'create' ? toCreateParams(row) : toAdjustParams(row));
  });

  const tasks = Array.from(map.values());
  return {
    tasks,
    totalRows: rows.length,
    totalTasks: tasks.length,
  };
}
