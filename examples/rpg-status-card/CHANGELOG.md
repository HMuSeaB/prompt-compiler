# CHANGELOG — rpg-status-card

## v1（2027-01-02 收录入库）
- 来源：シロナガス note 教程《Nano Banana ProでキャライラストからRPG風ステータス画面を作る》（2025-11-25，https://note.com/shironagasu_ai/n/n38033219e423 ），原测试环境 Gemini 3 Pro + Nano Banana Pro。作者说明该 prompt 由 Gemini 辅助生成、迭代后篇幅超出 SNS 单帖容量故发在 note。
- 入库适配（保留原 prompt 全部结构与排版规则，仅做通用化与防乱字收尾）：
  1. 原硬编码文件名 `image_0.png` 改为 `the provided reference image`，适配任意生图工具的参考图引用方式；
  2. 原示例专属外观 `rainbow hair, black dress` 与主题线索 `rainbows, orbiting lights, dark dress, magical/cosmic vibe` 抽成 `[方括号]` 槽位（保留原值作括号内示例），把道具名 `Ultimate` 与 her 等代词衔接统一；
  3. 原 `**` Markdown 加粗标记在纯文本复制到部分生图工具时可能被当字符处理，去掉 `**` 保留关键词权重句式；
  4. 末尾补一句 `Render only the UI labels and names specified above; no extra text, watermark, no unrelated logos.`，并在图外明确警告：**本包需要文字，严禁套用其他生图包的 `no text`**。
- 本次未用新模型重跑该图生图包（入库前 `ImageGen` 三模型实测集中在文生图三题）；首次实跑建议用 `rubric.md` 验收并将结果记入本文件下一版。
- 本地原文与参考图来源：`D:/4rchive/library/posts/note-shironagasu-n38033219e423.md`；关联作品集 `fake-poster` 系列（9 件）见 `D:/4rchive/library/notes/shironagasu-prompts/portfolio-series.md`。
