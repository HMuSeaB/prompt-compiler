# 宿主接入契约（harness adapters）

promptc 的包数据与面板不绑定任何宿主。宿主只负责三件事：**拿数据、展示、把动作送回去**。
本文定义这三点之间的契约，以及为一个新 harness 接入时的步骤。

实现分布：

| 层 | 位置 | 职责 |
|---|---|---|
| 数据 | `examples/*`、`.proof-state.json` | 提示词包与压印状态，唯一事实源 |
| 核心库 | `lib/packages.mjs`、`lib/proof.mjs` | 扫描 / 分层 / 正文、压印读写；唯一实现 |
| 本地数据面 | `lib/serve.mjs`（`promptc serve`） | 只绑回环的 HTTP 服务，给非 MCP 宿主用 |
| MCP 壳 | `mcp/server.mjs` | MCP Apps 协议握手；`resources/read` 注入 boot，`tools/list` 暴露 `open_atelier` 与纯文本工具 `promptc_list` / `promptc_brief` / `promptc_read` |
| 面板 | `mcp/atelier.html` | 同一份页面，双 boot 源、自适应窄栏 |
| 宿主适配器 | 各宿主仓库各自一份薄壳 | 发现地址、挂 iframe、回传动作、降级 |

## 能力矩阵

| 宿主 | 数据来源 | 夹入 / 透镜 | 投递 | 写回 | 发现方式 |
|---|---|---|---|---|---|
| Antigravity（MCP Apps 宿主） | `resources/read` 注入 `window.__PROMPTC_BOOT__` | `ui/update-model-context` | `ui/message` | 不变 | MCP 配置 `mcp_config.json` |
| WorkBuddy（skill 直挂，默认） | 技能按绝对路径直读仓库 `examples/<id>/` 或调 `promptc.mjs brief` CLI（不依赖 MCP） | 斜杠入口 `/thinking-models`、`/carte-blanche`；技能 `compile-prompts` | 面板侧复制剪贴板，用户粘贴进对话框发送 | 无 | `node scripts/install-wb.mjs` 写入 `~/.workbuddy/skills/<name>/SKILL.md` |
| WorkBuddy（本地插件，备选，`--marketplace`） | MCP stdio 工具 `promptc_list` / `promptc_brief` / `promptc_read`（直接读 `examples/`） | 无面板；由技能 `promptc-packs` 把用户指令路由到 `promptc_brief` | 无 | 无 | `.codebuddy-plugin/plugin.json` + `mcp.json` 连接器 `atelier`（需宿主 UI 完成插件安装） |
| WorkBuddy + wbmux 注入面板（v25+，配 promptcDir 才启用） | `promptc serve` 注入 boot（`__PROMPTC_HTTP__`） | 回落为投递（剪贴板 + outbox）；斜杠能否执行取决于技能是否已挂载 | 剪贴板复制（用户粘贴发送）+ `POST /api/dispatch` | `POST /api/proof` 可用，界面暂未写 | 读 `~/.promptc/run.json` + `/api/health` 探活 |
| 浏览器（`promptc ui`） | 同上 | 回落为投递 | 剪贴板 + outbox | 同上 | 终端直接打开 `/ui/atelier?t=` |
| 任意 CLI agent / 管道 | `promptc brief <id>`（stdout） | 无 | 无 | 无 | 直接调命令 |

## 本地数据面契约

`promptc serve [--port N]` 只绑 `127.0.0.1`（默认随机端口），启动时生成一次性令牌并把地址写进 `~/.promptc/run.json`：

```json
{ "url": "http://127.0.0.1:<port>/ui/atelier?t=<token>", "origin": "http://127.0.0.1:<port>",
  "port": 12345, "token": "<token>", "pid": 1234, "repoRoot": "...", "startedAt": "..." }
```

退出时按 `pid` 校验后删除该文件。被强杀时会留下陈旧文件，所以**宿主必须探活**，不能只信文件。

鉴权：所有 `/ui` 与 `/api` 路由都要令牌，`?t=<token>` 或请求头 `X-Promptc-Token`；缺失或不符一律 403。

