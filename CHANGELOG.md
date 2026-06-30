# 华翔人员档案管理系统 - 开发文档

## 项目信息

| 项目 | 内容 |
|------|------|
| 项目名称 | 华翔人员档案管理系统 |
| 项目路径 | /Users/roro/Vibe coding/hx-archive-system |
| 开发框架 | React + TypeScript + Vite |
| UI库 | Tailwind CSS (CSS变量方案) |
| 状态管理 | Zustand |
| 路由 | React Router v6 |

---

## 菜单结构

| 一级菜单 | 二级菜单 | 路由 | 状态 |
|----------|----------|------|------|
| **组织管理** | 部门管理 | /organization/department | 已开发 |
|  | 职位管理 | /organization/position | 已开发 |
|  | 职级管理 | /organization/rank | 已开发 |
|  | 编制管理 | /organization/headcount | 已开发 |
|  | 部门档案 | /organization/department-archive | 已开发 |
| **员工档案** | 人员档案 | /archive | 已开发 |
|  | 薪资档案 | /salary | 建设中 |
|  | 薪资模版 | /salary-template | 建设中 |
| **报工管理** | 报工记录 | /report-work | 已开发 |
|  | 报工审批 | /report-work/approve | 已开发 |
| **系统管理** | 人员档案配置 | /settings/fields | ✅ 已开发（v1.0.8） |

---

## 版本记录

### v1.0.8 - 人员档案可配置模块（M1 + M2 + M3 完成）

**日期**: 2026-06-29

**更新内容**：

#### 1. M1 数据底座（含 PRD 决策对齐）

新建 8 个文件 / 1,751 行：
- `types/field.ts`：FieldLibrary / FieldPermission / FieldType / RoleKey
- `types/onboarding.ts`：OnboardingSubmission / GenerateLinkRequest
- `constants/presets.ts`：10 预置分组 + 5 核心字段定义 + 25 非核心字段定义
- `services/mockData.ts`：30 字段 + 150 权限（5 角色 × 30 字段）+ 5 入职登记 mock
- `services/fieldApi.ts`：字段 CRUD + 排序 + 按角色过滤
- `services/groupApi.ts`：分组 CRUD + reorder + 预置保护
- `services/permissionApi.ts`：角色 × 字段 权限 upsert
- `services/onboardingApi.ts`：token 生成 + 同 code 自动映射到 person 表

#### 2. M2 核心引擎（FieldRenderer + 7 Widgets + 4 引擎）

新建 17 个文件 / ~2,200 行：
- `engine/FieldRegistry.tsx`：字段类型注册表
- `engine/FieldRenderer.tsx`：核心调度器（权限过滤 → 校验 → 渲染）
- `engine/widgets/`：7 种字段小组件（Text / Textarea / Select / Date / Number / File / Computed）
- `engine/utils/`：validate（7 类校验）/ maskField（3 档打码）
- `engine/hooks/`：usePermissionFilter / useValidator / useFormState

#### 3. M3 字段库页面（钉钉式布局 + 拖拽 + 弹窗）

**3.1 M3 主功能（v3 commit）**：新建 10 文件 / 1,519 行
- `pages/FieldLibraryPage.tsx`：主入口
- `pages/hooks/useFieldLibraryPage.ts`：状态管理 + 拖拽状态 + 互斥模式
- `pages/components/`：ScenarioCards / FieldGroupTable / FieldTableRow / InlineSwitch / FieldEditModal / NewGroupModal / RightNav

**3.2 顶部操作栏**：场景卡 + 操作按钮（顺序调整、+ 分组、字段授权）

**3.3 字段行表格**：行内三开关（入职表显示 / 必填 / 个人可见）+ label 双击编辑 + 停用/启用按钮 + 编辑按钮

#### 4. v3/v3.1/v3.2/v3.3/v3.3.4/v3.3.5 UI 多次优化（共 ~10 个微调提交）

