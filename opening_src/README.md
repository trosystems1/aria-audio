# ARIA オープニング v2（コード生成CG）

`aria_opening_v2.mp4`（8秒 / 1920x1080 / 24fps）を作るソース。映像生成AIは使っていない。

| 時間 | 内容 | 実装 |
|---|---|---|
| 0.00–2.62 | 日本上空の夜明けと天の川 | `shaders.js` EARTH（大気散乱のレイマーチ、都市光、雲、台風、天の川） |
| 2.62–5.62 | 台風の上に浮かぶ宇宙船へ寄り、パノラマ窓を抜けて船内へ | `station.js`（現行オープニングの船をもとに、形状・外装・照明・船室を手続き生成） |
| 5.62–8.00 | ARIA | `aria_live.py`（`aria_ref.jpg` に視差・呼吸・まばたき等を付与。顔は描き変えない） |

船室のARIAは切り抜きを実寸で机の奥に置いたもの。5.62秒でカメラが正面に着き、そのまま `aria_live.py` の映像に重なる。番組名とロゴは入れていない。

カットは BGM「News Theme 1」の拍（120BPM）に合わせてある。

## 再レンダリング
`WORK` は作業フォルダ（リポジトリ外）。
```bash
cd $WORK && npm i three@0.180 three-globe
pip install numpy opencv-python-headless onnxruntime
# 人物マット: github.com/danielgatis/rembg releases v0.0.0 BiRefNet-portrait-epoch_150.onnx
python3 matte.py BiRefNet-portrait-epoch_150.onnx aria_ref.jpg $WORK/matte.png
python3 aria_live.py aria_ref.jpg $WORK/matte.png $WORK/live 76 56
mv $WORK/live/bg.jpg $WORK/live/bg_raw.jpg
python3 room_plate.py $WORK/live/bg_raw.jpg $WORK/matte.png $WORK/live/bg.jpg   # ARIAのいない船室
WORK=$WORK node render.mjs $WORK/f 1920 12 all 3
python3 audio.py "../News Theme 1 - Audionautix.mp3" $WORK/mix.wav
ffmpeg -framerate 24 -i $WORK/f/%04d.jpg -i $WORK/mix.wav -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart ../aria_opening_v2.mp4
```
素材: 地球テクスチャは three-globe 同梱。
