# 实施提示词：把 designnokoto 案例做成 design-vault 里的风格

把下面整段贴给执行 agent（本地 agent 或 Muse 均可）。

---

你要给 design-vault 收一批日系官网风格。先读两处再动手，不要凭印象：
- skills/design-vault/references/design-inspiration-sites.md 的 designnokoto 一节（标签、用法、边界以它为准）
- styles/tamaken-03-teal-pink/DESIGN.md（一份风格长什么样）

目标只有一个：交付能复用的风格，不是搭管线、写规程。分三步，先出风格，再谈收录：

1. 找参考。打开 designnokoto.com，按站上实际标签（氛围 1-2 + 配色 1 组 + 行业/页面类型）挑 3-5 个气质最对的案例，不编标签。给每个写一张参考卡，追加到 design-inspiration-sites.md 的 designnokoto 一节下：原站链接、气质一句话、学什么 / 不学什么 / 映射到本项目的一句决定，再写真正起作用的抓手（构图、配色比例、字体角色、画风质感、动效；哪层不突出就不写，不必凑条数）。描述自己看图写，不翻译站方原文，不写元素清单。

2. 提炼成风格。挑内核最能复用的一个，写成 styles/<英文短名>/DESIGN.md（只放这一份，照 tamaken-03-teal-pink / gouache 的写法：来源署名、Visual Theme、配色比例与 hex、字体角色、组件、Never、Use for、Learned）。颜色从画面取，比例逻辑写成规律，不整站原样搬。登记 styles/index.tsv 一行，按现有表头 slug/tier/mode/kind/mood/source/group 填。

3. 做成能看的。给这个风格在 gallery/demo/ 做最小 demo 页，真实内容，不要 lorem。自己打开操作一遍：布局节奏、画风质感、手机宽度不溢出，截图给我；手感不对就改到对，不要只报测试通过。

边界：原站可以看、截图、读 DOM/CSS 量尺寸取色，但原图/插画/文案/源码文件不搬进库、不冒充原创；模板标本文件不许动；改动走分支加 PR，不要直推 main。第 1 步做完先给我看参考卡，方向对了再往下。