| 路由 | 方法 | 返回 |
|---|---|---|
| `/ui/atelier` | GET | 注入 `window.__PROMPTC_BOOT__` 与 `window.__PROMPTC_HTTP__ = true` 的面板页 |
| `/api/packages` | GET | `{ packages: [...] }`（与 MCP boot 同形状，不含本机绝对路径） |
| `/api/packages/:id` | GET | `{ id, path, files: [{ name, content }] }`；非法 id 或不存在 404 |
| `/api/proof` | GET / POST | 读 / 写 `.proof-state.json`；POST 校验 `segments` 后归一化 |
| `/api/dispatch` | GET / POST | 投递 outbox（内存，最多 50 条）：`{ text, label, targetNew }` → `{ ok, id }`；GET 取走列表 |
| `/api/health` | GET | `{ ok: true, name: "promptc", repoRoot }`，供宿主探活 |

宿主的发现约定（与 wbmux 的 `~/.wbmux/run.json` 同构）：

1. 读 `~/.promptc/run.json`，缺失 / JSON 损坏 / 字段缺失 → 视为未运行。
2. `url` 与 `origin` 必须是本机回环 `http://127.0.0.1|localhost|::1`，否则拒绝（不把 iframe 指出去）。
3. 用 `X-Promptc-Token` 打 `/api/health`，200 且 `ok === true && name === "promptc"` 才算活（端口可能已被别的程序复用）。
4. 探活失败返回空串，宿主照常显示入口但置灰 / 点击提示如何启动，不注入空 iframe。

## 面板双 boot 源与降级链

- **boot**：`window.__PROMPTC_BOOT__ = { packages, liveProof }`，两个来源注入内容同形状——MCP 壳在 `resources/read` 时注入（不带 `__PROMPTC_HTTP__`），本地服务在 `/ui/atelier` 注入并加 `window.__PROMPTC_HTTP__ = true`。
- **启动**：页面看到 `__PROMPTC_HTTP__` 就跳过 MCP `ui/initialize` 握手，直接走 HTTP（boot 为空时再 `GET /api/packages` 与 `/api/proof`，令牌取自当前 URL 的 `t`）；否则按 MCP Apps 走 `ui/initialize` → `ui/notifications/initialized` → `size-changed`。
- **动作降级**（每步失败落到下一步）：
  1. 宿主原生：MCP `ui/update-model-context`（夹入 / 透镜）、`ui/message`（投递）
  2. HTTP 模式：`POST /api/dispatch` 记入 outbox，同时 `navigator.clipboard.writeText` 复制给用户粘贴
  3. 剪贴板也被拒：toast 里直接显示指令全文，可手动选中复制
  4. 全部不可用：只读浏览 + 手动复制正文
- **尺寸**：`atelier.html` 在 `≤460px` 自动切换单列堆叠，适合 400×600 级别的注入弹层；窄屏下无横向溢出（400px 与 720px 均实测 `scrollWidth == clientWidth`）。

## 已接入的宿主

### 1. Antigravity · MCP App

`plugin.json` + `mcp_config.json` 声明 `mcp/server.mjs`。工具 `open_atelier` 带 `_meta.ui.resourceUri = ui://promptc/atelier.html` 与 `com.google.antigravity/ui.entrypoints[type=aux_pane]`；`resources/read` 返回注入 boot 的 HTML。另有仓库外的右缘侧笺（Antigravity 主题补丁 chunk），不属本契约，也不可移植。

### 2. WorkBuddy · skill 直挂与本地插件

#### 2.1 Skill 直挂（默认路径）

WorkBuddy 斜杠命令与技能发现会扫描用户级 `~/.workbuddy/skills/<name>/SKILL.md`（配置目录可用 `WORKBUDDY_CONFIG_DIR` 覆盖）。这条路不经过插件市场，绕开了部分版本没有插件安装入口的问题：

