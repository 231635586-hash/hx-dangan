# 📄 产品需求文档：组织管理模块

---

## 一、产品概述

| 项目 | 内容 |
|------|------|
| 产品名称 | 华翔集团管理系统 - 组织管理模块 |
| 所属菜单 | 组织管理 |
| 子模块 | 部门管理（✅已完成）、职位管理（✅已完成）、编制管理（✅已完成）、部门档案（✅已完成） |
| 目标用户 | 集团HR管理员、行政管理人员 |
| 文档版本 | V2.7 |
| 更新日期 | 2026-06-17 |

---

## 二、功能范围

### 2.1 部门管理 ✅ 已完成

| 功能 | 说明 | 状态 |
|------|------|------|
| 列表树视图 | 层级展示部门结构，支持展开/折叠操作 | ✅ |
| 思维导图视图 | 自由拖拽布局的架构图，支持左右横向展开 | ✅ |
| 新增子部门 | 在当前选中节点下新增子部门 | ✅ |
| 编辑部门 | 编辑部门名称 | ✅ |
| 删除部门 | 根节点不允许删除；其他节点下有数据不允许删除 | ✅ |
| 导入/导出 | 支持Excel批量导入导出 | ⏳ 待开发 |

**视图切换**：保留展开状态和滚动位置

**操作按钮**：始终显示在每行

### 2.2 职位管理 ✅ 已完成

| 功能 | 说明 | 状态 |
|------|------|------|
| 职位列表 | 展示职位数据，支持分页 | ✅ |
| 搜索职位 | 模糊搜索职位名称 | ✅ |
| 新增职位 | 新增独立职位（不关联部门） | ✅ |
| 编辑职位 | 编辑职位名称和职位说明 | ✅ |
| 删除职位 | 不允许删除同步数据 | ✅ |
| 职位编码 | 自动生成序号（POS-001格式） | ✅ |
| 在职员工数 | 显示每个职位的在职员工数量 | ✅ |
| 职位说明 | 非必填字段，记录职位描述 | ✅ |
| 排序功能 | 按职位名称/在职员工数排序，默认在职员工数降序 | ✅ |
| 操作成功提示 | Toast提示创建/编辑/删除结果 | ✅ |
| 导入/导出 | 支持Excel批量导入导出 | ⏳ 待开发 |

**新增字段**：
- `employeeCount`：在职员工数
- `description`：职位说明（非必填）

**已知问题**：
- ⚠️ 新增职位后列表可能不显示（React StrictMode竞态问题），切换页面可恢复

### 2.3 编制管理 ✅ 已完成

| 功能 | 说明 | 状态 |
|------|------|------|
| 左侧部门树 | 点击部门显示其及子部门编制数据 | ✅ |
| 矩阵表格 | 展示部门-职位-时间维度的编制数据 | ✅ |
| 部门完整路径 | 矩阵中部门列显示完整层级路径（如：华翔集团-华翔科技-研发部） | ✅ |
| 颜色提示 | 绿色=充足、橙色=紧张、红色=满编 | ✅ |
| 年份选择 | 支持选择不同年份查看 | ✅ |
| 刷新功能 | 手动刷新矩阵数据 | ✅ |
| 调整申请 | 双击单元格，发起编制调整审批 | ✅ |
| 调整历史 | 查看编制调整的时间线和审批状态 | ✅ |
| 审批功能 | 通过/驳回调整申请 | ✅ |
| 已占用人数 | 实时显示当前职位的已占用人数和剩余名额 | ✅ |
| 新增编制入口 | 空白单元格双击创建+顶部按钮 | ✅ |
| 待我审批按钮 | Badge显示数量，点击打开审批列表 | ✅ |
| 部门待审批Badge | 各节点显示待审批数量 | ✅ |
| 审批列表Modal | 支持批量勾选、批量审批 | ✅ |
| 空白单元格样式 | 虚线框显示，双击可创建 | ✅ |
| 批量导入新编制 | 下载模板→上传CSV→批量审批 | ✅ |
| 批量发起调整 | 下载模板→上传CSV→批量审批 | ✅ |

**调整原因**：业务扩张 / 业务收缩 / 自然流动 / 其他

**审批流程**：提交申请 → 主管审批 → 通过/驳回 → 生效

### 2.4 部门档案 ✅ 已完成

