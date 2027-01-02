# brief — 漫画封面与书腰排版设计（manga-cover-design）

一句话用途：给一张现有插画套上专业漫画单行本封面——保留原画画风与构图，自动构思贴合作品气质的日文标题并做成有冲击力的斜排 Logo、作者署名、底部纸质书腰（带推荐语与推荐人头衔）。

**用法**：上传 1 张底图插画 + 粘贴下方代码块（图生图设计任务）。换 `[author name]` 等方括号槽位即可。原句来自 [@shironagasu_ai 公开提示词](https://x.com/shironagasu_ai/status/1992261229717651618)，并融合了作者图片 ALT 里的简化版要点。

```text
**Role:** Expert Manga Editorial Designer
**Task:** Design a dynamic and professional manga book cover using the provided reference image.

**Input Image Instructions:**
* Preserve the original art style, composition, and mood of the reference image without altering its atmosphere.
* Integrate text elements naturally into the artwork without obscuring key subjects (especially faces).

**Layout & Dynamics:**
* **Vertical & Horizontal Text:** Both orientations are allowed. Choose the best fit for the composition.
* **Dynamic Placement:** Do not just place flat text. The design must be impactful and energetic.

**Design Elements to Generate:**
1. **Title Logo (Dynamic & Impactful):**
   * Generate a creative Japanese title that fits the atmosphere.
   * **Design Action:** Create a highly designed logo. Use techniques like **tilted/diagonal placement**, **varying font sizes** to emphasize keywords, and adding motion effects (e.g., speed lines, distressed textures) to make the title pop.
2. **Author Name:**
   * Text: "[author name]"
   * Placement: Unobtrusive but legible.
3. **Obi (Promotional Sash):**
   * Add a realistic paper strip (Obi) at the bottom.
   * **Quote:** Create a powerful, catchy endorsement quote praising the manga.
   * **Endorser (Fixed):** The name must be **"[endorser name]"**.
   * **Endorser Title (Auto-generate):** Create a suitable, impressive fictional title for the endorser.

**Style Guidelines:**
* Font and Color: Harmonize with the original image's aesthetic while ensuring readability.
* Vibe: Eye-catching commercial manga cover with professional typography design.
* Render only the specified title, author name and obi text; no extra text, no watermark, no unrelated publisher logos.
```

参数与跨模型适配（不进生图正文）：

- **槽位说明**：
  - `[author name]`：换成你的笔名或社团名（原句固定为 `シロナガス`）。
  - `[endorser name]`：原作者特别建议**固定写一个虚构名或生成平台名（如原句默认 `Gemini`）**，自动生成一个虚构头衔，避免把真实名人名字贴到推荐语上造成版权/名誉麻烦。
- **文字规则与 `no text` 的区别**：本包要生成标题、书腰和文字 Logo，**千万不要加 `no text`**！结尾的 `Render only...` 只排除多余文字、水印和虚构出版社 Logo。如果标题文字错字/漏字，优先把标题文本**显式写死**（把第 1 条 `Generate a creative Japanese title that fits the atmosphere` 改为 `Use this exact Japanese title: "「标题」"`），比让模型自由发挥标题更不容易写错字。
- **画幅与工具适配**：单行本竖版建议 `3:4` 或 `2:3`（原作为竖版封面，MJ 可在尾部加 `--ar 3:4`；非 MJ 模型在工具画幅参数里选竖版并删掉所有 `--` 尾参）。依赖图生图与原画风格保持能力：选支持参考图编辑、文字排版能力强的模型；纯文生图模型直接贴会失去原底图。
- **变体与出处**：原作者图片 ALT 里的极简版（供快速试方向）：`画像を漫画の表紙にして欲しい。[タイトル]絵の雰囲気から考えて作って [作者名]◯◯ [帯]有り、架空の人物のそれらしい紹介文を作って [画風]元絵の雰囲気を壊さないように、馴染むフォントや色味を意識する`（作品集 #594，原帖 https://x.com/shironagasu_ai/status/1992203200380748158 ）。完整英文原句与 ALT 原文均存档于 `D:/4rchive/library/notes/shironagasu-prompts/prompt-collection.json`。
