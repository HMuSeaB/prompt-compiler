# 视觉生图跨模型适配与提示词速查（实测记录）

记录本机 `ImageGen` 生图模型的实测性格、MJ/niji 参数向非 MJ 模型的转写规则，以及シロナガス（@shironagasu_ai）未单独立包的原句速查。所有原图、转写和报告均落在 `D:\4rchive\library`（不进 git）。

## 一、本机 `ImageGen` 可用模型与实测性格

| model ID | 定位与默认规格 | 参考图上限 | 本次与既有实测性格（样本有限，当边界不当定律） |
| --- | --- | --- | --- |
| `hy-image-3.5`（默认） | Hy Image 3.5 正式版；默认 2K（9:16 等） | 5 张 | 自然语言 `no text` 有效，但**不解析 `--no` CLI 尾参**（删掉正文 `no text` 后出现过伪字站牌）；`cobalt-summer` 滑板变体构图稳但部分轮子偏大；`cinemagraph` 在「发遮半脸」「窗面积过半」上 2/2 未过 |
| `minimax-image-h3` | MiniMax H3 满血；默认约 2K JPG（1K/2K/4K 可选） | 16 张 | **复杂多段指令与手绘水彩质感最强**：T3 五阶段蜕变 5/5 全对且材质递进准；T2 钢笔淡彩纸纹最正；T1 偏吉卜力平涂插画，摄影环境还原弱于可灵 |
| `minimax-image-h3-highspeed` | MiniMax H3 高速版；默认约 2K JPG（1K/2K/4K 可选） | 16 张 | **接近满血的抽卡档**：T2 的窗占比与藏脸最接近 `cinemagraph` 及格线；T3 粒子碎片特效最华丽，但 3D 渲染与写实段易混、人物重叠偏多 |
| `kling-image-v4` | 可灵图像 v4；默认约 2.7K PNG（2K/4K/8K 可选） | 10 张 | **单场景质感、光影、电影感最强**：T1 人物+摄影环境+油画云断层领先；但**爱按唯美审美简化多段硬指令**（T3 5 段漏成 4 段并 Q 版胸像化；T2 精致露脸不遮发、窗面积最小） |

测试报告索引：
- `cobalt-summer` A/B 与防字验证：`D:/4rchive/library/notes/cobalt-summer-ab/REPORT.md`
- `cobalt-summer` 滑板变体与 `cinemagraph` 混元实测：`D:/4rchive/library/notes/prompt-packs-image-test/REPORT.md`
- 非 hy 三模型 3 题 9 张对比：`D:/4rchive/library/notes/image-model-bakeoff/REPORT.md`（附 `grid-3x3.jpg`）

## 二、Midjourney / niji 参数 → 非 MJ 模型转写规则

シロナガス等日系作者的原句多带 MJ/niji 尾参。粘进非 MJ 模型（混元、MiniMax、可灵等）前按此处理：

| MJ / niji 参数 | 含义 | 非 MJ 模型处理方式 |
| --- | --- | --- |
| `--niji 6/7/8` / `--v 7.0` | 模型版本选择 | 删除；在正文写清画风（日系动漫插画 / 写实摄影 / 钢笔淡彩水彩等） |
| `--ar 3:4` / `--ar 4:3` | 宽高比 | 删除尾参，优先设工具的 `aspect_ratio` 参数，正文构图描述同步保留 |
| `--s 500` / `--style raw` | 风格化强度 / 去美化直出 | 删除，正文改写「高风格化艺术表现」或「自然克制、低修饰直出质感」 |
| `--sref XXXX --sw 50` / `--sv 4` | 风格参考码与强度 / sref 算法版本 | **数字 sref 码对其他模型无效**；改用风格参考图传入，或用文字描述该风格（色调、笔触、光感） |
| `--p` / `--profile` | 账号个性化参数 | 删除（绑定 MJ 个人账号），改写明确的色调/构图偏好词 |
| `--cref` / `cref` / i2i | 角色参考 / 图生图 | 走参考图输入（`images` 参数），正文写「严格保持参考角色脸型、发型与服装配色」 |
| `--no text` | 反向排除参数 | **不能只靠 `--no`**；在正文写自然语言 `no text, watermark or logo`（需要文字的设计包则写 `no extra text`） |
| `{a,b,c}` Permutations 批测 | 一条命令展开多组参数 | 仅 MJ（Discord/Web）支持且成倍耗 Fast 额度；非 MJ 模型需手动拆成多次调用 |

