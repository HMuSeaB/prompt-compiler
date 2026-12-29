# promptc — 提示词编译器

把一句粗糙的中文需求、一段旧 prompt、或一次翻车记录，编译成一整套可迭代的提示词包：
能直接粘贴的瘦简报、完整结构版、输出契约、eval 用例、评分标准和版本变更记录。
之后用 eval 数据驱动每一版修改，人只留在批准那一步。

灵感来自 Anthropic《The prompting playbook》里手动跑的流程：
先 eval、一次修一个 failure mode、指令不增加能力就给工具、权衡两边都说清。
本项目把那套手动流程做成流水线。不宣称自进化，不吹 RSI。

## 结构

- docs/design.md — 项目设计：定位、输出包格式、迭代闭环、分期
- docs/how-to-write-prompts.md — 方法来源：Anthropic《The prompting playbook》视频整理；通用提示词方法，设计/手感类任务先看开头「适用边界」
- skills/compile-prompts/ — 可安装的 skill 本体
- examples/cinemagraph/ — 第一个真实案例：シネマグラフ生图模子
  - v0 补丁未合并被 eval 抓出（3/9），v1 合并后 9/9，静帧出图过 rubric
  - v2 动效部分编译自原作者 @shironagasu_ai 公开手法
- examples/designnokoto-reference/ — 第二个案例：日式官网视觉参考检索
  - brief + evals + rubric + 实施提示词；要风格不要规范，参考卡直接进 design-vault
- examples/beautiful-default/ — 单文件小包：「用你觉得最美的方式做」
  - 放权提示词 + 带边界写法 + 适用边界；规划用强模型、执行用中等模型
- examples/carte-blanche/ — 单文件小包：「用你觉得最美的方式，做任何你想做的东西」
  - 零约束盲创（中英双语）+ 审美盲测 / 二轮破套路 / 野生标本反哺玩法

## 提示词包格式

每个包一个目录：brief.md（瘦版粘贴）/ system.md（完整版）/
contract.md（变量与输出契约）/ evals.yaml（control、edge、boundary、held-out）/
rubric.md（硬软约束）/ CHANGELOG.md（每版改动理由）。

小包可以只带用得到的文件：`examples/designnokoto-reference/` 没有 system.md /
contract.md，多了 `implement-prompt.md`（把包落到具体仓库的执行提示词），其余同上。

## 平台

GitHub 之外另有自有平台镜像（Space），仓库不可用时包仍可浏览与下载。
平台地址见仓库 About。
