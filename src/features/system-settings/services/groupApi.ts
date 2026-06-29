/**
 * 字段分组 API 服务
 *
 * v1.0.8 M1 数据底座
 */

import type { ApiResponse, FieldGroup } from '../types/field';
import { mockFieldGroups, mockFields, generateId } from './mockData';

const delay = (ms = 300): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

let groups = [...mockFieldGroups];

/**
 * 获取所有字段分组（按 sortOrder 排序）
 */
export const list = async (): Promise<ApiResponse<FieldGroup[]>> => {
  await delay();
  const data = [...groups].sort((a, b) => a.sortOrder - b.sortOrder);
  return { code: 0, data };
};

/**
 * 按 id 获取分组
 */
export const getById = async (
  id: string
): Promise<ApiResponse<FieldGroup | null>> => {
  await delay();
  const group = groups.find((g) => g.id === id) ?? null;
  return { code: 0, data: group };
};

/**
 * 按 code 获取分组
 */
export const getByCode = async (
  code: string
): Promise<ApiResponse<FieldGroup | null>> => {
  await delay();
  const group = groups.find((g) => g.code === code) ?? null;
  return { code: 0, data: group };
};

/**
 * 新增分组（仅支持自定义分组，预置分组不可新增）
 */
export const create = async (
  data: Omit<FieldGroup, 'id'>
): Promise<ApiResponse<FieldGroup>> => {
  await delay();
  // code 唯一性校验
  if (groups.some((g) => g.code === data.code)) {
    return {
      code: 1,
      data: {} as FieldGroup,
      message: `分组 code "${data.code}" 已存在`,
    };
  }
  const newGroup: FieldGroup = {
    id: generateId('grp'),
    ...data,
  };
  groups = [...groups, newGroup];
  return { code: 0, data: newGroup };
};

/**
 * 更新分组
 */
export const update = async (
  id: string,
  patch: Partial<FieldGroup>
): Promise<ApiResponse<FieldGroup>> => {
  await delay();
  const idx = groups.findIndex((g) => g.id === id);
  if (idx === -1) {
    return { code: 1, data: {} as FieldGroup, message: '分组不存在' };
  }
  const existing = groups[idx];
  // 预置分组不允许改 code
  if (existing.isPreset && patch.code && patch.code !== existing.code) {
    return {
      code: 1,
      data: existing,
      message: '预置分组不可改 code',
    };
  }
  const updated: FieldGroup = { ...existing, ...patch, id: existing.id };
  groups = [...groups.slice(0, idx), updated, ...groups.slice(idx + 1)];
  return { code: 0, data: updated };
};

/**
 * 删除分组（仅当分组无字段时可删）
 */
export const remove = async (id: string): Promise<ApiResponse<null>> => {
  await delay();
  const existing = groups.find((g) => g.id === id);
  if (!existing) {
    return { code: 1, data: null, message: '分组不存在' };
  }
  if (existing.isPreset) {
    return { code: 1, data: null, message: '预置分组不可删除' };
  }
  const hasFields = mockFields.some((f) => f.groupId === id);
  if (hasFields) {
    return { code: 1, data: null, message: '分组下存在字段，不可删除' };
  }
  groups = groups.filter((g) => g.id !== id);
  return { code: 0, data: null };
};

/**
 * 重新排序分组
 */
export const reorder = async (
  orders: Array<{ id: string; sortOrder: number }>
): Promise<ApiResponse<null>> => {
  await delay();
  groups = groups.map((g) => {
    const found = orders.find((o) => o.id === g.id);
    return found ? { ...g, sortOrder: found.sortOrder } : g;
  });
  return { code: 0, data: null };
};

/**
 * 折叠/展开分组（前端 UI 状态，v1.0.8 mock 不持久化）
 */
export const toggleCollapsed = async (
  id: string
): Promise<ApiResponse<null>> => {
  await delay();
  // v1.0.8 折叠状态默认存储在本地 localStorage，不在 field API 中持久化
  return { code: 0, data: null };
};

export const groupApi = {
  list,
  getById,
  getByCode,
  create,
  update,
  remove,
  reorder,
  toggleCollapsed,
};

export default groupApi;
