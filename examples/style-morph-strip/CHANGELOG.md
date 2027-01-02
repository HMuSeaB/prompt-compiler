# CHANGELOG — style-morph-strip

## v1（2027-01-02 收录入库）
- 来源：シロナガス（@shironagasu_ai）2025-10-24 NoteTweet（https://x.com/shironagasu_ai/status/1981702595984195747 ，赞 409）公开提示词；原句注明「不使用 i2i/p/sref/cref、东京 AI 祭旧作、稳定性一般」。原文已存档于 `D:/4rchive/library/notes/shironagasu-prompts/prompt-collection.json`。
- 入库前用同一提示词（去 `--v 7.0 --raw --ar 4:3 --s 90`、加正文 `no text, watermark or logo`）在 `ImageGen` 三个非 hy 模型上做了同题实测（原图与报告在 `D:/4rchive/library/notes/image-model-bakeoff/`，`T3-*`）：
  - `minimax-image-h3` 5/5 阶段与材质递进全部正确；
  - `minimax-image-h3-highspeed` 出现人物重叠遮挡、第 4 段 3D 渲染与第 5 段写实皮肤质感趋同；
  - `kling-image-v4` 只画出 4 个形象（漏掉独立的 3D CG 阶段）且画成 Q 版胸像、未表现全身。
- 入库加固（基于上述实测 failure mode，未偏离原句骨架）：
  1. 正文加入 `full-body standing figures arranged left to right with clear spacing and no overlap` 与 `keeping each form visually distinct at its boundaries`，抑制重叠遮挡、Q 版胸像与阶段边界模糊；
  2. 把 `[girl]`、`[Atmospheric depth ...]` 抽成可换槽位，保留五段英文材质原句；
  3. 图外给出减段重排法（4 段去掉 `[Center]` 并重排位置词）、3D/写实材质混淆时的单变量替换锚点，以及非 MJ 模型删 `--` 尾参规则。
- 本包为 L1 瘦包，专注横向材质蜕变静帧；不覆盖任何现有包。
