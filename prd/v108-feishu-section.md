<h2>十四、v1.0.8 增量模块：人员档案可配置（钉钉简化版）</h2>

<blockquote>
<p><b>模块定位</b>：在档案管理后台「系统设置」与「入职登记」中，提供可自定义配置的「人员档案」字段、表单与权限规则——让 HR / 系统管理员在不改动代码的前提下，自助定制本企业专属的人员档案与入职登记表。</p>
<p><b>参考设计</b>：钉钉「员工档案字段设置」页面。</p>
<p><b>预计工时</b>：9.7 人天（约 2 人周）。</p>
<p><b>编写日期</b>：2026-06-29。</p>
</blockquote>

<table>
<thead>
<tr><th>项目</th><th>内容</th></tr>
</thead>
<tbody>
<tr><td><b>产品名称</b></td><td>华翔档案管理系统 - v1.0.8 人员档案可配置模块</td></tr>
<tr><td><b>所属菜单</b></td><td>系统设置（含字段库 / 字段授权）+ 入职登记</td></tr>
<tr><td><b>本轮新增 Feature</b></td><td>系统设置·字段库、系统设置·字段授权、入职登记；档案页改造为字段库驱动</td></tr>
<tr><td><b>本轮不包含</b></td><td>可视化拖拽配置器（v1.0.9+）、完整联动规则引擎（v1.0.9+）、多租户隔离（v1.0.9+）</td></tr>
<tr><td><b>基于 PRD 版本</b></td><td>本文 v1.3 增量章节，对应「人员档案可配置」v1.0.8 子模块</td></tr>
<tr><td><b>文档版本</b></td><td>v1.0.8（钉钉简化版 v2）</td></tr>
</tbody>
</table>

<h3>14.1 修订记录</h3>

<table>
<thead>
<tr><th>版本</th><th>日期</th><th>变更摘要</th></tr>
</thead>
<tbody>
<tr><td>v1（废弃）</td><td>2026-06-29 上午</td><td>初稿：双场景双模板 + 可视化配置器 + 联动引擎方案（28.4 人天）</td></tr>
<tr><td><b>v2（当前）</b></td><td><b>2026-06-29 下午</b></td><td><b>参考钉钉设计重构：单字段库 + 三场景开关 + 行内编辑 + 选项级联动，砍掉 4 个独立页面，工时降至 9.7 人天（-66%）</b></td></tr>
</tbody>
</table>

<hr/>

<h3>14.2 背景与目标</h3>

<h4>14.2.1 现状问题</h4>

<ul>
<li><b>档案页硬编码字段</b>：不同部门字段诉求差异大，新增需发版。</li>
<li><b>入职登记一刀切</b>：不同岗位入职字段无法差异化。</li>
<li><b>权限靠代码注释</b>：敏感字段（身份证/手机）靠前端判断，HR 无法自助调整。</li>
<li><b>跨字段规则散落</b>：「选党员才显示政治面貌」无配置入口。</li>
</ul>

<h4>14.2.2 目标（钉钉式简化）</h4>

<table>
<thead>
<tr><th>编号</th><th>目标</th><th>衡量</th></tr>
</thead>
<tbody>
<tr><td>G1</td><td>单字段库 + 三场景可见性开关，HR 一处配置覆盖员工档案 / 入职登记表 / 个人信息展示</td><td>30 分钟内可配置一个全新入职模板</td></tr>
<tr><td>G2</td><td>行内编辑，无需弹窗，所见即所得</td><td>配 1 个字段耗时 < 30 秒</td></tr>
<tr><td>G3</td><td>核心字段保护：5 个核心字段不可改 type/code，可改 label/必填/可见性</td><td>保护业务基本盘</td></tr>
<tr><td>G4</td><td>字段级联动简化：仅选项级联动</td><td>满足 80% 业务诉求</td></tr>
<tr><td>G5</td><td>入职登记沿用字段库，勾选「入职表显示」即可生成</td><td>不维护两套数据</td></tr>
</tbody>
</table>

<hr/>

<h3>14.3 范围 / 不在范围</h3>

<h4>14.3.1 v1.0.8 包含</h4>

<ul>
<li>✅ 新建 Feature：<b>系统设置 → 字段库</b>（钉钉式统一配置页）</li>
<li>✅ 新建 Feature：<b>系统设置 → 字段授权</b>（顶部入口下钻）</li>
<li>✅ 新建 Feature：<b>入职登记</b>（公开链接 + 沿用字段库 + 转档案）</li>
<li>✅ 改造 Feature：现有档案页（读字段库驱动）</li>
<li>✅ 引擎：FieldRenderer + Validator + FieldLinkage + PermissionFilter</li>
<li>✅ 数据层适配（具体表结构与迁移方案详见技术方案文档）</li>
</ul>

<h4>14.3.2 v1.0.8 不包含</h4>

<ul>
<li>❌ 可视化拖拽配置器（钉钉用行内编辑 + 「顺序调整」轻量模式替代）</li>
<li>❌ 联动规则引擎（v1.0.8 仅做<b>字段选项级联</b>，v1.0.9 再做完整规则引擎）</li>
<li>❌ 入职转档案独立映射表（v1.0.8 用<b>同 code 自动映射</b>）</li>
<li>❌ 多租户隔离、移动端配置器、钉钉同步（v1.0.9+ 规划）</li>
</ul>

<hr/>

<h3>14.4 关键决策（6 项已对齐）</h3>

