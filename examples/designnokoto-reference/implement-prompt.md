# 实施提示词：designnokoto 案例进 design-vault 管线

把下面整段贴给执行 agent（本地 agent 或 Muse 均可）。

---

你要在 design-vault 仓库里实施 designnokoto 案例管线。先读这三处再动手，不要凭印象：
- skills/design-vault/references/japanese-site-cases.md（管线与拆解顺序）
- skills/design-vault/references/design-inspiration-sites.md 里 designnokoto 条目
- styles/tamaken-03-teal-pink/（提炼成风格的先例长什么样）

任务分三段，一段验收完再下一段，不要一口气全做：

第一段，收录。氛围和配色不许凭空编，也不等我给词：先打开 designnokoto.com，把站方实际的筛选体系读出来——有哪些氛围标签、哪些配色标签、各自大概多少案例，列成清单给我看。然后把我的需求对到站方已有的标签上（我说的词站上没有，就找最接近的并说明差在哪），用氛围 1-2 个加配色 1 组筛，挑 3-5 个气质最对的。每个写一张收录卡追加进 japanese-site-cases.md 的 Cases 区：缩略图、原站链接、站名署名、氛围配色标签、你自己写的一句中文描述、内核一句话、六层拆解（整体布局、画风系统、构图逻辑、配色比例、字体层级、动效机制）。扒内核不扒皮：写的是为什么成立，不是元素清单。写不出内核一句话的案例直接弃掉并说明。描述不许翻译站方原文，自己看图写。

第二段，提炼。从收录卡里挑内核最能复用的一个，提炼成 styles/<英文短名>/ 新风格：按仓库现有惯例只放一份 DESIGN.md（参考 styles/tamaken-03-teal-pink/ 和 styles/gouache/，都只有 DESIGN.md），写清来源案例、内核规律、token 数值、适用与不适用场景；登记 styles/index.tsv 一行，列按现有表头 slug/tier/mode/kind/mood/source/group 填。颜色数值从案例画面取，但比例逻辑要写成规律，不许整站配色原样搬。署名原站。

第三段，可运行。给这个风格在 gallery/demo/ 做一个最小 demo 页，真实内容填充，不要 lorem。做完自己打开操作一遍：布局节奏对不对、画风质感在不在、手机宽度溢不溢出，截图给我。手感不对就改到对，不要只报测试通过。

红线：不存高清原图资产，不扒插画、文案、源码，不冒充原创；模板标本文件不许动；改动走分支加 PR，不要直推 main；每段做完停下来报结果，等我点头再下一段。
