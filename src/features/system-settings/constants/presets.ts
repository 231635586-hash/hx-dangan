/**
 * 系统设置预置数据
 *
 * v1.0.8 钉钉简化版：
 * - 预置 10 个字段分组（与钉钉截图对齐）
 * - 5 个核心字段定义（不可改 type/code）
 *
 * 见 PRD §14.6.1 + 钉钉「员工档案字段设置」截图
 */

import type { FieldGroup } from '../types/field';

/**
 * 预置 10 个分组（PRD 决策②）
 * 钉钉截图中的分组顺序：系统信息 → 基本信息 → 工作信息 → 个人信息
 *                     → 学历信息 → 银行卡 → 合同信息 → 紧急联系 → 家庭信息 → 个人材料
 */
export const PRESET_GROUPS: Omit<FieldGroup, 'id'>[] = [
  {
    code: 'system_info',
    label: '系统信息',
    sortOrder: 0,
    isPreset: true,
    icon: 'shield',
  },
  {
    code: 'basic_info',
    label: '基本信息',
    sortOrder: 1,
    isPreset: true,
    icon: 'user',
  },
  {
    code: 'work_info',
    label: '工作信息',
    sortOrder: 2,
    isPreset: true,
    icon: 'briefcase',
  },
  {
    code: 'personal_info',
    label: '个人信息',
    sortOrder: 3,
    isPreset: true,
    icon: 'id-card',
  },
  {
    code: 'education',
    label: '学历信息',
    sortOrder: 4,
    isPreset: true,
    icon: 'graduation-cap',
  },
  {
    code: 'bank',
    label: '银行卡',
    sortOrder: 5,
    isPreset: true,
    icon: 'credit-card',
  },
  {
    code: 'contract',
    label: '合同信息',
    sortOrder: 6,
    isPreset: true,
    icon: 'file-text',
  },
  {
    code: 'emergency',
    label: '紧急联系',
    sortOrder: 7,
    isPreset: true,
    icon: 'phone-call',
  },
  {
    code: 'family',
    label: '家庭信息',
    sortOrder: 8,
    isPreset: true,
    icon: 'users',
  },
  {
    code: 'personal_files',
    label: '个人材料',
    sortOrder: 9,
    isPreset: true,
    icon: 'folder',
  },
];

/**
 * 5 个核心字段的元数据定义（PRD 决策⑤）
 *
 * 这些字段在字段库中 is_system=true：
 * - 不可改 type
 * - 不可改 code
 * - 但可改 label / 必填 / 可见性 / 默认值
 */
export interface CoreFieldMeta {
  code: string;
  defaultLabel: string;
  type: 'text' | 'date';
  groupCode: string; // 引用 preset 分组的 code
  isSystem: true;
  /** 默认场景显示开关 */
  defaultDisplayInProfile: boolean;
  defaultDisplayInOnboarding: boolean;
  defaultRequiredInOnboarding: boolean;
  defaultDisplayInPersonalShow: boolean;
}

export const CORE_FIELD_METAS: CoreFieldMeta[] = [
  {
    code: 'name',
    defaultLabel: '姓名',
    type: 'text',
    groupCode: 'basic_info',
    isSystem: true,
    defaultDisplayInProfile: true,
    defaultDisplayInOnboarding: true,
    defaultRequiredInOnboarding: true,
    defaultDisplayInPersonalShow: true,
  },
  {
    code: 'employee_no',
    defaultLabel: '工号',
    type: 'text',
    groupCode: 'basic_info',
    isSystem: true,
    defaultDisplayInProfile: true,
    defaultDisplayInOnboarding: false,
    defaultRequiredInOnboarding: false,
    defaultDisplayInPersonalShow: false,
  },
  {
    code: 'id_card',
    defaultLabel: '身份证',
    type: 'text',
    groupCode: 'personal_info',
    isSystem: true,
    defaultDisplayInProfile: true,
    defaultDisplayInOnboarding: false,
    defaultRequiredInOnboarding: false,
    defaultDisplayInPersonalShow: false,
  },
  {
    code: 'phone',
    defaultLabel: '手机号',
    type: 'text',
    groupCode: 'basic_info',
    isSystem: true,
    defaultDisplayInProfile: true,
    defaultDisplayInOnboarding: true,
    defaultRequiredInOnboarding: true,
    defaultDisplayInPersonalShow: true,
  },
  {
    code: 'hire_date',
    defaultLabel: '入职时间',
    type: 'date',
    groupCode: 'work_info',
    isSystem: true,
    defaultDisplayInProfile: true,
    defaultDisplayInOnboarding: false,
    defaultRequiredInOnboarding: false,
    defaultDisplayInPersonalShow: true,
  },
];

/**
 * 非核心字段的预置（钉钉截图字段对应）
 *
 * 注：完整 mock 数据写入 mockData.ts，这里只放关键定义
 */