<table>
<thead>
<tr><th>编号</th><th>维度</th><th>选定方案</th><th>影响</th></tr>
</thead>
<tbody>
<tr><td>①</td><td><b>场景模型</b></td><td>钉钉模式：单字段库 + 三场景可见性开关</td><td>一处配置覆盖 3 场景，工作量减半</td></tr>
<tr><td>②</td><td><b>分组模式</b></td><td>预置 10 分组 + 自定义新增 + 「顺序调整」轻量拖拽</td><td>开箱即用，学习成本低</td></tr>
<tr><td>③</td><td><b>字段类型</b></td><td>简化 7 种（text/textarea/select/date/number/file/computed）</td><td>比 18 种减重 60%+</td></tr>
<tr><td>④</td><td><b>联动范围</b></td><td>仅字段选项级联</td><td>取消规则引擎，存字段 options 内</td></tr>
<tr><td>⑤</td><td><b>核心字段保护</b></td><td>5 个核心字段不可改 type/code，可改 label/必填/可见性</td><td>业务基本盘保护</td></tr>
<tr><td>⑥</td><td><b>入职转档案映射</b></td><td>同 code 自动复制</td><td>覆盖 95% 场景，维护简单</td></tr>
</tbody>
</table>

<hr/>

<h3>14.5 用户角色与权限矩阵</h3>

<table>
<thead>
<tr><th>角色</th><th>字段库</th><th>字段授权</th><th>入职登记管理</th><th>档案页</th></tr>
</thead>
<tbody>
<tr><td>系统管理员</td><td>CRUD</td><td>CRUD</td><td>CRUD</td><td>全部可见可编</td></tr>
<tr><td>HR 管理员</td><td>CRUD</td><td>只读</td><td>CRUD</td><td>全部可见可编</td></tr>
<tr><td>部门管理员</td><td>只读</td><td>只读</td><td>只读</td><td>本部门可见，按权限编辑</td></tr>
<tr><td>员工本人</td><td>❌</td><td>❌</td><td>❌</td><td>自己可见，按权限编辑</td></tr>
<tr><td>应聘者（未登录）</td><td>❌</td><td>❌</td><td>公开提交</td><td>❌</td></tr>
</tbody>
</table>

<hr/>

<h3>14.6 详细页面设计</h3>

<h4>14.6.1 字段库（统一配置页 · 钉钉核心）</h4>

<h5>用户故事</h5>

<ul>
<li><b>US-001</b> 作为系统管理员，我希望所有字段在同一张表可见，并通过开关控制每字段在「员工档案 / 入职登记表 / 个人信息展示」三大场景的显示。</li>
<li><b>US-002</b> 作为系统管理员，我希望直接<b>内联编辑</b>字段属性（label、可见性、必填），无需弹出复杂表单。</li>
<li><b>US-003</b> 作为系统管理员，我希望字段分组<b>预置 10 个</b>（系统信息 / 基本信息 / 工作信息 / 个人信息 / 学历信息 / 银行卡 / 合同信息 / 紧急联系 / 家庭信息 / 个人材料），以便开箱即用；同时支持<b>新增自定义分组</b>。</li>
<li><b>US-004</b> 作为系统管理员，我希望点击<b>「顺序调整」</b>进入拖拽模式调整字段/分组顺序，不影响日常浏览习惯。</li>
<li><b>US-005</b> 作为系统管理员，我希望核心字段（姓名 / 工号 / 身份证 / 手机 / 入职日期）受保护——可改 label/必填/可见性，但<b>不可改 type / code</b>。</li>
<li><b>US-006</b> 作为系统管理员，我希望非核心字段支持<b>「停用」</b>（软删除），停用后不显示在档案页但保留历史数据。</li>
<li><b>US-007</b> 作为系统管理员，我希望顶部<b>三大场景卡片</b>展示各场景的命中字段数。</li>
<li><b>US-008</b> 作为系统管理员，我希望<b>「新增字段」</b>直接弹出表单新增自定义字段并追加到当前分组末尾。</li>
<li><b>US-009</b> 作为系统管理员，我希望<b>「字段授权」</b>顶部入口下钻到角色级权限矩阵。</li>
</ul>

<h5>字段表（field_library）</h5>

<table>
<thead>
<tr><th>编号</th><th>字段名</th><th>类型</th><th>必填</th><th>出现位置</th><th>备注</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>id</td><td>uuid</td><td>✓</td><td>列表 / 详情</td><td>主键</td></tr>
<tr><td>2</td><td>code</td><td>text</td><td>✓</td><td>表单</td><td>snake_case 唯一，创建后不可改</td></tr>
<tr><td>3</td><td>label</td><td>text</td><td>✓</td><td>列表行内（内联编辑）/ 表单</td><td>显示名称</td></tr>
<tr><td>4</td><td>type</td><td>select</td><td>✓</td><td>表单</td><td>7 种 enum，核心字段只读</td></tr>
<tr><td>5</td><td>group_id</td><td>select</td><td>✓</td><td>表单</td><td>所属分组</td></tr>
<tr><td>6</td><td>sort_order</td><td>number</td><td>✓</td><td>列表（拖拽排序）</td><td>同分组内排序</td></tr>
<tr><td>7</td><td>display_in_profile</td><td>boolean</td><td>×</td><td>列表行内开关</td><td>员工档案场景可见</td></tr>
<tr><td>8</td><td>display_in_onboarding</td><td>boolean</td><td>×</td><td>列表行内开关</td><td>入职登记表场景可见</td></tr>
<tr><td>9</td><td>required_in_onboarding</td><td>boolean</td><td>×</td><td>列表行内开关</td><td>入职表必填</td></tr>
<tr><td>10</td><td>display_in_personal_show</td><td>boolean</td><td>×</td><td>列表行内开关</td><td>员工之间相互可见</td></tr>
<tr><td>11</td><td>is_system</td><td>boolean</td><td>✓</td><td>列表（type 显示）</td><td>核心字段不可改 type/code</td></tr>
<tr><td>12</td><td>is_active</td><td>boolean</td><td>✓</td><td>列表</td><td>false = 停用（软删除）</td></tr>
<tr><td>13</td><td>validators</td><td>json</td><td>×</td><td>表单</td><td>正则 / 长度 / 范围</td></tr>
<tr><td>14</td><td>options</td><td>json</td><td>×</td><td>表单</td><td>选项类字段（含级联配置）</td></tr>
<tr><td>15</td><td>default_value</td><td>json</td><td>×</td><td>表单</td><td>默认值</td></tr>
<tr><td>16</td><td>help_text</td><td>text</td><td>×</td><td>列表行内</td><td>字段下方提示文案</td></tr>
<tr><td>17</td><td>created_at</td><td>date</td><td>—</td><td>详情</td><td>创建时间</td></tr>
<tr><td>18</td><td>updated_at</td><td>date</td><td>—</td><td>列表</td><td>更新时间</td></tr>
</tbody>
</table>

