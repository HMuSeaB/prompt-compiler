# CHANGELOG — manga-cover-design

## v1（2027-01-02 收录入库）
- 来源：シロナガス（@shironagasu_ai）2025-11-22 发布的 Gemini 用封面提示词（NoteTweet `1992261229717651618`，原文 1677 字符）+ 同系列 #594 图片 ALT 短提示词（`1992203200380748158`）。原文与 ALT 均完整存档于 `D:/4rchive/library/notes/shironagasu-prompts/prompt-collection.json`（`note-gemini-manga-cover`、`alt-nanobanana-cover`）。
- 入库适配：
  1. 将作者笔名 `"シロナガス"` 改为槽位 `"[author name]"`；推荐人 `"Gemini"` 改为 `"[endorser name]"`（图外说明作者原意是防虚构名人事故），推荐人头衔句里的平台专名改为 `the endorser` 通用指代；
  2. 在原 Input Image Instructions 保留原画风条款中并入 ALT 短句的「不改氛围」要求并补 `especially faces`，降低封面字压脸概率；
  3. 末尾增加 `Render only the specified title, author name and obi text; no extra text, no watermark, no unrelated publisher logos.` 控制多余文字，并在图外明确与防字包相反的原则（本包需要文字，禁加 `no text`）及「错字时显式写死标题」的单变量修法。
- 本次未用新模型重跑该图生图包（跨模型实测集中在文生图三题）；实跑后按 rubric 记录到本文件下一版。
