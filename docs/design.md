# 提示词编译器（promptc）项目设计

状态：v1.0，2027-01-01。已从 MVP 演进为「compile-prompts 核心 skill + 14 个分层提示词包 + 零依赖 CLI 工具链 + 双面板交互入口（MCP App《画布与透镜》与右缘侧笺《印谱》）+ WorkBuddy 本地插件（MCP stdio 工具 promptc_list / promptc_brief / promptc_read 与 promptc-packs 索引技能）」。项目名 promptc / skill 名 compile-prompts 沿用。

## 一句话定义

把一句粗糙的中文需求、一段旧 prompt、或一次翻车记录，编译成一整套可迭代的提示词包：
能直接粘贴的瘦简报、完整结构版、输出契约、eval 用例、评分标准和版本变更记录。
之后用 eval 数据驱动每一版修改，人只留在批准那一步。

灵感来源：Anthropic《The prompting playbook》（Margot van Laar）里手动跑的流程——
先 eval、一次修一个 failure mode、指令不增加能力就给工具、权衡两边都说清。
本项目把那套手动流程做成流水线，不宣称自进化，不吹 RSI。
方法细读见 [how-to-write-prompts.md](how-to-write-prompts.md)（通用方法；设计/手感类的适用边界见该文开头）。

## 为什么自己做（现成工具的缺口）

- 只改写类（Anthropic Prompt Improver，已退役）：吐一段更长的 prompt，好不好没人验。
- 只跑 eval 类（promptfoo）：负责考试，不负责改卷子；可作本项目的 eval 引擎候选，不作主体。
- 自动优化类（DSPy + GEPA）：读轨迹反思、进化变体，适合有明确对错和 metric 的任务；
  需要 trainset、API 预算，产物是编译配置。给本地 agent 的设计简报、生图提示词这类
  靠手感和审美的任务套不上。可作后期可选的自动档，不作 MVP。
- 我们已有的 write_lean_local_agent_briefs skill：只管写瘦简报，不管 eval 与迭代。
  本项目吸收它的规则（见下），不重复造。

## 核心概念

### 输入（任一即可，越多越准）

- 一句话意图：中文口语也行，例如「让本地 agent 把这个控件的手感改对」
- 旧 prompt：要迁移、要修的那一版
- 翻车记录：哪次输出不对、截图、报错、用户原话纠正
- 参考材料：原作链接、仓库路径、视频、帖子；必须核对是原作不是仿品
- 目标载体：本地 agent / Antigravity / 生图模型 / 某个 LLM / Muse skill

### 输出：提示词包（一个目录，不是一段话）

- brief.md — 瘦版，可直接粘贴。一目标、一对照、少硬约束，留探索空间。
- system.md — 完整版。role / policy / guidelines / tone / data 分区，
  权衡两边都写，禁令不堆长名单。
- contract.md — 变量表、tool schema、output contract。
  缺能力的地方在这里标明给工具，不靠在 prompt 里喊 CRITICAL。
- evals.yaml — eval 用例，三类齐全：
  control（对照例，本来就该过）、edge（翻过车的边缘例）、
  boundary（能力边界，该拒绝/转人工/停下问人）。
  另设 held-out 留出集，不参与调优，只在定版时跑，防背题。
- rubric.md — 评分标准。硬约束（违反即 fail）与软约束（加分项）分开；
  主观任务写感觉与验收标准，不写死数值；数值不可避免时标「参考起点，勿照抄」。
- CHANGELOG.md — 版本记录 v0、v1、v2……每版写清：改了什么、为什么改、
  哪条补丁是哪次翻车加的、eval 分数变化。补丁能 backtrack，不许来历不明。
- implement-prompt.md（可选）— 把包落到具体仓库/项目的执行提示词。
- 小包可以只带用得到的文件，不强迫每个文件都有（如 designnokoto-reference
  无 system/contract，多了 implement-prompt）。

### 迭代闭环（半自动，人批准）

1. 跑 eval：同一组用例跑多遍（模型有方差，单次结果不算数），记录每项通过率。
2. 归类失败：结构混乱 / 补丁过期 / 缺工具（指令不增加能力）/
   权衡只说一边 / 参考材料错或缺 / 目标本身含糊。
3. 提 diff：一次只修一个 failure mode，改动最小化，附理由和预期影响哪几项 eval。
4. 人批准：用户点头才合入新版本；不自动改、不自动发。
5. regression：新版全量重跑，修好一项弄坏另一项要当场暴露，不许只报喜。