- 安装与同步：`node scripts/install-wb.mjs`（不带参数）把 `skills/` 下所有含 `SKILL.md` 的目录复制到 `<WORKBUDDY_CONFIG_DIR>/skills/<name>/`，并把 `SKILL.md` 里的 `../../examples/`、`../../docs/`、`../../scripts/` 以及 `prompt-compiler/examples/` 统一**单趟**改写为当前仓库绝对路径（正斜杠，不二次拼接）。只写 WorkBuddy 配置目录，不改仓库源文件；重跑即覆盖更新。
- 生效与维护：同步后需**重启 WorkBuddy** 重新扫描技能。因为目标是副本而非软链接，仓库里 `SKILL.md` 更新、新增技能或仓库移动位置后，需重跑一次脚本。
- 读包方式：不强制依赖 `atelier` MCP——技能直接按绝对路径读 `examples/<id>/brief.md` 等文件，或调 `node scripts/promptc.mjs brief <id>` CLI。
- 宿主限制背景：实测 WorkBuddy 5.13.2 国区版界面未暴露「插件市场 / 我创建的」入口，本地市场仅复制文件不会写入 `known_marketplaces.json` 与 `installed_plugins.json`，导致插件从未安装、斜杠报「没有找到技能」。skill 直挂是该环境下的推荐路径。

#### 2.2 本地插件（`--marketplace`，备选路径）

WorkBuddy 插件包规范读 `.codebuddy-plugin/plugin.json` 与根目录 `mcp.json`（不是根 `plugin.json` / `mcp_config.json`——那两份给 Antigravity）：

- 清单：`.codebuddy-plugin/plugin.json` 声明 `extensions["ai.workbuddy"].connectors[]` 里 `atelier`（`id: promptc.atelier`，`provider: promptc`，无需授权）；`mcp.json` 以 `type: "stdio"` 跑 `node ${PLUGIN_ROOT}/mcp/server.mjs`。前提是本机有 Node。
- 安装：`node scripts/install-wb.mjs --marketplace` 把插件复制到 `$WORKBUDDY_CONFIG_DIR/plugins/marketplaces/workbuddy-plugins-local/promptc`（重跑即更新），并写入同市场 `marketplace.json`；随后在「插件市场 → 我的 → 我创建的」找到「印谱 · 提示词编译器」点安装（首页/发现页只列市场插件，不列本地创建的插件；安装前 MCP 服务管理里也不会出现它）。插件目录名必须等于清单 `name`（`promptc`），不能直接拿 `prompt-compiler` 目录当插件根。若宿主没有「我创建的」入口，改走 2.1。
- 工具（插件真正安装启用后可用）：`promptc_list` 列包、`promptc_brief { id }` 返回 `examples/<id>/brief.md` 原文、`promptc_read { id, file? }` 列文件或读单个文件（仅限 `KNOWN_PKG_FILES`）。`open_atelier` 保留给 MCP Apps 宿主，在 WorkBuddy 里只回一段说明文本。
- 技能路由：`skills/promptc-packs/SKILL.md` 覆盖「按 xxx brief 的规范执行」「用印谱里的 xxx」「prompt-compiler/examples/…」等说法，要求先调 `promptc_brief` 或直接读 `examples/<id>/brief.md`，不要全盘搜索 `brief.md`。`compile-prompts` / `carte-blanche` / `thinking-models` 三个技能也在同一插件里随装随用。
- 侧栏面板：WorkBuddy 没有 MCP Apps 内嵌通道，面板仍走下面的 wbmux 注入面板（或浏览器 `promptc ui`）。

### 3. WorkBuddy · wbmux 注入面板

wbmux 通过客户端调试端口（CDP）把顶栏托盘注入渲染进程，与 wbmux 自己的胶囊并排一颗「印谱」胶囊：