<h5>业务流程（文字描述，替代 ASCII 流程图）</h5>

<ol>
<li>打开字段库页：顶部 PageHeader 显示「员工档案字段设置」+ 右上角「字段授权」按钮。</li>
<li>副标题行：左侧帮助文案 + 右侧「分组排序」「新建分组」按钮。</li>
<li>三大场景卡片（横向）：🟢 员工档案（命中字段数 N）、🟠 入职登记表（命中字段数 N）、🔵 个人信息展示（命中字段数 N），每张卡片支持点击跳转定位到对应筛选状态。</li>
<li>字段分组表（主内容区）：
<ul>
<li>分组按预置顺序展示（系统信息→基本信息→工作信息→...→个人材料），分组可折叠。</li>
<li>表头：字段名 | 类型 | 入职表 | 必填 | 个人 | 操作。</li>
<li>行内三开关实时勾选，<b>立即生效</b>无需保存按钮。</li>
<li>核心字段 type 显示「系统」，不可改 code/type。</li>
<li>非核心字段支持「停用」，停用后行变灰 + 「已停用」徽章，<b>不影响已有数据</b>。</li>
</ul>
</li>
<li>右侧快速导航：点击分组名滚动到对应分组。</li>
<li>进入「顺序调整」模式（点击副标题按钮）：
<ul>
<li>字段行变 draggable，可上下/跨分组拖动。</li>
<li>分组 header 变 draggable，可重排。</li>
<li>点击「完成」退出拖拽模式，保存顺序。</li>
</ul>
</li>
<li>「新增字段」弹表单（code/label/type/默认值），保存后追加到当前分组末尾。</li>
<li>「新增分组」弹输入分组名（最多 30 字），空字段分组允许存在。</li>
<li>「字段授权」顶部入口下钻到角色×字段权限矩阵页（详见 14.6.2）。</li>
<li>右下角浮动帮助/客服按钮（钉钉风格）。</li>
</ol>

<h5>状态机</h5>

<ul>
<li><b>active</b>：可改 label / options / validators / 可见性开关。</li>
<li><b>is_active = false（停用，软删除）</b>：档案页不显示但数据保留。</li>
<li><b>硬删除</b>：仅系统管理员在引用次数 = 0 时可执行，需审计，不允许在引用 > 0 时执行。</li>
</ul>

<h5>组件树（文字描述）</h5>

<pre><code>FieldLibraryPage
├─ PageHeader: 员工档案字段设置 + [字段授权]
├─ SubtitleRow: 帮助文案 + [分组排序][+ 新建分组]
├─ ScenarioCards × 3 (场景名 + 命中字段数 + 跳转)
├─ FieldGroupTable (主轴)
│  ├─ GroupHeader × N (折叠 + 字段数 + [顺序调整][+ 字段])
│  ├─ GroupTable (TableHead + TableRow × N: 内联三开关 + [编辑][停用/启用])
│  └─ EmptyState
├─ RightNav: GroupLinkList
├─ FieldEditModal (完整字段编辑)
├─ DragMode (toggle 进入拖拽)
├─ HelpFAB / SupportFAB (右下角浮动)
└─ ToastContainer</code></pre>

<h5>工时估算</h5>

<table>
<thead>
<tr><th>步骤</th><th>工时（人天）</th></tr>
</thead>
<tbody>
<tr><td>页面布局 + 三大场景卡片</td><td>0.4</td></tr>
<tr><td>分组表行内编辑（3 开关 + label 内联）</td><td>0.7</td></tr>
<tr><td>拖拽模式（点「顺序调整」进入 @dnd-kit）</td><td>0.4</td></tr>
<tr><td>字段类型动态渲染（7 种）</td><td>0.4</td></tr>
<tr><td>核心字段保护 + 停用逻辑</td><td>0.3</td></tr>
<tr><td>字段编辑弹窗（含选项级联动配置）</td><td>0.4</td></tr>
<tr><td><b>小计</b></td><td><b>2.6</b></td></tr>
</tbody>
</table>

<h5>验收标准（AC）</h5>

<table>
<thead>
<tr><th>编号</th><th>AC 编号</th><th>验收点</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>AC-5.1.6-01</td><td>打开页顶部显示 3 场景卡片，每卡片含场景名 + 当前可见字段数 + 描述 + onClick 跳转</td></tr>
<tr><td>2</td><td>AC-5.1.6-02</td><td>字段分组按预置顺序展示，分组可折叠</td></tr>
<tr><td>3</td><td>AC-5.1.6-03</td><td>行内<b>三开关</b>实时勾选/取消，<b>立即生效</b>无需保存按钮</td></tr>
<tr><td>4</td><td>AC-5.1.6-04</td><td><b>核心字段</b>type 显示为「系统」，不可改 code/type</td></tr>
<tr><td>5</td><td>AC-5.1.6-05</td><td>非核心字段支持「停用」，停用后行变灰 + 「已停用」徽章</td></tr>
<tr><td>6</td><td>AC-5.1.6-06</td><td>点击 [顺序调整] 进入拖拽模式，字段/分组可拖拽重排</td></tr>
<tr><td>7</td><td>AC-5.1.6-07</td><td>[新增字段] 弹表单，保存后追加到当前分组末尾</td></tr>
<tr><td>8</td><td>AC-5.1.6-08</td><td>[新增分组] 弹输入分组名最多 30 字</td></tr>
<tr><td>9</td><td>AC-5.1.6-09</td><td>顶部 [字段授权] 下钻到角色×字段权限矩阵页</td></tr>
<tr><td>10</td><td>AC-5.1.6-10</td><td>右侧快速导航点击分组名滚动到对应分组</td></tr>
<tr><td>11</td><td>AC-5.1.6-11</td><td>选项类字段编辑弹窗支持配置<b>字段级联动</b></td></tr>
</tbody>
</table>

