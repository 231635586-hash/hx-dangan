/**
 * 编制导入 Lookup 提供器
 *
 * V1.4：包装部门/职位/已有编制数据，为导入校验器提供名称存在性查询。
 * - 部门按「完整路径」(华翔集团-华翔科技-研发部) 进行匹配
 * - 当前使用 mock 数据源；接入真实后端时替换实现即可。
 */

import {
  getAllDepartments,
  getDepartmentFullPath,
  getDepartmentIdByPath,
  mockPositions,
  mockEstablishments,
} from './mockData';
import type { NameLookup } from './establishmentValidator';

let cachedLookup: NameLookup | null = null;

/** 获取（或构建）Lookup 实例 */
export function getEstablishmentLookup(): NameLookup {
  if (cachedLookup) return cachedLookup;

  // 部门全路径集合（华翔集团-华翔科技-研发部）
  const departmentPaths = new Set<string>();
  getAllDepartments().forEach((d) => {
    departmentPaths.add(getDepartmentFullPath(d.id));
  });

  // 职位名称集合
  const positionNames = new Set<string>();
  mockPositions.forEach((p) => {
    positionNames.add(p.name);
  });

  // 已有编制 key 集合（按部门路径+职位名+年+月）
  const existingKeys = new Set<string>();
  mockEstablishments.forEach((e) => {
    const deptPath = getDepartmentFullPath(e.departmentId);
    const pos = mockPositions.find((p) => p.id === e.positionId);
    if (pos) {
      existingKeys.add(`${deptPath}::${pos.name}::${e.year}::${e.month}`);
    }
  });

  cachedLookup = {
    hasDepartment: (path) => departmentPaths.has(path),
    hasPosition: (name) => positionNames.has(name),
    hasExistingEstablishment: (deptPath, pos, year, month) =>
      existingKeys.has(`${deptPath}::${pos}::${year}::${month}`),
  };

  return cachedLookup;
}

/**
 * 工具：把部门全路径解析为 ID（供导入提交时使用）
 * 找不到时返回 null，调用方应已在校验阶段阻止这类行进入提交队列。
 */
export const resolveDepartmentIdByPath = (path: string): string | null =>
  getDepartmentIdByPath(path);

/** 重置缓存（在数据变更后调用） */
export function resetEstablishmentLookup() {
  cachedLookup = null;
}
