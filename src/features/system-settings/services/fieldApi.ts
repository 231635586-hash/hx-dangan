/**
 * 字段 API 服务
 *
 * v1.0.8 M1 数据底座
 * 沿用 organization/api.ts 的标准结构：mock + delay + 副本可变
 */

import type { ApiResponse, FieldLibrary, RoleKey } from '../types/field';
import { SYSTEM_FIELD_CODES } from '../types/field';
import { mockFields, generateId } from './mockData';
import { CORE_FIELD_METAS, NON_CORE_FIELD_PRESETS } from '../constants/presets';

// ============ v3.7 历史数据修复：预置字段 code 集合 ============

/**
 * 所有预置字段的 code（CORE + 非核心预置）。
 * 用于 list() 时给历史数据补回 isCustom 标识（v3.7 之前创建的新字段丢失了标识）。
 */
const PRESET_FIELD_CODES = new Set<string>([
  ...CORE_FIELD_METAS.map((m) => m.code),
  ...NON_CORE_FIELD_PRESETS.map((m) => m.code),
]);

// ============ 模拟延迟 ============

const delay = (ms = 300): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ============ 模拟数据副本（可变）============

let fields = [...mockFields];

// ============ 公共 API ============

/**
 * 获取所有字段（按 sort_order 排序）
 *
 * v3.7 修复：给历史数据补回 isCustom 标识
 *  · code 在 PRESET_FIELD_CODES 里 → 预置字段 (isCustom=false)
 *  · code 不在预置列表里 → 用户新建字段（isCustom=true）
 */
export const list = async (): Promise<ApiResponse<FieldLibrary[]>> => {
  await delay();
  const data = [...fields]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((f) => ({
      ...f,
      isCustom: f.isCustom ?? !PRESET_FIELD_CODES.has(f.code),
    }));
  return { code: 0, data };
};

/**
 * 按分组 code 获取字段（用于字段库分组列表渲染）
 */