<hr/>

<h4>14.6.2 字段授权（顶部入口下钻）</h4>

<h5>用户故事</h5>

<ul>
<li><b>US-010</b> 作为系统管理员，我希望从字段库顶部 [字段授权] 入口下钻到按角色配置的权限矩阵页面。</li>
<li><b>US-011</b> 作为系统管理员，我希望按<b>角色 × 字段</b> 配置「可见 / 编辑 / 打码」。</li>
<li><b>US-012</b> 作为系统管理员，我希望支持<b>角色预览切换</b>以便确认配置效果。</li>
<li><b>US-013</b> 作为系统管理员，我希望核心字段对所有角色<b>默认可见</b>。</li>
</ul>

<h5>页面布局（文字描述）</h5>

<ul>
<li>PageHeader：「字段授权」+ 返回字段库按钮。</li>
<li>RoleTabs：5 个角色 Tab（系统管理员 / HR管理员 / 部门管理员 / 员工本人 / 应聘者）。</li>
<li>SubInfo：当前角色配置 X 条规则，未配置 X 条用默认值。</li>
<li>PermissionMatrix：按分组折叠的字段列表，每行 4 列（字段名 / 可见性 / 编辑性 / 打码方式）。</li>
<li>SaveBar：底部 [取消] [保存]。</li>
</ul>

<h5>字段表（field_permission）</h5>

<table>
<thead>
<tr><th>编号</th><th>字段名</th><th>类型</th><th>必填</th><th>备注</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>id</td><td>uuid</td><td>✓</td><td>主键</td></tr>
<tr><td>2</td><td>role_key</td><td>select</td><td>✓</td><td>5 个角色</td></tr>
<tr><td>3</td><td>field_id</td><td>uuid</td><td>✓</td><td>关联字段</td></tr>
<tr><td>4</td><td>visibility</td><td>select</td><td>✓</td><td>visible / hidden / partial-mask</td></tr>
<tr><td>5</td><td>editability</td><td>select</td><td>✓</td><td>editable / readonly / self-only</td></tr>
<tr><td>6</td><td>mask_type</td><td>select</td><td>×</td><td>none / middle-mask / full-mask（仅 partial）</td></tr>
<tr><td>7</td><td>updated_at</td><td>date</td><td>—</td><td>更新时间</td></tr>
</tbody>
</table>

<h5>默认权限矩阵（开箱即用）</h5>

<table>
<thead>
<tr><th>字段</th><th>系统管理员</th><th>HR管理员</th><th>部门管理员</th><th>员工本人</th></tr>
</thead>
<tbody>
<tr><td>姓名</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 可见可编</td></tr>
<tr><td>工号</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 可见只读</td></tr>
<tr><td>身份证</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 部分打码</td><td>✓ 部分打码</td></tr>
<tr><td>手机</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 自己可改</td></tr>
<tr><td>入职时间</td><td>✓ 可见可编</td><td>✓ 可见可编</td><td>✓ 可见只读</td><td>✓ 可见只读</td></tr>
</tbody>
</table>

<h5>工时估算</h5>

<table>
<thead>
<tr><th>步骤</th><th>工时（人天）</th></tr>
</thead>
<tbody>
<tr><td>权限矩阵 UI</td><td>0.4</td></tr>
<tr><td>角色 Tab 切换 + 默认值回填</td><td>0.2</td></tr>
<tr><td>保存 / 校验 / 与现有 RBAC 集成</td><td>0.2</td></tr>
<tr><td><b>小计</b></td><td><b>0.8</b></td></tr>
</tbody>
</table>

<h5>验收标准（AC）</h5>

<table>
<thead>
<tr><th>编号</th><th>AC 编号</th><th>验收点</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>AC-5.2.6-01</td><td>进入页面默认展示「系统管理员」角色的权限配置</td></tr>
<tr><td>2</td><td>AC-5.2.6-02</td><td>切换角色 Tab 时矩阵即时刷新，未配置字段显示<b>默认值</b></td></tr>
<tr><td>3</td><td>AC-5.2.6-03</td><td>每字段可独立设置 visibility + editability</td></tr>
<tr><td>4</td><td>AC-5.2.6-04</td><td>当 visibility=部分打码时，mask_type 可选</td></tr>
<tr><td>5</td><td>AC-5.2.6-05</td><td>核心字段对所有角色默认可见，改成「隐藏」需弹二次确认</td></tr>
</tbody>
</table>

<hr/>

<h4>14.6.3 入职登记</h4>

<h5>用户故事</h5>

<ul>
<li><b>US-014</b> 作为 HR 管理员，我希望生成<b>公开链接</b>发给应聘者。链接打开后只显示勾选了 <code>display_in_onboarding=true</code> 的字段。</li>
<li><b>US-015</b> 作为应聘者，我希望填写时<b>按当前字段库渲染</b>（无需 HR 单独维护入职模板），分组清晰，必填项有红星。</li>
<li><b>US-016</b> 作为 HR 管理员，我希望应聘者提交后出现在「待入职列表」状态 <code>submitted</code>，可批准/驳回。</li>
<li><b>US-017</b> 作为 HR 管理员，我希望「批准」按<b>同 code 自动复制</b>规则把入职表字段值复制到 person 表对应字段。</li>
</ul>

<h5>业务流程（文字描述）</h5>