- 启用条件（v25+，默认关闭）：wbmux 的 `config.json` 配了 `promptcDir` 才会出现印谱入口并托管 promptc；未配置时不托管、注入脚本不生成印谱 DOM，顶栏只有 wbmux 自己的胶囊。
- 发现：`internal/promptc`（`~/.promptc/run.json` + `/api/health`）；守护每 3 秒现查，把 promptc 启用状态与地址纳入注入标记 `TagFor(embedURL, promptcEnabled, promptcURL)`——promptc 重启换端口/令牌或启停时自动重注入。
- 托管（免手动启动 promptc）：wbmux 的 `config.json` 设 `promptcDir`（prompt-compiler 根目录）后，启动时本机没有活着的 promptc 就自动拉起 `node scripts/promptc.mjs serve --port 0`（日志写 `~/.wbmux/promptc-serve.log`），每 5 秒守护补拉，退出时停掉自己拉起的那个；用户手动起的 `promptc serve` 探活能通过就永远不碰。于是只开 wbmux 即可点亮印谱。
- 展示：`internal/inject/panel.go` 的 `wbmux-seal-pop`，440×620，`allow="clipboard-write"`，与主弹层互斥，收起时连 iframe 移出 DOM。
- 动作：页面走 HTTP 模式（`__PROMPTC_HTTP__`）；点「投递 →」向 `POST /api/dispatch` 写 outbox，同时 `navigator.clipboard.writeText` 把指令复制到剪贴板（toast 提示「已复制指令（粘贴即跑）」），需用户在对话框粘贴并发送。对 `/thinking-models`、`/carte-blanche` 开头的文本，`dispatchPrompt` 里的 `slashToSkillPrompt` 会把剪贴板与 outbox 内容改写为显式「请调用 Skill 工具加载并执行技能 `<name>`」的自然语言指令（MCP `ui/message` 仍投原始斜杠），避免宿主输入框把 Ctrl+V 粘贴的裸斜杠当纯文本而不触发技能加载。
- 斜杠生效前提：`/thinking-models`、`/carte-blanche` 属于 WorkBuddy 技能调用，必须已通过 `install-wb.mjs`（或 `--marketplace` 插件安装）挂载技能并重启 WorkBuddy；否则 WorkBuddy 会把 `/thinking-models` 当普通文本接收。
- 未接：wbmux 侧消费 `/api/dispatch` 并用 CDP 自动写 WorkBuddy 输入框（代码核实 `internal/` 目前无 `/api/dispatch` 消费方）；界面侧 `POST /api/proof`。
- 联动细节（托管启动链、`promptcDir` 配置、排障、上下文长度与缓存）见 wbmux 仓库 `docs/PROMPTC-INTEGRATION.md`。

### 4. 浏览器

`promptc ui [--port N]`：起本地服务并打开默认浏览器。只读浏览 + 剪贴板投递。

### 5. 任意 CLI agent

`node scripts/promptc.mjs brief <id>` 把该包的 `brief.md` 原文写到 stdout，无任何装饰文字，可直接被管道、脚本或 agent 当上下文读入。其他包文件通过 `GET /api/packages/:id` 或直接读 `examples/<id>/`。

## 新增一个 harness 的接入清单

1. **判断宿主能力**：能否跑 MCP Apps UI？能 → 复用 `mcp/server.mjs`（`resources/read` + `tools/list` + `ui/message` / `ui/update-model-context`），无需起本地服务；不能 → 走 HTTP 数据面。
2. **发现**：读 `~/.promptc/run.json` 并按上面四条约定探活；未运行时保留入口并提示 `node scripts/promptc.mjs serve`。
3. **挂载**：iframe / webview 指向 `url`（带令牌），给 `allow="clipboard-write"`；弹层建议 ≥ 400×600，页面会自动切单列。
4. **动作回路**：有原生「写入上下文 / 发消息」就走原生；没有就用 outbox + 剪贴板。需要更强投递（例如写对方输入框）由宿主壳自己消费 `GET /api/dispatch` 实现。
5. **失效与重连**：把 promptc 地址纳入宿主自己的注入/缓存标记，地址变化即重载 iframe；宿主刷新或重启后重新发现。
6. **不复制前端**：不要 fork `atelier.html` 或重写包扫描；缺什么就加到 `lib/` 与 `/api/*`，所有宿主一起受益。
7. **验收**：`node --test scripts/serve.test.mjs`、`node --test scripts/brief.test.mjs`、`node --test scripts/mcp.test.mjs`、`node --test scripts/install-wb.test.mjs` 通过；窄屏（≤460px）与 `promptc serve` 停启后的降级各走一遍。

## 边界

- 数据面只监听回环地址，不暴露到局域网；令牌每次启动随机生成。
- `examples/*` 与 `.proof-state.json` 是唯一事实源；任何宿主不得私存一份包清单。
- outbox 在内存里，服务重启即清空；它是「投递意图」的暂存，不是队列服务。
- eval 引擎（promptfoo 等）不在本契约内。
