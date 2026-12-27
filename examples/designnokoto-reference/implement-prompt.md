# 实施提示词 · 把 designnokoto 的气质收进 design-vault

贴给执行 agent（本地 agent 或 Muse 均可）。

---

给 design-vault 收一批日系官网风格。动手前先读两处：
- skills/design-vault/references/design-inspiration-sites.md 的 designnokoto 一节（标签与用法以它为准）
- styles/tamaken-03-teal-pink/DESIGN.md（一份风格长什么样）

目标只有一个：交付能复用的风格，不搭管线、不写规程。三步走，先出风格，再谈收录。

1. 找参考。打开 designnokoto.com，按站上实际标签（氛围 1-2 + 配色 1 组 + 行业/页面类型）挑 3-5 个气质最对的案例。每个写一张参考卡，追加到 design-inspiration-sites.md 的 designnokoto 一节下：原站链接、气质一句话、学什么 / 不学什么 / 映射到本项目的一句决定，再写真正起作用的抓手（构图、配色比例、字体角色、画风质感、动效；哪层不突出就跳过哪层）。描述自己看图写，不翻译站方原文。

2. 提炼成风格。挑内核最能复用的一个，写成 styles/<英文短名>/DESIGN.md，照 tamaken-03-teal-pink / gouache 的写法：来源署名、Visual Theme、配色比例与 hex、字体角色、组件、Never、Use for、Learned。颜色从画面取，比例逻辑写成规律。登记 styles/index.tsv 一行，按现有表头 slug/tier/mode/kind/mood/source/group 填。

3. 做成能看的。在 gallery/demo/ 给这个风格做最小 demo 页，用真实内容；对照原站源码按自己的结构重写，比照着截图目测准。自己打开走一遍：布局节奏、画风质感、手机宽度不溢出，截图给我；手感不对就改到对。

改动走分支加 PR。第 1 步做完先给我看参考卡，方向对了再往下。
