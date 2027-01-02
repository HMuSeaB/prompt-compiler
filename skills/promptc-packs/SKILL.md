---
name: promptc-packs
description: promptc（印谱）提示词包索引与读取。当用户说「按 xxx brief 的规范执行」「按 prompt-compiler/examples/<id>/brief.md 执行」「用印谱里的 xxx 包」「用提示词包 xxx」「列出提示词包」「印谱里有哪些包」，或提到 refactor-safe、code-review、bug-minimal、prompt-polish、ui-deslop、plan-before-code、doc-distill、eval-check 等包名时使用。优先调用 promptc 连接器的 promptc_brief / promptc_list / promptc_read 工具，或直接读取插件根 examples/<id>/brief.md，不要在工作区或全盘搜索 brief.md。
---

# promptc 提示词包索引（印谱）

提示词包全部在插件根 `examples/<id>/`。本文件位于 `<插件根>/skills/promptc-packs/SKILL.md`，所以相对本文件的路径是 `../../examples/<id>/`。
用户给出 `prompt-compiler/examples/<id>/brief.md` 这类仓库相对路径时，直接映射到 `examples/<id>/brief.md`——不要搜索工作区或全盘找 `brief.md`。

## 怎么取提示词（按顺序，命中即停）

1. **MCP 工具（最稳，插件装在哪都能用）**：本插件带 `atelier` 连接器，提供 `promptc_list` / `promptc_brief` / `promptc_read` 三个工具（宿主里工具名可能带前缀，如 `mcp__atelier__promptc_brief`，按后缀匹配）。
   - 用户点名包 → 调 `promptc_brief { "id": "<包 id>" }` 拿 `brief.md` 原文；
   - 要 `rubric.md` / `system.md` / `contract.md` / `evals.yaml` 等 → 调 `promptc_read { "id": "<包 id>", "file": "<文件名>" }`；
   - 不确定包名 → 先调 `promptc_list`。
2. **直接读文件**：`../../examples/<id>/brief.md`（相对本 SKILL.md），或 `../../examples/<id>/<file>`。
3. **CLI**：`node ../../scripts/promptc.mjs brief <id>`（stdout 只有 brief 原文），`node ../../scripts/promptc.mjs list` 列清单。

## 规则

- 用户说「按 X 的规范执行」时，必须先取到该包 `brief.md` 原文再执行，不要凭包名猜规则。
- 只取 `brief.md` 就够执行；`rubric.md`（验收）、`system.md` / `contract.md`（完整版）只在用户要求或需要验收时再读。
- 包名不存在时，用 `promptc_list` 找最接近的 id 并告诉用户，不要编造。
- 执行时严格照 `brief.md` 的条目做，不额外加戏、不擅自扩写规则。

## 包清单（以 `promptc_list` / `examples/` 为准）

| id | 一句话用途 |
|---|---|
| beautiful-default | 放权提示词：人定题，模型定美感 |
| bug-minimal | 排 Bug：先最小复现，再根因修复 |
| carte-blanche | 零约束空白画布盲创 |
| cinemagraph | シネマグラフ生图模子（静帧 → 动效） |
| cobalt-summer | 盛夏钴蓝治愈系二次元电影感生图（小人物留白 + 冷暖比例 + 统一风向） |
| code-review | 最小噪音代码审查，只抓真缺陷 |
| conviction-check | 高确信推荐与承担，逼唯一主推荐 |
| designnokoto-reference | 日式官网视觉参考检索 |
| doc-distill | 长文与日志高密度提炼 |
| eval-check | 按 rubric 严审上一轮输出 |
| image-edit-guard | AI 局部改图像素漂移检测与羽化回贴门禁 |
| manga-cover-design | 图生图漫画封面与书腰排版（保留原画风 + 动态标题 Logo + 推荐人书腰） |
| plan-before-code | 动手前最小方案对齐 |
| prompt-polish | 提示词代写与削薄 |
| refactor-safe | 零行为变更安全重构 |
| rpg-status-card | 角色立绘图生图转 JRPG 状态面板（避脸 UI + chibi 像素人 + 底部眼神 cut-in） |
| style-morph-strip | 同一角色横向多阶段材质蜕变（像素→体素→低模→3D→写实 + 过渡粒子） |
| thinking-models | 18 个经典思维模型透镜 |
| ui-deslop | 页面去 AI 味与降噪重构 |
