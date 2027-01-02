# CHANGELOG — cobalt-summer

## v1.1（2027-01-02 滑板变体与跨模型实测）
- 确认本机 `ImageGen` 默认模型为 **`hy-image-3.5`（Hy Image 3.5 正式版 / 混元图像 3.5）**，原生 2K。此前 A/B 4 张均出自它，不是 Midjourney；它对自然语言「no text」有效但不解析 `--no` CLI 参数。
- 滑板运动变体同模型实测 2 张（原图与报告在 `D:/4rchive/library/notes/prompt-packs-image-test/`）：第 1 张全身不裁切、双脚踩单板、人物背影清晰锐利、冷暖留白到位（PASS）；第 2 张滑轮被画成 4 个 oversized 大圆柱、双膝站直缺下坡重心（弱 PASS / 结构扣分）。
- 针对暴露的轮子与重心问题，滑板变体句补入 `both feet on a single longboard with realistic skateboard geometry and small wheels, knees slightly bent, anatomically accurate limbs`，并把原 `extremely low rear tracking` 降为 `low rear tracking`（2 张均未形成明显贴地追拍，过强的极低位反而易抢人物比例）。

## v1（2027-01-02 实测 A/B 修订）
- 触发：thinking-models（魔鬼代言人 + 可证伪）审查指出 v0 在「生成端锁死数字比例、验收端又说数字不算数」上自相矛盾，且零实跑出图。随后用 ImageGen 默认模型对「海边车站 + 短发女孩」场景跑了 2 组 × 2 张对照（原图与评分报告在 `D:/4rchive/library/notes/cobalt-summer-ab/`，B 相对 A 仅改末尾否定词）。
- 实测证据（样本量小 n=2/组，只当证伪线索不当统计定律）：
  - 我们预判「`no visible sadness` 会诱发哭脸」未发生：A1/A2 表情平静自然；保留正向词 `calm and peaceful expression` 作为稳定锚点，不宣称它修了不存在的 bug。
  - 我们试删正文 `no text, watermark, logo` 后，B 组在 **不解析 MJ `--no` 尾参的模型**上立刻出问题：B1 在人物身后生出带伪字站牌（`海边…` 字牌），B2 柱旁有模糊蓝底标牌；而正文保留 `no text` 的 A 组 2 张均无文字招牌。→ **撤回删正文 `no text`**，改为正文保留 `no text, watermark or logo`、MJ 尾参去掉重复的 `--no text, watermark, logo`。
  - 坐姿 + 座椅家具让 `one-fifth of frame height` 全部压不住：A1/A2 坐姿人物约占画面 1/3 高（构图好），B1 接近 1/5（4 张里气质最贴原作），B2 被拉近到约 45% 且膝盖裁切。→ 正文硬数字改为 `full figure clearly visible and uncropped from head to feet`（全身完整不裁切 + 留白），消除与 rubric「比例不作死数值」的矛盾。
  - 4 张共同现象：前景黄花、棕色皮包、黄色盲道条会自然带来小面积暖色，原 rubric「暖色只出现在 1 处」过苛。→ 改成「1 个主暖色焦点、其余自然小暖物不抢戏」。
- 附带修掉 `bug-minimal/rubric.md` 两处规则互搏（由同一次审查发现）：偶发/环境型 bug 不再强求「单次失败→单次通过」证据（允许写明复现条件与重跑次数，防拿碰巧一次绿冒充根治）；防复发 Lint/类型基建改动不混进最小修复（消除与「严禁夹带无关改动」冲突）。

## v0（2027-01-02 初始版）
- 来源：Zidan Cao（@Zidanstudio777）长文《授人以鱼，不如授人以渔：如何用AI创作一张让人心动的夏日治愈系作品？》（https://x.com/i/article/2139180306527875072）及 8 张作品原图（已核看原图，存档于 `D:/4rchive/library/x/media/2139187431970922527/`；长文全文在 `D:/4rchive/library/posts/授人以鱼，不如授人以渔_如何用AI创作一张让人心动的夏日治愈系作品？.md`）。
- 提炼的 5 个真正干活的抓手：风格分工（二次元人物 / 摄影环境 / 油画云光）、人物小尺度 + 钴蓝留白 + 前景虚化框景、60/30/10 选择性饱和与云的三段明暗色、具体光源质感、统一风向物理一致性 + 明媚环境中的孤独反差。
- 刻意取舍：不照搬作者 11 模块公式与冗长修饰语，压缩为 245 词的可换槽骨架；把他的「先构图 → 色光 → 锁人物少改参 → 局部重绘 → 最后放大」工作流放在图外交付说明里，并注明焦段与比例是参考起点。
- 与 `cinemagraph` 并存不覆盖：`cinemagraph` 是水彩纸纹 + 单一不可能事件 + 后续代码合成微动（L3 标本），本包是静态超写实动漫电影感生图（L1 小包）。
