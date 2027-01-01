# Lauren Tan @poteto 仓库收藏

来源：@shengtang135754 2026-12-31 推文
https://x.com/shengtang135754/status/2138590174783115547
收藏并核验于 2027-01-01。状态：待深扒，考试后再看。

Lauren Tan @poteto 即 agent-vocabulary.md 里那位：
与 AI agent 协作的词汇表、shift left、conviction-check 都出自她。
这份是她产品和仓库的清单，逐个核过存在性。

## 清单

- pstack 技能包：https://github.com/cursor/plugins/tree/main/pstack
  Cursor 官方 plugins 仓里的技能包，真实存在。
- how 架构讲解：https://github.com/poteto/how
  约 1.6k star，MIT。skill for explaining architecture。
- noodle 编排器：https://github.com/poteto/noodle
  约 4.3k star，Go，MIT。Orchestrate agents using skills。
- brainmaxxing 记忆：https://github.com/poteto/brainmaxxing
  约 2.2k star，Python，MIT。
  stupid simple persistent memory and skill improvement。
- verific 验收工具：原帖链接 https://github.com/poteto/verific 为 404，不存在。
  她名下真正沾边的是 verification-skill-example：
  https://github.com/poteto/verification-skill-example
  约 489 star，项目内验证 skill 加大应用功能地图的示例。
- hiring-without-whiteboards：
  https://github.com/poteto/hiring-without-whiteboards
  约 55k star，不用白板面试的公司名单。与本仓库无关，仅记录。

## 与本仓库的关系

优先深扒顺序：how、brainmaxxing、noodle。

- how：架构讲解 skill，和给本地 agent 写任务简报、讲清结构直接相关，
  看它怎么组织讲解顺序和粒度。
- brainmaxxing：持久记忆加 skill 自我改进，和 promptc 的
  eval 驱动迭代、记忆文件维护是同一问题，看它极简到什么程度。
- noodle：用 skills 编排 agent，看编排层怎么切分任务和交接，
  对照本仓库 compile-prompts skill 的单包流水线。
- pstack：看 Cursor 官方技能包的组织方式，作为 skill 打包参考。
- verification-skill-example：验收工具的实际形态，
  对照本仓库 evals 加 rubric 的做法。

深扒时的问题：每个仓库只提取能进 brief 的机制，
不整包照搬；先 restate 验证理解，再决定收不收。