| 版本 | 改动 | 影响 |
|------|------|------|
| **v3 UX** | 操作栏按钮颜色（编辑/启用蓝、停用红）+ 停用前 ConfirmModal + 停用后编辑置灰 | 体验一致性 |
| **v3.1 选项编辑器** | 字段编辑弹窗内选项从源码 textarea 改为行内表格 UI（每行 value/label/删除 + 新增按钮）| 消除源码展示 |
| **v3.2 弹窗简化** | 取消选项级联动（v3.1 的 details 折叠面板删除）+ 字段 code 不用显示（自动用 label 转拼音生成）+ 选项 value 自动=label（用户只填中文）| 减少 ~50% 填写字段 |
| **v3.3 拖拽** | @dnd-kit/core + sortable + utilities 双层嵌套；每个分组独立「顺序调整」（互斥）；进入拖动模式显示 ⋮⋮ 手把 + [取消][保存] header 内联按钮 | 钉钉式拖动 + 分组编辑（重命名/删除）+ 字段删除 |
| **v3.3.4 分组编辑走弹窗** | 移除双击重命名；新增 [✏️ 编辑分组] 按钮 + EditGroupModal 弹窗；预置分组 disabled | UI 一致性 |
| **v3.3.5 UI 文案** | 顶部 2 行提示（系统字段不允许删除/停用；系统内置菜单分组不允许编辑）；操作栏删除冗余「核心字段不可停用」文字 | 业务约束显式 |
| **v3.6 各分组新增字段入口** | 页面标题 `员工档案字段设置` → `人员档案配置`；每个分组 header 加 `[＋ 新增字段]` 按钮（钉钉原设计）；`useFieldLibraryPage.openNewFieldInGroup(groupId)` 创建 stub 时锁定 `groupId`；FieldEditModal 加 `lockGroupId` prop 让分组 Select disabled | 一键在指定分组下加字段，分组不可改 |
| **v3.7 字段管理规则升级** | ① `FieldLibrary` 新增 `isCustom?: boolean`（true=用户新增可删；false=预置仅可停用）<br>② 字段名称旁加紫色「自定义」标签（仅 `isCustom=true`）<br>③ 字段行操作栏新增「删除」按钮（仅 `isCustom=true && !isActive`）<br>④ 「系统信息」分组（`code='system_info'`）隐藏「新增字段」按钮<br>⑤ FieldEditModal 删除弹窗内「删除字段」按钮 + 「v3.6 锁定」UI 备注 + 移除 `onDelete` prop | 区分预置/自定义字段；删除仅对自定义字段已停用后开放 |
| **v3.7.2 菜单清理** | 删除「系统管理」下「字段授权」「权限配置」两个子菜单（含对应路由 `/settings/permission`、`/settings/fields/permission` 及面包屑映射）| M4 暂不落地，移除无效占位 |
| **v3.7.3 面试登记表配置** | ① `FieldLibrary` 新增 `interviewVisibleO?` + `interviewVisibleMP?` 两个布尔（O 职级普工、M/P 职级管理/专业岗共享）<br>② `constants/presets.ts` 加 `INTERVIEW_DEFAULT_VISIBILITY` 默认值表（O 关闭 14 个非必要字段，M/P 全开）<br>③ `services/mockData.ts` 预填 30 字段默认值<br>④ `services/fieldApi.ts` 加 `toggleInterviewVisibility(id, type, value)`<br>⑤ `hooks/useFieldLibraryPage.ts` `ScenarioStats` 加 `interviewO`/`interviewMP` 计数 + `toggleInterviewVisibility` 处理器<br>⑥ `components/ScenarioCards.tsx` 3 列 → 5 列（3 上 + 2 下）；新增紫色「面试登记表-O 职级」「面试登记表-M/P 职级」2 张卡<br>⑦ `FieldRowCells/FieldTableRow/SortableFieldRow/SortableFieldList/FieldGroupTable` 加 2 列 O / M/P InlineSwitch（拖拽模式禁用）<br>⑧ `FieldEditModal.tsx` 加「面试登记表可见性」区块，含 2 个 checkbox<br>⑨ 列宽重新分配：22%/8%/13%/10%/13%/22% → 18%/7%/10%/8%/10%/7%/7%/20% | 支持面试登记表按职级（O/M/P）配置字段可见性；与现有场景（档案/入职/可见）共用字段池，零数据冗余 |
| **v3.7.3.1 必填联动 bug** | `FieldRowCells.tsx` 必填列：移除 `disabled={!field.displayInOnboarding}` + 加自动联动（开必填→自动开入职表显示+toast） | 30 字段必填均可编辑（修复灰按钮 bug） |
| **v3.7.3.2 完全解耦** | ① `FieldRowCells.tsx` 必填列：移除 v3.7.3.1 的自动联动和 toast，回归最简单的 `onToggleProperty`（必填是字段级属性，与「入职表显示」无任何关联）<br>② `FieldEditModal.tsx`：删除「面试登记表可见性」区块（O/M/P 两个 checkbox），相关配置移到列表行内<br>③ `hooks/useFieldLibraryPage.ts` `ScenarioStats` 加 5 个 `*Required` 计数（字段在该场景下可见 且 requiredInOnboarding=true）<br>④ `ScenarioCards.tsx` 5 张卡都加副标题"其中 X 个必填" | 「必填」是字段级属性，与场景可见性完全独立；弹窗保持简洁，所有配置走列表行内 |