| 功能 | 说明 | 状态 |
|------|------|------|
| 左侧部门树 | 部门选择器，点击切换查看部门 | ✅ |
| Tab切换 | 组织信息/花名册/变动记录/变更记录 四个Tab | ✅ |
| 组织信息 | 部门基本信息、数据汇总（子部门/职位/在职员工/编制汇总） | ✅ |
| 编制汇总联动 | 实时显示该部门及子部门的编制总额/在职/剩余 | ✅ |
| 上级部门跳转 | 点击上级部门名称可跳转并高亮 | ✅ |
| 花名册 | 展示部门及子部门所有员工，支持筛选和搜索 | ✅ |
| 花名册筛选 | 全部/在职/试用期/已离职 | ✅ |
| 花名册导出 | 导出按钮（待开发） | ⏳ 待开发 |
| 变动记录 | 展示入职/转正/调岗/晋升/降职/离职记录 | ✅ |
| 变动记录分页 | 超过10条记录自动分页 | ✅ |
| 变动类型筛选 | 按变动类型筛选记录 | ✅ |
| 变更记录 | 展示该部门及子部门的编制调整历史 | ✅ |

**数据范围**：当前选中部门 + 所有子部门（递归）

---

## 二、UI/UX 优化记录（V2.7）

### 职级管理页面
| 优化项 | 说明 |
|--------|------|
| 搜索框 | placeholder 简化为「搜索职级」，外层容器统一 w-[280px] |
| 列表列顺序 | 调整为：职级代码 / 职层 / 职务划分 / 职务名称 / 操作 |
| 筛选标签 | 「职务序列」更名为「职务划分」 |

### 编制管理页面
| 优化项 | 说明 |
|--------|------|
| 职位搜索 | 矩阵顶部新增搜索框，支持按职位名称过滤 |
| 汇总统计栏 | 显示总编制/已占用/剩余/占用率，占用率颜色分级提示 |
| 空状态优化 | 未选部门时显示「请选择部门」引导提示 |
| 图例折叠 | 图例栏可折叠，简化显示（展开才显示详细说明） |
| 表头固定 | 横向滚动时月份表头保持可见 |
| 按钮防换行 | 全局 Button 组件添加 whitespace-nowrap |
| 批量锁定/解锁 | 「批量操作」更名为「批量锁定/解锁」 |
| 全选功能 | 批量选择模式下新增「全选」按钮 |
| 锁定状态不可编辑 | 批量编辑时已锁定/锁定中的单元格显示锁定图标，不可编辑 |
| 审批流程入口 | 更名为「审批流程」，添加 History 图标 |
| 批量调整入口 | 已禁用（功能保留，入口移除） |

---

## 三、数据规范

### 3.1 数据库表设计

#### 部门表 (sys_department)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键ID，UUID |
| name | VARCHAR(100) | 部门名称 |
| code | VARCHAR(50) | 部门编码，自动生成，唯一 |
| parent_id | VARCHAR(36) | 上级部门ID，根节点为NULL |
| level | INT | 层级深度，根节点为0 |
| sort | INT | 排序号 |
| tenant_id | VARCHAR(36) | 租户ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

#### 职位表 (sys_position)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键ID，UUID |
| name | VARCHAR(100) | 职位名称 |
| code | VARCHAR(50) | 职位编码，自动生成，唯一 |
| department_id | VARCHAR(36) | 所属部门ID |
| tenant_id | VARCHAR(36) | 租户ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

#### 编制表 (sys_establishment)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键ID，UUID |
| department_id | VARCHAR(36) | 部门ID |
| position_id | VARCHAR(36) | 职位ID |
| year | INT | 年份 |
| month | INT | 月份 |
| quota | INT | 编制名额数 |
| tenant_id | VARCHAR(36) | 租户ID |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**唯一约束**：department_id + position_id + year + month

#### 编制调整历史表 (sys_establishment_history)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键ID，UUID |
| establishment_id | VARCHAR(36) | 编制ID |
| old_quota | INT | 原名额数 |
| new_quota | INT | 新名额数 |
| reason | VARCHAR(50) | 调整原因 |
| remark | TEXT | 调整说明 |
| applicant_id | VARCHAR(36) | 申请人ID |
| approver_id | VARCHAR(36) | 审批人ID |
| status | VARCHAR(20) | 审批状态：pending/approved/rejected |
| tenant_id | VARCHAR(36) | 租户ID |
| created_at | DATETIME | 申请时间 |
| approved_at | DATETIME | 审批时间 |

#### 操作日志表 (sys_operation_log)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键ID，UUID |
| operator_id | VARCHAR(36) | 操作人ID |
| module | VARCHAR(50) | 模块：department/position/establishment |
| action | VARCHAR(50) | 操作类型 |
| target_id | VARCHAR(36) | 操作对象ID |
| detail | JSON | 详情 |
| ip | VARCHAR(50) | IP地址 |
| tenant_id | VARCHAR(36) | 租户ID |
| created_at | DATETIME | 操作时间 |

