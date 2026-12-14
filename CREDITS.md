# 素材來源與授權

## 規則來源

- 番數名稱與番數以[香港麻雀協會《香港麻雀總例》](https://www.hkmahjong.org/rules)為唯一依據；中文全文可參考[《香港麻雀總例》Google Doc](https://docs.google.com/document/d/1TgdYpE_5Qiht_lBco3BqN_ijZJDRWugwzRzv946raq0/edit?usp=sharing)。此處不複製全文。
- `花么九` 沿用本遊戲既有名稱，在總例稱「花么」並計 4 番；`七對子`、`人胡`、`綠一色`、`藍一色` 為本遊戲保留的自訂牌型，不屬總例番種。
- 維基百科與麻將百科僅作次要背景參考，不取代總例。

## 牌面圖片

- 1.4.220 起（1.4.221 改為手繪塗鴉風格），全部 43 張牌（34 張數字／字牌、8 張花牌、1 張牌背）、42 張王牌變體及百搭牌均為本專案**原創繪畫**，不再使用任何外部牌面素材；隨本專案授權發佈。
- 繪製工具：`tools/render-tiles.html` 以 canvas 路徑繪畫每張牌面，風格為手繪墨線塗鴉（輕微手繪線條、顏色略為錯位套印）：萬子藏青手寫數字配紅「萬」、筒子藍綠紅漩渦銅錢、索子分節竹枝、一索為孔雀開屏、一筒為大銅錢、白板手繪藍框、花牌：春桃花燕子、夏雨中荷花、秋楓葉、冬雪松、梅、蘭、菊、竹；牌背為翡翠綠青海波紋）。原圖以 240×320 存放於 `assets/tiles/raw/original/`。
- 處理方式：`python3 scripts/bake_tiles.py`（或 `scripts/process_assets.py`）把原圖縮放為 120×160，再由 `scripts/restyle_tiles.py` 烘焙綠／灰兩層平滑邊與圓角，輸出 120×181 RGBA 的 `assets/tiles/faces/*.png`；王牌變體加上本專案龍紋徽章 `assets/tiles/raw/king-badge.png`；百搭牌以空白牌面加上本專案麻雀角色 `assets/characters/sparrow.png`。
- 1.4.222 起牌面所有漢字及數字（萬子數字、萬、東南西北、中、發、花牌字、1–4）都是本專案在 `tools/render-tiles.html` 的 `STROKES` 以毛筆筆劃親手繪畫的半草書字形，**不使用任何字型**。
- 已移除舊有的 FluffyStuff／Lilia Chen May Wither CC0 牌面原始檔及 `scripts/fetch_assets.sh`。

> Tiles: original artwork (Mahjong-fishing). Glyphs hand-drawn (no font).

## 海底背景

- `assets/bg/underwater.jpg`（3840×1000）由本專案以 canvas 程式自行繪畫（`tools/render-sea.html`，1.4.215 起，1.4.216 改版），不再使用外部相片；隨本專案授權發佈。
- 內容：香港近岸混濁海水（翡翠綠至橄欖綠漸變、泥沙雲、微弱光柱、懸浮微粒、泥濘海床），不加任何裝飾。

## 背景音樂

四首風格各異的原創輕鬆樂曲，旋律、和聲及編曲均為本專案所作，所有樂器（古箏、洞簫、電鋼琴、鋼片琴、顫音琴、尼龍弦結他、低音、合成長音、刷鼓及環境聲）都以 numpy 加法／FM 合成，不使用任何取樣或第三方錄音：

| 曲名 | 風格 | 檔案 |
| --- | --- | --- |
| 茶樓早晨 | 中國傳統古樂，60 BPM，D 宮五聲調式；古箏刮奏及按音滑音，配氣聲洞簫 | `assets/audio/bgm-teahouse.mp3` |
| 維港夜色 | Lo-fi 爵士嘻哈，80 BPM 搖擺節奏，F 大調；電鋼琴九和弦、低音、刷鼓、黑膠底噪，鋼片琴旋律 | `assets/audio/bgm-harbour.mp3` |
| 漁港晨曦 | 氛圍音樂，無節拍；緩慢合成長音、低音持續音、零星鋼片琴及海浪聲 | `assets/audio/bgm-village.mp3` |
| 南丫島午後 | 巴薩諾瓦（Bossa Nova），108 BPM，G 大調；尼龍弦結他、低音提琴、顫音琴旋律、刷鼓 | `assets/audio/bgm-lamma.mp3` |

- 生成方式：`python3 scripts/compose_music.py [teahouse|harbour|village|lamma]`（需要 numpy 及 `pip install lameenc`），輸出 112 kbps 立體聲 MP3。
- 由 `js/audio.js` 隨機播放；每首播完後切換到不同曲目。
- 以往使用的五段 Freesound CC0 器樂已移除。

## 打牌音效

- 來源：本專案原創合成音效 `assets/audio/tile-slap.wav`（0.32 秒、44.1 kHz 單聲道），由 `scripts/compose_tile_sfx.py` 以 numpy 合成，不含任何錄音取樣。
- 設計參考：專案擁有者提供的一段麻雀 ASMR 打牌片段，只用來量度聲音特徵（清脆接觸聲、約 290／328／403 Hz 的木質共鳴、62 毫秒後牌身平放的第二下輕響），沒有使用該片段的任何音訊。
- 處理方式：遊戲直接播放上述 wav；按鈕點擊音仍由 WebAudio 合成。舊的 `faster_mahjong_playing.m4a`（專案擁有者提供的錄音）、`mahjong_playing.m4a`、`mahjong-tile-thud.wav` 與 `mahjong-tile-strike.mp3` 保留作歷史素材，但遊戲不再引用。

## 次要規則參考

- 花牌、正花、一檯花、花糊與大花糊的番數及風位對應，參考[維基百科「香港麻雀番牌列表」](https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)。
- 天胡的定義（開局補花後立即自摸、13 番例牌、不另計自摸／門前清）參考[維基百科「香港麻雀胡牌列表」](https://zh.wikipedia.org/zh-hant/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)。

## 字型

- [Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC)，透過 Google Fonts 載入，SIL Open Font License 1.1。
- 若無法連線，會退回系統字型（PingFang TC / Microsoft JhengHei / system-ui）。

## 遊戲內標示

背景、牌面與音樂的授權文字及連結都顯示於遊戲的「資料來源」面板，可由右下角連結開啟。

完整字串：

```
Background & sea: original artwork. Tiles: original artwork with hand-drawn glyphs. Music: original compositions, synthesised in code. SFX: original synthesised tile slap (scripts/compose_tile_sfx.py).
```
- 主選單招財貓與 favicon：`assets/icons/maneki-neko-gemini.png`，由 Gemini 於 2026-11-26 生成，提示關鍵字為卡通招財貓持釣竿與發牌、繁體「招福」，透明背景；棋牌 PNG 未改動。
- 示範用貓咪釣魚船與魚竿：`assets/icons/cat-on-boat.png`、`assets/icons/fishing-rod.png`，由 Gemini 於 2026-11-26 生成，透明背景；角色與竿分層，魚線與鉤子仍由程式繪製。
- 十二隻角色透明 PNG（`assets/characters/`）由 Gemini 於 2026-11-27 生成；招財貓寶船亦為同一批新設計。牌圖 PNG 未改動。
- 麻雀百搭牌：`assets/tiles/wildcard.png`，1.4.220 起以本專案原創空白牌面加上麻雀角色圖合成（由 `scripts/bake_tiles.py` 產生）。