<ol>
<li>HR 管理员在入职登记后台点击 [生成入职链接]，选择有效期（7/15/30 天）后生成 token URL。</li>
<li>应聘者通过链接打开（<code>/onboarding/{token}</code>，<b>无需登录</b>）。</li>
<li>读取字段库，filter 出 <code>display_in_onboarding=true</code> 的字段，按 sort_order + group_id 渲染表单。</li>
<li>必填字段（<code>required_in_onboarding=true</code>）显示红星，未填提交报错。</li>
<li>草稿自动保存：每 30 秒写入 localStorage，刷新页面不丢失。</li>
<li>应聘者点击 [提交] → 入职记录创建（status=submitted）。</li>
<li>HR 在「待入职列表」看到 submitted 状态记录，点击 [批准] → 触发<b>同 code 自动映射</b>，核心字段写入 person 静态列，扩展字段写入 extensions_json。</li>
<li>HR 点击 [驳回] → 必填理由，记录到入职记录，通知应聘者。</li>
<li>转档案成功后 status=archived，生成 person_id 并通知 HR。</li>
</ol>

<h5>状态机</h5>

<ul>
<li><b>draft</b>（草稿，localStorage）</li>
<li><b>submitted</b>（待审批）：[批准] → archived（已转档案，生成 person_id）；[驳回, 必填理由] → rejected</li>
<li><b>rejected</b>（已驳回）：[重新提交] → submitted</li>
</ul>

<h5>字段表（onboarding_submission）</h5>

<table>
<thead>
<tr><th>字段名</th><th>类型</th><th>说明</th></tr>
</thead>
<tbody>
<tr><td>id</td><td>uuid</td><td>主键</td></tr>
<tr><td>token</td><td>uuid</td><td>公开链接 token</td></tr>
<tr><td>expires_at</td><td>timestamp</td><td>链接有效期</td></tr>
<tr><td>template_snapshot_id</td><td>uuid</td><td>提交时的字段快照 id（防字段库后续变更影响）</td></tr>
<tr><td>field_values</td><td>json</td><td>所有字段值（含核心 + 扩展）</td></tr>
<tr><td>status</td><td>enum</td><td>draft / submitted / archived / rejected</td></tr>
<tr><td>reject_reason</td><td>text</td><td>仅 rejected 时记录</td></tr>
<tr><td>submitted_at</td><td>date</td><td>提交时间</td></tr>
<tr><td>approved_at</td><td>date</td><td>审批时间</td></tr>
<tr><td>generated_person_id</td><td>uuid</td><td>转档案生成的 person id</td></tr>
</tbody>
</table>

<h5>工时估算</h5>

<table>
<thead>
<tr><th>步骤</th><th>工时（人天）</th></tr>
</thead>
<tbody>
<tr><td>公开链接生成 + 有效期</td><td>0.3</td></tr>
<tr><td>公开表单页 + 沿用字段库渲染</td><td>0.4</td></tr>
<tr><td>草稿 localStorage 保存</td><td>0.2</td></tr>
<tr><td>提交 + HR 后台「待入职」列表</td><td>0.4</td></tr>
<tr><td>批准 / 驳回 + 转档案（同 code 映射）</td><td>0.3</td></tr>
<tr><td><b>小计</b></td><td><b>1.6</b></td></tr>
</tbody>
</table>

<h5>验收标准（AC）</h5>

<table>
<thead>
<tr><th>编号</th><th>AC 编号</th><th>验收点</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>AC-5.3.6-01</td><td>HR 在入职登记后台 [生成链接] 选择有效期（7/15/30 天）后生成 token URL</td></tr>
<tr><td>2</td><td>AC-5.3.6-02</td><td>公开链接 <code>/onboarding/{token}</code> <b>无需登录</b>即可访问，过期返回 410</td></tr>
<tr><td>3</td><td>AC-5.3.6-03</td><td>入职表自动只渲染 <code>display_in_onboarding=true</code> 的字段，按 sort_order 排序</td></tr>
<tr><td>4</td><td>AC-5.3.6-04</td><td>必填字段有红星 + 未填提交报错</td></tr>
<tr><td>5</td><td>AC-5.3.6-05</td><td><b>草稿自动保存</b>：每 30 秒写入 localStorage，刷新页面不丢失</td></tr>
<tr><td>6</td><td>AC-5.3.6-06</td><td>提交成功后跳「成功页」+ 入职编号（OB-YYYYMMDD-NNNN）</td></tr>
<tr><td>7</td><td>AC-5.3.6-07</td><td>HR 后台「待入职列表」展示 submitted 状态记录，可批准/驳回</td></tr>
<tr><td>8</td><td>AC-5.3.6-08</td><td>[批准] 触发<b>同 code 自动映射</b>：核心字段写入 person 静态列，扩展字段 → extensions_json</td></tr>
<tr><td>9</td><td>AC-5.3.6-09</td><td>[驳回] 必须填理由，记录到入职记录</td></tr>
<tr><td>10</td><td>AC-5.3.6-10</td><td>转档案成功后状态 archived，通知 HR</td></tr>
</tbody>
</table>

<hr/>

<h4>14.6.4 档案页改造（读字段库驱动）</h4>

<h5>用户故事</h5>

<ul>
<li><b>US-018</b> 作为员工，我希望打开「我的档案」看到的字段是字段库中 <code>display_in_profile=true</code> 的字段，按分组与 sort_order 顺序展示。</li>
<li><b>US-019</b> 作为 HR 管理员，我希望档案页新增人员时，表单字段从<b>字段库动态渲染</b>，以保证一致性。</li>
<li><b>US-020</b> 作为员工，我希望<b>核心字段</b>（姓名/工号/身份证/手机/入职日期）保存在数据库静态列，便于搜索/排序/导出。</li>
</ul>

<h5>改造范围</h5>

<table>
<thead>
<tr><th>改造项</th><th>涉及文件</th><th>改动</th></tr>
</thead>
<tbody>
<tr><td>删除硬编码字段</td><td><code>archive/pages/ProfilePage.tsx</code></td><td>删除静态字段定义</td></tr>
<tr><td>替换为 FieldRenderer</td><td>同上</td><td>调用 FieldRenderer 组件，读字段库</td></tr>
<tr><td>保存逻辑</td><td><code>archive/services/profileService.ts</code></td><td>核心字段 → person 静态列；扩展 → extensions_json</td></tr>
<tr><td>权限过滤</td><td><code>system-settings/engine/PermissionFilter.ts</code></td><td>渲染前按当前角色过滤</td></tr>
<tr><td>选项级联动</td><td><code>system-settings/engine/FieldLinkage.ts</code></td><td>选项变化触发选项级联（仅 select 类）</td></tr>
</tbody>
</table>

