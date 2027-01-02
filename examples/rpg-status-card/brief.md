# brief — 角色立绘转 JRPG 状态面板（rpg-status-card）

一句话用途：把一张角色立绘交给图生图模型，自动生成带角色状态/装备/技能/必杀技窗口的 JRPG 界面——自动分析脸部位置左右避脸、像素 chibi 小人、底部眼神 cut-in 必杀技栏。

**用法**：上传 1 张角色立绘参考图 + 粘贴下方代码块（图生图任务，单跑文字没有角色本体）。换 `[方括号]` 槽位适配不同角色。原句来自 [@shironagasu_ai 的 note 教程](https://note.com/shironagasu_ai/n/n38033219e423)（原测试环境：Gemini 3 Pro 图像生成 / Nano Banana Pro）。

```text
Role: Dynamic JRPG UI/UX Generator & Content Analyzer
Task: Analyze the provided character artwork (the provided reference image) to determine face position and dynamically generate thematic stats, equipment, skills, and an "Ultimate" ability name. Then, overlay them in a modern, semi-transparent UI using a smart layout that avoids the character's face, alongside a chibi pixel art version of the character. The Ultimate window will feature a slender, cinematic cut-in background with text overlaid.

Visual Style & Layout (Dynamic & Specific):
 * Overall Composition: 3:4 vertical aspect ratio.
 * Background Stylization (Crucial): The background is the original artwork (the provided reference image) heavily processed to be pale, desaturated, and brightened towards a white base, giving it a faded, high-key appearance.
 * Diagonal Mask Effect (Crucial): Apply a prominent diagonal mask across the entire background. The top-left and bottom-right corners should have a darker, semi-transparent blue/indigo overlay. A broad diagonal strip cutting from top-right to bottom-left reveals the brighter, white-base faded artwork underneath.
 * Smart UI Layout (Face Avoidance & Structure):
   * Ultimate Window Position: A slender, horizontal strip permanently positioned at the very bottom of the screen, spanning the full width. Height should be relatively thin, resembling a cinematic subtitle bar or eyes-only cut-in frame.
   * Other Windows & Chibi Placement: Analyze the position of the main character's face in the background artwork.
     * IF the face is primarily on the LEFT half: Position the Stats, Equipment, and Skill windows in a vertical column on the RIGHT side, above the Ultimate window. Place the chibi pixel character on the LEFT side.
     * IF the face is primarily on the RIGHT or CENTER half: Position the Stats, Equipment, and Skill windows in a vertical column on the LEFT side, above the Ultimate window. Place the chibi pixel character on the RIGHT side.
 * UI Theme (General): Modern, clean, flat design placed over the background. Semi-transparent, rounded rectangular windows with white backgrounds and thin light grey borders for Stats, Equipment, and Skills.

 * Ultimate Window Style (Crucial Change):
   * Dimensions: Cinematic Letterbox Style. The window height is restricted to frame only the character's eye area.
   * Background (Faded Cut-in): The background of this bottom strip is a dramatic close-up "cut-in" of the main character's eyes/upper face. CRITICAL EXPRESSION: The eyes must depict intense determination and resolve, capturing the fierce moment right before unleashing a powerful ultimate attack. This image must be faded, low-opacity, or desaturated (watermark style) so it serves as a subtle texture rather than a dominant image.
   * Typography (Overlay): The Ultimate Name must be written directly on top of this faded cut-in illustration. Use a bold, distinct font that is easily readable against the faded background.

 * Typography (General): Clean, modern, dark grey sans-serif font for Stats, Equipment, and Skill windows.
 * Character: Chibi pixel art version of the character ([signature hair color, outfit and pose cues, e.g. rainbow hair, black dress, pose matching original]) with a small pixel shadow beneath her feet.

Content to Dynamically Generate (Based on Artwork Analysis):
 * Analyze the visual cues in the reference image ([key visual motifs from the character, e.g. rainbows, orbiting lights, dark dress, magical/cosmic vibe]) to generate fitting content.
 * Main Stats Window (Top):
   * Generate high LV, HP, and MP values appropriate for a powerful, late-game magical character.
   * Generate a fitting NAME in Japanese (katakana or kanji).
 * Equipment Window (Below Stats, with Sword Icon):
   * Header with icon: 装備: 🗡️
   * Generate 3 equipment names in Japanese based on her appearance.
 * Skill Window (Below Equipment, with Gem Icon):
   * Header with icon: スキル: 💎
   * Generate 3 magic or ability names in Japanese reflecting her theme and magical nature.
 * Ultimate Window (Bottom, Slender Faded Cut-in):
   * Header with icon (Small, corner or side): アルティメット: 🌟
   * Generate 1 epic, ultimate ability name in Japanese that fits her aesthetic.
   * Display: Render this name large and clear over the faded, determined eye-cut-in background.

Render only the UI labels and names specified above; no extra text, no watermark, no unrelated logos.
```

参数与跨模型适配（不进生图正文）：

- **槽位怎么填**：
  - `[signature hair color, outfit and pose cues...]`：填角色的标志性发色、服装与动作（如 `silver short hair, white military coat, holding a katana`），让 chibi 像素小人更像本人。
  - `[key visual motifs from the character...]`：填画面里的关键意象（如 `flames, crimson sword, gothic lace`），模型据此联想装备名、技能名和必杀技名。
- **文字规则别搞反**：本包**需要生成 UI 文字**，**禁止**加 `no text`！末尾只限制「不生成规格外的多余文字/水印」，避免乱码标签。
- **模型与画幅要求**：
  - 必须走**图生图 / 参考图编辑**通道（上传参考图时 `ImageGen` 会自动进入编辑模式）；纯文生图模型直接贴这段只会生成随机角色。
  - 对模型的要求：① 多区域 UI 排版与指令遵循强；② 能稳定渲染日文汉字/假名短标签（如 `装備`、`スキル`、`アルティメット`）和必杀技名；③ 能按参考图重绘像素 chibi。文字渲染弱的模型可把标签语言槽位从 `in Japanese` 改为 `in English` 减少错字（在正文直接替换三处即可）。
  - 画幅：正文已指定 `3:4 vertical aspect ratio`，工具支持 `aspect_ratio` 时设为 `3:4`；Midjourney 若跑此类复杂 UI 排版需尾部加 `--ar 3:4`，且不支持日文长文本稳定渲染时要降低文字正确率预期。
- **出处与原文**：作者原句见 `D:/4rchive/library/posts/note-shironagasu-n38033219e423.md`（`## プロンプト` 一节为未改动的原始全文）及 `D:/4rchive/library/notes/shironagasu-prompts/prompt-collection.json`（`note-rpg-status-ui`）。