#### 5. 多次 bug 修复（5 + 1 个 fix commit）

| Fix | 问题 | 修复 |
|-----|------|------|
| v3.3.0 | 顺序调整时字段表重复渲染（FieldGroupTable 内嵌 + 外层 SortableFieldList 重复）| 删除内嵌 FieldGroupTable |
| v3.3.1 | 操作列「核心字段不可停用」文字竖排 | 列宽 14% → 18% + minWidth 160 + whitespace-nowrap |
| v3.3.2 | 字段名称/类型列没左对齐 | td 加 text-left |
| v3.3.3 | 拖拽手把列常驻占位 | th/td 完全条件渲染 `{draggable && <th/>}` |
| v3.3.4 | 缺失 `useState` import 致整页 ReferenceError 空白 | 还原 `import { useState }` |
| **v3.7.1** | 新建字段后未显示「自定义」标签且无删除按钮 | ① `FieldEditModal.handleSubmit` finalData 补 `isCustom: field?.isCustom ?? true`<br>② `fieldApi.list/listByGroup` 通过 `PRESET_FIELD_CODES` 集合给历史数据自动补回 `isCustom`（code 在预设列表里→false，否则→true）|

#### 6. 菜单调整

- **系统管理**新增子菜单「人员档案配置」 `/settings/fields`
- **v3.7.2 清理**：移除「字段授权」「权限配置」两个占位子菜单及对应路由（M4 暂不落地）

#### 7. PRD/PRD 开发文档同步

- PRD 决策④ 取消选项级联动（v3.2）
- 字段库表格操作流程：行内三开关 + label 编辑 + 编辑/停用/启用按钮
- 字段类型简化为 7 种（text/textarea/select/date/number/file/computed）
- 选项 value 自动 = label
- 字段 code 由 label 转拼音自动生成
- 开发计划文档 M1+M2+M3 已完成

---

### v1.0.7 - 编制导入五步向导 + 审批时间线 + UI 字段对齐

**日期**: 2026-06-25

**更新内容**:

1. **批量导入编制五步向导（V1.4 重大新增）**
   - 完整流程：模式选择 → 下载模板 → 上传文件 → 解析预览 → 确认提交
   - 仅支持 Excel（.xlsx）格式，通过 SheetJS 解析与生成
   - **步骤 ④ 解析预览**：
     - 错误行标红 + 行内 Tooltip 错误明细
     - 重复项灰底 + 单条「剔除」/「全部跳过重复」按钮
     - 错误报告可下载为 Excel
   - **步骤 ⑤ 确认提交**：按「部门全路径+职位」智能聚合为审批任务，同部门同职位合并为 1 条
   - 智能聚合汇总展示（任务数 / 行变更数 / 重复提示）
   - 顶部入口保留「批量导入」+「批量调整」两个按钮，按入口默认模式，步骤①可切换

2. **模板字段重构（与批量/单条弹窗对齐）**
   - 「部门」改为「部门全路径」（华翔集团-华翔科技-研发部-前端组）
   - 「年份」+「月份」合并为「年月」单字段（YYYY-MM，如 2026-12）
   - 校验器支持按全路径匹配部门 / 按 YYYY-MM 解析年月
   - 提供对应智能关键词映射（用户可输入任意文本，自动归类为业务扩张/收缩/自然流动/其他）

3. **审批时间线可视化（V1.4 重大新增）**
   - 全新 `ApprovalTimeline` 组件，支持 6 类节点：提交 / 通过 / 驳回 / 生效 / 撤回 / 重提
   - **双入口集成**：
     - 入口①（全局）：编制管理 → 「审批流程」Modal → 点击任意记录查看完整时间线
     - 入口②（单编制）：编制详情 Drawer 底部「调整历史」下嵌入时间线
   - 紧凑模式（compact）适配弹窗内嵌场景