<h5>页面组件树（文字描述）</h5>

<pre><code>ProfilePage (改造后)
├─ PageHeader: 我的档案 / 员工档案
├─ GroupRenderer (按字段库 group 迭代)
│  ├─ GroupHeader: 分组名 + 折叠按钮
│  └─ FieldRow (按 sort_order 迭代)
│     ├─ Label
│     ├─ FieldRenderer (text/textarea/select/date/number/file/computed 7 种)
│     └─ HelpText
└─ SaveBar: [取消] [保存]</code></pre>

<h5>工时估算</h5>

<table>
<thead>
<tr><th>步骤</th><th>工时（人天）</th></tr>
</thead>
<tbody>
<tr><td>档案页删除硬编码 + FieldRenderer 接入</td><td>0.5</td></tr>
<tr><td>保存逻辑改造（核心静态 + extensions_json）</td><td>0.3</td></tr>
<tr><td>权限过滤集成</td><td>0.2</td></tr>
<tr><td>选项级联动运行时订阅</td><td>0.2</td></tr>
<tr><td><b>小计</b></td><td><b>1.2</b></td></tr>
</tbody>
</table>

<h5>验收标准（AC）</h5>

<table>
<thead>
<tr><th>编号</th><th>AC 编号</th><th>验收点</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>AC-5.4.6-01</td><td>档案页打开时按 <code>display_in_profile=true</code> 字段渲染</td></tr>
<tr><td>2</td><td>AC-5.4.6-02</td><td>字段的 label / 必填 / 默认值 / help_text 全部按字段库显示</td></tr>
<tr><td>3</td><td>AC-5.4.6-03</td><td><b>核心字段</b>保存到 <code>person</code> 表<b>静态列</b></td></tr>
<tr><td>4</td><td>AC-5.4.6-04</td><td>扩展字段保存到 <code>person.extensions_json[field_code]</code></td></tr>
<tr><td>5</td><td>AC-5.4.6-05</td><td>修改字段库的字段顺序 / label / 显示开关 → 档案页即时反映</td></tr>
<tr><td>6</td><td>AC-5.4.6-06</td><td>员工本人打开档案 → 权限过滤生效（敏感字段打码）</td></tr>
<tr><td>7</td><td>AC-5.4.6-07</td><td>选项类字段配置级联后，运行时即时联动</td></tr>
</tbody>
</table>

<hr/>

<h3>14.7 核心引擎（精简版）</h3>

<blockquote>
<p><b>相比 v1 大幅简化</b>：取消 FormRenderer 的「模板 JSON Schema 转换」，改为直接读字段库；取消独立 LinkageEngine，改为字段 options 内的级联配置。</p>
</blockquote>

<h4>14.7.1 引擎架构</h4>

<ul>
<li><b>FieldRenderer</b>（7 种小组件）</li>
<li><b>Validator</b>（7 类校验器）</li>
<li><b>FieldLinkage</b>（选项级联动）</li>
<li><b>PermissionFilter</b>（角色过滤 + 打码）</li>
<li><b>FormState</b>（草稿 localStorage）</li>
</ul>

<h4>14.7.2 FieldLinkage 接口</h4>

<pre><code>interface FieldLinkageConfig {
  rules: Array&lt;{
    trigger_field: string;          // 依赖的字段 code
    when: any;                      // 触发值
    visible_options: string[];      // 显示的选项 values
  }&gt;;
}

// 例子：「政治面貌」字段，根据「是否党员」自动过滤显示选项</code></pre>

<h4>14.7.3 引擎工时合并</h4>

<table>
<thead>
<tr><th>引擎组件</th><th>工时（人天）</th></tr>
</thead>
<tbody>
<tr><td>FieldRenderer（核心 + 7 种小组件）</td><td>1.2</td></tr>
<tr><td>Validator（7 类校验器）</td><td>0.3</td></tr>
<tr><td>FieldLinkage（选项级联动）</td><td>0.4</td></tr>
<tr><td>PermissionFilter（角色过滤 + 打码）</td><td>0.3</td></tr>
<tr><td>FormState（草稿 localStorage）</td><td>0.3</td></tr>
<tr><td><b>小计</b></td><td><b>2.5</b></td></tr>
</tbody>
</table>

<hr/>

<h3>14.8 字段类型清单（简化为 7 种）</h3>

<table>
<thead>
<tr><th>编号</th><th>type</th><th>渲染组件</th><th>校验支持</th><th>选项级联动</th></tr>
</thead>
<tbody>
<tr><td>1</td><td>text</td><td>&lt;input&gt;</td><td>minLength / maxLength / regex</td><td>×</td></tr>
<tr><td>2</td><td>textarea</td><td>&lt;textarea&gt;</td><td>minLength / maxLength</td><td>×</td></tr>
<tr><td>3</td><td>select</td><td>&lt;select&gt; 或单选组</td><td>in options</td><td>✓</td></tr>
<tr><td>4</td><td>date</td><td>&lt;input type=date&gt;</td><td>format: YYYY-MM-DD</td><td>×</td></tr>
<tr><td>5</td><td>number</td><td>&lt;input type=number&gt;</td><td>min / max / step</td><td>×</td></tr>
<tr><td>6</td><td>file</td><td>上传组件</td><td>size / type</td><td>×</td></tr>
<tr><td>7</td><td>computed</td><td>只读展示（系统计算）</td><td>—</td><td>×</td></tr>
</tbody>
</table>

<h4>14.8.1 选项级联动配置示例（存入 field_library.options）</h4>

<pre><code>{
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
}</code></pre>

<hr/>