#### 租户表 (sys_tenant) - 预留

| 字段 | 类型 | 说明 |
|------|------|------|
| id | VARCHAR(36) | 主键ID，UUID |
| name | VARCHAR(100) | 租户名称 |
| code | VARCHAR(50) | 租户编码 |
| status | VARCHAR(20) | 状态：active/inactive |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

---

## 四、API接口设计

### 4.1 部门管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取部门树 | GET | `/api/departments/tree` | 获取完整部门树 |
| 获取思维导图数据 | GET | `/api/departments/mind-map` | 获取思维导图布局数据 |
| 新增部门 | POST | `/api/departments` | 新增子部门 |
| 编辑部门 | PUT | `/api/departments/:id` | 编辑部门信息 |
| 删除部门 | DELETE | `/api/departments/:id` | 删除部门（含数据校验） |
| 导入部门 | POST | `/api/departments/import` | Excel导入 |
| 导出部门 | GET | `/api/departments/export` | Excel导出 |

### 4.2 职位管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取职位列表 | GET | `/api/positions` | 获取职位列表 |
| 新增职位 | POST | `/api/positions` | 新增职位 |
| 编辑职位 | PUT | `/api/positions/:id` | 编辑职位 |
| 删除职位 | DELETE | `/api/positions/:id` | 删除职位 |
| 同步职位 | POST | `/api/positions/sync` | 手动触发同步 |

### 4.3 编制管理 API

| 接口 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 获取编制矩阵 | GET | `/api/establishments/matrix` | 获取编制矩阵表格数据 |
| 编辑编制名额 | PUT | `/api/establishments/:id` | 编辑编制名额 |
| 发起调整申请 | POST | `/api/establishments/:id/apply` | 发起编制调整审批 |
| 获取调整历史 | GET | `/api/establishments/:id/history` | 获取调整历史 |
| 审批调整 | POST | `/api/establishments/:id/approve` | 审批编制调整 |
| 驳回调整 | POST | `/api/establishments/:id/reject` | 驳回编制调整 |

---

## 五、组件设计

### 5.1 DepartmentTree（部门列表树组件）

**职责**：展示层级部门树形结构，支持展开/折叠操作

**Props**：
```typescript
interface DepartmentTreeProps {
  data: DepartmentTreeNode[];
  selectedId?: string;
  showActions?: boolean;
  showPositionCount?: boolean;
  positionCounts?: Record<string, number>;
  autoExpandAll?: boolean;
  searchKeyword?: string;
  highlightNodeIds?: Set<string>;
  onSelect?: (node: DepartmentTreeNode) => void;
  onAddChild?: (parentNode: DepartmentTreeNode) => void;
  onEdit?: (node: DepartmentTreeNode) => void;
  onDelete?: (node: DepartmentTreeNode) => void;
}
```

**新增属性说明**：
- `showPositionCount`：是否显示职位数量
- `positionCounts`：职位数量Map
- `autoExpandAll`：是否自动展开所有节点
- `searchKeyword`：搜索关键词（用于高亮）
- `highlightNodeIds`：需要高亮的节点ID集合

### 5.2 DepartmentMindMap（部门思维导图组件）

**职责**：展示自由布局的部门架构图，支持拖拽

**Props**：
```typescript
interface DepartmentMindMapProps {
  data: MindMapNode[];
  readOnly?: boolean;
  onNodeClick?: (node: MindMapNode) => void;
  onNodeDoubleClick?: (node: MindMapNode) => void;
  onNodePositionChange?: (nodeId: string, position: { x: number; y: number }) => void;
}
```

**样式规范**：
- 节点样式：圆角矩形（border-radius: 8px）
- 节点尺寸：宽度自适应，最小 120px，高度 40px
- 连线样式：直角连线（矩形拐弯）

### 5.3 PositionList（职位列表组件）

**职责**：展示职位列表，支持编辑/删除

**Props**：
```typescript
interface PositionListProps {
  positions: Position[];
  selectedDepartmentId?: string;
  selectedDepartmentName?: string;
  getDepartmentNameById?: (id: string) => string;
  onEdit?: (position: Position) => void;
  onDelete?: (position: Position) => void;
  onAddPosition?: () => void;
}
```

### 5.4 EstablishmentMatrix（编制矩阵表格组件）

**职责**：以矩阵表格形式展示编制数据，支持直接编辑

