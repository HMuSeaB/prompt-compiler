# CHANGELOG

## v0（2026-12-24，原模子文件）

高饱和シネマグラフ-生图模子.md。画风骨架、英文模子、五个换题材示例、避坑。
同日对照原图截图补了第六节脸部与质感拆解，但补丁只追加在文末，
没有合并进英文模子——模子正文仍写 high-saturation vibrant、lush colors，
与补丁的灰调水彩互相矛盾。这是本次编译要修的 failure mode：
补丁过期且未合并（stale patch, unmerged）。

## v1（2026-12-27，本次编译）

- 把第六节补丁合并进 brief 与 system：watercolor on textured paper、
  pigment bleeding、muted tones with saturated accents only、
  small downcast face、closed eyes、hair mass covering half the face。
- 删除矛盾指令 high-saturation vibrant / lush colors，饱和改为局部点缀。
- 事件物写死 exactly one；变量与不变量分开（contract.md）。
- 新增 evals.yaml（control / edge / boundary / held-out）与 rubric.md。
- 原 v0 文件保留不动，作对照标本。

eval 结果见 eval-report.md。

## v2（2026-12-27，动效部分）

用户判定 v1 静帧「还可以」，control 定版。取回原作者
@shironagasu_ai 公开手法（note 长文与 X 长文）：不用视频生成、
代码加 mask 合成、整数周期循环、依頼文只写动区与强度。
编译为 motion.md，适配电车鲸鱼图（鲸移、云漂、海闪、吊环摆、光呼吸，
人物冻结免眨眼）。evals 与 rubric 同步加动效用例与硬约束。
深度图/法线图实时光照是原作者后续进阶，未纳入本版。
