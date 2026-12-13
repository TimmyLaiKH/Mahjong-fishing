# 素材來源與授權

## 規則來源

- 番數名稱與番數以[香港麻雀協會《香港麻雀總例》](https://www.hkmahjong.org/rules)為唯一依據；中文全文可參考[《香港麻雀總例》Google Doc](https://docs.google.com/document/d/1TgdYpE_5Qiht_lBco3BqN_ijZJDRWugwzRzv946raq0/edit?usp=sharing)。此處不複製全文。
- `花么九` 沿用本遊戲既有名稱，在總例稱「花么」並計 4 番；`七對子`、`人胡`、`綠一色`、`藍一色` 為本遊戲保留的自訂牌型，不屬總例番種。
- 維基百科與麻將百科僅作次要背景參考，不取代總例。

## 牌面圖片

- 1.4.220 起（1.4.221 改為手繪塗鴉風格），全部 43 張牌（34 張數字／字牌、8 張花牌、1 張牌背）、42 張王牌變體及百搭牌均為本專案**原創繪畫**，不再使用任何外部牌面素材；隨本專案授權發佈。
- 繪製工具：`tools/render-tiles.html` 以 canvas 路徑繪畫每張牌面，風格為手繪墨線塗鴉（線條微微抖動、顏色略為錯位套印）：萬子藏青毛筆數字配紅「萬」、筒子藍綠紅漩渦銅錢、索子分節竹枝、一索為米埔胖翠鳥啣小魚、一筒為錦鯉銅錢、白板手繪藍框、花牌：春桃花燕子、夏荷花、秋楓葉、冬雪松、梅、蘭、菊、竹；牌背為翡翠綠青海波紋）。原圖以 240×320 存放於 `assets/tiles/raw/original/`。
- 處理方式：`python3 scripts/bake_tiles.py`（或 `scripts/process_assets.py`）把原圖縮放為 120×160，再由 `scripts/restyle_tiles.py` 烘焙綠／灰兩層平滑邊與圓角，輸出 120×181 RGBA 的 `assets/tiles/faces/*.png`；王牌變體加上本專案龍紋徽章 `assets/tiles/raw/king-badge.png`；百搭牌以空白牌面加上本專案麻雀角色 `assets/characters/sparrow.png`。
- 牌面漢字使用行草毛筆字型 [志莽行書（Zhi Mang Xing）](https://fonts.google.com/specimen/Zhi+Mang+Xing)，**SIL Open Font License 1.1**；字型檔不包含在專案內，只把烘焙後的字形像素存入 PNG。該字型沒有繁體「萬、東、發、蘭」，這四字以同一字型的部件組合而成（艹＋禺、柬＋中橫、癶＋弓＋殳、艹＋门＋柬；草書「門」作「门」）。
- 已移除舊有的 FluffyStuff／Lilia Chen May Wither CC0 牌面原始檔及 `scripts/fetch_assets.sh`。

> Tiles: original artwork (Mahjong-fishing). Glyph font: Zhi Mang Xing, SIL OFL 1.1.

## 海底背景

- `assets/bg/underwater.jpg`（3840×1000）由本專案以 canvas 程式自行繪畫（`tools/render-sea.html`，1.4.215 起，1.4.216 改版），不再使用外部相片；隨本專案授權發佈。
- 內容：香港近岸混濁海水（翡翠綠至橄欖綠漸變、泥沙雲、微弱光柱、懸浮微粒、泥濘海床），不加任何裝飾。

## 背景音樂

五段 CC0 中國風器樂（保障商業使用、無需署名；仍列出來源以茲感謝）：

| 曲名 | 作者 | 來源 | 授權 |
| --- | --- | --- | --- |
| A ride through chinese valley（二胡、古箏、揚琴） | neolein | [Freesound #573972](https://freesound.org/s/573972/) | CC0 1.0 |
| blossom valley in paradise（揚琴、古箏） | neolein | [Freesound #521367](https://freesound.org/s/521367/) | CC0 1.0 |
| Ghuzheng Fantasie（古箏、氛圍音響） | neolein | [Freesound #541306](https://freesound.org/s/541306/) | CC0 1.0 |
| guzheng solo（古箏獨奏） | neolein | [Freesound #472707](https://freesound.org/s/472707/) | CC0 1.0 |
| Erhu Melodic Loop（二胡，80 BPM） | Ehved | [Freesound #565196](https://freesound.org/s/565196/) | CC0 1.0 |

- 授權條款：[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)。
- 處理方式：下載 Freesound 的 HQ MP3 預覽檔，原檔放置在 `assets/audio/`，由 `js/audio.js` 隨機播放；每首播完後切換到不同曲目。

## 打牌音效

- 來源：**由專案擁有者提供**的錄音檔 `assets/audio/faster_mahjong_playing.m4a`（AAC-LC、約 1.01 秒），原檔逐位元沿用，未經任何合成、剪接或替換。
- 授權：由專案擁有者提供並授權用於本遊戲。
- 處理方式：遊戲直接播放上述 m4a 原檔；按鈕點擊音仍由 WebAudio 合成。舊的 `mahjong_playing.m4a`、`mahjong-tile-thud.wav` 與 `mahjong-tile-strike.mp3` 保留作歷史素材，但遊戲不再引用。

## 次要規則參考

- 花牌、正花、一檯花、花糊與大花糊的番數及風位對應，參考[維基百科「香港麻雀番牌列表」](https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)。
- 天胡的定義（開局補花後立即自摸、13 番例牌、不另計自摸／門前清）參考[維基百科「香港麻雀胡牌列表」](https://zh.wikipedia.org/zh-hant/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)。

## 字型

- [Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC)，透過 Google Fonts 載入，SIL Open Font License 1.1。
- 牌面漢字：[志莽行書（Zhi Mang Xing）](https://fonts.google.com/specimen/Zhi+Mang+Xing)，SIL Open Font License 1.1，只用於烘焙牌面 PNG。
- 若無法連線，會退回系統字型（PingFang TC / Microsoft JhengHei / system-ui）。

## 遊戲內標示

背景、牌面與音樂的授權文字及連結都顯示於遊戲的「資料來源」面板，可由右下角連結開啟。

完整字串：

```
Background & sea: original artwork. Tiles: original artwork, glyph font Zhi Mang Xing (SIL OFL 1.1). Music: neolein / f-r-a-g-i-l-e / Ehved, CC0, via Freesound. SFX: original low-frequency tile thud, CC0.
```
- 主選單招財貓與 favicon：`assets/icons/maneki-neko-gemini.png`，由 Gemini 於 2026-11-26 生成，提示關鍵字為卡通招財貓持釣竿與發牌、繁體「招福」，透明背景；棋牌 PNG 未改動。
- 示範用貓咪釣魚船與魚竿：`assets/icons/cat-on-boat.png`、`assets/icons/fishing-rod.png`，由 Gemini 於 2026-11-26 生成，透明背景；角色與竿分層，魚線與鉤子仍由程式繪製。
- 十二隻角色透明 PNG（`assets/characters/`）由 Gemini 於 2026-11-27 生成；招財貓寶船亦為同一批新設計。牌圖 PNG 未改動。
- 麻雀百搭牌：`assets/tiles/wildcard.png`，1.4.220 起以本專案原創空白牌面加上麻雀角色圖合成（由 `scripts/bake_tiles.py` 產生）。
