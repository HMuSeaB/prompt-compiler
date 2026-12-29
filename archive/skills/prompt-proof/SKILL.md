<!--
ARCHIVED: 2026-12-29 (from commit 19badf1)
原因：日常压印进程已下沉至侧栏 MCP App（mcp/atelier.html）零 Token 渲染；保留此 Skill 归档供后续高阶用法（如独立生成交互式多版本 Eval 对比报告、外发可交互样张）随时启用。
重新启用方式：将本目录移回 skills/prompt-proof/ 即可。
-->
---
name: prompt-proof
description: Live visual proof-sheet renderer for prompt-compiler (promptc). Whenever promptc compiles, trims, or iterates a prompt—or when invoked via /prompt-proof—automatically renders an interactive inline letterpress Proof Sheet (via generative_ui) showing how the current prompt transforms from 毛坯 (raw intent) → 剥离 (red-ink ablation cuts) → 落版 (final brief.md + cinnabar seal + eval footer + clause marginalia).
---

# Prompt Proof — 活字压印动态进程可视化

当调用 `promptc`（如 `compile-prompts` 优化提示词、拆包、对比版本，或用户显式触发 `/prompt-proof`）且宿主支持 `generative_ui` 时，**自动**在回复顶部渲染一张绑定「本次真实提示词改动」的内联交互试纸，让用户直观看到自己的提示词是如何被削薄、定稿并加上 eval 锚点的。

## 何时触发

1. **自动触发**：在 `compile-prompts` 完成毛坯提炼、旧 prompt 重构或 v0→v1 补丁合并时，先给出这张动态试纸，再附完整产出或文件路径。
2. **手动触发**：用户调用 `/prompt-proof` 或要求「展示一下这次提示词是怎么优化的」。
3. **降级规则**：若当前宿主不支持 `generative_ui`（纯终端 CLI），跳过 HTML 产物，改用三行纯文本 Diff（`删去 / 留存 / Eval 锚点`）呈现，不报错。

## 内容构造铁律（必须绑定本次真实内容）

- **禁止假数据与占位符**：`segments` 必须来自当前对话里用户给的真实毛坯/旧 prompt 与编译后的真实 `brief.md`，绝不照抄示例标本。
- **逐段标注去留**：
  - `type: "cut"`：被删去的空泛形容词、重复规则、过时补丁或互相冲突的废话。
  - `type: "keep"`：最终留进 `brief.md` 的承重句，每条必须附一句 `note` 批注（指明遵循 `Code is truth` / `Shift left` / `First principles` 中的哪条，或修复了哪个具体 failure mode）。
- **页脚绑定真实检验**：`evalFoot` 写本次的真实版本/验收锚点（例如 `v0 3/9 → v1 9/9`、`硬约束 3 条 · 留白放权` 或具体待测反例）。
- **克制无噪点**：不加滑块、不加百分比仪表盘、不加字数统计卡片。让点按朱砂光圈印章（`01 毛坯 → 02 剥离 → 03 落版`）与悬停留存句的批注承载全部交互。

## 渲染规格（遵循 `generative_ui`）

1. 使用 `write_file` 在当前会话的 Artifact 目录写入 `promptc-proof-<slug>.html`（设置 `ArtifactMetadata: { UserFacing: true, RequestFeedback: false, Summary: "..." }`）。
2. 在回复正文嵌入：
   `<agent-embed src="file:///<artifact_dir>/promptc-proof-<slug>.html"></agent-embed>`
3. 视觉骨架保持与 `promptc` 统一：
   - 引入 `https://www.gstatic.com/antigravity/web/dev/tailwindcss.min.js`，`<body class="bg-transparent text-[var(--foreground)] antialiased p-0 m-0">`，高度控制在 `<= 420px` 以免内联裁剪。
   - 仅使用宿主语义变量（`var(--foreground)`、`var(--muted-foreground)`、`var(--card-border)`）叠加唯一朱砂印泥色 `#C84B31`，深浅主题自动适配。
   - 四角裁切线 + 右侧 `assets/logo.svg` 同源朱砂光圈印章（光圈半径随阶段收紧：`r=15 → 11 → 7.5`）+ 落版时朱砂方印 `定稿 · 印` 轻压入纸 + 可选 Web Audio 极轻压印声。
   - 若本次为多版本迭代（如 `v0 → v1`），可在底部细线切换页签对比不同版本；单次编译仅展示当前一份试纸，不强行凑多页签。

## 最小数据结构（注入页面 `<script>`）

```js
const PROOF = {
  path: 'examples/<pkg>/brief.md',   // 本次目标包路径或 "当前会话 · 实时编译"
  evalTag: 'v0 → v1 · 削去 4 处冗余', // 右下角简短版本/状态标记
  evalFoot: 'Shift left · <本次核心验收标准或修复的 failure mode>',
  segments: [
    { type: 'cut', text: '<被删掉的毛坯废话/冲突约束>' },
    { type: 'keep', text: '<留存进 brief.md 的承重句>', note: '<原理 · 为什么留这句>' }
  ]
};
```