4. **审批流程聚合重构（V1.4 重大新增）**
   - 列表行新增「来源徽标」：单条（灰）/ 批量导入（蓝）/ 批量调整（紫）
   - 批量记录自动生成 `BATCH-YYYYMMDD-NNN` 批次号 + 「N 项」角标
   - 详情弹窗按来源自适应：
     - 单条 → 原有时间线视图
     - 批量 → 4 列摘要（申请人/批次号/整体状态/项数）+ N 行子项明细表格 + 整体时间线
   - **强聚合规则**：任一子项驳回 → 整批驳回；子项状态独立展示
   - 批量导入 / 批量调整完成后自动在「审批流程」列表生成 1 条聚合记录，无需刷新即可看到

5. **新增/编辑编制弹窗字段对齐**
   - 「新增编制」弹窗补齐与批量模板缺失的两个字段：
     - **调整原因**：自由文本输入，智能关键词映射到 API 枚举
     - **调整说明**：可选 textarea，补充业务上下文
   - 字段顺序与 ApplyModal 完全一致（部门 → 职位 → 编制类型 → 年月 → 起效日期 → 编制名额 → 调整原因 → 调整说明）
   - 「职位」字段优化：默认不展开下拉，键入关键字后才显示候选列表
   - 「已选：xxx」蓝色 chip + 一键清除按钮

6. **批量锁定/解锁功能禁用（本期暂不使用）**
   - 三个入口统一致灰 + 「本期暂不使用」灰底灰字徽标：
     - 顶部工具栏「批量锁定/解锁」按钮
     - 批量选择模式下的「批量锁定」按钮
     - 批量选择模式下的「批量解锁」按钮
   - 业务逻辑保留，后续可一键恢复

7. **部门档案变更记录优化**
   - 移除「变更记录」Tab 表格中的「状态」列
   - 删除对应的 `renderStatusIcon` 函数及 `CheckCircle / Clock / XCircle` 未使用的图标 import
   - 状态信息保留在详情弹窗（EstablishmentHistoryModal）中查看

**涉及文件**:
- `src/features/organization/components/import/` - **新建**：5 步向导全套组件 + 模板定义 + xlsx 封装
- `src/features/organization/components/timeline/ApprovalTimeline.tsx` - **新建**：通用时间线组件
- `src/features/organization/services/establishmentValidator.ts` - **新建**：校验器
- `src/features/organization/services/establishmentAggregator.ts` - **新建**：聚合器
- `src/features/organization/services/establishmentLookup.ts` - **新建**：路径匹配查找器
- `src/features/organization/services/timelineAdapter.ts` - **新增** `batchRecordToTimelineItems`
- `src/features/organization/services/api.ts` - 批量接口生成聚合审批记录 + 提取 `ApprovalRecordItem` 类型
- `src/features/organization/types/index.ts` - `ApprovalRecord` 扩展字段 + `ApprovalRecordItem` 新类型
- `src/features/organization/components/ApprovalRecordsModal.tsx` - 列表 + 双视图详情弹窗
- `src/features/organization/components/EstablishmentDetailDrawer.tsx` - 内嵌时间线
- `src/features/organization/components/EstablishmentCreateModal.tsx` - 补齐字段 + 顺序调整 + 职位字段优化
- `src/features/organization/components/EstablishmentApplyModal.tsx` - 保持不变（已对齐）
- `src/features/organization/components/EstablishmentExtendModal.tsx` - 保持不变
- `src/features/organization/pages/EstablishmentPage.tsx` - 批量锁定/解锁入口致灰
- `src/features/organization/pages/EstablishmentPage.hooks.ts` - 导入向导回调 + 路径→ID 解析
- `src/features/organization/pages/DepartmentArchivePage.tsx` - 移除状态列 + 清理死代码
- `src/lib/xlsx.ts` - **新建**：SheetJS 封装

---

### v1.0.6 - 编制详情 Drawer + 临时编制续约

**日期**: 2026-06-19

**更新内容**:

1. **编制详情 Drawer（V1.4 重大新增）**
   - 点击职位行 → 右侧滑出 520px Drawer（参照 DepartmentDetailPanel 风格）
   - **块 A 全年汇总**：编制总数 / 已占用 / 剩余 / 占用率 4 个指标卡 + 正式/临时编制分项
   - **块 B 临时编制明细**：每条卡片展示状态徽标（待生效/生效中/即将到期/已失效）、起止日期、人数、剩余天数、所在月份
   - **块 C 变更历史摘要**：近 5 条记录 +「查看全部」按钮跳转扩展版 EstablishmentHistoryModal（按职位维度）
   - 切换部门自动关闭 Drawer，ESC 关闭，body 锁滚动
   - 客户端自聚合 12 个月 cell，零额外请求

