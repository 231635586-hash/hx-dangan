/**
 * 编制导入模板定义
 *
 * V1.4 重构：合并「新增编制」与「发起调整」两个场景的模板，
 * 集中维护列定义、示例数据与必填规则，供向导步骤②动态渲染。
 */

export type ImportMode = 'create' | 'adjust';

export type EstablishmentType = 'formal' | 'temp';

/** 单个模板列定义 */
export interface TemplateColumn {
  /** Excel 表头 */
  header: string;
  /** 数据字段名 */
  field: string;
  /** 必填 */
  required: boolean;
  /** 条件必填：返回 true 表示该条件下必填 */
  requiredWhen?: (row: Record<string, string>) => boolean;
  /** 列宽度提示（Excel 字符数） */
  width?: number;
  /** 输入提示 */
  placeholder?: string;
  /** 帮助说明，鼠标悬停显示 */
  help?: string;
}

/** 模板类型 */
export interface ImportTemplate {
  mode: ImportMode;
  title: string;
  description: string;
  /** Sheet 名 */
  sheetName: string;
  /** 列定义 */
  columns: TemplateColumn[];
  /** 示例数据（每行为一个对象，键为 field） */
  examples: Array<Record<string, string>>;
  /** 必填字段列表（运行时校验，简化使用） */
  requiredFields: string[];
}

// ============================================================
// 「新增编制」模板
// ============================================================

const createColumns: TemplateColumn[] = [
  {
    header: '部门全路径',
    field: 'department',
    required: true,
    width: 36,
    placeholder: '如：华翔集团-华翔科技-研发部-前端组',
    help: '请填写系统中已存在的部门完整路径，使用「-」连接每一级，例如：华翔集团-华翔科技-研发部',
  },
  {
    header: '职位',
    field: 'position',
    required: true,
    width: 20,
    placeholder: '如：前端开发工程师',
    help: '请填写系统中已存在的职位全称',
  },
  {
    header: '年月',
    field: 'yearMonth',
    required: true,
    width: 12,
    placeholder: 'YYYY-MM，如 2026-12',
    help: '格式 YYYY-MM，例如 2026-12；月份支持 1-12',
  },
  {
    header: '编制名额',
    field: 'quota',
    required: true,
    width: 12,
    placeholder: '正整数',
    help: '必须为正整数',
  },
  {
    header: '调整原因',
    field: 'reason',
    required: true,
    width: 16,
    placeholder: '业务扩张/业务收缩/自然流动/其他',
    help: '业务扩张 / 业务收缩 / 自然流动 / 其他',
  },
  {
    header: '调整说明',
    field: 'remark',
    required: false,
    width: 24,
    placeholder: '选填',
  },
  {
    header: '编制类型',
    field: 'type',
    required: true,
    width: 12,
    placeholder: '正式编制/临时编制',
    help: '正式编制 / 临时编制',
  },
  {
    header: '起效日期',
    field: 'startDate',
    required: false,
    width: 14,
    placeholder: 'YYYY-MM-DD',
    help: '临时编制必填，格式 YYYY-MM-DD',
    requiredWhen: (row) => row['编制类型']?.trim() === '临时编制',
  },
  {
    header: '失效日期',
    field: 'endDate',
    required: false,
    width: 14,
    placeholder: 'YYYY-MM-DD',
    help: '临时编制必填，必须晚于起效日期',
    requiredWhen: (row) => row['编制类型']?.trim() === '临时编制',
  },
];

const createExamples: Array<Record<string, string>> = [
  {
    部门全路径: '华翔集团-华翔科技-研发部-前端组',
    职位: '前端开发工程师',
    年月: '2026-12',
    编制名额: '10',
    调整原因: '业务扩张',
    调整说明: '团队扩张需要',
    编制类型: '正式编制',
    起效日期: '',
    失效日期: '',
  },
  {
    部门全路径: '华翔集团-华翔科技-研发部-后端组',
    职位: '后端开发工程师',
    年月: '2026-12',
    编制名额: '8',
    调整原因: '业务扩张',
    调整说明: '',
    编制类型: '正式编制',
    起效日期: '',
    失效日期: '',
  },
  {
    部门全路径: '华翔集团-华翔科技-销售部',
    职位: '销售经理',
    年月: '2026-12',
    编制名额: '3',
    调整原因: '业务扩张',
    调整说明: '夏季临时扩编',
    编制类型: '临时编制',
    起效日期: '2026-12-01',
    失效日期: '2026-12-30',
  },
  {
    部门全路径: '华翔集团-华翔科技-产品部',
    职位: '产品经理',
    年月: '2026-12',
    编制名额: '3',
    调整原因: '业务扩张',
    调整说明: '项目组临时扩编',
    编制类型: '临时编制',
    起效日期: '2026-12-01',
    失效日期: '2026-12-20',
  },
];

