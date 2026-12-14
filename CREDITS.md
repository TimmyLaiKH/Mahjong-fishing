# 素材來源與授權

## 規則來源

- 番數名稱與番數以[香港麻雀協會《香港麻雀總例》](https://www.hkmahjong.org/rules)為唯一依據；中文全文可參考[《香港麻雀總例》Google Doc](https://docs.google.com/document/d/1TgdYpE_5Qiht_lBco3BqN_ijZJDRWugwzRzv946raq0/edit?usp=sharing)。此處不複製全文。
- `花么九` 沿用本遊戲既有名稱，在總例稱「花么」並計 4 番；`七對子`、`人胡`、`綠一色`、`藍一色` 為本遊戲保留的自訂牌型，不屬總例番種。
- 花牌、正花、一檯花、花糊與大花糊的番數及風位對應，參考[維基百科「香港麻雀番牌列表」](https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)。
- 天胡的定義（開局補花後立即自摸、13 番例牌、不另計自摸／門前清）參考[維基百科「香港麻雀胡牌列表」](https://zh.wikipedia.org/zh-hant/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)。
- 維基百科與[麻將百科「香港麻將」](https://mahjongwiki.miraheze.org/wiki/%E9%A6%99%E6%B8%AF%E9%BA%BB%E5%B0%87)僅作次要背景參考，不取代總例。

## 牌面圖片

- 全部 43 張牌（34 張數字／字牌、8 張花牌、1 張牌背）、42 張王牌變體及百搭牌均為本專案原創繪畫，隨本專案授權發佈。
- 繪製工具：`tools/render-tiles.html` 以 canvas 路徑繪畫每張牌面，風格為手繪墨線塗鴉（輕微手繪線條、顏色略為錯位套印）：萬子藏青手寫數字配紅「萬」、筒子藍綠紅漩渦銅錢、索子分節竹枝、一索為孔雀開屏、一筒為大銅錢、白板手繪藍框；花牌為春桃花燕子、夏雨中荷花、秋楓葉、冬雪松、梅、蘭、菊、竹；牌背為翡翠綠青海波紋。原圖以 240×320 存放於 `assets/tiles/raw/original/`。
- 牌面所有漢字及數字（萬子數字、萬、東南西北、中、發、花牌字、1–4）都是在 `tools/render-tiles.html` 的 `STROKES` 以毛筆筆劃親手繪畫的半草書字形，不使用任何字型。
- 處理方式：`python3 scripts/bake_tiles.py`（或 `scripts/process_assets.py`）把原圖縮放為 120×160，再由 `scripts/restyle_tiles.py` 烘焙綠／灰兩層平滑邊與圓角，輸出 120×181 RGBA 的 `assets/tiles/faces/*.png`。
- 王牌徽章：`assets/tiles/raw/king-badge.png`，由 `scripts/make_king_badge.py` 從青龍角色圖截取整個龍面置中製作。
- 麻雀百搭牌：`assets/tiles/wildcard.png`，以空白牌面加上麻雀角色圖 `assets/characters/sparrow.png` 合成（由 `scripts/bake_tiles.py` 產生）。

## 角色與圖示

- 所有角色（`assets/characters/` 的十二隻角色透明 PNG，包括招財貓寶船）均由 AI 模型生成。
- 示範用貓咪釣魚船與魚竿：`assets/icons/cat-on-boat.png`、`assets/icons/fishing-rod.png`，由 AI 模型（Gemini）生成，透明背景；角色與竿分層，魚線與鉤子由程式繪製。

## 背景圖

- 海底背景 `assets/bg/underwater.jpg`（3840×1000）由本專案以 canvas 程式繪畫（`tools/render-sea.html`），內容為香港近岸混濁海水（翡翠綠至橄欖綠漸變、泥沙雲、微弱光柱、懸浮微粒、泥濘海床）。
- 選單背景 `assets/bg/menu-{e,s,w,n}.jpg` 由 `tools/render-menu-bg.html` 把遊戲內四個門風場景（`js/scenery.js`）繪成靜態圖。
- 以上均隨本專案授權發佈。

## 背景音樂

四首風格各異的原創輕鬆樂曲，旋律、和聲及編曲均為本專案所作，所有樂器（古箏、洞簫、電鋼琴、鋼片琴、顫音琴、尼龍弦結他、低音、合成長音、刷鼓及環境聲）都以 numpy 加法／FM 合成，不使用任何取樣或第三方錄音：

| 曲名 | 風格 | 檔案 |
| --- | --- | --- |
| 茶樓早晨 | 中國傳統古樂，60 BPM，D 宮五聲調式；古箏刮奏及按音滑音，配氣聲洞簫 | `assets/audio/bgm-teahouse.mp3` |
| 維港夜色 | 低保真爵士嘻哈，80 BPM 搖擺節奏，F 大調；電鋼琴九和弦、低音、刷鼓、黑膠底噪，鋼片琴旋律 | `assets/audio/bgm-harbour.mp3` |
| 漁港晨曦 | 氛圍音樂，無節拍；緩慢合成長音、低音持續音、零星鋼片琴及海浪聲 | `assets/audio/bgm-village.mp3` |
| 南丫島午後 | 巴薩諾瓦，108 BPM，G 大調；尼龍弦結他、低音提琴、顫音琴旋律、刷鼓 | `assets/audio/bgm-lamma.mp3` |

- 生成方式：`python3 scripts/compose_music.py [teahouse|harbour|village|lamma]`（需要 numpy 及 `pip install lameenc`），輸出 112 kbps 立體聲 MP3。
- 由 `js/audio.js` 隨機播放；每首播完後切換到不同曲目。

## 打牌音效

- 本專案原創合成音效 `assets/audio/tile-slap.wav`（0.32 秒、44.1 kHz 單聲道），由 `scripts/compose_tile_sfx.py` 以 numpy 合成，不含任何錄音取樣。
- 設計參考：專案擁有者提供的一段麻雀 ASMR 打牌片段，只用來量度聲音特徵（清脆接觸聲、約 290／328／403 Hz 的木質共鳴、62 毫秒後牌身平放的第二下輕響），沒有使用該片段的任何音訊。
- 按鈕點擊音由 WebAudio 即時合成。

## 字型

- 介面文字使用 [Noto Sans TC](https://fonts.google.com/noto/specimen/Noto+Sans+TC)，透過 Google Fonts 載入，SIL Open Font License 1.1；無法連線時退回系統字型（PingFang TC／Microsoft JhengHei／system-ui）。

## 遊戲內標示

以上來源的摘要顯示於遊戲的「資料來源」面板，可由主選單的「資料來源」連結開啟。
