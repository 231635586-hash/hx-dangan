# 华翔档案管理系统 v1.0.8 · 人员档案可配置模块 PRD（钉钉简化版）

> 一个统一的字段配置页覆盖「员工档案 / 入职登记表 / 个人信息展示」三大场景，HR 系统管理员可自助配置。

| 文档版本 | v1.0.8 |
|---------|------------------------|
| 编写日期 | 2026-06-29 |
| 基于 | 华翔档案管理系统 v1.0.7 PRD（增量章节）|
| 模块范围 | 系统设置 → 字段库（含字段授权）/ 入职登记 / 档案页改造（**4 个页面**）|
| 预计工时 | **9.7 人天**（约 2 人周）|
| 当前实现 | **M1 + M2 + M3 完成**（含 v3 / v3.1 / v3.2 / v3.3 / v3.3.4 / v3.3.5 / v3.6 / v3.7 / v3.7.1 共 10 次迭代） |

---

## 修订记录

| 版本 | 日期 | 变更摘要 |
|:---:|:---:|------|
| v1.0.8 v1 | 2026-06-29 上午 | 初始方案：双场景双模板 + 可视化配置器 + 联动引擎（28.4 人天） |
| **v1.0.8 v2（钉钉简化版）** | **2026-06-29 下午** | **参考钉钉设计重构：单字段库 + 三场景开关 + 行内编辑 + 选项级联动，砍掉 4 个独立页面，工时降至 9.7 人天** |
| v3 | 2026-06-29 傍晚 | M3 完成（v3 / v3.1 / v3.2 / v3.3 / v3.3.4 / v3.3.5）：钉钉式布局 + 拖拽 + 分组编辑 + 弹窗简化 |
| v3.6 | 2026-06-29 晚 | 页面标题改为「人员档案配置」；各分组 header 加 `[＋ 新增字段]` 入口（钉钉原设计） |
| **v3.7（当前）** | **2026-06-29 晚** | **字段管理规则升级：① `isCustom` 字段上线区分预置/自定义；② 字段名旁紫色「自定义」标签；③ 操作栏新增「删除」按钮（仅自定义+已停用）；④ 「系统信息」分组隐藏「新增字段」按钮；⑤ FieldEditModal 精简（移除弹窗内删除按钮与「v3.6 锁定」备注）；⑥ v3.7.1 Bug 修复（FieldEditModal finalData 漏 isCustom + fieldApi 自动补回历史数据）** |

---

## 目录

