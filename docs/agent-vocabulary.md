# Agent 词汇表：用对词，少解释

来源：@vineerpasam 2026-12-27 推文
https://x.com/vineerpasam/status/2137157569718468858
收集 Lauren Tan @poteto 与 AI agent 协作时用的词语，约六十个。
以下按用途分组并加中文 gloss，词条为术语本身，解释为本仓库自写。

用法：这些词是压缩包。一个词顶一段解释，前提是 agent 真懂这个词
背后的机制。不懂的词不要硬用，先让它 restate in your own words
用自己的话复述，复述对了再继续。

## 工程与验证

- shift left 左移：检查往流程前面挪，先修错误再修让错误漏过去的流程。
- empirical 实证的：拿数据说话，不拿感觉说话。
- restate in your own words 用自己的话复述：验证理解，不是复读。
- implicit invariants 隐含不变量：没写出来但一直成立的约束，先找出来。
- deterministic checks 确定性检查：同输入必同结果的自动校验。
- formal verification 形式化验证：用证明代替抽测。
- property based testing 属性测试：测规律不测样例，随机生成输入找反例。
- fuzzing 模糊测试：喂乱数据看它在哪崩。

## 游戏设计与手感

- bullet magnetism 子弹磁吸：命中判定悄悄帮玩家修正瞄准。
- hit confirmation 命中确认：打中了要有即时反馈，音效、顿帧、闪光。
- input buffering 输入缓冲：提前按的键先存着，时机到了自动执行。
- the 40 second rule 四十秒规则：节奏密度，多久给一次新刺激。
- visual weenies 视觉路标：远处一眼能认的标志物，引导探索。
- sightlines 视线：玩家实际能看到什么，决定信息怎么给。
- weight transfer 重心转移：动作的重量感来自重心怎么移。
- drift forgiveness 漂移容错：失误了给救回来的余地。
- active ragdolls 主动布娃娃：物理倒地里保留角色主动性。
- diegetic ui 叙事内界面：UI 长在世界里，不贴在屏幕上。
- audio ducking 音频闪避：重要声音响起时其他声音自动让路。
- loot gradient 战利品梯度：奖励品质的分布节奏。
- variable ratio rewards 可变比率奖励：随机间隔给奖，最勾人。

## 和本仓库的关系

- 词汇是提示词的压缩层：brief 里放对一个词，省掉一段约束。
- 但词必须可验证：agent 复述错了，这个词在它那里就是空的，
  换回展开写法。
- 设计类任务尤其吃词汇：手感说不清时，先找词，再谈参数。
