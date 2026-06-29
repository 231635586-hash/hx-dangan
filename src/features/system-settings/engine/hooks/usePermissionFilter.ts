/**
 * usePermissionFilter Hook（M2 引擎层）
 *
 * 根据角色 × 字段权限，决定：
 * 1. 字段是否对该角色可见（visibility）
 * 2. 字段值是否需要打码（maskType）
 * 3. 字段是否可编辑（editability）
 */

import { useMemo } from 'react';
import type { FieldLibrary, FieldPermission, RoleKey } from '../../types/field';
import { maskValue } from '../utils/maskField';
import { mockFieldPermissions } from '../../services/mockData';

export interface PermissionFilterResult {
  /** 字段是否对该角色可见 */
  allowed: boolean;
  /** 经打码处理后的字段值 */
  adjustedValue: unknown;
  /** 该角色对该字段的可编辑性 */
  editability: 'editable' | 'readonly' | 'self';
}

/**
 * @param field 字段定义
 * @param role 当前用户角色
 * @param value 当前字段值（未打码）
 * @param selfOwn 字段值是否属于当前用户自己（用于 'self' editability）
 */
export function usePermissionFilter(
  field: FieldLibrary,
  role: RoleKey,
  value: unknown,
  selfOwn: boolean = true
): PermissionFilterResult {
  return useMemo<PermissionFilterResult>(() => {
    // 系统管理员 + HR 管理员：完全权限
    if (role === 'sys_admin' || role === 'hr_admin') {
      return { allowed: true, adjustedValue: value, editability: 'editable' };
    }

    // 字段级权限（直接从 mock 读取，v1.0.9 接 API 后改为 useQuery）
    const perm = mockFieldPermissions.find(
      (p) => p.fieldId === field.id && p.roleKey === role
    );

    if (!perm || perm.visibility === 'hidden') {
      return {
        allowed: false,
        adjustedValue: undefined,
        editability: 'readonly',
      };
    }

    // 处理打码
    let adjustedValue = value;
    if (perm.maskType && perm.maskType !== 'none') {
      adjustedValue = maskValue(value, perm.maskType);
    }

    // 处理 'self' editability：只有当用户自己时才能编辑
    let editability: 'editable' | 'readonly' | 'self' = perm.editability;
    if (editability === 'self' && !selfOwn) {
      editability = 'readonly';
    }

    return {
      allowed: true,
      adjustedValue,
      editability,
    };
  }, [field.id, role, value, selfOwn]);
}
