# promptc — 提示词编译器

把一句粗糙的中文需求、一段旧 prompt、或一次翻车记录，编译成一整套可迭代的提示词包：
能直接粘贴的瘦简报、完整结构版、输出契约、eval 用例、评分标准和版本变更记录。
之后用 eval 数据驱动每一版修改，人只留在批准那一步。

灵感来自 Anthropic《The prompting playbook》里手动跑的流程：
先 eval、一次修一个 failure mode、指令不增加能力就给工具、权衡两边都说清。
本项目把那套手动流程做成流水线。不宣称自进化，不吹 RSI。

## 结构

- plugin.json / mcp_config.json / mcp/ — 插件清单与零依赖侧栏面板（MCP App `画布与透镜`）：在侧边栏 `+` 菜单常驻空白试纸、活字压印进程、自动扫盘的印谱标本与十八透镜册页，点按预览落版或夹入输入框（配套的 Antigravity 右缘可收缩悬浮侧笺《印谱》位于 `zerogravity-src/scripts/antigravity/theme_patch/user/chunks/10-promptc-slipcase.js`）
- docs/design.md — 项目设计：定位、输出包格式、迭代闭环、分期
- docs/how-to-write-prompts.md — 方法来源：Anthropic《The prompting playbook》视频整理；通用提示词方法，设计/手感类任务先看开头「适用边界」
- skills/compile-prompts/ — 核心 skill：把粗糙意图或翻车记录编译成可迭代提示词包
- skills/carte-blanche/ — 零输入斜杠入口 `/carte-blanche`：自动感知当前对话上下文（接手当前话题 / 二轮换介质破套路 / 空白盲创）
- skills/thinking-models/ — 零输入斜杠入口 `/thinking-models`：自动诊断当前对话卡点，从 18 个经典思维模型中挑 1-2 把刀直接切入
- examples/cinemagraph/ — 第一个真实案例：シネマグラフ生图模子
  - v0 补丁未合并被 eval 抓出（3/9），v1 合并后 9/9，静帧出图过 rubric
  - v2 动效部分编译自原作者 @shironagasu_ai 公开手法
- examples/designnokoto-reference/ — 第二个案例：日式官网视觉参考检索
  - brief + evals + rubric + 实施提示词；要风格不要规范，参考卡直接进 design-vault
- examples/beautiful-default/ — 单文件小包：「用你觉得最美的方式做」
  - 放权提示词 + 带边界写法 + 适用边界；规划用强模型、执行用中等模型
- examples/prompt-polish/ — 日常提示词代写与削薄：把随手写的一句粗糙需求改写成「目标 + 硬边界 + 事实锚点 + 验收标准」
- examples/ui-deslop/ — 页面去 AI 味与降噪重构：业务不动，砍掉渐变/套娃/徽章噪点（联动 `design-vault`）
- examples/bug-minimal/ — 排 Bug 最小复现与根因修复：先复现再追源头，禁吞错、禁顺手重构无关代码
- examples/carte-blanche/ — 单文件小包：「用你觉得最美的方式，做任何你想做的东西」
  - 零约束盲创（中英双语）+ 审美盲测 / 二轮破套路 / 野生标本反哺玩法
- examples/thinking-models/ — 思维模型透镜包：18 个切换思考模式的经典 Prompt（编译自 @xulijian1994）
  - brief（5 类症状速查 + 中英术语对照 + 5 组双模型组合）+ rubric（禁背百科定义、强制绑定当前对象落具体动作）

## 一键免输提示词（装为全局插件）

把本仓库联接到客户端插件目录后，在任意对话输入框敲 `/` 点选 `/carte-blanche` 或 `/thinking-models`（或点插件卡片上的按钮），无需再打字，模型会自动读取当前对话上下文匹配执行：

```powershell
New-Item -ItemType Junction -Path "$HOME\.gemini\config\plugins\promptc" -Target "<本仓库绝对路径>"
```

## 提示词包格式

每个包一个目录：brief.md（瘦版粘贴）/ system.md（完整版）/
contract.md（变量与输出契约）/ evals.yaml（control、edge、boundary、held-out）/
rubric.md（硬软约束）/ CHANGELOG.md（每版改动理由）。

## 平台

GitHub 之外另有自有平台镜像（Space），仓库不可用时包仍可浏览与下载。
平台地址见仓库 About。

方法底座见 [docs/three-lines.md](docs/three-lines.md)：Code is truth. Shift left. First principles.
