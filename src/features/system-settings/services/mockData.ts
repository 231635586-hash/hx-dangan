/**
 * Mock 数据初始化
 *
 * v1.0.8 数据底座（M1）：
 * - 10 预置字段分组
 * - 30 字段（5 核心 + 25 非核心，对应钉钉截图）
 * - 150 条字段权限（5 角色 × 30 字段）
 * - 5 条入职登记 mock 数据
 *
 * 字段定义来源：constants/presets.ts
 * 角色默认值：见 DEFAULT_ROLE_PERMISSIONS
 */

import type {
  FieldLibrary,
  FieldGroup,
  FieldPermission,
  FieldType,
  RoleKey,
  FieldVisibility,
  FieldEditability,
} from '../types/field';
import type { OnboardingSubmission } from '@/features/onboarding/types/onboarding';
import { PRESET_GROUPS, CORE_FIELD_METAS, NON_CORE_FIELD_PRESETS, getDefaultInterviewVisibleO, getDefaultInterviewVisibleMP } from '../constants/presets';

// ============ UUID 工具 ============

/**
 * 简易 UUID 生成（前端 mock 用，生产环境由后端提供）
 */
let uuidCounter = 0;
const generateId = (prefix: string): string => {
  uuidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uuidCounter.toString(36).padStart(4, '0')}`;
};

// ============ 字段分组（10 预置）============
export const mockFieldGroups: FieldGroup[] = PRESET_GROUPS.map((g) => ({
  id: generateId('grp'),
  ...g,
}));

// ============ 字段定义（5 核心 + 25 非核心）============

const getGroupId = (code: string): string => {
  const group = mockFieldGroups.find((g) => g.code === code);
  if (!group) {
    throw new Error(`分组 ${code} 不存在（应为预置分组）`);
  }
  return group.id;
};

/**
 * 默认排序：核心字段按预设分组顺序，非核心字段按 PRESET 出现顺序
 */
const buildFields = (): FieldLibrary[] => {
  const nowIso = new Date().toISOString();
  const fields: FieldLibrary[] = [];

  // 1. 5 个核心字段
  CORE_FIELD_METAS.forEach((meta, idx) => {
    fields.push({
      id: generateId('fld'),
      code: meta.code,
      label: meta.defaultLabel,
      type: meta.type,
      groupId: getGroupId(meta.groupCode),
      sortOrder: idx,
      displayInProfile: meta.defaultDisplayInProfile,
      displayInOnboarding: meta.defaultDisplayInOnboarding,
      requiredInOnboarding: meta.defaultRequiredInOnboarding,
      displayInPersonalShow: meta.defaultDisplayInPersonalShow,
      // v3.7.3 面试登记表默认值（核心字段在 O 和 M/P 都默认可见）
      interviewVisibleO: getDefaultInterviewVisibleO(meta.code),
      interviewVisibleMP: getDefaultInterviewVisibleMP(meta.code),
      isSystem: true, // 核心字段
      isActive: true,
      validators: getDefaultValidators(meta.type),
      defaultValue: undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  });

  // 2. 25 个非核心字段 + 1 个「实名认证」= 26 个
  // 注意：repos presets 有 1 个系统字段（实名认证，isSystem true, type='text' 但 UI 显示 "系统"）
  let sortOrder = 5;
  NON_CORE_FIELD_PRESETS.forEach((meta) => {
    // 实名认证是 type 不显示，仅用于显示「系统已自动实名」
    const isRealNameAuth = meta.code === 'real_name_auth';

    fields.push({
      id: generateId('fld'),
      code: meta.code,
      label: meta.label,
      type: (isRealNameAuth ? 'text' : meta.type) as FieldType,
      groupId: getGroupId(meta.groupCode),
      sortOrder: sortOrder++,
      // 默认场景显示：基本全开，除敏感字段
      displayInProfile: !isSensitive(meta.code),
      displayInOnboarding: false,
      requiredInOnboarding: false,
      displayInPersonalShow: isShowable(meta.code),
      // v3.7.3 面试登记表默认值（按职级常识预填，详见 presets.ts INTERVIEW_DEFAULT_VISIBILITY）
      interviewVisibleO: getDefaultInterviewVisibleO(meta.code),
      interviewVisibleMP: getDefaultInterviewVisibleMP(meta.code),
      isSystem: isRealNameAuth, // 「实名认证」算系统字段
      isActive: true,
      validators: isRealNameAuth ? [] : getDefaultValidators(meta.type as FieldType),
      // v3.2：选项 value 自动 = label
      options: meta.type === 'select' ? normalizeOptionsValueToLabel(getDefaultOptions(meta.code)) : undefined,
      helpText: meta.helpText,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  });

  return fields;
};

/**
 * 默认校验规则（按 type）
 */
function getDefaultValidators(type: FieldType) {
  switch (type) {
    case 'text':
      return [{ type: 'maxLength' as const, value: 128 }];
    case 'textarea':
      return [{ type: 'maxLength' as const, value: 1000 }];
    case 'number':
      return [];
    case 'date':
      return [{ type: 'dateFormat' as const, value: 'YYYY-MM-DD' }];
    case 'select':
      return [{ type: 'inOptions' as const }];
    case 'file':
      return [{ type: 'maxLength' as const, value: 255 }];
    case 'computed':
      return [];
    default:
      return [];
  }
}

/**
 * 敏感字段（默认不在 personal_show 显示，建议打码）
 */
function isSensitive(code: string): boolean {
  return ['id_card', 'bank_account'].includes(code);
}

/**
 * 可在员工之间相互显示的字段
 */
function isShowable(code: string): boolean {
  // 敏感字段不允许相互显示
  return !isSensitive(code);
}

/**
 * 选项类字段的默认选项（v3.2: value 自动 = label，HR 不感知 value）
 *
 * 注意：下面"value"用作本系统**内部临时**标识（mock 数据间引用），
 * 落地后用户界面不再暴露 value 字段。
 */
function getDefaultOptions(code: string) {
  const optionsMap: Record<string, Array<{ value: string; label: string }>> = {
    position: [
      { value: '研发工程师', label: '研发工程师' },
      { value: '产品经理', label: '产品经理' },
      { value: '设计师', label: '设计师' },
      { value: '销售', label: '销售' },
      { value: 'HR', label: 'HR' },
    ],
    office_location: [
      { value: '总部', label: '总部' },
      { value: '上海分公司', label: '上海分公司' },
      { value: '北京分公司', label: '北京分公司' },
      { value: '深圳分公司', label: '深圳分公司' },
    ],
    employee_type: [
      { value: '正式员工', label: '正式员工' },
      { value: '试用期员工', label: '试用期员工' },
      { value: '实习生', label: '实习生' },
    ],
    gender: [
      { value: '男', label: '男' },
      { value: '女', label: '女' },
    ],
    marital_status: [
      { value: '未婚', label: '未婚' },
      { value: '已婚', label: '已婚' },
      { value: '离异', label: '离异' },
    ],
    political_status: [
      { value: '群众', label: '群众' },
      { value: '共青团员', label: '共青团员' },
      { value: '党员', label: '党员' },
      { value: '预备党员', label: '预备党员' },
    ],
    highest_education: [
      { value: '高中', label: '高中' },
      { value: '大专', label: '大专' },
      { value: '本科', label: '本科' },
      { value: '硕士', label: '硕士' },
      { value: '博士', label: '博士' },
    ],
    degree: [
      { value: '无', label: '无' },
      { value: '副学士', label: '副学士' },
      { value: '学士', label: '学士' },
      { value: '硕士', label: '硕士' },
      { value: '博士', label: '博士' },
    ],
    contract_type: [
      { value: '劳动合同', label: '劳动合同' },
      { value: '实习协议', label: '实习协议' },
      { value: '劳务合同', label: '劳务合同' },
    ],
  };

  return { items: optionsMap[code] ?? [] };
}

/**
 * 规范化选项：把 value 强制等于 label（v3.2 决策）
 */
function normalizeOptionsValueToLabel(
  options: { items: Array<{ value: string; label: string }> }
): { items: Array<{ value: string; label: string; cascade?: never }> } {
  return {
    items: options.items.map((it) => ({
      value: it.label,
      label: it.label,
      cascade: undefined,
    })),
  };
}

export const mockFields: FieldLibrary[] = buildFields();

// ============ 字段权限（5 角色 × 30 字段 = 150 条）============

/**
 * 默认角色权限矩阵
 * 5 角色 × visibility × editability × maskType
 */
interface RoleDefault {
  visibility: FieldVisibility;
  editability: FieldEditability;
  maskType?: 'none' | 'middle' | 'full';
}

const DEFAULT_ROLE_PERMISSIONS: Record<RoleKey, RoleDefault> = {
  // 系统管理员：完全权限
  sys_admin: {
    visibility: 'visible',
    editability: 'editable',
  },
  // HR 管理员：完全权限
  hr_admin: {
    visibility: 'visible',
    editability: 'editable',
  },
  // 部门管理员：可见可编辑（敏感字段打码）
  dept_admin: {
    visibility: 'visible',
    editability: 'editable',
    maskType: 'none',
  },
  // 员工本人：自己可见可编辑，敏感字段打码
  employee: {
    visibility: 'visible',
    editability: 'editable', // 由 PermissionFilter 决定是否 self-only
    maskType: 'none',
  },
  // 应聘者（未登录）：默认不可见
  applicant: {
    visibility: 'hidden',
    editability: 'editable', // 在公开入职表场景下，候选人可见自己提交的
  },
};

/**
 * 敏感字段的 mask 规则（按角色）
 */
const SENSITIVE_FIELDS_MASK: Record<string, Record<RoleKey, 'middle' | 'full' | 'none'>> = {
  // 身份证
  id_card: {
    sys_admin: 'none',
    hr_admin: 'none',
    dept_admin: 'middle', // 中间打码
    employee: 'middle',
    applicant: 'full', // 隐藏
  },
  // 银行卡
  bank_account: {
    sys_admin: 'none',
    hr_admin: 'none',
    dept_admin: 'middle',
    employee: 'middle',
    applicant: 'full',
  },
};

export const mockFieldPermissions: FieldPermission[] = (() => {
  const perms: FieldPermission[] = [];
  mockFields.forEach((field) => {
    (Object.keys(DEFAULT_ROLE_PERMISSIONS) as RoleKey[]).forEach((role) => {
      const defaultPerm = DEFAULT_ROLE_PERMISSIONS[role];
      let maskType: 'none' | 'middle' | 'full' | undefined = defaultPerm.maskType;

      // 敏感字段按角色特殊处理
      const sensitiveMask = SENSITIVE_FIELDS_MASK[field.code]?.[role];
      if (sensitiveMask) {
        maskType = sensitiveMask;
        if (sensitiveMask === 'full') {
          // 完全打码等价于 hidden
          perms.push({
            id: generateId('perm'),
            roleKey: role,
            fieldId: field.id,
            visibility: 'hidden',
            editability: defaultPerm.editability,
            maskType: 'full',
          });
          return;
        }
      }

      perms.push({
        id: generateId('perm'),
        roleKey: role,
        fieldId: field.id,
        visibility: defaultPerm.visibility,
        editability: defaultPerm.editability,
        maskType,
      });
    });
  });
  return perms;
})();

// ============ 入职登记 Mock（5 条）============

const sampleDate = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
};

export const mockOnboardingSubmissions: OnboardingSubmission[] = (() => {
  const submissions: OnboardingSubmission[] = [];

  // 1. 已归档（3 条历史）
  for (let i = 1; i <= 3; i++) {
    submissions.push({
      id: generateId('ob'),
      token: generateId('tok'),
      expiresAt: sampleDate(-30 * i),
      templateSnapshotId: undefined,
      fieldValues: {
        name: `张三 ${i}`,
        phone: `1380000000${i}`,
        position: 'developer',
        email: `zhangsan${i}@example.com`,
        highest_education: 'bachelor',
      },
      status: 'archived',
      submittedAt: sampleDate(-30 * i - 1),
      approvedAt: sampleDate(-30 * i - 2),
      generatedPersonId: generateId('person'),
      createdAt: sampleDate(-30 * i),
    });
  }

  // 2. 已驳回（1 条）
  submissions.push({
    id: generateId('ob'),
    token: generateId('tok'),
    expiresAt: sampleDate(-7),
    templateSnapshotId: undefined,
    fieldValues: {
      name: '李四',
      phone: '13900000000',
      position: 'product_manager',
      email: 'lisi@example.com',
    },
    status: 'rejected',
    rejectReason: '身份证照片不清晰，请重新上传',
    submittedAt: sampleDate(-8),
    createdAt: sampleDate(-8),
  });

  // 3. 待审批（1 条）
  submissions.push({
    id: generateId('ob'),
    token: generateId('tok'),
    expiresAt: sampleDate(7), // 未来 7 天过期
    templateSnapshotId: undefined,
    fieldValues: {
      name: '王五',
      phone: '13700000000',
      position: 'designer',
      email: 'wangwu@example.com',
      highest_education: 'master',
      emergency_contact_name: '王女士',
      emergency_contact_relation: '母亲',
      emergency_contact_phone: '13600000000',
    },
    status: 'submitted',
    submittedAt: sampleDate(-1),
    createdAt: sampleDate(-3),
  });

  return submissions;
})();

// ============ 导出工具函数 ============

/**
 * 按 group code 获取所有字段
 */
export const getFieldsByGroup = (groupCode: string): FieldLibrary[] => {
  const group = mockFieldGroups.find((g) => g.code === groupCode);
  if (!group) return [];
  return mockFields
    .filter((f) => f.groupId === group.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
};

/**
 * 按 code 获取字段
 */
export const getFieldByCode = (code: string): FieldLibrary | undefined => {
  return mockFields.find((f) => f.code === code);
};

/**
 * 按 group id 获取分组
 */
export const getGroupById = (id: string): FieldGroup | undefined => {
  return mockFieldGroups.find((g) => g.id === id);
};

/**
 * 按 group id 获取字段
 */
export const getFieldsByGroupId = (groupId: string): FieldLibrary[] => {
  return mockFields
    .filter((f) => f.groupId === groupId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
};

/**
 * 重新导出 uuid 生成器供 services 使用
 */
export { generateId };