<h3>14.9 字段级联动（简化为选项级联）</h3>

<h4>14.9.1 设计原则</h4>

<table>
<thead>
<tr><th>旧 v1 联动方案</th><th>新 v2 联动方案</th></tr>
</thead>
<tbody>
<tr><td>独立 <code>linkage_rule</code> 表 + rule engine</td><td>不建独立表，存入 <code>field_library.options.cascade</code></td></tr>
<tr><td>条件 7 种操作符（eq/neq/in/gt/lt/not_empty/empty）</td><td>仅 <code>when=value</code> 简单等值匹配</td></tr>
<tr><td>动作 5 种（show/hide/require/readonly/set_default）</td><td>仅 <code>visible_options</code> 过滤</td></tr>
<tr><td>运行时订阅 + 多规则组合</td><td>字段值变化即时过滤本字段的 options</td></tr>
</tbody>
</table>

<h4>14.9.2 覆盖场景示例</h4>

<table>
<thead>
<tr><th>业务场景</th><th>旧 v1 实现</th><th>新 v2 实现</th></tr>
</thead>
<tbody>
<tr><td>选「党员」时，「政治面貌」只显示党员选项</td><td>选项过滤</td><td>✅ v2 支持</td></tr>
<tr><td>选「外籍」时，「户籍」只显示境外选项</td><td>选项过滤</td><td>✅ v2 支持</td></tr>
<tr><td>选「党员」才显示「入党日期」字段</td><td>联动规则：show/hide</td><td>❌ v2 不支持（v1.0.9 规划）</td></tr>
<tr><td>选「已婚」时，「配偶姓名」自动默认当前姓名</td><td>联动规则：set_default</td><td>⚠️ 仅 set_default 简单匹配</td></tr>
<tr><td>选「本科学历以上」显示「学位」字段</td><td>联动规则：eq + show</td><td>❌ v2 不支持</td></tr>
</tbody>
</table>

<hr/>

<h3>14.10 消息通知模板</h3>

<table>
<thead>
<tr><th>模板ID</th><th>触发时机</th><th>接收人</th><th>渠道</th><th>文案模板</th></tr>
</thead>
<tbody>
<tr><td>NT-001</td><td>入职表通过链接打开</td><td>应聘者</td><td>短信 + 邮件</td><td>您好 {姓名}，请在 {截止日期} 前填写入职登记表：【链接】</td></tr>
<tr><td>NT-002</td><td>入职表提交成功</td><td>应聘者</td><td>短信 + 邮件</td><td>入职登记已收到，您的入职编号：{入职编号}，HR 将尽快审核</td></tr>
<tr><td>NT-003</td><td>入职登记 HR 审批通过</td><td>HR</td><td>站内</td><td>{姓名} 的入职登记已审批通过，员工档案已创建（person_id = {personId}）</td></tr>
<tr><td>NT-004</td><td>入职登记 HR 驳回</td><td>应聘者 + HR</td><td>邮件 + 站内</td><td>{姓名} 的入职登记被驳回，原因：{驳回理由}</td></tr>
<tr><td>NT-005</td><td>字段库保存</td><td>系统管理员</td><td>站内</td><td>字段 {字段label}({code}) 已被 {操作人} {动作}</td></tr>
<tr><td>NT-006</td><td>字段被停用</td><td>系统管理员 + HR</td><td>站内</td><td>字段 {字段label}({code}) 已被停用，引用记录数：{引用次数}</td></tr>
<tr><td>NT-007</td><td>公开链接即将过期</td><td>HR</td><td>站内</td><td>入职链接 {token} 将在 {剩余天数} 天后过期</td></tr>
</tbody>
</table>

<hr/>

<h3>14.11 非功能需求</h3>

<table>
<thead>
<tr><th>维度</th><th>要求</th></tr>
</thead>
<tbody>
<tr><td><b>性能</b></td><td>字段库首次加载 &lt; 500ms（100 字段内）；行内编辑响应 &lt; 50ms</td></tr>
<tr><td><b>兼容性</b></td><td>Chrome 110+ / Edge 110+ / Safari 16+ / Firefox 110+</td></tr>
<tr><td><b>响应式</b></td><td>字段库 / 字段授权：PC 端（≥ 1280px）；档案页 / 入职表：PC + 移动端</td></tr>
<tr><td><b>数据安全</b></td><td>敏感字段打码 + 操作审计日志（谁于何时改何字段）</td></tr>
<tr><td><b>可访问性</b></td><td>WCAG 2.1 AA（行内开关支持空格键切换；拖拽支持键盘操作）</td></tr>
<tr><td><b>国际化</b></td><td>label 支持中英双语切换（v1.0.9 完善）</td></tr>
</tbody>
</table>

<hr/>

<h3>14.12 风险与依赖</h3>

<table>
<thead>
<tr><th>风险项</th><th>影响</th><th>缓解</th></tr>
</thead>
<tbody>
<tr><td><b>数据迁移</b>：现有 person 表需补 <code>extensions_json</code></td><td>中</td><td>一次性脚本：把现有未覆盖字段值搬入 JSON</td></tr>
<tr><td><b>历史兼容性</b>：旧 person 记录无 <code>last_field_version</code></td><td>低</td><td>兼容逻辑：默认读「系统字段」展示</td></tr>
<tr><td><b>@dnd-kit 在「顺序调整」模式的轻量化</b></td><td>低</td><td>仅在用户主动点击时进入拖拽，日常浏览无 draggable</td></tr>
<tr><td><b>选项级联配置学习成本</b></td><td>低</td><td>提供 3-5 个预置级联模板（党员联动、外籍联动），HR 可一键应用</td></tr>
<tr><td><b>公开链接安全</b>：token 泄露</td><td>中</td><td>一次性 token + 有效期 + IP 频率限制</td></tr>
<tr><td><b>核心字段 vs 业务字段的边界争议</b></td><td>中</td><td>严格按 5 个字段保护（姓名/工号/身份证/手机/入职日期），其他 HR 自由操作</td></tr>
</tbody>
</table>

