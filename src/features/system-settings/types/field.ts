/**
 * 字段库相关类型定义
 *
 * v1.0.8 钉钉简化版：单字段库 + 三场景可见性开关
 *
 * 关键决策：
 * ① 字段类型 7 种（text/textarea/select/date/number/file/computed）
 * ② 5 个核心字段（name/employee_no/id_card/phone/hire_date）不可改 type/code
 * ③ 选项级联动存在 options.cascade，无需独立 rule engine
 * ④ 三场景可见性：display_in_profile / display_in_onboarding / display_in_personal_show
 */

// ============ 字段类型枚举 ============

/** v1.0.8 简化的 7 种字段类型（PRD 决策③）*/
export type FieldType =
  | 'text' // 单行文本
  | 'textarea' // 多行文本
  | 'select' // 下拉/单选（含选项级联动）
  | 'date' // 日期/时间
  | 'number' // 数字
  | 'file' // 上传
  | 'computed'; // 计算字段（只读）

// ============ 选项与级联配置 ============

/** 选项类字段的选项项 */
export interface FieldOptionItem {
  value: string;
  label: string;
}

/** 选项级联配置（PRD 决策④：联动仅选项级联，不建独立规则引擎）*/
export interface FieldOptionCascade {
  triggerField: string; // 依赖的字段 code
  rules: Array<{
    when: any; // 触发条件值（简单等值匹配）
    visibleOptions: string[]; // 显示的选项 value 列表
  }>;
}

/** 选项类字段的配置（含可选级联）*/
export interface FieldOptions {
  items: FieldOptionItem[];
  cascade?: FieldOptionCascade;
}

// ============ 校验规则 ============

/** 7 类校验规则（PRD §7 引擎设计）*/
export type Validator =
  | { type: 'required' }
  | { type: 'minLength'; value: number }
  | { type: 'maxLength'; value: number }
  | { type: 'regex'; value: string } // 正则表达式字符串
  | { type: 'range'; min: number; max: number }
  | { type: 'dateFormat'; value: string } // 日期格式，如 'YYYY-MM-DD'
  | { type: 'inOptions' }; // 必须在 options.items 内

// ============ 字段分组 ============

/** 字段分组（v1.0.8 预置 10 个 + 自定义）*/
export interface FieldGroup {
  id: string;
  code: string; // snake_case 唯一，如 'basic_info'
  label: string; // 显示名称，如 '基本信息'
  sortOrder: number; // 分组在页面中的顺序
  isPreset: boolean; // true=预置（不可删）/ false=自定义（可删）
  icon?: string; // 钉钉风格 icon 名（暂作占位）
}

// ============ 字段主体 ============

/**
 * 字段定义（v1.0.8 核心实体）
 *
 * 设计要点：
 * - 单一字段库 + 三场景开关：每字段 3 个 boolean 决定场景可见性
 * - 核心字段 is_system=true，UI 层强制 type/code 不可改
 * - is_active=false 为软删除（停用），保留历史数据
 */
export interface FieldLibrary {
  id: string;
  code: string; // snake_case 唯一，创建后不可改
  label: string; // 显示名称（可内联编辑）
  type: FieldType;
  groupId: string;
  sortOrder: number; // 同分组内排序
  displayInProfile: boolean; // 场景 1：员工档案可见
  displayInOnboarding: boolean; // 场景 2：入职登记表可见
  requiredInOnboarding: boolean; // 入职表是否必填
  displayInPersonalShow: boolean; // 场景 3：员工之间相互可见
  /** v3.7.3 面试登记表 - O 职级（普工/操作工）是否可见（默认 true） */
  interviewVisibleO?: boolean;
  /** v3.7.3 面试登记表 - M/P 职级（管理岗/专业岗共享一套字段）是否可见（默认 true） */
  interviewVisibleMP?: boolean;
  isSystem: boolean; // 核心字段，不可改 type/code
  isCustom?: boolean; // v3.7 用户自定义字段（true=通过「新增字段」创建的，可删除；undefined/false=预置字段，仅可停用不可删除）
  isActive: boolean; // false=停用（软删除）
  validators: Validator[]; // 校验规则数组
  options?: FieldOptions; // 选项类字段配置（含 cascade）
  defaultValue?: unknown; // 默认值
  helpText?: string; // 字段下方提示文案
  createdAt: string;
  updatedAt: string;
}

// ============ 字段权限 ============

/** 5 个角色（PRD §4 用户角色矩阵）*/
export type RoleKey =
  | 'sys_admin' // 系统管理员
  | 'hr_admin' // HR 管理员
  | 'dept_admin' // 部门管理员
  | 'employee' // 员工本人
  | 'applicant'; // 应聘者（未登录）

/** 可见性 */
export type FieldVisibility = 'visible' | 'hidden' | 'partial';

/** 可编辑性 */
export type FieldEditability = 'editable' | 'readonly' | 'self';

/** 打码方式 */
export type FieldMaskType = 'none' | 'middle' | 'full';

/** 字段权限（角色 × 字段 × 可见 × 可编辑 × 打码）*/
export interface FieldPermission {
  id: string;
  roleKey: RoleKey;
  fieldId: string;
  visibility: FieldVisibility;
  editability: FieldEditability;
  maskType?: FieldMaskType;
}

// ============ 通用 ApiResponse ============

/** 与 organization/api.ts 一致的 API 返回类型 */
export interface ApiResponse<T> {
  code: number;
  data: T;
  message?: string;
}

// ============ 默认值常量（运行时常量定义在 constants/presets.ts）============

/** 系统字段 code 列表（核心字段，PRD 决策⑤）*/
export const SYSTEM_FIELD_CODES = [
  'name',
  'employee_no',
  'id_card',
  'phone',
  'hire_date',
] as const;

export type SystemFieldCode = (typeof SYSTEM_FIELD_CODES)[number];