作者核心使用习惯备注：シロナガス本人大量依赖 `--p`（个性化）与 Moodboard 而非长英文描述，作品 ALT 大多只是标题（全库 1,028 件里完整长 ALT 提示词仅个别几条，已收录）。

## 三、シロナガス其余原句速查（未单独立包的短句与批测表）

以下完整原句同时收录在 `D:/4rchive/library/notes/shironagasu-prompts/prompt-collection.json` 与 8 篇 note 全文中（`D:/4rchive/library/posts/note-shironagasu-*.md`）。

### 1. niji7 废墟上的白墨记忆叠层（X 长文《【niji7】プロンプト紹介 #1》唯一完整 prompt）

```text
Red-haired girl stands before collapsed house, back view, plaid skirt, coat, boots. White ink sketch layer floats over reality: hand-drawn undamaged house traced where ruins stand, illustrated children playing in phantom yard, gentle family silhouettes at sketched doorway. Two timelines merge, decay and memory intertwined. Summer light through overgrown grass, deeply poignant atmosphere, Japanese anime illustration, mixed media layered aesthetic --niji 7 --s 500
```

- 非 MJ 用法：删掉 `--niji 7 --s 500`，保留 `Japanese anime illustration, mixed media layered aesthetic` 即可。
- 可复用结构：`实景主体 + White ink sketch layer floats over reality（在原处用线稿画出已消失的美好事物与人物剪影）`，适合做「废墟×记忆」「空教室×往日」「旧址×故人」类双层时间线题材。

### 2. 鲸鱼舞狮（2027-01-02 补充抓到的短句原句，非 MJ 可直接用）

```text
Japanese New Year lion dance with a big round whale head instead of the lion head. A smiling woman in a kimono shows her face inside the open whale mouth. A long green karakusa cloth trails behind her and a fluffy sheep is the rear dancer.
```

- 出处：`https://x.com/shironagasu_ai/status/2139191824921276760`（补抓于 `supplemental-tweets.jsonl`）。错位萌点结构：狮头换鲸鱼圆脑袋、女子从鲸口露笑脸、唐草纹长布、舞尾的是绵羊。

### 3. Game Character Introduction Key Visual（含 Logo 字标）

```text
Game Character Introduction Key Visual. Concept Art. pop designed Logo Marked "[自分の名前]" --ar 3:4 --profile [pやムードボード] --niji 6 --raw
```

- 出处：`https://x.com/shironagasu_ai/status/1988627194134897075`。
- 非 MJ 用法：删掉 `--profile` / `--niji 6` / `--raw`，竖版 3:4 画幅，正文写 `Game character introduction key visual, concept art, pop-designed title logo reading "[名字]"`，把 `[名字]` 写成明确字符串减少错字（本包场景允许文字，不加 `no text`）。

### 4. niji8 日文单页漫画分页（指定 4 格分镜与逐字台词）

```text
日本の漫画のページ。デザインされたタイトルロゴ"niji8漫画の使い道"。白黒、スクリーントーン、ダイナミックなコマ割り。上に横長のコマが1つ、中段に小さいコマが2つ、下に締めの大きなコマが1つ。登場人物は2人: 話し手は黒髪ショートの少女、聞き手は長い茶髪の少女。昼のカフェで向かい合って座っている。セリフは縦書きの吹き出しに、一字一句そのまま書く。吹き出しのしっぽで話し手を示す。1コマ目: 向かい合う2人、スマホを手に話す黒髪の少女。吹き出しが2つ"昨夜ふと思ったんですけど"と"もしかして、文章の投稿は漫画でやるのもいいかもな…って"。2コマ目: 驚いて目を見開く茶髪の少女のアップ。吹き出し"！？"。3コマ目: 身を乗り出して熱く語る黒髪の少女。吹き出しが2つ"それだけ虹8で気軽に作れるようになったし、漫画としての見せ方も掘り甲斐ありそう"と"工夫すれば文章以上に感情も乗せやすい気がしてて"。最後の大きなコマ: 漫画のページが映るスマホを茶髪の少女に見せ、穏やかに笑う黒髪の少女。吹き出し"こういう長めの会話も1ページにまとめられるなら、自分の考えを誰かに伝えるのにも十分使えるかも" --niji 8 --ar 3:4 --p
```