<hr/>

<h3>14.13 工时统计与里程碑</h3>

<h4>14.13.1 工时分布</h4>

<table>
<thead>
<tr><th>模块</th><th>工时（人天）</th><th>占比</th></tr>
</thead>
<tbody>
<tr><td>数据层 + 服务层 + Mock 数据</td><td>1.0</td><td>9.5%</td></tr>
<tr><td>核心引擎（FieldRenderer + Validator + FieldLinkage + PermissionFilter）</td><td>2.5</td><td>23.8%</td></tr>
<tr><td>字段库页（页面布局 + 行内编辑 + 拖拽模式 + 字段编辑弹窗）</td><td>2.6</td><td>24.8%</td></tr>
<tr><td>字段授权页（权限矩阵 + 角色切换 + 默认值回填）</td><td>0.8</td><td>7.6%</td></tr>
<tr><td>入职登记（公开链接 + 沿用字段库 + 转档案）</td><td>1.6</td><td>15.2%</td></tr>
<tr><td>档案页改造（删除硬编码 + FieldRenderer 接入 + 联动）</td><td>1.2</td><td>11.4%</td></tr>
<tr><td>集成测试与部署（测试 + CHANGELOG + Vercel + GitHub）</td><td>1.0</td><td>9.5%</td></tr>
<tr><td><b>合计</b></td><td><b>9.7 人天</b></td><td><b>~100%</b></td></tr>
</tbody>
</table>

<h4>14.13.2 里程碑</h4>

<table>
<thead>
<tr><th>里程碑</th><th>内容</th><th>累计工时</th></tr>
</thead>
<tbody>
<tr><td>M1 数据底座</td><td>5 张表 + 服务层 + Mock 数据 + 预置 10 分组</td><td>1.0</td></tr>
<tr><td>M2 引擎就绪</td><td>4 大引擎（含 7 类小组件 + 选项级联动）</td><td>3.5</td></tr>
<tr><td>M3 字段库 MVP</td><td>页布局 + 行内编辑 + 拖拽模式 + 字段编辑</td><td>6.1</td></tr>
<tr><td>M4 字段授权</td><td>权限矩阵 + 角色预览</td><td>6.9</td></tr>
<tr><td>M5 档案页改造</td><td>删除硬编码 + FieldRenderer 接入</td><td>8.1</td></tr>
<tr><td>M6 入职登记</td><td>公开链接 + 提交 + 同 code 转档案</td><td>9.7</td></tr>
<tr><td>M7 测试与部署</td><td>集成测试 + CHANGELOG + Vercel + GitHub</td><td>10.7</td></tr>
</tbody>
</table>

<h4>14.13.3 v1 vs v2 工作量对比</h4>

<table>
<thead>
<tr><th>模块</th><th>v1（双场景模板引擎）</th><th>v2（钉钉简化版）</th><th>节省</th></tr>
</thead>
<tbody>
<tr><td>数据层</td><td>2.5</td><td>1.0</td><td>-60%</td></tr>
<tr><td>核心引擎</td><td>5.5</td><td>2.5</td><td>-55%</td></tr>
<tr><td>系统设置 5 个页面</td><td>13.3</td><td>3.4（仅字段库 + 授权）</td><td>-74%</td></tr>
<tr><td>入职登记</td><td>3.0</td><td>1.6</td><td>-47%</td></tr>
<tr><td>档案页改造</td><td>1.6</td><td>1.2</td><td>-25%</td></tr>
<tr><td>集成测试与部署</td><td>2.0</td><td>1.0</td><td>-50%</td></tr>
<tr><td>入职转档案映射</td><td>1.5</td><td>（合并到入职登记）</td><td>—</td></tr>
<tr><td><b>合计</b></td><td><b>28.4 人天</b></td><td><b>9.7 人天</b></td><td><b>-66%</b></td></tr>
</tbody>
</table>

<blockquote>
<p>💡 <b>减少 18.7 人天（66%）</b>的工作量，主要来自：取消独立模板引擎 / 取消配置器三栏拖拽 / 取消联动规则引擎 / 取消独立映射表。</p>
</blockquote>

<hr/>

<h3>14.14 术语表</h3>

<table>
<thead>
<tr><th>术语</th><th>释义</th></tr>
</thead>
<tbody>
<tr><td><b>字段（Field）</b></td><td>档案/入职表的最小数据单元</td></tr>
<tr><td><b>字段库（Field Library）</b></td><td>系统管理员管理的全部字段定义池</td></tr>
<tr><td><b>预置分组（Preset Group）</b></td><td>系统自带的 10 个字段分组</td></tr>
<tr><td><b>三场景可见性</b></td><td>每字段在三场景（员工档案/入职表/个人信息）的显示开关</td></tr>
<tr><td><b>选项级联动（Cascade）</b></td><td>select 字段根据其他字段值动态过滤显示选项</td></tr>
<tr><td><b>核心字段</b></td><td>业务基本盘 5 个字段（不可改 type/code，可改其他属性）</td></tr>
<tr><td><b>字段授权</b></td><td>按角色 × 字段的可见/可编辑/打码配置</td></tr>
<tr><td><b>同 code 映射</b></td><td>入职表提交后，相同 code 的字段值自动复制到 person 表</td></tr>
<tr><td><b>FieldRenderer</b></td><td>核心引擎：按字段 type 渲染对应 UI 组件</td></tr>
</tbody>
</table>

<hr/>

<blockquote>
<p><b>插入位置说明</b>：本章节作为 V1.3 PRD 的 v1.0.8 增量模块，定位为子模块而非独立 PRD。<br/>
<b>参考设计</b>：钉钉「员工档案字段设置」。<br/>
<b>本地副本</b>：<code>/Users/roro/Vibe_coding/hx-archive-system（组织管理）/prd/PRD-华翔档案-人员档案可配置模块-v1.0.8.md</code>（亦同步保留，可作为离线参考）。</p>
</blockquote>