## 设计原则（来自已有教训，写死在 skill 里）

- eval 先行：没有用例集，不许声称改好了；改前改后同集对照。
- 瘦简报优先：完整版是存档和依据，真正粘贴出去的默认是 brief.md。
  约束堆多会杀手感，这条对设计类任务尤其重要。
- 参考必须验真：命名参考前核对原作、版本、条目清单；仿品要明说不许当原作；
  参考包缺原作就停，不许让执行方凭名字猜标准。
- 标本不动：用户定版保留的版本作对照标本，改进版另起名、另入口，不覆盖。
- 感觉不写死数：动效、布局、审美用感觉加验收标准描述；
  验收靠实操、截图、录屏，不靠穷举测试证明测不了的东西。
- 自动化测试只加在逻辑错误会静默或代价高的地方，并写明那个风险。
- 一次一个目标：第二个目标拆下一版或下一份简报，不堆进同一份。
- 中英对照：术语保留英文原词并给中文义，用户看英文材料时能对上。

## 形态与分期

### 第一期：custom skill + 模板（MVP）

- 一个 custom skill（暂名 compile-prompts），内含：输入收集清单、
  提示词包模板、失败归类表、eval 用例写法、CHANGELOG 格式。
- 不建平台、不接 API。eval 先手动/半自动跑：能程序判定的写断言，
  主观的用 rubric 人评或 LLM judge 并注明。
- 验收：拿一个真实案例完整跑一轮——编译出包、跑 eval、提一版 diff、
  regression 不退步。候选案例：design-vault 给本地 agent 的简报、
  X 帖提取提示词、生图模子提示词。三选一，用户定。

### 第二期：eval 引擎接入（MVP 跑通后再议）

- 候选 promptfoo：YAML 用例、矩阵对比、CI 回归。接入前先审计再装，
  守「审完装上」的规矩。
- 提示词包进私有仓库版本管理，CHANGELOG 与 git 历史互相印证。

### 第三期：可选自动档（有明确 metric 的任务才开）

- 对分类、抽取、排班这类能写 metric 的任务，接 GEPA 做自动变体进化，
  人仍批准合入。主观任务永不进自动档。

## 交互入口与本地工具链（v0.4 现状）

### 1. 双面板协作架构

- **MCP App《画布与透镜》（`mcp/server.mjs` + `mcp/atelier.html`）**：
  - 零外部依赖，通过 `resources/read` 注入 `window.__PROMPTC_BOOT__` 自动扫描 `examples/*` 包目录与 `.proof-state.json`；
  - 三个分区：**画布**（`/carte-blanche` 空白试纸与后台新开）、**模版 · 压印**（活字压印进程 + 分类筛选/搜索/正文展开复制）、**十八透镜**（`/thinking-models` 自动诊脉与 18 思维模型）；
  - 两种触发语义：**「夹入」**走 MCP `updateModelContext`，把提示词包静默附着到下一句用户消息上下文（输入框不显明文，但模型可见）；**「投递 →」**直接向当前对话发送指令。
- **右缘悬浮侧笺《印谱》**：
  - 作为 Antigravity 主题补丁扩展（`zerogravity-src/scripts/antigravity/theme_patch/user/chunks/10-promptc-slipcase.js`）常驻窗口右缘，提供不占侧栏空间的快捷唤出入口，与 MCP 面板互补。

### 2. 包库成熟度分层（`examples/*`）

- **L1 瘦包**（`brief.md` + 可选 `rubric.md`）：覆盖高频日常研发与视觉降噪（`prompt-polish`、`code-review`、`plan-before-code`、`bug-minimal`、`refactor-safe`、`doc-distill`、`eval-check`、`ui-deslop`、`beautiful-default`、`carte-blanche`、`thinking-models`）。
- **L2 含评估**（补齐 `evals.yaml` + `CHANGELOG.md`）：如 `designnokoto-reference`。
- **L3 完整包**（全 6 件套）：如 `cinemagraph`（v0 3/9 → v1 9/9）。

### 3. 零依赖本地 CLI（`scripts/promptc.mjs`）