export const NON_CORE_FIELD_PRESETS = [
  // 系统信息
  { code: 'real_name_auth', label: '实名认证', type: 'text', groupCode: 'system_info', isSystem: true }, // type 显示为 "-"，系统自动

  // 基本信息（5 核心之外的字段）
  { code: 'email', label: '邮箱', type: 'text', groupCode: 'basic_info' },
  { code: 'department', label: '部门', type: 'text', groupCode: 'basic_info' },
  { code: 'direct_manager', label: '直属主管', type: 'text', groupCode: 'basic_info' },
  { code: 'position', label: '职位', type: 'select', groupCode: 'basic_info' },
  { code: 'extension', label: '分机号', type: 'text', groupCode: 'basic_info' },
  { code: 'office_location', label: '办公地点', type: 'select', groupCode: 'basic_info' },
  { code: 'remark', label: '备注', type: 'textarea', groupCode: 'basic_info' },
  { code: 'tenure', label: '司龄', type: 'text', groupCode: 'basic_info', helpText: '系统计算字段' },

  // 工作信息
  { code: 'employee_type', label: '员工类型', type: 'select', groupCode: 'work_info' },
  { code: 'probation_end_date', label: '试用期截止', type: 'date', groupCode: 'work_info' },

  // 个人信息
  { code: 'birth_date', label: '出生日期', type: 'date', groupCode: 'personal_info' },
  { code: 'gender', label: '性别', type: 'select', groupCode: 'personal_info' },
  { code: 'nationality', label: '民族', type: 'text', groupCode: 'personal_info' },
  { code: 'marital_status', label: '婚姻状况', type: 'select', groupCode: 'personal_info' },
  { code: 'political_status', label: '政治面貌', type: 'select', groupCode: 'personal_info' },
  { code: 'party_join_date', label: '入党日期', type: 'date', groupCode: 'personal_info' },

  // 学历信息
  { code: 'highest_education', label: '最高学历', type: 'select', groupCode: 'education' },
  { code: 'degree', label: '学位', type: 'select', groupCode: 'education' },
  { code: 'school', label: '毕业院校', type: 'text', groupCode: 'education' },
  { code: 'major', label: '所学专业', type: 'text', groupCode: 'education' },
  { code: 'graduation_date', label: '毕业时间', type: 'date', groupCode: 'education' },

  // 银行卡
  { code: 'bank_name', label: '开户行', type: 'text', groupCode: 'bank' },
  { code: 'bank_account', label: '银行卡号', type: 'text', groupCode: 'bank' },

  // 合同信息
  { code: 'contract_no', label: '合同编号', type: 'text', groupCode: 'contract' },
  { code: 'contract_type', label: '合同类型', type: 'select', groupCode: 'contract' },
  { code: 'contract_start', label: '合同起始', type: 'date', groupCode: 'contract' },
  { code: 'contract_end', label: '合同结束', type: 'date', groupCode: 'contract' },

  // 紧急联系
  { code: 'emergency_contact_name', label: '紧急联系人', type: 'text', groupCode: 'emergency' },
  { code: 'emergency_contact_relation', label: '关系', type: 'text', groupCode: 'emergency' },
  { code: 'emergency_contact_phone', label: '联系电话', type: 'text', groupCode: 'emergency' },

  // 家庭信息
  { code: 'family_member_name', label: '家庭成员', type: 'text', groupCode: 'family' },
  { code: 'family_member_relation', label: '关系', type: 'text', groupCode: 'family' },
  { code: 'family_member_phone', label: '联系电话', type: 'text', groupCode: 'family' },

  // 个人材料（暂留空，由 HR 在实际使用中按需补充）
];

/**
 * v3.7.3 面试登记表默认值（按职级常识预填）
 *
 * - O 职级（普工/操作工）：仅收集基础入离职信息（姓名/工号/手机/身份证/银行卡/紧急联系人/合同）
 *   → 字段少而精，避免一线员工抵触
 * - M/P 职级（管理岗 + 专业岗，共享一套字段）：全字段开放
 *   → 管理层和专业岗需要详细背景信息（学历/家庭/个人材料等）
 *
 * Map 结构：code → { interviewVisibleO, interviewVisibleMP }
 * 未列出的 code 默认 O/M/P 都可见（false = 关闭可见）
 */
export const INTERVIEW_DEFAULT_VISIBILITY: Record<
  string,
  { interviewVisibleO: boolean; interviewVisibleMP: boolean }
> = {
  // ===== O 关闭 / M-P 开启 =====
  // 个人信息（普工不强制收集）
  birth_date: { interviewVisibleO: false, interviewVisibleMP: true },
  gender: { interviewVisibleO: false, interviewVisibleMP: true },
  nationality: { interviewVisibleO: false, interviewVisibleMP: true },
  marital_status: { interviewVisibleO: false, interviewVisibleMP: true },
  political_status: { interviewVisibleO: false, interviewVisibleMP: true },
  party_join_date: { interviewVisibleO: false, interviewVisibleMP: true },
  // 学历信息（普工不强制收集）
  highest_education: { interviewVisibleO: false, interviewVisibleMP: true },
  degree: { interviewVisibleO: false, interviewVisibleMP: true },
  school: { interviewVisibleO: false, interviewVisibleMP: true },
  major: { interviewVisibleO: false, interviewVisibleMP: true },
  graduation_date: { interviewVisibleO: false, interviewVisibleMP: true },
  // 家庭信息
  family_member_name: { interviewVisibleO: false, interviewVisibleMP: true },
  family_member_relation: { interviewVisibleO: false, interviewVisibleMP: true },
  family_member_phone: { interviewVisibleO: false, interviewVisibleMP: true },
};

/**
 * v3.7.3 获取字段的面试登记表默认值（O 职级）
 */
export const getDefaultInterviewVisibleO = (code: string): boolean => {
  return INTERVIEW_DEFAULT_VISIBILITY[code]?.interviewVisibleO ?? true;
};

/**
 * v3.7.3 获取字段的面试登记表默认值（M/P 职级）
 */
export const getDefaultInterviewVisibleMP = (code: string): boolean => {
  return INTERVIEW_DEFAULT_VISIBILITY[code]?.interviewVisibleMP ?? true;
};
