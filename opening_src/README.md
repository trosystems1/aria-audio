# ARIA オープニング v2（コード生成CG）

`aria_opening_v2.mp4`（8秒 / 1920x1080 / 24fps）を作るソース。映像生成AIは使っていない。

| 時間 | 内容 | 実装 |
|---|---|---|
| 0.00–1.62 | 日本上空の夜明け、06:00 TOKYO | `shaders.js` EARTH（大気散乱のレイマーチ、都市光、雲） |
| 1.62–3.95 | 宇宙船へ接近し、船首の窓を通過 | `ship.js`（形状・外装・照明をすべて手続き生成） |
| 3.95–5.62 | ARIA | `aria_live.py`（`aria_ref.jpg` に視差・呼吸・まばたき等を付与。顔は描き変えない） |
| 5.62–8.00 | 日の出と番組名 | `main.js` shot4 |

カットは BGM「News Theme 1」の拍（120BPM）に合わせてある。

## 再レンダリング
`WORK` は作業フォルダ（リポジトリ外）。
```bash
cd $WORK && npm i three@0.180 three-globe @fontsource/shippori-mincho @fontsource/josefin-sans
pip install numpy opencv-python-headless onnxruntime
# 人物マット: github.com/danielgatis/rembg releases v0.0.0 BiRefNet-portrait-epoch_150.onnx
python3 matte.py BiRefNet-portrait-epoch_150.onnx aria_ref.jpg $WORK/matte.png
python3 aria_live.py aria_ref.jpg $WORK/matte.png $WORK/live 76 56
WORK=$WORK node render.mjs $WORK/f 1920 12 all 3
python3 audio.py "../News Theme 1 - Audionautix.mp3" $WORK/mix.wav
ffmpeg -framerate 24 -i $WORK/f/%04d.jpg -i $WORK/mix.wav -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart ../aria_opening_v2.mp4
```
素材: 地球テクスチャは three-globe 同梱、フォントは Shippori Mincho / Josefin Sans（SIL OFL）。