- [1. 背景与目标](#1-背景与目标)
- [2. 范围 / 不在范围](#2-范围--不在范围)
- [3. 关键决策（6 项已对齐）](#3-关键决策6-项已对齐)
- [4. 用户角色与权限矩阵](#4-用户角色与权限矩阵)
- [5. 详细页面设计](#5-详细页面设计)
  - [5.1 字段库（统一配置页 · 钉钉核心）](#51-字段库统一配置页--钉钉核心)
  - [5.2 字段授权（顶部入口下钻）](#52-字段授权顶部入口下钻)
  - [5.3 入职登记（公开链接 + 沿用字段库）](#53-入职登记公开链接--沿用字段库)
  - [5.4 档案页改造（读字段库驱动）](#54-档案页改造读字段库驱动)
- [6. 数据模型（5 张核心表）](#6-数据模型5-张核心表)
- [7. 核心引擎设计（精简版）](#7-核心引擎设计精简版)
- [8. 字段类型清单（简化为 7 种）](#8-字段类型清单简化为-7-种)
- [9. 字段级联动（简化为选项级联）](#9-字段级联动简化为选项级联)
- [10. 消息通知模板](#10-消息通知模板)
- [11. 非功能需求](#11-非功能需求)
- [12. 风险与依赖](#12-风险与依赖)
- [13. 工时统计与里程碑](#13-工时统计与里程碑)

---

## 1. 背景与目标

### 1.1 现状问题

| 痛点 | 影响 |
|------|------|
| 档案页硬编码字段 | 不同部门字段诉求差异大，新增需发版 |
| 入职登记一刀切 | 不同岗位入职字段无法差异化 |
| 权限靠代码注释 | 敏感字段（身份证/手机）靠前端判断，HR 无法自助调整 |
| 跨字段规则散落 | 「选党员才显示政治面貌」无配置入口 |

### 1.2 目标（钉钉式简化）

| # | 目标 | 衡量 |
|---|------|------|
| G1 | **单字段库 + 三场景可见性开关**，HR 一处配置覆盖员工档案 / 入职登记表 / 个人信息展示 | 30 分钟内可配置一个全新入职模板 |
| G2 | **行内编辑**，无需弹窗，所见即所得 | 配 1 个字段耗时 < 30 秒 |
| G3 | **核心字段保护**：5 个核心字段不可改 type/code，可改 label/必填/可见性 | 保护业务基本盘 |
| G4 | **字段级联动简化**：仅选项级联动（如选党员只看党员相关选项）| 满足 80% 业务诉求 |
| G5 | **入职登记沿用字段库**，勾选「入职表显示」即可生成 | 不维护两套数据 |

---

## 2. 范围 / 不在范围

### 2.1 v1.0.8 包含

- ✅ 新建 Feature：**系统设置 → 字段库**（钉钉式统一配置页）
- ✅ 新建 Feature：**系统设置 → 字段授权**（顶部入口下钻）
- ✅ 新建 Feature：**入职登记**（公开链接 + 沿用字段库 + 转档案）
- ✅ 改造 Feature：现有档案页（读字段库驱动）
- ✅ 引擎：FieldRenderer + Validator + FieldLinkage + PermissionFilter
- ✅ 数据表 5 张（field_library / field_group / field_permission / onboarding_submission / person 扩展）

### 2.2 v1.0.8 不包含

- ❌ 可视化拖拽配置器（钉钉用行内编辑 + 「顺序调整」轻量模式替代）
- ❌ 联动规则引擎（v1.0.8 仅做**字段选项级联**，v1.0.9 再做完整规则引擎）
- ❌ 入职转档案独立映射表（v1.0.8 用**同 code 自动映射**）
- ❌ 多租户隔离、移动端配置器、钉钉同步（v1.0.9+ 规划）

---

## 3. 关键决策（6 + 1 项已对齐）

| # | 维度 | 选定方案 | 影响 |
|---|------|----------|------|
| ① | **场景模型** | **钉钉模式：单字段库 + 三场景可见性开关** | 一处配置覆盖 3 场景，工作量减半 |
| ② | **分组模式** | **预置 10 分组 + 自定义新增 + 「顺序调整」轻量拖拽** | 开箱即用，学习成本低 |
| ③ | **字段类型** | **简化 7 种**（text/textarea/select/date/number/file/computed） | 比 18 种减重 60%+ |
| ④ | **联动范围** | **仅字段选项级联** | 取消规则引擎，存字段 options 内 |
| ⑤ | **核心字段保护** | 5 个核心字段不可改 type/code，可改 label/必填/可见性 | 业务基本盘保护 |
| ⑥ | **入职转档案映射** | **同 code 自动复制**（不维护独立映射表） | 覆盖 95% 场景，维护简单 |
| ⑦（v3.7 新增） | **字段管理权限** | **预置字段仅可停用；自定义字段可停用+删除；删除前必须先停用** | 防止误删历史数据；区分系统与用户数据边界 |

---

## 4. 用户角色与权限矩阵

| 角色 | 字段库 | 字段授权 | 入职登记管理 | 档案页 |
|------|:-----:|:-------:|:---------:|:-----:|
| **系统管理员** | CRUD | CRUD | CRUD | 全部可见可编 |
| **HR 管理员** | CRUD | 只读 | CRUD | 全部可见可编 |
| **部门管理员** | 只读 | 只读 | 只读 | 本部门可见，按权限编辑 |
| **员工本人** | ❌ | ❌ | ❌ | 自己可见，按权限编辑 |
| **应聘者（未登录）** | ❌ | ❌ | 公开提交 | ❌ |

---

## 5. 详细页面设计

### 5.1 字段库（统一配置页 · 钉钉核心）

#### 5.1.0 用户故事

- **US-001** 作为系统管理员，我希望所有字段在同一张表可见，并通过开关控制每字段在「员工档案 / 入职登记表 / 个人信息展示」三大场景的显示，以便一处配置覆盖所有场景。
- **US-002** 作为系统管理员，我希望直接**内联编辑**字段属性（label、可见性、必填），无需弹出复杂表单。
- **US-003** 作为系统管理员，我希望字段分组**预置 10 个**（系统信息 / 基本信息 / 工作信息 / 个人信息 / 学历信息 / 银行卡 / 合同信息 / 紧急联系 / 家庭信息 / 个人材料），以便开箱即用；同时支持**新增自定义分组**。
- **US-004** 作为系统管理员，我希望点击**「顺序调整」**进入拖拽模式调整字段/分组顺序，不影响日常浏览习惯。
- **US-005** 作为系统管理员，我希望核心字段（姓名 / 工号 / 身份证 / 手机 / 入职日期）受保护——可改 label/必填/可见性，但**不可改 type / code**。
- **US-006** 作为系统管理员，我希望非核心字段支持**「停用」**（软删除），停用后不显示在档案页但保留历史数据。
- **US-007** 作为系统管理员，我希望顶部**三大场景卡片**展示各场景的命中字段数，作为快速概览 / 跳转入口。
- **US-008** 作为系统管理员，我希望**「新增字段」**直接弹出表单新增自定义字段并追加到当前分组末尾。
- **US-009** 作为系统管理员，我希望**「字段授权」**顶部入口下钻到角色级权限矩阵（不在主表里，避免列过于拥挤）。

#### 5.1.1 字段表（field_library）

| # | 字段名 | 类型 | 必填 | 出现位置 | 备注 |
|:-:|--------|:----:|:---:|----------|------|
| 1 | `id` | uuid | ✓ | 列表 / 详情 | 主键 |
| 2 | `code` | text | ✓ | 表单 | snake_case 唯一，创建后不可改 |
| 3 | `label` | text | ✓ | 列表行内（内联编辑）/ 表单 | 显示名称 |
| 4 | `type` | select | ✓ | 表单 | 7 种 enum，核心字段只读 |
| 5 | `group_id` | select | ✓ | 表单 | 所属分组 |
| 6 | `sort_order` | number | ✓ | 列表（拖拽排序） | 同分组内排序 |
| 7 | `display_in_profile` | boolean | × | 列表行内开关 | 员工档案场景可见 |
| 8 | `display_in_onboarding` | boolean | × | 列表行内开关 | 入职登记表场景可见 |
| 9 | `required_in_onboarding` | boolean | × | 列表行内开关 | 入职表必填 |
| 10 | `display_in_personal_show` | boolean | × | 列表行内开关 | 员工之间相互可见 |
| 11 | `is_system` | boolean | ✓ | 列表（type 显示） | 核心字段不可改 type/code |
| 12 | `is_active` | boolean | ✓ | 列表 | false = 停用（软删除）|
| 13 | `is_custom` | boolean | × | 列表（自定义标签） | **v3.7 新增**· true=用户通过「新增字段」创建的；false/undefined=预置字段仅可停用不可删除 |
| 14 | `validators` | json | × | 表单 | 正则 / 长度 / 范围 |
| 15 | `options` | json | × | 表单 | 选项类字段（含级联配置）|
| 16 | `default_value` | json | × | 表单 | 默认值 |
| 17 | `help_text` | text | × | 列表行内 | 字段下方提示文案 |
| 18 | `created_at` | date | — | 详情 | 创建时间 |
| 19 | `updated_at` | date | — | 列表 | 更新时间 |

#### 5.1.2 业务流程图（钉钉式布局）

```
┌─ 字段库主页 ────────────────────────────────────────────────────┐
│                                                                │
│  PageHeader: 员工档案字段设置                  [字段授权]      │
│  Subtitle:   以下字段设置用于「...」       [分组排序][+分组]   │
│                                                                │
│  ┌─ 三大场景卡片（概览/跳转）──────────────────────────────┐  │
│  │ 🟢员工档案(15)   🟠入职登记表(8)   🔵个人信息展示(12)  │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─ 字段分组表（主内容区）────────────────────────────────┐  │
│  │                                                          │  │
│  │  ▾ 系统信息                                  [3字段]    │  │
│  │  ├─ 字段名称 │ 类型 │ 入职表 │ 必填│个人│操作          │  │
│  │  ├─ 实名认证│  -   │  ✓   │   │  ✓│ [系统]           │  │
│  │  └─ ...                                                 │  │
│  │                                                          │  │
│  │  ▾ 基本信息                       [排序][+字段](12字段)│  │
│  │  ├─ 姓名 │ 文本│ ✓│ ✓│ ✓│ [编辑]                       │  │
│  │  ├─ 邮箱 │ 文本│  │  │ ✓│ [编辑] [停用]                │  │
│  │  ├─ ...                                                 │  │
│  │  └─ 司龄(计算)│文本│  │  │ ✓│ [编辑] [停用]              │  │
│  │                                                          │  │
│  │  ▾ 工作信息                       [排序][+字段]          │  │
│  │  ...                                                     │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─ 右侧快速导航 ─────────────────────────────────────────┐   │
│  │ 🟢系统信息                                              │   │
│  │  基本信息                                                │   │
│  │  工作信息 | 个人信息 | 学历信息 | 银行卡 | 合同信息 |    │   │
│  │  紧急联系 | 家庭信息 | 个人材料                          │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────┘

点击 [顺序调整] → 进入拖拽模式：
  ├─ 分组 header 可上下拖动
  ├─ 字段行可拖动到另一分组
  └─ 点击 [完成] 退出拖拽模式，保存顺序

点击 [停用] → 行变灰 + 「已停用」徽章，不影响已有数据
```

#### 5.1.3 状态机

```
                ┌─ 可改 label/options/validators/可见性开关
                │
    active ◀──────────────────┐
       │                      │
       │  [停用]               │  [启用]
       ↓                      │
   is_active=false             │
   (停用, 软删除)               │
       │                      │
       │  [硬删] (仅系统管理员, 引用=0时, 需审计)
       ↓
    硬删除 (不允许在引用>0时执行)
```

#### 5.1.4 组件树

```
FieldLibraryPage
├─ PageHeader
│  ├─ Title: 员工档案字段设置
│  └─ Button: [字段授权]
├─ SubtitleRow
│  ├─ 帮助文案
│  └─ ButtonGroup: [分组排序] [+ 新建分组]
├─ ScenarioCards (×3)
│  └─ ScenarioCard: 图标 + 场景名 + 命中字段数 + 描述 + onClick 跳转
├─ FieldGroupTable (主轴)
│  ├─ GroupHeader (×N)
│  │  ├─ 折叠按钮 (▾/▸)
│  │  ├─ 分组名 + 字段数
│  │  └─ ButtonGroup: [顺序调整] [+ 新增字段]
│  ├─ GroupTable
│  │  ├─ TableHead: 字段名 | 类型 | 入职表 | 必填 | 个人 | 操作
│  │  └─ TableRow (×N):
│  │     ├─ LabelCell: 内联 Input（双击进入编辑）
│  │     ├─ TypeCell: Select 或 [系统]
│  │     ├─ VisibleSwitch×3: 入职表/必填/个人可见
│  │     └─ ActionCell: [编辑] [停用] [启用]
│  └─ EmptyState: "暂无字段，点击 + 新增"
├─ RightNav
│  └─ GroupLinkList: 系统信息 (3) / 基本信息 (12) / ...
├─ FieldEditModal (点 [编辑] 触发)
│  └─ 完整字段编辑表单
├─ DragMode (toggle 模式)
│  ├─ FieldRow 变为 draggable
│  ├─ GroupHeader 变为 draggable
│  └─ [完成] 按钮退出拖拽 + 保存顺序
├─ HelpFAB / SupportFAB (右下角浮动)
└─ ToastContainer
```

#### 5.1.5 工时估算

| 步骤 | 工时（人天） |
|------|:---:|
| 页面布局 + 三大场景卡片 | 0.4 |
| 分组表行内编辑（3 开关 + label 内联） | 0.7 |
| 拖拽模式（点「顺序调整」进入 @dnd-kit） | 0.4 |
| 字段类型动态渲染（7 种） | 0.4 |
| 核心字段保护 + 停用逻辑 | 0.3 |
| 字段编辑弹窗（含选项级联动配置）| 0.4 |
| **小计** | **2.6** |

#### 5.1.6 验收标准（AC）

| # | AC 编号 | 验收点 |
|:-:|--------|--------|
| 1 | AC-5.1.6-01 | 打开页顶部显示 3 场景卡片，每卡片含场景名 + 当前可见字段数 + 描述 + onClick 跳转 |
| 2 | AC-5.1.6-02 | 字段分组按预置顺序展示（系统信息→基本信息→...→个人材料），分组可折叠 |
| 3 | AC-5.1.6-03 | 行内**三开关**实时勾选/取消，**立即生效**无需保存按钮 |
| 4 | AC-5.1.6-04 | **核心字段**（姓名/工号/身份证/手机/入职日期）type 显示为 `系统`，不可改 code/type |
| 5 | AC-5.1.6-05 | 非核心字段支持「停用」，停用后行变灰 + 「已停用」徽章，**不影响已有数据** |
| 6 | AC-5.1.6-06 | 点击 [顺序调整] 进入拖拽模式，**字段**可上下/跨分组拖动，**分组**可重排 |
| 7 | AC-5.1.6-07 | [新增字段] 弹表单（code/label/type/默认值），保存后追加到当前分组末尾 |
| 8 | AC-5.1.6-08 | [新增分组] 弹输入（分组名最多 30 字），空字段分组允许存在 |
| 9 | AC-5.1.6-09 | 顶部 [字段授权] 下钻到角色×字段权限矩阵页（5.2） |
| 10 | AC-5.1.6-10 | 右侧快速导航点击分组名滚动到对应分组 |
| 11 | AC-5.1.6-11 | 选项类字段编辑弹窗支持配置**字段级联动**（选项级联，详见 §9）|
| 12 | AC-5.1.6-12（v3.6） | 页面标题显示为「人员档案配置」（非「员工档案字段设置」） |
| 13 | AC-5.1.6-13（v3.6） | 每个分组 header（除「系统信息」）右侧显示 `[＋ 新增字段]` 按钮，点击后在当前分组下打开新建弹窗（**所属分组**已锁定为当前组，不可改） |
| 14 | AC-5.1.6-14（v3.6） | 「系统信息」分组（`code='system_info'`）header **不显示** `[＋ 新增字段]` 按钮（防止在系统字段区加自定义字段造成混乱） |
| 15 | AC-5.1.6-15（v3.7） | 通过 `[＋ 新增字段]` 创建的字段，字段名称旁显示**紫色「自定义」标签**（仅 `is_custom=true` 时显示） |
| 16 | AC-5.1.6-16（v3.7） | 预置字段（现有 30 个 mock 字段，包括 5 核心 + 25 非核心预置）字段名旁**无**「自定义」标签 |
| 17 | AC-5.1.6-17（v3.7） | 自定义字段启用时操作栏仅显示「编辑 / 停用」；**停用后**操作栏切换为「启用 / 删除」 |
| 18 | AC-5.1.6-18（v3.7） | 预置字段（含核心 + 预置非核心）操作栏**永不显示**「删除」按钮；强行调用 API 删除会抛错「预置字段不可删除，仅可停用」 |
| 19 | AC-5.1.6-19（v3.7） | 自定义字段启用时点「删除」会被 hook 拦截，弹错误提示「请先停用字段后再删除」（双层防御：UI 不显示按钮 + hook 校验 `isActive`） |
| 20 | AC-5.1.6-20（v3.7） | 点「删除」打开红色 ConfirmModal 二次确认（不可恢复提示），确认后字段从列表移除 |
| 21 | AC-5.1.6-21（v3.7） | 字段编辑弹窗中**不再显示**「删除字段」按钮（已移至字段行操作栏） |
| 22 | AC-5.1.6-22（v3.7） | 字段编辑弹窗中「所属分组」label 后**不再显示**「v3.6 锁定」备注 |

---

### 5.2 字段授权（顶部入口下钻）

#### 5.2.0 用户故事

- **US-010** 作为系统管理员，我希望从字段库顶部 [字段授权] 入口下钻到按角色配置的权限矩阵页面。
- **US-011** 作为系统管理员，我希望按**角色 × 字段** 配置「可见 / 编辑 / 打码」。
- **US-012** 作为系统管理员，我希望支持**角色预览切换**以便确认配置效果（如切换到「员工本人」看自己能看到什么）。
- **US-013** 作为系统管理员，我希望核心字段对所有角色**默认可见**（避免被误隐藏后员工投诉）。

#### 5.2.1 页面布局

```
FieldPermissionPage
├─ PageHeader: 字段授权              [返回字段库]
├─ RoleTabs: [系统管理员][HR管理员][部门管理员][员工本人]
├─ SubInfo: 当前角色配置 X 条规则，未配置 X 条用默认值
├─ PermissionMatrix
│  ├─ GroupHeader (×N): ▾ 系统信息 / 基本信息 / ...
│  ├─ TableHead: 字段名 | 可见性 | 编辑性 | 打码方式
│  └─ TableRow (×N):
│     ├─ FieldCell: label + code（不可改）
│     ├─ VisibilitySelect: 可见/隐藏/部分打码
│     ├─ EditabilitySelect: 可编辑/只读/仅自己
│     └─ MaskSelect: none/partial/full（仅 visibility=部分打码时启用）
├─ SaveBar (固定底部)
│  └─ Button: [取消] [保存]
└─ ToastContainer
```

#### 5.2.2 字段表（field_permission）

| # | 字段名 | 类型 | 必填 | 备注 |
|:-:|--------|:----:|:---:|------|
| 1 | `id` | uuid | ✓ | 主键 |
| 2 | `role_key` | select | ✓ | 5 个角色 |
| 3 | `field_id` | uuid | ✓ | 关联字段 |
| 4 | `visibility` | select | ✓ | visible / hidden / partial-mask |
| 5 | `editability` | select | ✓ | editable / readonly / self-only |
| 6 | `mask_type` | select | × | none / middle-mask / full-mask（仅 partial）|
| 7 | `updated_at` | date | — | 更新时间 |

#### 5.2.3 默认权限矩阵（开箱即用）

| 字段 | 系统管理员 | HR管理员 | 部门管理员 | 员工本人 |
|------|:---------:|:--------:|:---------:|:-------:|
| 姓名 | ✓ 可见可编 | ✓ 可见可编 | ✓ 可见可编 | ✓ 可见可编 |
| 工号 | ✓ 可见可编 | ✓ 可见可编 | ✓ 可见可编 | ✓ 可见只读 |
| 身份证 | ✓ 可见可编 | ✓ 可见可编 | ✓ 部分打码 | ✓ 部分打码 |
| 手机 | ✓ 可见可编 | ✓ 可见可编 | ✓ 可见可编 | ✓ 自己可改 |
| 入职时间 | ✓ 可见可编 | ✓ 可见可编 | ✓ 可见只读 | ✓ 可见只读 |

#### 5.2.4 工时估算

| 步骤 | 工时（人天） |
|------|:---:|
| 权限矩阵 UI | 0.4 |
| 角色 Tab 切换 + 默认值回填 | 0.2 |
| 保存 / 校验 / 与现有 RBAC 集成 | 0.2 |
| **小计** | **0.8** |

#### 5.2.5 验收标准（AC）

| # | AC 编号 | 验收点 |
|:-:|--------|--------|
| 1 | AC-5.2.6-01 | 进入页面默认展示「系统管理员」角色的权限配置 |
| 2 | AC-5.2.6-02 | 切换角色 Tab 时矩阵即时刷新，未配置字段显示**默认值** |
| 3 | AC-5.2.6-03 | 每字段可独立设置 visibility（可见/隐藏/部分打码）+ editability（可编辑/只读/仅自己）|
| 4 | AC-5.2.6-04 | 当 visibility=部分打码时，mask_type 可选（none/中间打码/全部打码）|
| 5 | AC-5.2.6-05 | 核心字段对所有角色默认可见，改成「隐藏」需弹二次确认 |

---

### 5.3 入职登记

#### 5.3.0 用户故事

- **US-014** 作为 HR 管理员，我希望生成**公开链接**发给应聘者。链接打开后只显示勾选了 `display_in_onboarding=true` 的字段。
- **US-015** 作为应聘者，我希望填写时**按当前字段库渲染**（无需 HR 单独维护入职模板），分组清晰，必填项有红星。
- **US-016** 作为 HR 管理员，我希望应聘者提交后出现在「待入职列表」状态 `submitted`，可批准/驳回。
- **US-017** 作为 HR 管理员，我希望「批准」按**同 code 自动复制**规则把入职表字段值复制到 person 表对应字段。

#### 5.3.1 业务流程图

```
HR 管理员 → [生成入职链接] → 选择有效期（7/15/30 天）
                                   ↓
                            应聘者通过链接打开
                                   ↓
                            读取字段库：filter(display_in_onboarding=true)
                                   ↓
                            自动渲染表单（按 sort_order + group_id）
                            必填字段红星 + 校验
                                   ↓
                            草稿自动保存（30 秒，localStorage）
                                   ↓
                            [提交] → 入职记录创建（status=submitted）
                                   ↓
       ┌──────────────────────────┼──────────────────────────┐
       ↓                                                     ↓
  [HR 批准]                                          [HR 驳回]
       ↓                                                     ↓
  同 code 自动映射                          记录驳回理由
  person 字段值                                    
  person.extensions_json[非核心]                                
       ↓                                                     ↓
  person_id 生成 + 通知 HR                         通知应聘者
```

#### 5.3.2 状态机

```
   draft (草稿, localStorage)
      ↓ [提交]
   submitted (待审批)
      ├─ [批准] → archived (已转档案, 生成 person_id)
      └─ [驳回, 必填理由] → rejected (已驳回)
                              ↓ [重新提交]
                          submitted (回到待审批)
```

#### 5.3.3 字段表（onboarding_submission）

| 入职表自增字段 | 类型 | 说明 |
|--------|------|------|
| `id` | uuid | 主键 |
| `token` | uuid | 公开链接 token |
| `expires_at` | timestamp | 链接有效期 |
| `template_snapshot_id` | uuid | 提交时的字段快照 id（防字段库后续变更影响）|
| `field_values` | json | 所有字段值（含核心 + 扩展）|
| `status` | enum | draft / submitted / archived / rejected |
| `reject_reason` | text | 仅 rejected 时记录 |
| `submitted_at` | date | 提交时间 |
| `approved_at` | date | 审批时间 |
| `generated_person_id` | uuid | 转档案生成的 person id |

#### 5.3.4 工时估算

| 步骤 | 工时（人天） |
|------|:---:|
| 公开链接生成 + 有效期 | 0.3 |
| 公开表单页 + 沿用字段库渲染 | 0.4 |
| 草稿 localStorage 保存 | 0.2 |
| 提交 + HR 后台「待入职」列表 | 0.4 |
| 批准 / 驳回 + 转档案（同 code 映射）| 0.3 |
| **小计** | **1.6** |

#### 5.3.5 验收标准（AC）

| # | AC 编号 | 验收点 |
|:-:|--------|--------|
| 1 | AC-5.3.6-01 | HR 在入职登记后台 [生成链接] 选择有效期（7/15/30 天）后生成 token URL |
| 2 | AC-5.3.6-02 | 公开链接 `/onboarding/{token}` **无需登录**即可访问，过期返回 410 |
| 3 | AC-5.3.6-03 | 入职表自动只渲染 `display_in_onboarding=true` 的字段，按 sort_order 排序 |
| 4 | AC-5.3.6-04 | 必填字段（`required_in_onboarding=true`）有红星 + 未填提交报错 |
| 5 | AC-5.3.6-05 | **草稿自动保存**：每 30 秒写入 localStorage，刷新页面不丢失 |
| 6 | AC-5.3.6-06 | 提交成功后跳「成功页」+ 入职编号（OB-YYYYMMDD-NNNN）|
| 7 | AC-5.3.6-07 | HR 后台「待入职列表」展示 submitted 状态记录，可批准/驳回 |
| 8 | AC-5.3.6-08 | [批准] 触发**同 code 自动映射**：核心字段写入 person 静态列；扩展字段 → extensions_json |
| 9 | AC-5.3.6-09 | [驳回] 必须填理由，记录到入职记录 |
| 10 | AC-5.3.6-10 | 转档案成功后状态 archived，通知 HR |

---

### 5.4 档案页改造（读字段库驱动）

#### 5.4.0 用户故事

- **US-018** 作为员工，我希望打开「我的档案」看到的字段是字段库中 `display_in_profile=true` 的字段，按分组与 sort_order 顺序展示。
- **US-019** 作为 HR 管理员，我希望档案页新增人员时，表单字段从**字段库动态渲染**，以保证一致性。
- **US-020** 作为员工，我希望**核心字段**（姓名/工号/身份证/手机/入职日期）保存在数据库静态列，便于搜索 / 排序 / 导出。

#### 5.4.1 改造范围

| 改造项 | 涉及文件 | 改动 |
|--------|----------|------|
| 删除硬编码字段 | `archive/pages/ProfilePage.tsx` | 删除静态字段定义 |
| 替换为 FieldRenderer | 同上 | 调用 FieldRenderer 组件，读字段库 |
| 保存逻辑 | `archive/services/profileService.ts` | 核心字段 → person 静态列；扩展 → extensions_json |
| 权限过滤 | `system-settings/engine/PermissionFilter.ts` | 渲染前按当前角色过滤 |
| 选项级联动 | `system-settings/engine/FieldLinkage.ts` | 选项变化触发选项级联（仅 select 类）|

#### 5.4.2 页面组件树

```
ProfilePage (改造后)
├─ PageHeader: 我的档案 / 员工档案
├─ GroupRenderer (按字段库 group 迭代)
│  ├─ GroupHeader: 分组名 + 折叠按钮
│  └─ FieldRow (按 sort_order 迭代)
│     ├─ Label
│     ├─ FieldRenderer
│     │  ├─ text → <input>
│     │  ├─ textarea → <textarea>
│     │  ├─ select → <select> + 选项级联动
│     │  ├─ date → <input type=date>
│     │  ├─ number → <input type=number>
│     │  ├─ file → 上传组件
│     │  └─ computed → 只读展示
│     └─ HelpText
└─ SaveBar: [取消] [保存]
```

#### 5.4.3 工时估算

| 步骤 | 工时（人天） |
|------|:---:|
| 档案页删除硬编码 + FieldRenderer 接入 | 0.5 |
| 保存逻辑改造（核心静态 + extensions_json）| 0.3 |
| 权限过滤集成 | 0.2 |
| 选项级联动运行时订阅 | 0.2 |
| **小计** | **1.2** |

#### 5.4.4 验收标准（AC）

| # | AC 编号 | 验收点 |
|:-:|--------|--------|
| 1 | AC-5.4.6-01 | 档案页打开时按 `display_in_profile=true` 字段渲染，按 group + sort_order 排序 |
| 2 | AC-5.4.6-02 | 字段的 label / 必填 / 默认值 / help_text 全部按字段库显示 |
| 3 | AC-5.4.6-03 | **核心字段**保存到 `person` 表**静态列**，可 SQL 查询 |
| 4 | AC-5.4.6-04 | 扩展字段保存到 `person.extensions_json[field_code]` |
| 5 | AC-5.4.6-05 | 修改字段库的字段顺序 / label / 显示开关 → 档案页即时反映（无需发版）|
| 6 | AC-5.4.6-06 | 员工本人打开档案 → 权限过滤生效（敏感字段打码）|
| 7 | AC-5.4.6-07 | 选项类字段配置级联后，运行时即时联动 |

---

## 6. 数据模型（5 张核心表）

### 6.1 字段库 `field_library`（合并「字段定义 + template_field override」）

```sql
CREATE TABLE field_library (
  id                          UUID PRIMARY KEY,
  code                        VARCHAR(64) NOT NULL UNIQUE,
  label                       VARCHAR(128) NOT NULL,
  type                        VARCHAR(16) NOT NULL,                  -- 7 种 enum
  group_id                    UUID NOT NULL REFERENCES field_group(id),
  sort_order                  INT NOT NULL DEFAULT 0,
  display_in_profile          BOOLEAN NOT NULL DEFAULT TRUE,
  display_in_onboarding       BOOLEAN NOT NULL DEFAULT FALSE,
  required_in_onboarding      BOOLEAN NOT NULL DEFAULT FALSE,
  display_in_personal_show    BOOLEAN NOT NULL DEFAULT FALSE,
  is_system                   BOOLEAN NOT NULL DEFAULT FALSE,
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  validators                  JSON NOT NULL DEFAULT '[]',
  options                     JSON NOT NULL DEFAULT '{}',
  default_value               JSON,
  help_text                   VARCHAR(512),
  created_at                  TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_field_group ON field_library(group_id, sort_order);
CREATE INDEX idx_field_type ON field_library(type);
CREATE INDEX idx_field_active ON field_library(is_active);
```

### 6.2 分组 `field_group`（预置 10 + 自定义）

```sql
CREATE TABLE field_group (
  id              UUID PRIMARY KEY,
  code            VARCHAR(64) NOT NULL UNIQUE,
  label           VARCHAR(64) NOT NULL,
  sort_order      INT NOT NULL DEFAULT 0,
  is_preset       BOOLEAN NOT NULL DEFAULT FALSE,
  collapsed       BOOLEAN NOT NULL DEFAULT FALSE,
  icon            VARCHAR(32)
);

-- 预置数据
INSERT INTO field_group (code, label, sort_order, is_preset, icon) VALUES
  ('system_info',   '系统信息',  0, TRUE, 'shield'),
  ('basic_info',    '基本信息',  1, TRUE, 'user'),
  ('work_info',     '工作信息',  2, TRUE, 'briefcase'),
  ('personal_info', '个人信息', 3, TRUE, 'id-card'),
  ('education',     '学历信息', 4, TRUE, 'graduation-cap'),
  ('bank',          '银行卡',   5, TRUE, 'credit-card'),
  ('contract',      '合同信息', 6, TRUE, 'file-text'),
  ('emergency',     '紧急联系', 7, TRUE, 'phone-call'),
  ('family',        '家庭信息', 8, TRUE, 'users'),
  ('personal_files','个人材料', 9, TRUE, 'folder');
```

### 6.3 字段权限 `field_permission`（角色 × 字段）

```sql
CREATE TABLE field_permission (
  id              UUID PRIMARY KEY,
  role_key        VARCHAR(64) NOT NULL,
  field_id        UUID NOT NULL REFERENCES field_library(id),
  visibility      VARCHAR(16) NOT NULL DEFAULT 'visible',
  editability     VARCHAR(16) NOT NULL DEFAULT 'editable',
  mask_type       VARCHAR(16) DEFAULT 'none',
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uk_perm UNIQUE (role_key, field_id)
);

CREATE INDEX idx_perm_role ON field_permission(role_key);
```

### 6.4 入职登记 `onboarding_submission`

```sql
CREATE TABLE onboarding_submission (
  id                          UUID PRIMARY KEY,
  token                       UUID NOT NULL UNIQUE,
  expires_at                  TIMESTAMP NOT NULL,
  template_snapshot_id        UUID NOT NULL,
  field_values                JSON NOT NULL,
  status                      VARCHAR(16) NOT NULL DEFAULT 'draft',
  reject_reason               TEXT,
  submitted_at                TIMESTAMP,
  approved_at                 TIMESTAMP,
  generated_person_id         UUID,
  created_at                  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_onboard_status ON onboarding_submission(status);
CREATE INDEX idx_onboard_expires ON onboarding_submission(expires_at);
```

### 6.5 人员档案扩展 `person`（改造现有表）

```sql
ALTER TABLE person ADD COLUMN extensions_json JSON;
ALTER TABLE person ADD COLUMN last_field_version TIMESTAMP;
```

> **核心字段**（姓名/工号/身份证/手机/入职日期）保留 person 表静态列（不挪入 extensions_json），便于 SQL 索引/报表查询；其他字段全部进 extensions_json。

---

## 7. 核心引擎设计（精简版）

> ⚠️ **相比 v1 大幅简化**：取消 FormRenderer 的「模板 JSON Schema 转换」，改为直接读字段库；取消独立 LinkageEngine，改为字段 options 内的级联配置。

### 7.1 引擎架构图

```
┌────────────────────────────────────────────────────────────────┐
│                    核心引擎（钉钉简化版）                       │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    │
│  │FieldRenderer │    │  Validator   │    │FieldLinkage  │    │
│  │ 字段渲染器    │ ──→│  校验引擎     │ ←──│  选项级联动   │    │
│  │ 7 种类型      │    │ 7 类校验器   │    │  简化版     │    │
│  └──────────────┘    └──────────────┘    └──────────────┘    │
│         ↑                                           │          │
│         │                                           ↓          │
│  ┌──────────────┐                          ┌──────────────┐  │
│  │ Permission   │                          │   FormState  │  │
│  │ Filter       │ ←─────────────────────→ │  表单状态    │  │
│  │  权限过滤     │                          └──────────────┘  │
│  └──────────────┘                                          │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### 7.2 FieldRenderer 接口

```typescript
interface FieldRendererProps {
  field: FieldLibrary;
  mode: 'edit' | 'readonly';
  value?: any;
  onChange?: (value: any) => void;
  userRole: string;
  formValues?: Record<string, any>;
}
```

### 7.3 FieldLinkage 接口（选项级联动）

```typescript
interface FieldLinkageConfig {
  rules: Array<{
    trigger_field: string;          // 依赖的字段 code
    when: any;                      // 触发值（如 '党员'）
    visible_options: string[];      // 显示的选项 values
  }>;
}

// 例子：「政治面貌」字段，根据「是否党员」自动过滤显示选项
```

### 7.4 引擎工时合并

| 引擎组件 | 工时（人天） |
|---------|:---:|
| FieldRenderer（核心 + 7 种小组件）| 1.2 |
| Validator（7 类校验器）| 0.3 |
| FieldLinkage（选项级联动）| 0.4 |
| PermissionFilter（角色过滤 + 打码）| 0.3 |
| FormState（草稿 localStorage）| 0.3 |
| **小计** | **2.5** |

---

## 8. 字段类型清单（简化为 7 种）

### 8.1 v1.0.8 简化清单

| # | type | 渲染组件 | 校验支持 | 选项级联动 |
|:-:|------|----------|----------|:----------:|
| 1 | `text` | `<input>` | minLength / maxLength / regex | × |
| 2 | `textarea` | `<textarea>` | minLength / maxLength | × |
| 3 | `select` | `<select>` 或单选组 | in options | ✓ |
| 4 | `date` | `<input type=date>` | format: YYYY-MM-DD | × |
| 5 | `number` | `<input type=number>` | min / max / step | × |
| 6 | `file` | 上传组件 | size / type | × |
| 7 | `computed` | 只读展示（系统计算） | — | × |

### 8.2 选项级联动配置示例（存入 field_library.options）

```json
{
  "items": [
    { "value": "party_member", "label": "党员" },
    { "value": "probationary", "label": "预备党员" },
    { "value": "league_member", "label": "团员" },
    { "value": "mass", "label": "群众" },
    { "value": "democratic", "label": "民主党派" }
  ],
  "cascade": {
    "trigger_field": "is_party_member",
    "rules": [
      {
        "when": true,
        "visible_options": ["party_member", "probationary", "league_member", "democratic"]
      },
      {
        "when": false,
        "visible_options": ["league_member", "mass"]
      }
    ]
  }
}
```

---

## 9. 字段级联动（简化为选项级联）

### 9.1 设计原则

| 旧 v1 联动方案 | 新 v2 联动方案 |
|----------------|----------------|
| 独立 `linkage_rule` 表 + rule engine | 不建独立表，存入 `field_library.options.cascade` |
| 条件 7 种操作符（eq/neq/in/gt/lt/not_empty/empty）| 仅 `when=value` 简单等值匹配 |
| 动作 5 种（show/hide/require/readonly/set_default）| 仅 `visible_options` 过滤 |
| 运行时订阅 + 多规则组合 | 字段值变化即时过滤本字段的 options |

### 9.2 覆盖场景示例

| 业务场景 | 旧 v1 实现 | 新 v2 实现 |
|----------|-----------|-----------|
| 选「党员」才显示「入党日期」字段 | 联动规则：show/hide | ❌ v2 不支持（v1.0.9 规划）|
| 选「党员」时，「政治面貌」只显示党员选项 | 选项过滤 | ✅ v2 支持 |
| 选「已婚」时，「配偶姓名」自动默认当前姓名 | 联动规则：set_default | ⚠️ 仅 set_default 简单匹配 |
| 选「本科学历以上」显示「学位」字段 | 联动规则：eq + show | ❌ v2 不支持 |
| 选「外籍」时，「户籍」只显示境外选项 | 选项过滤 | ✅ v2 支持 |

### 9.3 不覆盖场景（v1.0.9 规划）

- show/hide 字段级控制（保留到独立规则引擎）
- 链式触发（A→B→C）
- 跨字段复杂 set_default
- 跨字段计算（已用 `computed` 字段处理）

---

## 10. 消息通知模板

| 模板ID | 触发时机 | 接收人 | 渠道 | 文案模板 |
|--------|----------|--------|------|----------|
| NT-001 | 入职表通过链接打开 | 应聘者 | 短信 + 邮件 | 您好 {姓名}，请在 {截止日期} 前填写入职登记表：【链接】 |
| NT-002 | 入职表提交成功 | 应聘者 | 短信 + 邮件 | 入职登记已收到，您的入职编号：{入职编号}，HR 将尽快审核 |
| NT-003 | 入职登记 HR 审批通过 | HR | 站内 | {姓名} 的入职登记已审批通过，员工档案已创建（person_id = {personId}）|
| NT-004 | 入职登记 HR 驳回 | 应聘者 + HR | 邮件 + 站内 | {姓名} 的入职登记被驳回，原因：{驳回理由} |
| NT-005 | 字段库保存 | 系统管理员 | 站内 | 字段 {字段label}({code}) 已被 {操作人} {动作} |
| NT-006 | 字段被停用 | 系统管理员 + HR | 站内 | 字段 {字段label}({code}) 已被停用，引用记录数：{引用次数} |
| NT-007 | 公开链接即将过期 | HR | 站内 | 入职链接 {token} 将在 {剩余天数} 天后过期 |

---

## 11. 非功能需求

| 维度 | 要求 |
|------|------|
| **性能** | 字段库首次加载 < 500ms（100 字段内）；行内编辑响应 < 50ms |
| **兼容性** | Chrome 110+ / Edge 110+ / Safari 16+ / Firefox 110+ |
| **响应式** | 字段库 / 字段授权：PC 端（≥ 1280px）；档案页 / 入职表：PC + 移动端 |
| **数据安全** | 敏感字段打码 + 操作审计日志（谁于何时改何字段）|
| **可访问性** | WCAG 2.1 AA（行内开关支持空格键切换；拖拽支持键盘操作）|
| **国际化** | label 支持中英双语切换（v1.0.9 完善）|

---

## 12. 风险与依赖

| 风险项 | 影响 | 缓解 |
|--------|------|------|
| **数据迁移**：现有 person 表需补 `extensions_json` | 中 | 一次性脚本：把现有未覆盖字段值搬入 JSON |
| **历史兼容性**：旧 person 记录无 `last_field_version` | 低 | 兼容逻辑：默认读「系统字段」展示 |
| **@dnd-kit 在「顺序调整」模式的轻量化** | 低 | 仅在用户主动点击时进入拖拽，日常浏览无 draggable |
| **选项级联配置学习成本** | 低 | 提供 3-5 个预置级联模板（党员联动、外籍联动），HR 可一键应用 |
| **公开链接安全**：token 泄露 | 中 | 一次性 token + 有效期 + IP 频率限制 |
| **核心字段 vs 业务字段的边界争议** | 中 | 严格按 5 个字段保护（姓名/工号/身份证/手机/入职日期），其他 HR 自由操作 |

---

## 13. 工时统计与里程碑

### 13.1 工时分布（钉钉简化版）

| 模块 | 工时（人天） | 占比 |
|------|:---:|:---:|
| **数据层** | | |
| └ 数据模型 + 服务层 + Mock 数据 | 1.0 | 9.5% |
| **核心引擎** | | |
| └ FieldRenderer + Validator + FieldLinkage + PermissionFilter | 2.5 | 23.8% |
| **字段库页** | | |
| └ 页面布局 + 行内编辑 + 拖拽模式 + 字段编辑弹窗 | 2.6 | 24.8% |
| **字段授权页** | | |
| └ 权限矩阵 + 角色切换 + 默认值回填 | 0.8 | 7.6% |
| **入职登记** | | |
| └ 公开链接 + 沿用字段库 + 转档案 | 1.6 | 15.2% |
| **档案页改造** | | |
| └ 删除硬编码 + FieldRenderer 接入 + 联动 | 1.2 | 11.4% |
| **集成测试与部署** | | |
| └ 测试 + CHANGELOG + Vercel + GitHub | 1.0 | 9.5% |
| **合计** | **9.7 人天** | **~100%** |

### 13.2 里程碑

| 里程碑 | 内容 | 累计工时 |
|--------|------|:---:|
| **M1 数据底座** | 5 张表 + 服务层 + Mock 数据 + 预置 10 分组 | 1.0 |
| **M2 引擎就绪** | 4 大引擎（含 7 类小组件 + 选项级联动）| 3.5 |
| **M3 字段库 MVP** | 页布局 + 行内编辑 + 拖拽模式 + 字段编辑 | 6.1 |
| **M4 字段授权** | 权限矩阵 + 角色预览 | 6.9 |
| **M5 档案页改造** | 删除硬编码 + FieldRenderer 接入 | 8.1 |
| **M6 入职登记** | 公开链接 + 提交 + 同 code 转档案 | 9.7 |
| **M7 测试与部署** | 集成测试 + CHANGELOG + Vercel + GitHub | 10.7 |

### 13.3 v1 vs v2 工作量对比

| 模块 | v1（双场景模板引擎）| v2（钉钉简化版）| 节省 |
|------|:---:|:---:|:---:|
| 数据模型 | 2.5 | 1.0 | -60% |
| 核心引擎 | 5.5 | 2.5 | -55% |
| 系统设置 5 个页面 | 13.3 | 3.4（仅字段库 + 授权）| -74% |
| 入职登记 | 3.0 | 1.6 | -47% |
| 档案页改造 | 1.6 | 1.2 | -25% |
| 集成测试与部署 | 2.0 | 1.0 | -50% |
| 入职转档案映射 | 1.5 | （合并到入职登记）| — |
| **合计** | **28.4 人天** | **9.7 人天** | **-66%** |

> 💡 **减少 18.7 人天（66%）的工作量**，主要来自：取消独立模板引擎 / 取消配置器三栏拖拽 / 取消联动规则引擎 / 取消独立映射表。

---

## 附录 A：术语表

| 术语 | 释义 |
|------|------|
| **字段（Field）** | 档案/入职表的最小数据单元 |
| **字段库（Field Library）** | 系统管理员管理的全部字段定义池 |
| **预置分组（Preset Group）** | 系统自带的 10 个字段分组 |
| **三场景可见性** | 每字段在三场景（员工档案/入职表/个人信息）的显示开关 |
| **选项级联动（Cascade）** | select 字段根据其他字段值动态过滤显示选项 |
| **核心字段** | 业务基本盘 5 个字段（不可改 type/code，可改其他属性）|
| **字段授权** | 按角色 × 字段的可见/可编辑/打码配置 |
| **同 code 映射** | 入职表提交后，相同 code 的字段值自动复制到 person 表 |
| **FieldRenderer** | 核心引擎：按字段 type 渲染对应 UI 组件 |

---

## 修订记录（最终）

| 版本 | 日期 | 修改人 | 变更摘要 |
|:---:|:---:|------|------|
| v1.0.8 v1 | 2026-06-29 上午 | Claude | 初稿：双场景双模板引擎方案（28.4 人天） |
| **v1.0.8 v2** | **2026-06-29 下午** | **Claude** | **参考钉钉设计重构：单字段库 + 三场景开关 + 行内编辑 + 选项级联动，砍掉 4 个独立页面，工时降至 9.7 人天（-66%）** |

> 本文档将在用户审阅通过后，由 `lark-cli docs +update` 同步至飞书正式 PRD（`GeMLdv81LotUNzx15yecCslBnEy`）增量章节。