export const CREATE_TEMPLATE: ImportTemplate = {
  mode: 'create',
  title: '新增编制模板',
  description:
    '用于批量新增编制记录。请确保部门、职位在系统中已存在；临时编制必须填写起止日期。',
  sheetName: '新增编制',
  columns: createColumns,
  examples: createExamples,
  requiredFields: createColumns.filter((c) => c.required).map((c) => c.header),
};

// ============================================================
// 「发起调整」模板
// ============================================================

const adjustColumns: TemplateColumn[] = [
  {
    header: '部门全路径',
    field: 'department',
    required: true,
    width: 36,
    placeholder: '如：华翔集团-华翔科技-研发部-前端组',
    help: '请填写系统中已存在的部门完整路径，使用「-」连接每一级',
  },
  {
    header: '职位',
    field: 'position',
    required: true,
    width: 20,
    placeholder: '如：前端开发工程师',
    help: '请填写系统中已存在的职位全称',
  },
  {
    header: '年月',
    field: 'yearMonth',
    required: true,
    width: 12,
    placeholder: 'YYYY-MM，如 2026-12',
    help: '格式 YYYY-MM，例如 2026-12',
  },
  {
    header: '原名额',
    field: 'oldQuota',
    required: false,
    width: 12,
    placeholder: '选填，留空自动查询',
    help: '选填；留空时系统按部门+职位+年月自动查询当前名额',
  },
  {
    header: '新名额',
    field: 'newQuota',
    required: true,
    width: 12,
    placeholder: '正整数',
    help: '调整后的目标名额',
  },
  {
    header: '调整原因',
    field: 'reason',
    required: true,
    width: 16,
    placeholder: '业务扩张/业务收缩/自然流动/其他',
    help: '业务扩张 / 业务收缩 / 自然流动 / 其他',
  },
  {
    header: '调整说明',
    field: 'remark',
    required: false,
    width: 24,
    placeholder: '选填',
  },
];

const adjustExamples: Array<Record<string, string>> = [
  {
    部门全路径: '华翔集团-华翔科技-研发部-前端组',
    职位: '前端开发工程师',
    年月: '2026-12',
    原名额: '10',
    新名额: '12',
    调整原因: '业务扩张',
    调整说明: '团队扩张',
  },
  {
    部门全路径: '华翔集团-华翔科技-产品部',
    职位: '产品经理',
    年月: '2026-12',
    原名额: '5',
    新名额: '3',
    调整原因: '业务收缩',
    调整说明: '',
  },
];

export const ADJUST_TEMPLATE: ImportTemplate = {
  mode: 'adjust',
  title: '发起调整模板',
  description:
    '用于批量调整已有编制的名额。「原名额」留空时系统会自动按部门+职位+年月查询；正式/临时编制共用此模板。',
  sheetName: '发起调整',
  columns: adjustColumns,
  examples: adjustExamples,
  requiredFields: adjustColumns.filter((c) => c.required).map((c) => c.header),
};

// ============================================================
// 模板索引与工具
// ============================================================

export const TEMPLATES: Record<ImportMode, ImportTemplate> = {
  create: CREATE_TEMPLATE,
  adjust: ADJUST_TEMPLATE,
};

/** 根据模式获取模板 */
export const getTemplate = (mode: ImportMode): ImportTemplate => TEMPLATES[mode];

/** 模式中文标签 */
export const MODE_LABELS: Record<ImportMode, string> = {
  create: '新增编制',
  adjust: '发起调整',
};

/** 模式说明 */
export const MODE_DESCRIPTIONS: Record<ImportMode, string> = {
  create:
    '系统中不存在该部门+职位+年月的编制，需要新建。常见场景：新成立部门、现有部门新增全新职位、月初批量预填。',
  adjust:
    '编制已存在，仅需调整名额数量。常见场景：业务扩/缩编、临时编制新增。系统会自动按部门+职位+年月匹配已有编制。',
};