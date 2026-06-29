/**
 * 字段权限 API 服务
 *
 * v1.0.8 M1 数据底座
 * 角色 × 字段 × 可见 × 可编辑 × 打码
 */

import type {
  ApiResponse,
  FieldPermission,
  RoleKey,
  FieldVisibility,
  FieldEditability,
  FieldMaskType,
} from '../types/field';
import { mockFieldPermissions, generateId } from './mockData';

const delay = (ms = 300): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

let permissions = [...mockFieldPermissions];

/**
 * 按角色获取所有权限
 */
export const listByRole = async (
  roleKey: RoleKey
): Promise<ApiResponse<FieldPermission[]>> => {
  await delay();
  const data = permissions.filter((p) => p.roleKey === roleKey);
  return { code: 0, data };
};

/**
 * 按字段获取所有权限
 */
export const listByField = async (
  fieldId: string
): Promise<ApiResponse<FieldPermission[]>> => {
  await delay();
  const data = permissions.filter((p) => p.fieldId === fieldId);
  return { code: 0, data };
};

/**
 * 获取所有权限
 */
export const listAll = async (): Promise<ApiResponse<FieldPermission[]>> => {
  await delay();
  return { code: 0, data: [...permissions] };
};

/**
 * 设置单条权限（upsert）
 */
export const set = async (
  roleKey: RoleKey,
  fieldId: string,
  perm: {
    visibility: FieldVisibility;
    editability: FieldEditability;
    maskType?: FieldMaskType;
  }
): Promise<ApiResponse<FieldPermission>> => {
  await delay();
  const idx = permissions.findIndex(
    (p) => p.roleKey === roleKey && p.fieldId === fieldId
  );
  if (idx !== -1) {
    const updated = {
      ...permissions[idx],
      ...perm,
    };
    permissions = [
      ...permissions.slice(0, idx),
      updated,
      ...permissions.slice(idx + 1),
    ];
    return { code: 0, data: updated };
  }
  const created: FieldPermission = {
    id: generateId('perm'),
    roleKey,
    fieldId,
    ...perm,
  };
  permissions = [...permissions, created];
  return { code: 0, data: created };
};

/**
 * 批量设置角色权限
 */
export const setMany = async (
  roleKey: RoleKey,
  perms: Array<{
    fieldId: string;
    visibility: FieldVisibility;
    editability: FieldEditability;
    maskType?: FieldMaskType;
  }>
): Promise<ApiResponse<FieldPermission[]>> => {
  await delay();
  // 简化：循环调用 set
  for (const perm of perms) {
    await set(roleKey, perm.fieldId, {
      visibility: perm.visibility,
      editability: perm.editability,
      maskType: perm.maskType,
    });
  }
  return listByRole(roleKey);
};

/**
 * 重置为默认值（v1.0.8 简化：直接 reload mock）
 */
export const resetToDefault = async (
  roleKey: RoleKey
): Promise<ApiResponse<null>> => {
  await delay();
  permissions = [
    ...permissions.filter((p) => p.roleKey !== roleKey),
    ...mockFieldPermissions.filter((p) => p.roleKey === roleKey),
  ];
  return { code: 0, data: null };
};

export const permissionApi = {
  listByRole,
  listByField,
  listAll,
  set,
  setMany,
  resetToDefault,
};

export default permissionApi;