2. **临时编制数据补充（mockData）**
   - 覆盖 5 个核心部门（前端/后端/产品/销售/质量）
   - 覆盖 4 种状态：active / expiring / pending / expired
   - 后端组（dept-bdz/pos-002）新增 9 月 expiring 临时编制（剩 13 天）
   - 质量部（dept-zlb/pos-006）新增 9 月 expiring 临时编制（剩 6 天）
   - 前端组（dept-qdz/pos-001）新增 10 月 active 临时编制（剩 73 天）
   - 产品部（dept-cpb/pos-003）新增 9 月 pending 临时编制
   - 销售部（dept-xsb/pos-004）新增 9 月 pending 临时编制
   - 配套 5 条 approved 历史记录，保证矩阵可见

3. **临时编制续约功能（V1.4 新增核心交互）**
   - 仅【即将到期】（≤14天）的临时编制卡片显示【续约】按钮（amber 边框提示）
   - 点击按钮 → 居中 Modal 弹窗，含当前信息 + 新 endDate（DatePicker）+ 续约原因 + 备注
   - 新 endDate 默认 = 当前 endDate + 90 天，可自由调整
   - 实时显示「原日期 → 新日期（续约 N 天）」对比
   - **走审批流**：仅生成 pending 历史（`changeType: 'temp_extend'`），endDate 不立即变更
   - 校验：新 endDate 必须 > 当前 endDate + 续约原因必填
   - 提交后 Toast「续约申请已提交，待审批」+ Drawer 块 C 出现新 pending 记录

4. **service 层扩展**
   - 新增 `getEstablishmentHistoryByPosition(deptId, posId, year)`：按职位维度聚合历史
   - 新增 `applyTempExtend(establishmentId, newEndDate, reason, remark?)`：仅生成 pending，不改数据
   - 现有 `extendTempEstablishment` 保留作为 admin 直接生效接口

5. **EstablishmentHistoryModal 扩展**
   - props 新增 `mode?: 'byCell' | 'byPosition'`
   - 按 mode 走不同 service、标题显示年份徽标、CSV 文件名区分
   - 老调用点零修改（mode 默认 'byCell'）

**涉及文件**:
- `package.json` - 版本号 1.0.5 → 1.0.6
- `src/features/organization/services/api.ts` - 新增 2 个 service
- `src/features/organization/services/mockData.ts` - 补充 5 条 temp establishment + 5 条 history
- `src/features/organization/components/EstablishmentDetailDrawer.tsx` - **新建**
- `src/features/organization/components/EstablishmentExtendModal.tsx` - **新建**
- `src/features/organization/components/EstablishmentHistoryModal.tsx` - 扩展 mode
- `src/features/organization/components/index.ts` - 导出 2 个新组件
- `src/features/organization/pages/EstablishmentPage.hooks.ts` - state + 4 个回调
- `src/features/organization/pages/EstablishmentPage.tsx` - 挂载 2 个新组件

---

### v1.0.5 - 报工管理模块 UI 优化 + 薪资档案调整

**日期**: 2026-06-17

**更新内容**:

1. **报工记录页面优化**
   - 调用 impeccable-skill 进行 UI 优化
   - 页面仅允许查看，移除补报操作入口
   - 日期筛选调整至状态筛选之后

2. **报工审批列表页优化**
   - 调用 impeccable-skill 进行 UI 优化
   - 移除批量勾选功能
   - 操作栏新增通过/驳回按钮，点击弹窗审批
   - 按钮样式统一（variant="secondary"）

3. **报工审批详情页优化**
   - 删除编辑按钮
   - 内容全宽展示，符合 Web 端用户习惯
   - 审批按钮调整为较小尺寸（size="sm"）

4. **报工记录详情页优化**
   - 删除编辑按钮

5. **薪资档案模块调整**
   - 薪资档案列表页/详情页调整为「正在开发中」页面