- `list`：按成熟度（L1/L2/L3）列出全部提示词包与摘要；
- `lint`：静态校验所有包的 `brief.md` 标题/正文、`rubric.md` 硬软约束拆分与 `evals.yaml` 有效性；
- `init <name> [--full]`：一键生成 2 件套瘦包或 6 件套完整包骨架；
- `proof --cut ... --keep ...`：写入 `.proof-state.json` 驱动侧栏活字压印区实时预览（`--reset` 恢复默认预设）。
- `brief <id>`：只把 `examples/<id>/brief.md` 原文写到 stdout（无横幅、无提示语），供任意 CLI agent / 管道直接消费；未知包退出码 1 并在 stderr 列可用包。
- `serve [--port N]` / `ui`：启动本地数据面（见下节）。

### 4. 本地数据面（`lib/serve.mjs`，v0.5）

MCP App 的 boot 数据只在 `resources/read` 时注入，离开 MCP 宿主（如 WorkBuddy 的 wbmux 注入面板、浏览器）面板拿不到 `examples/*`。适配更多 harness 的做法是把数据面与宿主协议拆开：

- **共享核心 `lib/`**：`packages.mjs`（扫描 / 分层 / 正文）、`proof.mjs`（压印状态读写）。`mcp/server.mjs` 降为只做协议握手的薄壳；`scripts/promptc.mjs` 复用同一份实现，不再各写一份扫描。
- **本地服务 `promptc serve`**：只绑 `127.0.0.1` 随机端口 + token，路由 `/ui/atelier`、`/api/packages`、`/api/packages/:id`、`GET/POST /api/proof`、`POST/GET /api/dispatch`（投递 outbox）、`/api/health`；地址写入 `~/.promptc/run.json` 供宿主壳发现（与 wbmux 的 `~/.wbmux/run.json` 同构）。
- **面板双 boot 源**：`atelier.html` 见到 `__PROMPTC_HTTP__` 标记就跳过 MCP 握手，用服务端注入的 boot 并可从 `/api/*` 补拉；「投递」在非 MCP 宿主里记入 outbox 并回落剪贴板。
- **宿主契约**（能力位按序降级）：Antigravity MCP App（`ui/update-model-context` / `ui/message`）→ WorkBuddy + wbmux 注入面板（HTTP boot，投递走 outbox / CDP 写输入框）→ 浏览器（`promptc ui`，剪贴板）→ 任意 CLI agent（`promptc brief` 纯文本）。完整契约、能力矩阵与新增 harness 清单见 [harness-adapters.md](harness-adapters.md)。
- **窄栏**：`atelier.html` 在 ≤460px 下单列堆叠，适配 400×600 注入弹层。
- **wbmux 接入（P2，wbmux 仓库）**：`internal/promptc` 读 `~/.promptc/run.json` + `/api/health` 探活；注入脚本 v24 顶栏托盘并排 wbmux 胶囊与「印谱」胶囊，弹层 440×620 指向 `/ui/atelier`，与主弹层互斥、收起移出 DOM；守护把 promptc 地址纳入注入标记，启停/换端口自动重注入。

## 与现有资产的关系

- write_lean_local_agent_briefs：规则来源，brief.md 的写法以它为准。
- 提示词收藏 space：收藏的是成品提示词；本项目产出的是带 eval 的提示词包，
  定版后可回存收藏，收藏不替代迭代。
- 给本地 agent 的 UI 提示词手册：是本项目的一个现成输入样本，
  可作 MVP 案例的对照基线。

## 风险与边界

- eval 用例太少会过拟合：用例要含真实翻车样本，held-out 不参与调优。
- LLM judge 会偏袒长输出：rubric 写清扣分项，关键项尽量程序判定。
- 包太重没人用：默认交付只推 brief.md，其余文件是依据和存档，不强迫全读。
- 不碰密钥：提示词包里不写 token、cookie、账号信息，变量用占位符。

## 已拍板（2026-12-27 / 2026-12-29）

1. MVP 案例：先 cinemagraph，再 designnokoto-reference（设计类走瘦简报 + 风格卡，
   不搭独立管线）。
2. 名字：项目 promptc，skill compile-prompts。
3. 第一期 eval：纯手动对照，暂不接 promptfoo；接入前先审计。
4. 2026-12-29 升级：保留零依赖原则，补齐 5 个高频日常研发瘦包、本地 CLI（`scripts/promptc.mjs`），并将 MCP App《画布与透镜》放宽至 720px，支持分类筛选、搜索与正文展开复制。
