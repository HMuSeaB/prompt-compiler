# brief — 横向多阶段材质/形态蜕变（style-morph-strip）

一句话用途：让同一个角色沿画面从左到右连续「蜕变」材质或画风（像素 → 体素 → 低多边形 → 3D 渲染 → 写实，或自定阶段），靠空间位置词 + 过渡粒子串起一张横向叙事长图。

换 `[方括号]` 槽位即可换角色、阶段材质与氛围；直接粘进生图模型。原句来自 [@shironagasu_ai 的公开提示词](https://x.com/shironagasu_ai/status/1981702595984195747)，已去掉 MJ 专属尾参并做入库加固。

```text
A poetic transformation of a single [girl] figure flowing horizontally across the frame, full-body standing figures arranged left to right with clear spacing and no overlap, identical pose, facing direction and outfit silhouette throughout all stages: [Left] 8-bit pixel art girl with chunky square pixels in nostalgic colors → [Center-left] voxel girl built from cubic blocks → [Center] low-polygon girl with visible triangular faces → [Center-right] Modern 3D rendered girl with smooth surfaces → [Right] Photorealistic girl with natural skin and flowing hair. Each transition zone shows beautiful particle dissolution and reformation effects, keeping each form visually distinct at its boundaries. [Atmospheric depth with soft blue-cyan lighting, gentle bokeh effects], cinematic mood, masterpiece quality, no text, watermark or logo.
```

参数与跨模型适配（不进生图正文）：

- **增减阶段（3–5 段都可用）**：五段位置词为 `[Left]` → `[Center-left]` → `[Center]` → `[Center-right]` → `[Right]`。要改成 4 段，删掉 `[Center]` 那项并把保留项按 `[Left]` → `[Center-left]` → `[Center-right]` → `[Right]` 重排，保持位置词严格从左到右单调递增、不重名。
- **相邻阶段材质混淆时（一次只改一处）**：最常见的是「3D CG 渲染」和「写实人像」都变成真人皮肤。把对应槽位换成更具体的非写实锚点，例如把 `[Center-right]` 项改成 `Modern 3D CG game render girl with smooth stylized cel-shaded surfaces, non-photorealistic`，与 `[Right]` 的 `Photorealistic girl with natural skin texture and real-world lighting` 拉开差距。
- **比例与参数**：推荐横构图 `4:3` 或 `16:9`（横向 5 段建议 `4:3` 起步）。Midjourney 可在尾部加 `--ar 4:3 --style raw --s 90`；换非 MJ 模型（如 `ImageGen` 的混元 / MiniMax / 可灵）删掉全部 `--` 尾参，用 `aspect_ratio` 参数设画幅，正文防字句 `no text, watermark or logo` 保留。
- **实测模型边界（2027-01-02，n=1/模型，详见 `../../docs/visual-model-notes.md`）**：
  - `minimax-image-h3`：5/5 阶段数量与材质递进最准，人物姿态统一。
  - `minimax-image-h3-highspeed`：粒子碎片过渡特效最华丽，但第 4/5 段（3D 渲染与写实）容易画成相似真人质感，且人物重叠偏多（本包正文已加间距与不重叠锚点）。
  - `kling-image-v4`：单张脸与光影好看，但实测把 5 段漏成 4 段并画成三头身 Q 版胸像；用它跑本包建议先用硬约束段数验收，漏段时减少阶段数到 3–4 段或换指令遵循更稳的模型，不盲目重抽。
  - `hy-image-3.5` 及其他模型未在本题实测过，按同一 rubric 验收后再调整。
- **出处与完整存档**：原句及 MJ 版参数见 `D:/4rchive/library/notes/shironagasu-prompts/prompt-collection.json`（`x-5stage-transformation`）。