**涉及文件**:
- src/features/report-work/pages/ReportWorkListPage.tsx - 日期筛选调整
- src/features/report-work/pages/ReportWorkDetailPage.tsx - 删除编辑按钮
- src/features/report-work/pages/ApproveListPage.tsx - 审批按钮+弹窗
- src/features/report-work/pages/ApproveDetailPage.tsx - 全宽布局+删除编辑
- src/App.tsx - 薪资档案路由调整

---

### v1.0.4 - 编制管理模块优化 + 细节完善

**日期**: 2026-06-17

**更新内容**:

1. **职级管理页面优化**
   - 搜索框 placeholder 修改为「搜索职级」
   - 搜索框外层容器统一（w-[280px] 包裹）
   - 列表列顺序调整：职层/职务划分互换
   - 职务序列提示词修改为「职务划分」

2. **编制管理页面优化**
   - 矩阵内添加职位搜索框
   - 添加汇总统计栏（总编制/已占用/剩余/占用率）
   - 空状态优化：未选部门时显示「请选择部门」
   - 图例改为可折叠面板，简化显示
   - 矩阵月份表头固定（横向滚动时保持可见）
   - 按钮文字防止换行（Button 组件添加 whitespace-nowrap）
   - 批量调整模式：锁定状态单元格不可编辑，显示锁定图标
   - 批量操作禁用「批量调整」入口
   - 按钮更名：「批量操作」→「批量锁定/解锁」
   - 批量选择模式新增「全选」按钮
   - 「审批记录」→「审批流程」，并添加 History 图标

**涉及文件**:
- src/features/organization/pages/RankPage.tsx - 搜索框和列顺序调整
- src/features/organization/components/RankList.tsx - 列表列顺序
- src/features/organization/pages/EstablishmentPage.tsx - 全面优化
- src/features/organization/pages/EstablishmentPage.hooks.ts - 全选功能
- src/features/organization/components/EstablishmentMatrix.tsx - 表头固定、锁定不可编辑
- src/components/ui/Button.tsx - whitespace-nowrap

---

### v1.0.3 - 组织管理模块完善 + UI优化

**日期**: 2026-06-17

**更新内容**:

1. **部门档案模块完善**
   - 花名册/变动记录/变更记录 Tab 添加分页功能
   - 分页组件样式标准化（匹配职级管理）
   - 修复变动记录数据为空的问题（departmentId 映射修正）
   - 列表页滚动与分页显示正常

2. **菜单结构调整**
   - 职级管理菜单移至职位管理下方
   - 组织管理子菜单顺序：部门管理 > 职位管理 > 职级管理 > 编制管理 > 部门档案

3. **架构图选中样式优化**
   - 采用浅品牌背景（var(--color-brand-light)）替代深色背景
   - 增加选中阴影效果，提升层次感
   - 文字与边框使用品牌蓝色，形成清晰视觉反馈

**涉及文件**:
- src/components/layout/AppSider.tsx - 菜单顺序调整
- src/features/organization/pages/DepartmentArchivePage.tsx - 分页功能
- src/features/organization/components/DepartmentMindMap.tsx - 选中样式
- src/components/ui/Pagination.tsx - 分页组件标准化
- src/services/mockData.ts - departmentId 映射修正

---

### v1.0.2 - 菜单选中bug + 报工审批编辑功能

**日期**: 2026-06-10

**更新内容**:

1. **菜单选中bug修复**
   - 子菜单使用精确匹配（===）替代startsWith
   - 解决选中【报工审批】时【报工记录】也被选中的问题

2. **报工审批详情页编辑功能**
   - 新增编辑按钮，仅待审批和已驳回状态显示
   - 可编辑字段：申请班次、报工点、审批班长
   - 新增updateSupplementApplication API

**涉及文件**:
- src/components/layout/AppSider.tsx - 修复菜单选中逻辑
- src/features/report-work/pages/ApproveDetailPage.tsx - 新增编辑功能
- src/features/report-work/services/api.ts - 新增updateSupplementApplication API

---

### v1.0.1 - 报工管理模块 + 菜单结构优化

**日期**: 2026-06-10

**更新内容**:

1. **菜单结构调整**
   - 新增组织管理（一级）+ 部门管理/职位管理/编制管理（二级）
   - 员工档案调整为二级菜单：人员档案/薪资档案/薪资模版
   - 所有未开发页面显示"建设中"通用组件