export const listByGroup = async (
  groupId: string
): Promise<ApiResponse<FieldLibrary[]>> => {
  await delay();
  const data = fields
    .filter((f) => f.groupId === groupId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((f) => ({
      ...f,
      isCustom: f.isCustom ?? !PRESET_FIELD_CODES.has(f.code),
    }));
  return { code: 0, data };
};

/**
 * 按 id 获取字段
 */
export const getById = async (
  id: string
): Promise<ApiResponse<FieldLibrary | null>> => {
  await delay();
  const field = fields.find((f) => f.id === id) ?? null;
  return { code: 0, data: field };
};

/**
 * 按 code 获取字段
 */
export const getByCode = async (
  code: string
): Promise<ApiResponse<FieldLibrary | null>> => {
  await delay();
  const field = fields.find((f) => f.code === code) ?? null;
  return { code: 0, data: field };
};

/**
 * 创建新字段
 */
export const create = async (
  data: Omit<FieldLibrary, 'id' | 'createdAt' | 'updatedAt'>
): Promise<ApiResponse<FieldLibrary>> => {
  await delay();

  // 校验 code 唯一性
  if (fields.some((f) => f.code === data.code)) {
    return {
      code: 1,
      data: {} as FieldLibrary,
      message: `字段 code "${data.code}" 已存在`,
    };
  }

  const nowIso = new Date().toISOString();
  const newField: FieldLibrary = {
    id: generateId('fld'),
    ...data,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  fields = [...fields, newField];
  return { code: 0, data: newField };
};

/**
 * 更新字段（如 type 是核心字段则不允许改 type/code）
 */
export const update = async (
  id: string,
  patch: Partial<FieldLibrary>
): Promise<ApiResponse<FieldLibrary>> => {
  await delay();

  const idx = fields.findIndex((f) => f.id === id);
  if (idx === -1) {
    return { code: 1, data: {} as FieldLibrary, message: '字段不存在' };
  }

  const existing = fields[idx];

  // 核心字段保护
  if (existing.isSystem) {
    if (patch.type && patch.type !== existing.type) {
      return {
        code: 1,
        data: existing,
        message: '核心字段不可改 type',
      };
    }
    if (patch.code && patch.code !== existing.code) {
      return {
        code: 1,
        data: existing,
        message: '核心字段不可改 code',
      };
    }
  }

  // code 唯一性校验
  if (patch.code && patch.code !== existing.code) {
    if (fields.some((f) => f.code === patch.code)) {
      return {
        code: 1,
        data: existing,
        message: `字段 code "${patch.code}" 已存在`,
      };
    }
  }

  const updated: FieldLibrary = {
    ...existing,
    ...patch,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  fields = [...fields.slice(0, idx), updated, ...fields.slice(idx + 1)];
  return { code: 0, data: updated };
};

/**
 * 删除字段（仅引用次数 = 0 时可硬删，v1.0.8 简化暂不校验引用）
 */
export const remove = async (id: string): Promise<ApiResponse<null>> => {
  await delay();
  const existing = fields.find((f) => f.id === id);
  if (!existing) {
    return { code: 1, data: null, message: '字段不存在' };
  }
  if (existing.isSystem) {
    return { code: 1, data: null, message: '核心字段不可删除' };
  }
  fields = fields.filter((f) => f.id !== id);
  return { code: 0, data: null };
};

/**
 * 切换字段激活状态（启用/停用）
 */
export const toggleActive = async (
  id: string,
  isActive: boolean
): Promise<ApiResponse<null>> => {
  await delay();
  return update(id, { isActive }).then((res) => ({
    code: res.code,
    data: null,
    message: res.message,
  }));
};

/**
 * 字段排序（在分组内或跨分组）
 */
export const reorderField = async (
  id: string,
  newSortOrder: number,
  newGroupId?: string
): Promise<ApiResponse<null>> => {
  await delay();
  const existing = fields.find((f) => f.id === id);
  if (!existing) {
    return { code: 1, data: null, message: '字段不存在' };
  }
  const patch: Partial<FieldLibrary> = { sortOrder: newSortOrder };
  if (newGroupId && newGroupId !== existing.groupId) {
    patch.groupId = newGroupId;
  }
  await update(id, patch);
  return { code: 0, data: null };
};

/**
 * 按角色获取可见字段（用于档案页/入职表渲染）
 */
export const listVisibleForRole = async (
  role: RoleKey,
  scene: 'profile' | 'onboarding' | 'personalShow'
): Promise<ApiResponse<FieldLibrary[]>> => {
  await delay();
  const sceneKey =
    scene === 'profile'
      ? 'displayInProfile'
      : scene === 'onboarding'
      ? 'displayInOnboarding'
      : 'displayInPersonalShow';
  const data = fields
    .filter((f) => f.isActive && f[sceneKey])
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return { code: 0, data };
};

/**
 * v3.7.3 切换字段在面试登记表的可见性（O 职级 或 M/P 职级）
 *
 * type='O'    → 修改 interviewVisibleO
 * type='MP'   → 修改 interviewVisibleMP
 */
export const toggleInterviewVisibility = async (
  id: string,
  type: 'O' | 'MP',
  value: boolean
): Promise<ApiResponse<null>> => {
  await delay();
  const patch: Partial<FieldLibrary> =
    type === 'O' ? { interviewVisibleO: value } : { interviewVisibleMP: value };
  const res = await update(id, patch);
  return {
    code: res.code,
    data: null,
    message: res.message,
  };
};

// ============ 批量工具 ============

/**
 * 获取所有核心字段
 */
export const getSystemFields = (): FieldLibrary[] => {
  return fields.filter((f) => SYSTEM_FIELD_CODES.includes(f.code as never));
};

// ============ export 集合 ============

export const fieldApi = {
  list,
  listByGroup,
  listVisibleForRole,
  getById,
  getByCode,
  create,
  update,
  remove,
  toggleActive,
  toggleInterviewVisibility,
  reorderField,
  getSystemFields,
};

export default fieldApi;