- 出处：`https://x.com/shironagasu_ai/status/2126548670615323009`（作者用 Claude 写的日文 prompt）。
- 可复用骨架：`页面风格与标题 Logo → 分格拓扑（上横长1+中小2+下大1）→ 角色外观锚点 → 对白规则（竖排吹き出し、一字一句、尾巴指向说话者）→ 逐格分镜动作与引号内原封不动台词`。
- 非 MJ 用法：删掉 `--niji 8 --ar 3:4 --p`，3:4 竖版，前提是所选模型支持**日文竖排多气泡文字渲染**；不支持竖排日文的模型建议改成横排中文/英文短台词。

### 5. Niji / MJ 参数批测速查（小ネタ #13 与 #14 原句要点）

- **小ネタ #13（`--sv` sref 算法版本）**：代码 sref 用 `--sv {4,6}`（不支持 5），图片/文件 sref 用 `--sv {4,5,6}`；niji7 默认 `sv=6`，但 `sv=4` 在官方博客被点名受欢迎。
- **小ネタ #14（旧 prompt 随版本升级重调）**：
  - 基础组合：`--s {100,500,1000} {,--raw}`（一次 6 张，耗 6 倍 Fast）；
  - sref 组合：`--sref XXXX --sw {10,50,100} --sv {4,6}`；
  - 卡壳时单变量试：`--ar` 横竖互换、`--c 10–50`（随机性，控制力弱）、`--w`（怪异度，控制力弱）；有 `--p` 后再加上 `--p` 跑一轮。
- 出处：NoteTweet `2010758020511531049`、`2011373314456088673`；早期 9 条技巧汇总见 note《Nijijourneyの小ネタまとめ》（`D:/4rchive/library/posts/note-shironagasu-nb695469a6315.md`），其中包括「全身像出不来时直接在提示词里写鞋子（boots 等）」等实用技巧。

### 6. Claude シネマグラフ代码合成指令（非扩散模型生图 prompt）

- 模板与 OpenCV 透视/雨丝/蒸汽/瞬睫代码完整存档在 `D:/4rchive/library/posts/note-shironagasu-n70c57294bb90.md` 及 X 长文 `2105793357452829056`。
- promptc 内对应视觉包是 `examples/cinemagraph/`（生图模子 → 动效合成，L3 标本，未改动）。这条シロナガス模板的区别在于直接给 Claude 下任务：`添付イラストのシネマグラフ動画を作って。生成AIは使わずコードで合成し、動く部分以外は元絵のピクセルを維持。`（明确禁用视频生成模型、只用代码保留原像素），适合直接发给编程 Agent 配合既有插画使用。

## 四、作品集与归档索引（本地复用）

- 作品集全量 1,028 件索引（18 系列，含原图与详情页链接）：`D:/4rchive/library/notes/shironagasu-prompts/portfolio-series.md`
  - 前端真正数据源为 `https://portfolio.shironagasu-ai.workers.dev/works.json`（SSR 只渲染 120 条、`?series=` 仅前端过滤，直接抓 HTML 会漏）；详情页主图 `alt` 即原推图片 ALT。
- 参考原图目录：シロナガス作品集内 `cinemagraph` 系列 11 件（多为 Claude 代码合成的视频/帧，作品页标有 `Claude` 标签与原推链接），可在上面 `portfolio-series.md` 检索下载 webp。
- 爬取边界提醒：`typora` 仓库的 `library/x/shironagasu_ai` 由 GitHub Action 增量同步，`state.json` 的 `full_done: true` 实际只覆盖到 2025-07-24（上游 fxtwitter 游标枯竭误标）；补充抓取统一放 `D:/4rchive/library`，不要写进该 git 目录。