2. **报工管理模块开发**
   - 报工记录列表页（/report-work）
   - 报工详情页（/report-work/:id）
   - 发起补报页（/report-work/supplement/:date）
   - 报工审批列表页（/report-work/approve）
   - 审批详情页（/report-work/approve/:id）
   - 报工点下拉选择（从系统后台数据获取）
   - 审批班长下拉选择
   - 通过/驳回操作功能

3. **路由调整**
   - 人员档案：/archive（原）
   - 薪资档案：/salary（原）
   - 薪资模版：/salary-template（新增）

4. **Bug修复**
   - 修复菜单选中状态问题（薪资模版误选中薪资档案）

**涉及文件**:
- src/App.tsx - 路由配置
- src/components/layout/AppSider.tsx - 菜单结构
- src/components/layout/UnderConstructionPage.tsx - 建设中页面组件
- src/features/report-work/ - 报工管理模块（全部文件）

---

### v1.0.0 - 项目初始化

**日期**: 2026-06-08

**更新内容**:

1. **项目结构初始化**
   - React + TypeScript + Vite
   - Tailwind CSS 变量方案
   - Zustand 状态管理
   - React Router v6 路由

2. **员工档案模块开发**
   - 人员档案列表页（/archive）
   - 人员档案详情页（/archive/:id）
   - 薪资档案列表页（/salary）
   - 薪资档案详情页（/salary/:id）

3. **基础组件开发**
   - AppLayout - 页面布局
   - AppSider - 左侧菜单
   - AppHeader - 顶部导航
   - UI组件库：Button, Card, Table, Pagination, Input, Select, Badge, Tab

---

## 项目结构

```
hx-archive-system/
├── src/
│   ├── components/
│   │   ├── layout/          # 布局组件
│   │   │   ├── AppLayout.tsx
│   │   │   ├── AppSider.tsx
│   │   │   ├── AppHeader.tsx
│   │   │   ├── PageContainer.tsx
│   │   │   └── UnderConstructionPage.tsx
│   │   └── ui/              # UI组件
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Table.tsx
│   │       ├── Pagination.tsx
│   │       ├── Input.tsx
│   │       ├── Select.tsx
│   │       ├── Badge.tsx
│   │       ├── Tab.tsx
│   │       └── Empty.tsx
│   ├── features/
│   │   ├── archive/        # 人员档案
│   │   │   ├── pages/
│   │   │   │   ├── ArchiveListPage.tsx
│   │   │   │   └── ArchiveDetailPage.tsx
│   │   │   └── components/
│   │   ├── salary/         # 薪资档案
│   │   │   ├── pages/
│   │   │   │   ├── SalaryListPage.tsx
│   │   │   │   └── SalaryDetailPage.tsx
│   │   │   └── components/
│   │   └── report-work/    # 报工管理
│   │       ├── pages/
│   │       │   ├── ReportWorkListPage.tsx
│   │       │   ├── ReportWorkDetailPage.tsx
│   │       │   ├── SupplementApplyPage.tsx
│   │       │   ├── ApproveListPage.tsx
│   │       │   └── ApproveDetailPage.tsx
│   │       ├── services/
│   │       │   ├── api.ts
│   │       │   └── mockData.ts
│   │       └── store/
│   │           └── reportWorkStore.ts
│   ├── services/
│   │   ├── api.ts
│   │   └── mockData.ts
│   ├── store/
│   │   ├── archiveStore.ts
│   │   ├── salaryStore.ts
│   │   └── authStore.ts
│   ├── types/
│   │   ├── archive.ts
│   │   ├── salary.ts
│   │   └── report-work.ts
│   ├── lib/
│   │   └── utils.ts
│   ├── App.tsx
│   └── main.tsx
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── CHANGELOG.md
```

---

## 开发指南

### 添加新页面

1. 在 `src/features/` 下创建功能模块
2. 在 `App.tsx` 添加路由
3. 在 `AppSider.tsx` 添加菜单项

### 添加未开发页面

```tsx
import { UnderConstructionPage } from '@/components/layout';

<Route path="/path" element={<UnderConstructionPage title="页面名称" />} />
```

---

## 待开发功能

- [ ] 组织管理 - 部门管理
- [ ] 组织管理 - 职位管理
- [ ] 组织管理 - 编制管理
- [ ] 员工档案 - 薪资模版
- [ ] 系统管理 - 权限配置

---

## 注意事项

1. 路由路径使用精确匹配，避免误匹配
2. 未开发页面统一使用 `UnderConstructionPage` 组件
3. 每次更新后同步记录到此文档