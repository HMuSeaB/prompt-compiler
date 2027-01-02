# brief — 盛夏钴蓝治愈系生图（cobalt-summer）

气质一句话：灿烂盛夏的钴蓝天空与大海里，一个独自远行的小小人影——二次元人物、摄影环境、油画云光。

换 `[方括号]` 里的场景、人物、暖色点缀与风向即可换题材；代码块整段可直接粘进生图模型。对照参考原图在本地 `D:\4rchive\library\x\media\2139187431970922527\`（共 8 张，用前挑 1–2 张气质最像的做参考图）。

```text
Hyperrealistic anime cinematic illustration with clear division of craft: hand-painted Japanese anime character beauty, realistic environmental photography, painterly oil-painting clouds and light. [A sunlit coastal slope of blue nemophila flowers with a winding footpath leading to a distant white lighthouse above a turquoise sea].

A young woman with [long raven-black hair in a powder-blue and ivory Lolita dress], [full-body rear view walking toward the horizon], on the right third of the midground, small in scale with her full figure clearly visible and uncropped from head to feet. A vast deep cobalt-blue sky with towering sculptural cumulus fills about half the frame.

Extreme foreground [out-of-focus wildflowers and tall grass framing the lower corners], sharp midground figure, hazy distant islands and sea with atmospheric perspective. 24mm wide-angle lens, low camera position, slightly upward-looking perspective, natural human proportions, leading lines along the path.

Selective saturation: roughly 60% cool cobalt and turquoise, 30% warm ivory and soft grey transitions, and one small warm accent in [coral-orange ribbon detail] (about 10%). Ivory-white cloud tops, faint lavender-grey midtones, cool blue-grey cloud bases; white fabric reflecting sky blue and warm bounce light, never flat pure white.

Intense summer sunlight, crisp directional cast shadows, cool blue-grey shadows, delicate rim lighting on hair and shoulders, subtle dappled sunlight, natural lens flare. A gentle sea breeze blowing consistently from left to right, moving hair, dress hem, grass and drifting petals in one unified direction.

Quiet solitude, bittersweet nostalgia, fleeting beauty of youth, cinematic stillness, calm and peaceful expression, no text, watermark or logo.
```

参数与迭代（不进生图正文）：
- **参数起步参考（勿照抄）**：Midjourney 可尾部加 `--ar 9:16 --stylize 300 --chaos 5`（怕路人再补 `--no crowds`）；正文已带防文字水印句，不要再叠一套 `--no text` 以免重复占权重。换其他模型删掉 `--` 参数，在界面里选 9:16；构图比例（如人物约占画面 1/5）只是参考起点，正文已用「全身完整不裁切 + 天空留白」锚定尺度。
- **运动变体（滑板/骑行）**：把镜头句换成 `18mm ultra-wide-angle lens, low rear tracking perspective close to the road, subtle Dutch angle, directional motion blur on the road while the character and board stay sharp, knees slightly bent, both feet on a single longboard with realistic skateboard geometry and small wheels, anatomically accurate limbs`，场景/人物槽位同步换成沿海下坡路 + T 恤短裤（已在 `hy-image-3.5` 实测校准），暖色点缀与风向保留。
- **迭代顺序**：先只看构图与留白 → 再调冷暖比例与光影 → 满意后用参考图锁人物、每次只改 1 个变量 → 手/脚/关节/透视错用局部重绘修，不重抽已满意的构图 → 最后放大。
- **出处**：提炼自 [@Zidanstudio777 长文](https://x.com/i/article/2139180306527875072)（作者声明提示词可自由使用无需署名），比例与焦段均为参考起点而非铁律。