**Props**：
```typescript
interface EstablishmentMatrixProps {
  data: MatrixRow[];
  timeHeaders: TimeCell[];
  currentYear: number;
  currentMonth: number;
  onEdit?: (establishmentId: string, newQuota: number) => void;
  onViewHistory?: (establishmentId: string) => void;
}
```

**颜色状态规则**：
- 绿色（充足）：剩余名额 > 20%
- 橙色（紧张）：剩余名额 ≤ 20%
- 红色（满编）：剩余名额 ≤ 0

### 5.5 EstablishmentHistoryPanel（编制调整历史面板）

**职责**：侧滑或Modal展示编制调整历史

**Props**：
```typescript
interface EstablishmentHistoryPanelProps {
  visible: boolean;
  establishmentId: string;
  onClose?: () => void;
}
```

---

## 六、页面原型

### 6.1 部门管理页面 - 列表树视图

```
┌─────────────────────────────────────────────────────────────┐
│ 组织管理 > 部门管理                    [导入] [导出] [+新增] │
├─────────────────────────────────────────────────────────────┤
│ [全部展开] [全部折叠] [列表视图] [思维导图视图]              │
├─────────────────────────────────────────────────────────────┤
│ ▼ 华翔集团                               [新增子部门][编辑][删除] │
│   ▼ 华翔科技                              [新增子部门][编辑][删除] │
│     ▼ 研发部                              [新增子部门][编辑][删除] │
│       - 前端开发工程师                    [编辑][删除]        │
│       - 后端开发工程师                    [编辑][删除]        │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 部门管理页面 - 思维导图视图

```
┌─────────────────────────────────────────────────────────────┐
│                        华翔集团 │
│              ┌────────┴────────┐                            │
│         华翔科技              华翔制造                        │
│   ┌───────┴───────┐                                      │
│  研发部           产品部                                     │
│  ┌───┴───┐                                                 │
│前端    后端                                                 │
└─────────────────────────────────────────────────────────────┘
```

### 6.3 编制管理页面

```
┌─────────────────────────────────────────────────────────────┐
│ 编制管理                     时间维度：2026年 ▼             │
├─────────────────────────────────────────────────────────────┤
│ 部门         │ 职位           │ 01  │ 02  │ 03  │ 04  │ ... │
├──────────────┼────────────────┼──────┼──────┼──────┼──────┼─────┤
│ 研发部       │ 前端开发工程师 │ 10/7│ 10/7│ 12/7│ 12/7│     │
│             │                │ 绿色 │ 绿色 │ 橙色 │ 橙色 │     │
├──────────────┼────────────────┼──────┼──────┼──────┼──────┼─────┤
│ 研发部       │ 后端开发工程师 │ 8/6 │ 8/6 │ 8/6 │ 10/8│     │
│             │                │ 绿色 │ 绿色 │ 绿色 │ 橙色 │     │
└─────────────────────────────────────────────────────────────┘
```

---

## 七、多租户设计

| 项目 | 说明 |
|------|------|
| 隔离方式 | 共享数据库 + 租户ID字段 |
| 集团管理员 | 可查看所有租户数据 |
| 子公司管理员 | 仅可查看本公司数据 |

---

## 八、待后续模块配合

| 配合模块 | 对接内容 |
|----------|----------|
| 员工管理 | 提供API查询职位已占用人数 |
| 权限管理 | 对接角色权限，控制多租户数据可见性 |
| 审批流程 | 对接审批接口（若有独立审批模块） |

---

## 九、变更记录

| 版本 | 日期 | 变更内容 |
|------|------|----------|
| V2.6 | 2026-06-15 | 部门档案模块增强（编制汇总数据联动、上级部门跳转高亮）；职位管理列表增加职位说明列；部门管理增加搜索功能；新增开发优化记录弹窗组件 |
| V2.5 | 2026-06-15 | 职位管理增强（在职员工数、职位说明、排序优化、Toast提示）；编制管理部门列显示完整路径 |
| V2.4 | 2026-06-12 | 编制管理完整功能v2（空白单元格创建、待我审批、批量导入、批量调整） |
| V2.3 | 2026-06-12 | 编制管理完整功能开发完成（左侧部门树、调整申请、历史面板、审批功能） |
| V2.2 | 2026-06-12 | 编制管理基础功能开发完成（矩阵表格、颜色状态提示、年份选择） |
| V2.1 | 2026-06-12 | 部门管理、职位管理功能实现完成 |
| V2.0 | 2026-06-11 | 完善多租户设计、审批流程、组件设计细节 |
| V1.0 | 2026-06-11 | 初始版本，功能需求梳理 |

---

**文档状态**：✅ 部门管理、职位管理已完成，编制管理待开发