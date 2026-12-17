## 1.4.253

- 胡牌廣東話語音唔再讀開頭「胡牌」兩個字，直接讀「勝方名、番種、共幾番」。
- 測試：hkma-ui 新增 1.4.253 測試。

## 1.4.252

- 胡牌廣東話語音改為等胡牌動畫播完（或撳略過）、結算畫面出現之後先讀，唔再同胡牌音效撞埋一齊。
- 測試：`browser-win-fx` 加語音時序檢查；hkma-ui 新增 1.4.252 測試。

## 1.4.251

- 新增 12 個角色專屬胡牌音效，跟胡牌動畫同步播放：金章砸落、印章蓋落，再接每個角色自己一段（金幣叮噹、蜂鳴斬擊、大鑼煙花、上行音階、粵劇鑼鼓、戰鼓號角、冰晶鈴、鳳鳴、彩虹滑音、雀鳴、開幕鼓、金幣滾動）。
- 全部用 Web Audio 即時合成，冇用錄音或音效檔；跟「音效」開關同主音量，播放期間背景音樂自動降低，撳略過即淡出。
- 測試：新增 `tests/browser-win-sfx.test.html`；`browser-win-fx`、hkma-ui 補充音效測試。

## 1.4.250

- 胡牌動畫口號換成：招財進寶、蜂芒畢露、龍顏大悅、鹿路亨通、齊天大勝、熊霸天下、企定定贏、涅槃重生、豬事順利、雀躍萬分、粉墨登場、財玄滾滾。
- 按口號重新設計動畫：蜜蜂金色鋒芒斬擊、青龍煙花、長頸鹿金色大道、猴子緊箍、熊貓皇冠、企鵝冰台座企定、朱雀灰燼重生、小豬彩虹、麻雀彈跳、墨魚舞台布幕拉開加墨點粉撲、玄武金幣滾滾。
- 測試：hkma-ui 新增 1.4.250 測試；`browser-win-fx` 更新口號斷言。

## 1.4.249

- 新增角色胡牌動畫：任何人胡牌時，先播約 3.6 秒全螢幕動畫（撳一下可略過）再顯示結算畫面。光芒、角色金章砸落、震波、「胡／自摸」紅印章、口號彩帶同番數、胡牌手牌逐張翻出。
- 12 個角色各有主題：招財進寶（招財貓）、百花齊放（蜜蜂）、青龍出海（青龍）、高瞻遠矚（長頸鹿）、大鬧天宮（猴子）、竹報平安（熊貓）、冰封千里（企鵝）、浴火重生（朱雀）、金豬滿屋（小豬）、雀神降臨（麻雀）、翻江倒海（墨魚）、玄武鎮海（玄武），各有專屬粒子同標誌道具。
- 測試：新增 `tests/browser-win-fx.test.html`（31 項）；hkma-ui 新增 1.4.249 測試。

## 1.4.248

- 長頸鹿偷看卡加「收起／展開」掣：收起後只剩頭像、名稱同倒數時間條，唔再擋住自己手牌；對手手牌更新時保持收起，下一次偷看預設展開。
- 四個主動技能加發動動畫：墨魚潑墨（墨滴濺開）、長頸鹿偷看（放大鏡掃視）、猴子偷錢（金幣飛入）、企鵝冰凍（冰晶同雪花）。自己發動喺海面中間大型播放，其他人發動喺頂部細橫額顯示；唔會阻擋點擊，減少動態設定下只淡入淡出。
- 測試：新增 `tests/browser-peek-fold-cast.test.html`（30 項）；hkma-ui 新增 1.4.248 測試。

## 1.4.247

- 西風場景：昂坪360 纜車條纜以前喺大佛右邊半空斷開，而家喺山上加咗昂坪站（白牆紅瓦、窗、纜車出入口），條纜由車站開出，纜車由出入口駛出。
- 測試：hkma-ui 新增 1.4.247 測試。

## 1.4.246

- 修正 bug：聯機客人鉤到羅盤／墨筆收線後即刻再拋竿，選擇框唔會開、效果消失——而家通知會保留，竿返到手就自動彈出；墨筆換牌後手牌自動排序（玩家同 AI）；船貼畫面邊時掛住嘅魚鈎唔會再擺出畫面；`browser-hook-return` 測試唔再偶發失敗。
- 魚絲改短：`AIM_STRING_LEN` 96 → 86 px（擺幅約 ±50°），拋竿角度保持 ±88°。
- 長頸鹿偷看卡新設計：角色頭像、門風、倒數時間條、手牌張數、副露分組，深翠綠金邊卡片；目標選擇框加頭像金圈同門風標籤。
- 測試：新增 `tests/browser-item-race.test.html`（8 項）；hkma-ui 新增 1.4.246 測試；`browser-hook-return` 增至 23 項（86 px、±50°、鈎唔出界）。

## 1.4.245

- 擺動角度加大，夾得到左上角／右上角嘅牌：拋竿最大角度 `MAX_SWING_ANGLE`／`AIM_SWING_AMPLITUDE` ±85° → ±88°。闊屏時海面世界約 2870 px 闊，以前 85° 拋去最遠嗰邊會沉約 230 px（到邊時 y≈423），低過最頂排牌可夾範圍（y ≤ 398），所以遠處上角夾唔到；88° 只沉約 95 px（1366×768 實測到左邊 y = 284），兩個上角都夾到。可見魚絲 `AIM_STRING_LEN` 88 → 96 px，擺幅約 ±51° → ±55°，盡頭仍貼水面、長度固定。
- 測試：hkma-ui 新增 1.4.245 測試（並更新 1.4.239／1.4.242／1.4.244 嘅數值）；`browser-hook-return` 增至 22 項（96 px、±55°、±88°、最盡角度拋竿去到兩邊盡頭仍夾到最頂排牌）。
- 驗證：Node 及瀏覽器測試全部通過；兩個獨立瀏覽器經 PeerJS 真實聯機（房主＋客人）開局、對打、道具（利是／中國結）兩邊金額同旗標一致，無 JavaScript 錯誤。

## 1.4.244

- 魚鈎擺得闊啲：`AIM_STRING_LEN` 80 → 88、`HOOK_WATER_MARGIN` 5 → 0，魚絲擺幅約 ±41° → ±51°；盡頭鈎啱啱貼水面（y = 190），唔會高過水面，長度仍然固定。船漂到畫面邊時，邊界限制唔再拉短掛住嘅魚絲。
- 道具要收回先生效：以前鉤到道具即刻生效同顯示「你拾得…」；而家同牌一樣，要等鈎收返到竿頭先生效及顯示拾得訊息（鉤到時狀態列仍顯示「釣到…！」）。自己：`finishReel()` 先 `applyItemPickup()`；AI：`finishAiReel()`（羅盤嘅風牌即時當釣到嘅牌處理）；聯機客人：收回後送 `itemReeled` 畀房主，房主核對 `game.reelingItems` 先套用，只套用一次。
- 測試：hkma-ui 新增 1.4.244 測試；`browser-item-drop` 增至 32 項（鉤到時未生效、收回先生效、AI 亦然）；`browser-hook-return` 增至 21 項（88 px、±51°）。
- 驗證：Node 及瀏覽器測試全部通過；實際遊戲循環確認鉤到中國結時未生效、收回後先顯示「你拾得中國結！」。

## 1.4.243

- 魚絲縮短：用戶話 1.4.242 嘅 135 px 魚絲太長。`AIM_STRING_LEN` 135 → 80（即舊瞄準預覽線長），`HOOK_WATER_MARGIN` 10 → 5，令短魚絲兩邊盡頭仍有約 ±41° 擺幅、鈎仍喺水面下 ≥5 px（y ≥ 195）。長度仍然固定，拋竿方向仍係 ±85°。
- 測試：`browser-hook-return` 改為檢查 80 px；「盡頭唔停」門檻改為平均速度 1/4（短魚絲每秒移動較少 px）。hkma-ui 新增 1.4.243 測試。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.242

- 魚絲擺動時長度固定：1.4.241 鈎以竿頭正下方水面為圓心擺動，但魚絲由竿頭（水面上 55 px）畫出，所以中間約 135 px、兩邊只有約 93 px，睇落中間長兩邊短。現在未放線時魚鈎掛喺一條固定 135 px（`AIM_STRING_LEN`）嘅魚絲上，以竿頭為圓心擺動（`hookStartFor()`）；±85° 瞄準角對應魚絲最闊約 ±61°，令兩邊盡頭鈎仍喺水面下 ≥10 px（`HOOK_WATER_MARGIN`）。拋竿由掛鈎位置沿完整 ±85° 瞄準方向放線，側邊覆蓋不變。
- 新增 `game.hookAim`：瞄準時 = 擺動角、放線時 = 拋竿角、等待（例如出牌）時以 `HOOK_SETTLE_RATE` 慢慢回到垂直；恢復擺動時 `resetAimSwing()` 由鈎現時角度隨機向左或向右繼續（唔會彈位）。`drawRod()` 直接畫遊戲判定位置；移除 `AIM_PREVIEW_LEN`／`aimPreviewLen`／`rodPivotFor()`。
- 測試：hkma-ui 新增 1.4.242 測試並更新舊 regex；`browser-hook-return` 增至 20 項（每格魚絲長度 135±1 px、±85° 每個角度長度一樣、盡頭仍喺水下、由現時角度繼續擺）。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.241

- 修正 1.4.240 的副作用：瞄準時魚鈎可以擺到水面以上，收線後鈎停在右邊竿頭半空。現在魚鈎以「竿頭正下方的水面」為擺動及拋竿中心（`rodPivotFor()`），釣線仍由竿頭畫出：任何角度／線長都不會高過水面；收回後停在竿頭正下方水面（中間）；擺動沿水下圓弧前進，兩邊盡頭不會停（每邊慢過 25 px/s 只有 0.08 秒）。移除 1.4.240 的 `HOOK_SINK_LEN` 過渡。
- 測試：hkma-ui 新增 1.4.241 測試；`browser-hook-return` 增至 17 項（任何角度／長度不高過水面、收回停在水面）。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.240

- 瞄準魚鈎去到左右盡頭唔再停低：1.4.239 起瞄準預覽沿用遊戲判定的「水面下限」，擺到約 47° 以外時鈎被壓在水面，只能慢慢移動約 20 px，每邊約 0.8 秒看似停住。現在線長在 `AIM_PREVIEW_LEN`（80）以內時魚鈎由竿頭自由擺動；拋竿超過 80 後在 `HOOK_SINK_LEN`（70）內逐漸落到水面，所以闊角度拋竿仍會貼水面前進。轉向亦更快（`AIM_SWING_SHARPNESS` 0.97 → 0.99，週期約 5.9 秒）。每邊慢過 25 px/s 的時間：0.78 秒 → 0.08 秒。
- 長頸鹿偷看測試頁：2b 步驟用只有 `{ hand }` 的假 AI state，`renderGhostRods()` 畫對手魚竿時讀 `state.rod.angle` 出錯；改用 `Object.assign(mf.createAiState(1), { hand })`，console 不再報錯。
- 測試：hkma-ui 新增 1.4.240 測試；`browser-hook-return` 增至 16 項（盡頭不停、闊角度拋竿貼水面）。
- 驗證：Node 及瀏覽器測試全部通過，giraffe-peek 無 console 錯誤。

## 1.4.239

- 瞄準擺動：每次回到「可以拋竿」（收線後、出牌後、新一局）時，魚鈎由正中間開始，隨機向左或向右擺（`resetAimSwing()`，在 `setState()` 進入 `AWAIT_CAST` 時呼叫）。
- 兩邊盡頭停留時間縮短：擺動由正弦改為圓角三角波 `asin(0.97·sin θ)/asin(0.97)`，在盡頭 5% 範圍內的時間由約 0.76 秒減至約 0.38 秒；中間速度大致不變（1.17 → 1.06 rad/s），一個來回約 6.2 秒（原 7.5 秒）。
- 擺幅由 ±80° 加大至 ±85°（與 `MAX_SWING_ANGLE` 一致），可以釣到更側邊的牌。
- 測試：hkma-ui 新增 1.4.239 測試並更新兩條舊正弦 regex；`tests/browser-hook-return.test.html` 增至 14 項（中間開始、隨機方向、預覽線由 0 開始、±85°、盡頭停留 < 0.5 秒、順滑），逐格移動檢查改為按幀時間計算，避免 headless 掉幀誤報。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.238

- 修正魚鈎收回後「永遠停喺左手邊，等陣再彈返右手邊」：遊戲判定用的竿頭是 `baseX ± sin(角度)·ROD_LENGTH`（約在畫面竿頭左邊 80–250 px），但瞄準擺動是由畫面上的竿頭畫出，所以收線後鈎停在左邊，到下一次可以拋竿時就跳回右邊。擺動時鐘本身在拋竿期間是凍結的，並非背景仍在擺動。
- 新增 `rodTipFor(seat)`（與 `drawRod()`／`drawGhostRod()` 同一條公式）；`hookPositionFor()` 及 `maxHookLength()` 改由畫面竿頭起計，瞄準預覽亦改用 `hookPositionFor()`，拋竿時 `hookLen` 由目前預覽長度開始。結果：收回後停在竿頭正下方的水面，等待出牌時不動，可以拋竿時由同一位置、同一角度繼續擺動。對手／AI 的魚鈎同樣受惠。
- 測試：hkma-ui 新增「1.4.238 魚鈎收回後在停低位置繼續擺動」；新增瀏覽器回歸頁 `tests/browser-hook-return.test.html`（逐格記錄魚鈎位置，8 項）。另修正 1.4.237 遺留的 1.4.236 資料來源測試（切片包含 `<section>` 屬性而失敗）。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.237

- 遊戲內「資料來源」：番數規則改為「自訂牌型參考維基百科「香港麻雀番牌列表」及麻將百科「香港麻將」」；打牌音效簡化為「本專案原創，由程式合成。」；「詳見 CREDITS.md」改為 GitHub 連結。
- `CREDITS.md` 刪去打牌音效的設計參考說明。
- `HANDOFF.md` 刪去兩台裝置 PeerJS 實測的待辦項目。
- `AGENTS.md` 大幅重寫：按主題整理現行規則、資產流程、測試約束及驗證步驟，刪除過時及版本歷史內容。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.236

- 企鵝技能：進入選牌冰凍模式後，再按一次技能按鈕即可取消，返回釣魚（不扣冷卻）；選牌期間技能按鈕發出冰藍光圈。提示改為「點擊一張牌/道具來冰凍」。
- 玩法說明的企鵝技能改為「冰凍一張牌/道具 8 秒，只有施術企鵝能鉤」。
- 修正主選單「玩法說明」及「設定」按鈕滑鼠移上時文字消失（白字白底），現與其他按鈕一樣變為翡翠綠底白字。
- `CREDITS.md` 及遊戲內「資料來源」面板整理為全中文，只描述現有素材；次要規則參考併入「規則來源」；註明所有角色由 AI 模型生成。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.235

- 王牌角落的龍紋徽章重做：由 `scripts/make_king_badge.py` 從青龍角色圖截取整個龍面（眼、紅鼻、張開的嘴、角根）置中放入金邊圓章，龍面不再被裁走；重新烘焙 42 張王牌牌面（`TILE_ASSET_VERSION` 19）。
- 移除未被遊戲使用的素材（仍保留在 git 歷史）：`faster_mahjong_playing.m4a`、`mahjong_playing.m4a`、`mahjong-tile-strike.mp3`、`mahjong-tile-thud.wav`、`icons/king-dragon.png`、`icons/maneki-neko-gemini.png`。`assets/tiles/raw/` 的牌面原圖及徽章是烘焙腳本的輸入，保留。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.234

- 打牌音效換成全新原創合成聲 `tile-slap.wav`，按用戶提供的麻雀 ASMR 片段（3:15–3:17）調校：先有清脆的牌邊接觸聲及布面沙沙聲，接著是約 330 Hz 的木質共鳴，62 毫秒後再有一下較輕的「平放」聲，約 150 毫秒內收聲。
- 與參考片段比較：響度曲線（20／40／62／150 毫秒時 −6.5／−13.4／−8.4／−31 dB，參考為 −6.7／−12.6／−8.6／−33 dB）及頻譜重心（338 Hz 對 355 Hz）都很接近；不使用片段中任何音訊。
- 新音效開頭沒有靜音，打牌即時發聲（舊錄音開頭約有 0.34 秒空白）。
- 新增 `scripts/compose_tile_sfx.py` 生成音效。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.233

- 背景音樂由三首改為四首，風格、樂器及旋律完全不同（用戶反映三首太相似），全部輕鬆悠閒：
  - 茶樓早晨：中國傳統古樂（60 BPM），古箏刮奏、按音滑音及揉弦，配氣聲洞簫。
  - 維港夜色：Lo-fi 爵士嘻哈（80 BPM 搖擺），電鋼琴九和弦、低音、輕柔刷鼓及黑膠底噪，B 段鋼片琴旋律。
  - 漁港晨曦：無節拍氛圍音樂，緩慢合成長音、低音持續音、零星鋼片琴及海浪聲。
  - 南丫島午後（新曲）：巴薩諾瓦（108 BPM），尼龍弦結他、低音提琴、顫音琴旋律及刷鼓。
- 量度：頻譜重心約 350／220／220／260 Hz，3 kHz 以上能量低於 0.02%；無爆音、樂曲中段無斷層。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.232

- 背景音樂改得更輕鬆柔和（用戶反映太尖、太提神）：
  - 速度放慢：茶樓早晨 112 → 80 BPM、維港夜色 76 → 64 BPM、漁港晨曦 84 → 66 BPM。
  - 茶樓早晨改用低一個八度的二胡（不用高胡），揚琴不再輪音；漁港晨曦的笛子降低一個八度。
  - 移除所有木魚、梆子、鑼、鈸、敲邊及沙鈴，維港夜色只留每小節一下輕柔低鼓。
  - 撥弦樂器起音放軟、泛音限制在 4.5 kHz 以下；電鋼琴去掉鐘聲泛音；整體加暖色低通、加長殘響、音量調低、淡入加長至 2.5 秒。
- 量度：頻譜重心由約 1300／330／800 Hz 降至約 500／280／490 Hz；3 kHz 以上能量降至 0.1% 以下。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.231

- 背景音樂換成三首原創港式樂曲，旋律及編曲均為本專案所作，所有樂器以程式合成（不用取樣）：
  - 茶樓早晨：廣東音樂小調（2/4、112 BPM），揚琴領奏，高胡第二遍加入，秦琴、木魚、梆子伴奏，開場有鑼。
  - 維港夜色：粵語流行抒情曲（76 BPM），二胡旋律配電鋼琴、低音及輕鼓。
  - 漁港晨曦：漁村清晨（84 BPM），笛子旋律配古箏琶音及海浪聲。
- 新增 `scripts/compose_music.py`（numpy 加法／FM 合成，經 lameenc 輸出 112 kbps MP3）；移除五段 Freesound CC0 器樂及相關署名。
- 驗證：Node 及瀏覽器測試全部通過；頻譜圖檢查無爆音、無斷層。

## 1.4.230

- 修正：完局畫面及本局信息的「莊」字標錯人。結算後莊家已輪到下一位，但畫面仍顯示剛完結一局的門風，令「莊」出現在南家身上，好像同一人連莊。現在「莊」一律標在畫面所示門風為東的玩家。
- 修正：莊家門風永遠是東。以往莊家會跟隨圈風（例如南風圈時莊家門風變成南），不符合香港麻雀規則；`seatZeroWind()` 改為令莊家永遠坐東，天胡判斷改用莊家座位。
- 新增測試：hkma-ui「1.4.230 莊家永遠是東」。
- 驗證：Node 及瀏覽器測試全部通過；瀏覽器實測閒家食糊後，完局榜上「莊」仍在東家，下一局由下家坐東做莊。

## 1.4.229

- 八索：中間斜放竹枝與兩旁直立竹枝相接處改為收在直竹後面（先畫斜竹，再畫直竹），不再露出斜竹的末端。
- `TILE_ASSET_VERSION` 17 → 18。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.228

- 八索每排改為一個相連的竹節整體：兩旁直立竹枝與中間尖頂／V 底共用同一條外框及關節（新增 `bambooUnit()`，先畫全部外框再填色，接口融合），不再像四枝獨立竹子拼成。
- `TILE_ASSET_VERSION` 16 → 17。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.227

- 八索按傳統牌面重畫：兩旁直立竹枝，中間兩枝較短竹斜放並與兩旁相接，上排呈尖頂、下排呈 V 底，整體成兩個相連的「W」字形，不再像「I V I」。
- 一索孔雀改為「孔雀開屏」：尾羽向上展開成扇形，外圈及內圈眼斑，孔雀正面站在竹枝上。
- `TILE_ASSET_VERSION` 15 → 16。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.226

- 一索孔雀移除右上角紅色「一」字印章。
- 八索改回傳統排法：上排「W」、下排「M」，中間兩枝竹斜放相交；其餘竹枝保持直立整齊。
- `TILE_ASSET_VERSION` 14 → 15。

## 1.4.225

- 一索改為經典麻雀孔雀：藍色身軀、綠翼、頭冠三羽，長尾羽呈扇形向右下展開，每根尾羽末端有金綠藍「眼斑」，站在竹枝上。
- 夏（花牌）加入夏雨：斜落雨絲及池面漣漪。
- 萬子「四至九」字筆劃加粗（`glyph()` 新增 `bold` 選項），與「一二三」視覺粗細一致。
- `TILE_ASSET_VERSION` 13 → 14。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.224

- 牌面字筆劃調幼（基本筆闊 16.5 → 14，密字按 `WEIGHT` 再收窄），避免「萬、發、南」等字筆劃黏在一起；粗幼仍保持一致。
- 索子竹枝改為整齊直立：取消隨機傾斜及彎曲；八索改為 4×2 直排。
- `TILE_ASSET_VERSION` 12 → 13。
- 驗證：Node 及瀏覽器測試全部通過。

## 1.4.223

- 牌面字改為端正直立：橫畫拉平、直畫拉直，移除整體向右傾的斜切。
- 字的筆劃加粗並統一粗幼：毛筆粗幼變化收窄、出鋒不再過幼，整體更醒目。
- 一筒取消錦鯉，改為大銅錢：綠色外圈白點、紅色中圈、八顆藍色花瓣圍住綠色圓心。
- `TILE_ASSET_VERSION` 11 → 12。
- 驗證：Node 及瀏覽器測試全部通過；手牌大小檢查清楚可辨。

## 1.4.222

- 牌面不再使用任何字型：萬子數字（一至九）、萬、東南西北、中、發、八張花牌字及 1–4 全部改為本專案親手繪畫的半草書毛筆字（筆劃資料存於 `tools/render-tiles.html` 的 `STROKES`）。字形帶毛筆的粗幼變化、入筆按壓及出鋒，略向右傾，但保留繁體字每一筆，玩家一眼就認得是哪張牌。
- 整體畫風收斂：線條抖動減半、移除字牌旁的墨點、錯位套印的色影減淡、字不再隨機傾斜。
- 移除 Google Fonts 字型連結；資料來源面板、CREDITS、README 更新為「牌面漢字親手繪畫，不使用字型」。
- `TILE_ASSET_VERSION` 10 → 11。
- 驗證：Node 及瀏覽器測試全部通過；縮細至手牌大小檢查每張牌均清楚可辨。

## 1.4.221

- 牌面字體改為行草毛筆字型志莽行書（Zhi Mang Xing，SIL OFL 1.1），取代較正規的霞鶩文楷；字型缺少的繁體「萬、東、發、蘭」以同一字型部件組合（艹＋禺、柬＋中橫、癶＋弓＋殳、艹＋门＋柬），不使用簡體。
- 全套牌面改為活潑的手繪塗鴉風格：墨線微微抖動、顏色略為錯位套印、毛筆筆觸；每張牌以牌號作隨機種子，重繪結果一致。
  - 萬子：藏青毛筆數字略為傾斜，配紅色毛筆「萬」。
  - 筒子：藍綠紅漩渦銅錢（似波板糖）；一筒為錦鯉銅錢加水泡。
  - 索子：分節竹枝，節位微脹；一索為圓滾滾的米埔翠鳥啣小魚。
  - 字牌：大號毛筆字加墨點；白板為手繪藍色雙框。
  - 花牌：桃花燕子、荷花、楓葉、雪松、梅、蘭、菊、竹全部以墨線塗鴉重畫，左上手繪印章字、右上毛筆數字。
  - 牌背：翡翠綠加手繪浪花紋及金色手繪內框。
- `TILE_ASSET_VERSION` 9 → 10；CREDITS、資料來源面板、README 更新字型資料。
- 驗證：見下方測試結果（Node 及瀏覽器測試全部通過）。

## 1.4.220

- 全套麻雀牌重新設計，全部由本專案原創繪畫（`tools/render-tiles.html`），不再使用外部牌面素材：
  - 萬子：藏青色漢字數字（一至九，五作「伍」）配紅色「萬」。
  - 筒子：藍、綠、紅三色銅錢；一筒為大型蓮花紋章。
  - 索子：立體竹枝（五索中央、七索頂部、九索中列為紅色）；一索為米埔翠鳥站在蘆葦上啣小魚，配紅色印章。
  - 字牌：東南西北藏青、紅中、綠發；白板改為香港常見的藍色雙框。
  - 花牌：四季（綠）春桃花燕子、夏荷花、秋楓葉、冬雪松；四君子（紅）梅、蘭、菊、竹；左上印章字、右上數字。
  - 牌背：翡翠綠配淡青海波紋及金色內框。
  - 42 張王牌變體沿用本專案龍紋徽章；百搭牌改為空白牌面加麻雀角色。
- 牌面漢字字型：霞鶩文楷 TC（LXGW WenKai TC，SIL OFL 1.1），只烘焙入 PNG。
- 新增 `scripts/bake_tiles.py`；`scripts/process_assets.py` 改為其包裝；移除 `scripts/fetch_assets.sh`、FluffyStuff 及花牌原始檔；牌面原圖存於 `assets/tiles/raw/original/`（240×320）。
- `TILE_ASSET_VERSION` 8 → 9；資料來源面板、README 及 CREDITS 更新為原創素材（同時更正已過時的海底背景來源）。
- 驗證：Node 測試 abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0；瀏覽器測試 abilities-all 49/0、ai-discard 通過、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0；手機版遊戲畫面截圖檢查手牌、海中牌及花牌顯示正常。

## 1.4.219

- 東（破邊洲）：只保留一條萬宜水庫東壩及一塊破邊洲六角柱石（移除旁邊的柱狀岬角、糧船灣洲柱石島及散石），右方改為遠處朦朧山丘；東壩山坡末端改為自然斜落。
- 西（天壇大佛）：修正大佛臉部破損（Path2D 連續 `ellipse()` 之間被畫出多餘連線，形成橫過臉部的黑色楔形及由手到膝的斜線），並改為啞色古銅（暗啡帶少許銅綠），不再是閃亮金色。
- 胡／碰／上／槓宣告按鈕改為紅色（過 仍為灰藍）。
- 房間內的表情泡泡改為浮在該玩家列的中央，不再貼在最邊。
- 房間不再顯示或預設風位；每次由房間開始新一場時隨機抽莊，門風隨之隨機分配（單機 `resetMatch(setup)`；聯機主機於 `startMultiGame` 重抽 `dealerSeat`）。
- 主選單／房間／載入背景每次載入頁面時隨機選四個門風場景之一（`assets/bg/menu-{e,s,w,n}.jpg`，3200×560，由新工具 `tools/render-menu-bg.html` 輸出）；刪除 `harbour-morning.jpg`。
- 所有 `?v=` pin 升至 1.4.219。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器測試全部通過；320–1366 px 無水平溢出；390×844 soak 50 回合無錯誤；8 次重新載入背景隨機（s/n/w 皆出現），4 次開局門風有變化。

## 1.4.218

- 東（破邊洲）：場景鋪滿全闊——左邊加入萬宜水庫東壩（壩頂路、欄杆、路燈及數千件扭工字消波石），遠處加蚺蛇尖，破邊洲兩旁加六角柱石岬角及糧船灣洲小島，並有海蝕洞、苔蘚、藤壺潮間帶、全闊浪花及快艇。
- 南（維港）：海水改為深藍夜色（`drawWaterGlint` 新增 `height`，南場景先鋪深藍覆蓋整個水柱）；天際線改兩排，加中環中心、長江集團中心、合和中心、會展、半山樓群、山頂凌霄閣、山頂纜車紅色車廂、16 輻摩天輪、天星小輪、探射燈及天線燈；窗燈大部分烘焙入靜態層，只有約 12% 閃爍。
- 西（大嶼山）：天壇大佛重畫——三層祭壇欄杆、蓮花座花瓣、右手施無畏印、左手置膝、螺髮、肉髻、耳垂及袈裟摺紋；正面 268 級石階連平台、欄杆及牌坊；新增寶蓮寺金色重簷、昂坪 360 雙纜索及車廂、大東山山脈及登山徑；大澳棚屋加波紋鐵皮屋頂、門窗、晾衫及梯級。
- 飛機改為國泰航空塗裝：翡翠綠（#006564）尾翼配白色翹首書法翼標誌、機頭標誌及綠色字帶；飛機移到天空層，放大至可看清尾翼。
- 北（米埔）：對岸可見深圳灣天際線——平安國際金融中心（尖頂、鋼柱、航空燈）、華潤春筍及深圳灣大橋（斜塔、扇形斜拉索）；加基圍、泥灘、紅樹林、觀鳥屋與木橋、水閘小屋、鸕鶿、白鷺及琵鷺。
- 地標層以 `SZ = 1.6` 以水平線為中心放大，善用 1.4.216 降低水平線後的天空；雲、峰面陰影過渡、灌木紋理更細緻。
- 重新輸出選單背景 `assets/bg/harbour-morning.jpg`（3200×560）。
- 所有 `?v=` pin 升至 1.4.218。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器測試全部通過；320–1366 px 無水平溢出；390×844 soak 50 回合無錯誤；四個門風場景截圖無 page error。

## 1.4.217

- 玩法說明內表格表頭（牌型、說明、番數、範例、番數、倍率 V/B、出銃支付（單家）、自摸每家、自摸三家合計）由翡翠綠改為黑色。
- 所有 `?v=` pin 升至 1.4.217。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器檢查全部 9 個表頭計算顏色為 rgb(43, 33, 23)。

## 1.4.216

- 海底背景改為樸素的香港近岸海水：移除珊瑚、沉船、魚群、水母、鐵錨等所有裝飾，改為翡翠綠至橄欖綠的混濁海水、泥沙雲、微弱光柱、懸浮微粒與泥濘海床（`tools/render-sea.html` 重寫，輸出 3840×1000，約 95 KB）。
- 降低水平線：`WATER_TOP` 由 90 改為 190，`ROD_BASE_Y = WATER_TOP - ROD_LENGTH`，鉤子仍停在水面；海底圖只覆蓋水面至海床（WATER_TOP→WORLD_H），遮罩改為偏綠，令上方門風景色露出約一倍。
- 玩法說明及其他紙卡文字（標題、粗體、連結、未選分頁、房間提示、結算標題、偷看標籤等）改回黑色，只有按鈕與標籤保留翡翠綠；修正說明視窗頂部綠色標題遮住分頁列。
- 所有 `?v=` pin 升至 1.4.216（包括 CSS 內 `underwater.jpg?v=`）。
- 驗證：Node 測試 abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0；瀏覽器測試 abilities-all 49/0、ai-discard 通過、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0；320–1366px 無橫向溢出；手機 50 秒自動遊玩無卡頓。

## 1.4.215

- 海底背景改為自家繪畫：新增 `tools/render-sea.html`（純 canvas、固定亂數種子，可重現），輸出 3840×1200 的 `assets/bg/underwater.jpg`，取代 Wikimedia 相片（已刪除 `underwater.source.jpg`，`CREDITS.md` 同步更新）。內容：陽光光柱、扭曲焦散水紋、遠處礁石與沉沒紅帆船、水母、魚群、海洋雪；海床有立體明暗礁石、腦珊瑚、枝狀珊瑚、海扇、管海綿、海葵、海草、兩旁海帶、海星、海膽、貝殼、鐵錨與氣泡。中段保持平靜，令麻雀牌清晰；手機只見中間約 880px，所以珊瑚花園放在正中。
- 海底圖片網址加上 `?v=` pin（`game.js`、`style.css`、`theme.css`），確保瀏覽器載入新圖。
- 按鈕改為翡翠綠（`css/theme.css` 尾段 1.4.215）：「開始遊戲」改為實心翡翠綠 #1f7a4d 加金邊；主選單按鈕仍預設白色，hover／focus 轉綠（不再轉紅），文字改深綠；準備就緒、房間主／次按鈕、結算按鈕、碰／槓／食糊等吃牌按鈕、關閉掣、說明分頁、技能名稱牌、已選角色、自己一行、角色提示框、偷看面板等全部由紅改綠。紅色只保留在有意義的地方：輸錢數字、莊家標記、紅中牌。
- `tests/browser-abilities-all.test.html`：`#roomStart` 背景斷言由 rgb(198, 40, 40) 改為 rgb(31, 122, 77)。
- 所有 `?v=` pin 升至 1.4.215。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器 abilities-all 49/0（含新「房間開始遊戲為翡翠綠」）、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過；320／375／390／768／1073／1366px 無水平溢出；桌面及手機遊戲畫面截圖確認牌面清晰。

## 1.4.214

- 修復遊戲間中「凍結」：AI 玩家釣到 **羅盤** 或 **墨筆** 道具時，`applyItemPickup()` 錯把釣竿／手牌寫到 `abilityStateFor(seat)`（技能狀態，沒有 `rod`／`hand`），拋出 `TypeError: Cannot set properties of undefined (setting 'phase')`。因為這在 `gameLoop() → aiTick() → aiCheckCatch() → handleCatchRequest()` 路徑上，例外令 `requestAnimationFrame` 不再排程，整個畫面停住。現改用 AI 狀態 `game.aiStates[seat]`：羅盤令 AI 收竿取得風牌，墨筆隨機改變 AI 一隻手牌。
- 防護：`gameLoop()` 改為 try/catch 包住新的 `gameStep()`，無論任何一幀出錯都一定再排程下一幀；同一錯誤訊息只在 console 記錄一次，`diagnostic.loopErrors` 計數。
- `tests/hkma-ui.test.mjs` 新增回歸檢查（`applyItemPickup` 不可使用 `state.rod／state.hand／state.caught`；`gameLoop` 必須有 try 並在之後呼叫 `requestAnimationFrame`）。
- 所有 `?v=` pin 升至 1.4.214。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器 abilities-all 49/0、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過；單機自動對局 100 秒（1280×720 及 390×844）無例外、畫面持續更新；AI 逐一釣起 羅盤／墨筆／利是／穿櫃桶／中國結／玉珮 全部正常，流局結束正常。

## 1.4.213

- 背景立體化（`js/scenery.js`）：新增 `peakShade()`（山峰受光面／背光面明暗）、`extrude()`（建築物正面＋側面＋屋頂三面立體盒）、`ridge()` 改用 Path2D 並可加山腳霧化；新增 `reflection()`，把靜態快取層倒映在水線下（分帶淡出＋波紋偏移），各場景以 `reflect` 控制強度。
- 東：改為純破邊洲（移除西貢海鮮街、蟹招牌、魚排、街渡）：六角柱狀節理岩柱（稜面明暗、六角柱頂、節理線、草頂）、主海蝕柱居中、海蝕洞、海峽小石柱、左右兩邊岬角、遠島、會翻白的碎浪。
- 南：港島天際線、國金二期、中環廣場改為立體擠出；中銀大廈加側面；太平山山脊加明暗。
- 西：海鷗改為飛機（綠色機尾＋凝結尾，畫在山前，象徵西面機場）；新增 `under()` 掛鈎，水底有四條粉紅色中華白海豚游動，另有一條跳出水面；天壇大佛放大 1.4 倍（青銅漸層、衣褶、輪廓、暖色光環），268 級石階加闊並有級線及欄杆，山腳加牌坊；寶蓮寺移到左邊不再遮擋牌坊；大澳棚屋、昂坪360塔架立體化。
- 北：基圍蝦塘寮、觀鳥屋、深圳天際線立體化；紅樹林加陰影面。
- 主選單／房間／載入背景 `assets/bg/harbour-morning.jpg` 由新的破邊洲東景重新渲染。
- 所有 `?v=` pin 升至 1.4.213；`tests/hkma-ui.test.mjs` 版本正則同步更新。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器 abilities-all 49/0、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過；四個場景在 1700 及 793 世界寬度預覽無錯誤；320／375／390／768／1073／1366px 無水平溢出。

## 1.4.212

- 遊戲背景按玩家門風切換（`drawScenery`／`drawWaterGlint` 新增 `scene` 參數，`game.js` 傳入 `game.seatWind`，未有門風時用東）：
  - 東：破邊洲六角柱石海蝕柱、蚺蛇尖、西貢海鮮街（間條帆布篷、發光海鮮缸、會揮鉗的大紅蟹招牌）、魚排、街渡（早上）。
  - 南：維港夜景，港島天際線（國金二期、中銀大廈、中環廣場變色塔頂）、摩天輪、太平山頂凌霄閣與上落的山頂纜車、天星小輪、幻彩詠香江光束、星星月亮、水面霓虹倒影（晚上）。
  - 西：鳳凰山、昂坪天壇大佛、寶蓮寺、昂坪360水晶車廂、大澳棚屋與曬鹹魚架、跳出水面的中華白海豚（早上）。
  - 北：米埔自然保護區，紅樹林、蘆葦搖曳、基圍蝦塘寮、浮橋觀鳥屋、泥灘上的白鷺與黑臉琵鷺、人字形鷺鳥飛過、遠處深圳天際線（早上）。
- 主選單改為早上：背景換成 `assets/bg/harbour-morning.jpg`（東景靜態渲染），刪除 `harbour-dusk.jpg`；移除「福」字燈籠（刪除 `assets/ui/lantern.svg`）。
- 配色改為翡翠綠：主選單招牌卡由黑漆改為綠漆金框，牌面按鈕牌背改深綠；對話框標題帶、房間代碼牌匾、紙卡邊框由朱紅改為翡翠綠＋金。`#roomStart` 仍為 #c62828，主選單按鈕預設仍為白色，`#loading` 背景色仍為 #06384a。
- 所有 `?v=` pin 升至 1.4.212；`tests/hkma-ui.test.mjs` 版本正則同步更新。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器 abilities-all 49/0、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過；四個場景在 1700 及 793 世界寬度預覽無錯誤；320／375／390／768／1073／1366px 無水平溢出。

## 1.4.211

- 遊戲背景「黃昏海港」：新增 `js/scenery.js`（純 canvas、無遊戲狀態），取代 `game.js` 舊有的 `drawMountains／drawLand／drawHouse／drawBambooCluster／drawShore`。黃昏漸層天空、太陽光暈、飄雲與海鷗；左岸大澳棚屋配燈籠串、中間維港天際線（窗燈閃爍）、右岸寶塔山與竹林；紅帆船沿水平線來回；水面下加暖色反光。靜態層以離屏 canvas 快取（按寬度＋像素比例），每幀只畫動態部分。`WATER_TOP`／`WORLD_H` 不變。
- 主選單改為「黑漆金字招牌」：黑漆底、金色雙框與四角金角、金箔漸層標題、◆ 分隔副標題；按鈕改為象牙麻雀牌面（白色牌面＋翡翠綠牌背），hover 上浮轉紅、按下下沉；「單機遊戲」前加紅中牌。仍遵守「預設白色、hover／focus 才轉紅」。
- 主選單、加入房間、房間及載入畫面共用新背景 `assets/bg/harbour-dusk.jpg`（由 scenery.js 靜態渲染），頂部兩盞搖曳「福」字燈籠 `assets/ui/lantern.svg`（`prefers-reduced-motion` 時停止）。
- 紙卡對話框（房間、加入房間、設定、玩法說明、本局信息、載入）加朱漆金邊標題帶、金字標題、金色關閉掣；房間代碼改為黑漆金字牌匾；已選角色金色光環；玩家列加左側色條。`#roomStart` 維持 #c62828；`#loading` 背景色維持 #06384a（完全不透明）。1280×720 房間毋須捲動。
- 所有 `?v=` pin 升至 1.4.211（新增 `scenery.js` import pin）；`tests/hkma-ui.test.mjs` 版本正則同步更新。
- 驗證：Node 測試全部通過（abilities 20/0、custom-patterns 12/0、hkma-ui 15/0、items 11/0、net 2/0、payout-order 3/0、payout 14/0、rules 64/0）；瀏覽器 abilities-all 49/0（主題開／關）、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過；320／375／390／768／1073／1366px 無水平溢出、無 console 錯誤。

## 1.4.210

- HUD 按鈕對調：`#scoreBtn`（本局信息）移到左邊 `#game-options`（設定、玩法說明之後），`#emojiBtn`（💬）移到右邊 `.hud-right`、場次／資金之前。ID 與事件不變。
- 技能按鈕改為「技能球」：`paintAbilityButton()` 建立 `.ability-orb`（角色頭像 `.ability-portrait` + 冷卻環 + 中央秒數 `.ability-count`）與名稱絲帶 `.ability-name`。冷卻環由 CSS 變數 `--cd`（1 = 剛用完、0 = 可用）以 `conic-gradient` 繪製；可用時金色光暈脈動，冷卻時頭像變灰、名稱絲帶轉灰，冰凍時環變冰藍並顯示 ❄。按鈕仍不設 `disabled`；`aria-label` 保留 `技能: ${abilityLabel(...)} Ns` 文案。`renderAbilityButtons()` 只建一次子元素，`updateAbilityCountdown()` 只更新環、秒數與狀態，點擊監聽器不會被移除。
- 手機版（≤700px）HUD 重排為兩行：「設定／玩法說明／本局信息 ⋯ 計時器」＋「場次 ⋯ 資金 ｜💬」。`style.css` 在 ≤768px 把 `.hud-bar` 改為 flex-wrap，`theme.css` 以 `#hud .hud-bar { display: grid }` 強制網格。各家副露卡片收窄、隱藏「各家(副露)」標題；手牌 `--tile-h` 依螢幕寬度計算，14 張一行放得下。390×844 下 HUD 由 407px 減至約 307px；320px 時按鈕縮細不換行。
- 闊屏左欄版面門檻由 1100px 降至 920px（右欄先讓位），1073px 下 HUD 由 367px 減至 264px。
- 所有 `?v=` pin 由 1.4.209 升至 1.4.210（index.html、README.md、js/game.js、js/audio.js、css/theme.css 連結；`CHARACTER_ASSET_VERSION` 不變）；`tests/hkma-ui.test.mjs` 版本正則同步更新。
- 驗證：`node --check js/game.js` 通過；abilities 20/0、items 11/0、rules 64/0、payout 14/0、net 2/0、hkma-ui 15/0、custom-patterns 12/0、payout-order 3/0；瀏覽器 abilities-all 49/0、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過；320／375／390／768／1073／1366px 無水平溢出、無 console 錯誤。

## 1.4.209-ui — UI 翻新（海港茶樓主題，PR #1）

- 新增 `css/theme.css`，喺 `style.css` 之後載入，純樣式覆寫：冇改任何 ID、class、DOM 結構或 `game.js`，刪走 `index.html` 嗰行 `<link>` 即可還原。
- 遊戲畫面：HUD 最低高度由 `clamp(416px, 46vh, 470px)` 降至 `clamp(250px, 33vh, 330px)`；1280×720 下 HUD 由 415px 減至 250px，魚海由約 42% 增至約 65% 畫面，海中牌亦相應放大。闊屏（≥1100px）將各家副露移到左欄卡片，手牌置中於翡翠綠牌架；選中牌會上浮。手機版維持單欄，HUD 亦由 440px 減至 407px。
- 主選單：「單機遊戲」加大加粗作主要按鈕，兩個聯機按鈕並排，玩法說明／設定縮細，資料來源改為連結樣式；仍遵守「預設非紅色」規則。
- 房間：闊屏改為左（玩家、角色）右（房主設定）兩欄，1280×720 下毋須捲動；`開始遊戲` 維持 #c62828。
- 對話框：米色紙卡配朱紅＋金雙框、圓形關閉掣、統一輸入框／下拉選單樣式、設定列分隔線。
- 修正：`input`／`select` 未繼承頁面字型，令中文名稱（如「幼羚」）可能顯示為方格。
- 驗證：Node 測試 141/0；瀏覽器測試全部通過（abilities-all 49/0、character-tip 28/0、giraffe-peek 40/0、item-drop 30/0、king-tiles 31/0、payout-order 10/0、scoring-fixes 27/0、wildcard-display 10/0、ai-discard 通過）。

## 1.4.209

- 派彩順序統一為「贏家的招財貓／朱雀 → 贏家的中國結 → 每位輸家的玄武 → 同一位輸家的玉珮」。`applyAbilityMoney()` 原本已經係玄武先於玉珮，但用兩個獨立迴圈處理所有輸家；現在合併成單一 payer 迴圈，自摸三位輸家各自依玄武→玉珮次序計算，與出銃一致。
- `payoutSummary()` 同 `abilityPercentNote()` 嘅顯示次序跟返計算次序：原先把「玉珮輸錢減免」印喺「玄武輸錢減免」之前、計分板把「中國結」放在「招財貓」之前；現在改為招財貓／朱雀 → 中國結 → 玄武 → 玉珮。百分比同金額唔變，仍然逐筆四捨五入、零和。
- 新增回歸：`tests/payout-order.test.mjs`（3 項，pure engine 的出銃／自摸順序與金額）同 `tests/browser-payout-order.test.html`（10 項，真實結算／摘要／計分板的順序與金額）。
- 驗證：`abilities` 20/0、`items` 11/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 15/0、`custom-patterns` 12/0、`payout-order` 3/0；瀏覽器 `browser-payout-order` 10/0、`browser-item-drop` 30/0、`browser-scoring-fixes` 27/0；`git diff --check` 無輸出。所有版本 pin 升至 1.4.209。

## 1.4.208

- 修正自訂牌型關閉時仍可用七對子胡牌：`isSpecialHand()` 新增 `context.customPatterns` 判斷，七對子只有在自訂牌型開啟時才是合法胡牌牌型。關閉時七對子手牌不再被 `evaluateHand()`／`isValidWinningHand()` 當作胡牌（不會再出現「雞糊＋門前清＋自摸＋無花」的假胡）。十三么、九子連環同四槓子屬官方牌型，不受影響；不帶 context 的評估（rules 64 項基線）維持七對子預設可用。
- 麻雀（角色 `sparrow`）胡牌畫面保留百搭牌：`evaluateWithWildcard()` 同 `claimWinResultFor()` 在替代 WILD 後另存 `displayConcealed`（原始含 WILD 的手牌），`handEndTiles()` 優先渲染它，`compactWinResult()` 亦帶同 `displayConcealed`，因此自己同聯機對手嘅胡牌畫面都係顯示百搭牌本身，唔會變成湊成胡牌嘅具體牌；番數計算仍然用替代後的牌。
- 新增回歸：`custom-patterns.test.mjs` 增加兩項（共 12 項）驗證開關行為同官方牌型不受影響；新 `browser-wildcard-display.test.html`（10 項）驗證自訂開關、WILD 胡牌、結果與 compact 保留 `displayConcealed`、胡牌畫面與 overlay 顯示 wildcard.png。
- 驗證：`abilities` 20/0、`items` 11/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 15/0、`custom-patterns` 12/0；瀏覽器 `browser-wildcard-display` 10/0；`git diff --check` 無輸出。所有版本 pin 升至 1.4.208。

## 1.4.207

- 招財貓連勝不再與基本胡牌收益疊加：`applyAbilityMoney()` 新增 `streakActive` 判斷，第 2 場以上連勝只計 `catStreakPct`（+20～100%），第 1 場勝局才計 `earnPct`（+10～50%）。兩者互斥，同一場勝局永遠只會出現一個招財貓百分比。
- 派彩摘要改用 `catStreakExtra`／`catExtra` 分開記錄，`payoutSummary()` 只會印出其中一行（`招財貓連勝 +86%` 或 `招財貓胡牌收益 +35%`），舊有同時帶兩個欄位的對局紀錄亦不會重複計算。計分板的 `abilityPercentNote()` 同樣只顯示一個百分比。
- 多個加成疊加時第二行起改用「對手再多付」：`payoutSummary()` 以 `extraPaymentLines` 計數，第一條額外付款寫「對手多付」，之後的（例如中國結、朱雀）寫「對手再多付」，避免出現兩次「對手多付」。
- 玩法說明新增第五個分頁「道具效果」：`#helpTabItems` 以 `renderHelpItems()` 列出六種海底道具的 PNG 圖示、名稱、效果標籤（如「中國結 +10%」）與完整說明，排版沿用「角色技能」分頁的卡片樣式；開啟玩法說明時會即時填充。
- 驗證：`abilities` 20/0、`items` 11/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 15/0、`custom-patterns` 10/0；瀏覽器 `browser-item-drop` 30/0、`browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。

## 1.4.206

- 中國結／玉珮現在會顯示喺每位對手嘅「各家(副露)」列，連同花牌、副露一齊見到；自己嘅持有道具仍然喺 HUD 嘅 `#itemsHeld` 顯示。
- 企鵝技能確認可以冰凍道具：`resolveAbility()`、`canHookFish()`、`applyAbilityResult()` 同冰殼繪圖都係以海底物件為單位，道具魚一樣可以被選中、冰凍，其他座位亦會被擋住。
- 墨筆新增青龍王牌機會：`convertInkTile()` 會為新牌擲現有 1/20 王牌機率，青龍在座時新牌可帶 `king` 旗標；人類同 AI 路徑共用，無青龍時不會產生王牌。
- 修正 HUD 溢出：`#hud` 改為隨內容增高（`height: auto`、`max-height: none`、`overflow: visible`），`#target` 唔再被固定高度裁切；聽牌提示喺花牌、副露、手牌全滿時仍然完整顯示。
- 利是改為只增加拾取者資金：`laiSeeGain()` 以全場資金計 1～10% 由屋主注入，其他座位嘅餘額完全不變；移除舊有 `laiSeeTransfer()` 的按比例扣款邏輯。
- 驗證：`items` 11/0、`abilities` 20/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 14/0、`custom-patterns` 10/0；瀏覽器 `browser-item-drop` 28/0、`browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。

## 1.4.205

- 修復 1.4.204 的釣道具 freezes：`applyItemPickup()` 曾被誤貼上 `drawItemToken()` 的 PNG 繪圖程式碼，在道具圖片已載入時呼叫未定義的 `context`，拋出 `ReferenceError`。因為它位於 `gameLoop() → checkCatch() → handleCatchRequest()` 路徑且 game loop 沒有 try/catch，例外會令最後的 `requestAnimationFrame(gameLoop)` 不執行，畫面與鉤子因而凍結。
- 繪圖邏輯只保留喺 `drawItemToken()`；`applyItemPickup()` 只負責套用道具效果、廣播與更新 HUD。槓後補牌釣到道具時，原本會留下 `fromKong: true` 同未收回的鉤子，現在可正常結束。
- 修復 `tests/hkma-ui.test.mjs` 的無效 regex（`assets/items/` 內的 `/` 未跳脫），靜態測試恢復可執行。
- 新增回歸：`hkma-ui` 禁止 `applyItemPickup()` 內出現任何 canvas 呼叫；`browser-item-drop` 直接呼叫 `handleCatchRequest()` 鉤道具，確認不拋例外且效果即時生效。
- 驗證：`items` 11/0、`abilities` 20/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 13/0、`custom-patterns` 10/0；瀏覽器 `browser-item-drop` 22/0、`browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。

## 1.4.204

- Sea-item PNG artwork in assets/items/ is now used for sea tokens and HUD held chips, with glyph fallback if an image fails to load.
- Version pins bumped to 1.4.204.

## 1.4.203 — 海底隨機道具系統

- 新增六種海底道具，生成率約為花牌一半（1/36 對 1/18）；道具取代魚的牌種，不計花、不計王牌，也不會記憶翻面。
- 中國結：本場下一次胡牌 +10%，只可持有一個；玉珮：本場下一次輸錢 -10%，只可持有一個。兩者跨小局保留、用完即清，HUD 會顯示持有徽章。
- 利是：即時取得全場資金隨機 1～10%，由其他在場玩家按資金比例零和轉帳，不會印錢；破洞錢包：即時失去自己資金隨機 1～10%（最少 $1），歸零即破產結束。
- 羅盤彈出風牌選擇器，選中的風牌當作本次釣牌；墨筆彈出手牌選擇器，把選中的牌變成隨機非花牌（百搭牌不提供）。兩Selector 都共用可繼續運行的模態框。
- 道具效果沿用角色被動的結算渠道：`applyAbilityMoney()` 新增 `itemEarn`／`itemReduce`，加成／減免的錢由實際贏家／付款者承擔；胡牌畫面與計分板顯示 `中國結 +10%`、`玉珮 -10%`，與招財貓／玄武同格式。
- 聯機由房主擲骰、扣錢並廣播 `item` 與資金快照；胡牌通知攜帶道具旗標，確保每位玩家結算一致。
- 新增 `tests/items.test.mjs`（10/0）與 `tests/browser-item-drop.test.html`（20/0）；既有 `abilities` 20/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 13/0、`custom-patterns` 10/0，瀏覽器 `browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。

## 1.4.202 — 技能真正轉帳、胡牌訊息補齊、猴子破產核實

- 用戶要求招財貓／玄武確實影響輸贏：敵人要多付／少收，唔好再凭空印錢或消錢；朱雀 ×2 亦要由輸家雙倍承擔。
- `applyAbilityMoney()` 重寫為零和轉帳：先由 `settledMoney - before` 計出 base deltas，再分兩phase——贏家加成（招財貓、連勝、朱雀 ×2）由實際付款者按比例多付（`distributeInteger()` 最大餘數法保證整數同總額），玄武減免就由贏家少收。小豬利息同朱雀復活仍係屋主注入，刻意不守恒。
- `log.abilities.moneyTransfers` 記錄 `catExtra`／`catStreakExtra`／`phoenixDoubleExtra`／`payerExtra`／`turtleSaved`／`winnerReduction` 同每座位陣列；`payoutSummary()` 改寫成 `對手多付`／`對手少收`，並新增 `朱雀下一次胡牌 ×2，對手多付 $N`；計分板加 `・朱雀 ×2`。
- 被動把對手打到 0 或以下時，`recordRoundResult()` 重新檢查實際資金並設 `match.over = true`。
- 蜜蜂／熊貓被動番數在胡牌牌型加入 `• 蜜蜂（N 番）`／`• 熊貓（N 番）`，與 `王牌（N 番）` 同一格式，純顯示唔重複計番。
- 猴子實測：偷 `max(1, floor(資金/20))`；偷到 0 即時 `match.over = true` 並彈「破產」結束畫面，未破產則繼續。
- `AGENTS.md`：核實「所有回覆一律繁體中文」已存在；新增「每次改動要同時更新 `AGENTS.md` 同 `HANDOFF.md`」明確規則。
- 驗證：`abilities` 20/0、`hkma-ui` 12/0、`custom-patterns` 10/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`browser-scoring-fixes` 27/0、`browser-abilities-all` 49/0。

## 1.4.201 — 結算板直接顯示被動骰到的百分比

- 用戶指出結算畫面只見到多得／少輸嘅金額，要求同時顯示招財貓同玄武**每局骰出嘅百分比**（例如 `+30%`、`-30%`），唔好淨係顯示金錢。
- `renderStandings()` 加入 `abilityPercentNote()`：計分板嘅小局盈虧後面直接寫 `招財貓 +X%`、`連勝 +X%`、`玄武 -X%`；百分比由 `log.abilities.earnPct`／`catStreakPct`／`losePct` 讀取，與 `payoutSummary()` 用同一局骰出的值。
- `payoutSummary()` 原本已經有 `招財貓胡牌收益 +30%，多得 $2`／`玄武輸錢減免 30%，少輸 $2`，現在計分板亦同步顯示，唔使再撳開 breakdown 先睇到百分比。
- 新增 `tests/browser-scoring-fixes.test.html` 三個斷言：招財貓胡牌 `(+$10・招財貓 +30%)`、連勝 `(+$16・招財貓 +30%・連勝 +60%)`、玄武 `(-$6・玄武 -30%)`。
- 驗證：`abilities` 18/0、`hkma-ui` 12/0、`custom-patterns` 10/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`browser-scoring-fixes` 15/0、`browser-abilities-all` 49/0。

## 1.4.200 — 修正招財貓／玄武收益、正花疊番與夠番提示

- 按用戶要求先把程式碼回退到 **1.4.197**（移除 1.4.198／1.4.199 的竿尖／世界座標錨定改動），再處理三項計分問題。
- 招財貓與玄武被動失效根因：`recordRoundResult()` 每局只擲一個 `earnPct`／`losePct`／`catStreakPct` 數字，但 pure `applyAbilityMoney()` 用 `[seat]` 索引，數字索引回傳 `undefined`，加成被靜默忽略。現在把三個數值各轉成四座位陣列傳入，log 仍保留原本純數字方便顯示。
- 胡牌結算的 `log.after` 原本是被動生效前的純派彩資金，計分板減 `log.before` 時看不到加成／減免；現在先存 `log.rawAfter`，再把 `log.after` 設為被動後的實際資金。`log.abilities` 同時保留 `changes` 陣列與原有數字鍵。
- `payoutSummary()` 新增可見金額：`招財貓胡牌收益 +X%，多得 $N`、`招財貓連勝 +X%，再多得 $N`、`玄武輸錢減免 X%，少輸 $N`。
- 正花改為**每張都疊**：海底是無限牌池，同一隻花可以釣到多次；`evaluateFlowers()` 現在逐張計入與門風配合的正花，`一檯花`／`花糊`／`大花糊` 仍舊只認不同花種。
- 聽牌提示夠番時不再顯示`（已夠番）`，只列出聽牌牌張；不足番的差額與補番提示維持不變。
- 新增 `tests/browser-scoring-fixes.test.html`：真實遊戲流程驗證招財貓胡牌、招財貓連勝、玄武輸錢、兩張正花與夠番提示。驗證：`abilities` 18/0、`hkma-ui` 12/0、`custom-patterns` 10/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`browser-scoring-fixes` 15/0、`browser-abilities-all` 49/0。

## 1.4.197 — 鉤子加上真正的釣具裝飾

- 用戶指 1.4.196 之後「個鉤睇落只係條線嘅延伸」，要求鉤子更有裝飾、似真實釣具。
- 重畫 `drawLineAndHook()` 的鉤身（仍同魚絲同一個物件，線尾入鉤眼）：
  - **黃銅鉤眼**（`HOOK_EYE_R = 5.5`，深色外圈 + `#e8c06a` 內圈），中間真的穿得過魚絲。
  - **紅色綁線**（snell wrap，`#c0392b`，9.6×6.4，三條白色幼線做纏線紋）。
  - **鋼質鉤身**：深色外描邊 10px → 漸變鋼色 6.5px（`#ffffff → #dbe9f1 → #9cb2c0 → #6d8595`）→ 左緣 1.6px 高光（rim light），令鉤身有圓柱金屬感。
  - **鉤尖倒刺**：獨立填色三角，由鉤尖向鉤柄方向伸出。
  - 鉤身比例改為長鉤柄（`HOOK_SHANK = 19`）＋小鉤彎（`HOOK_BEND_R = 13`），鉤尖回勾至鉤眼水平，唔再似「U 形線圈」。
- 鉤身整體上移（鉤眼 `HOOK_EYE_Y = -11`），令鉤彎（真正咬牌的位置）貼住同步的 hook 座標，視覺與判定唔會差一個鉤柄。
- 收線時釣到的牌由 `hookY + 100` 改為 `hookY + 112`，令整個鉤（連倒刺）在牌面之上仍然可見，睇得出係鉤住張牌。
- 純視覺改動：`hookPositionFor()`、`maxHookLength()`、catch 判定、聯機 hook 同步全部不變。
- 測試：`tests/hkma-ui.test.mjs` 新增 1.4.197 斷言（鉤眼 `arc`、`#e8c06a`、`#c0392b`、`createLinearGradient`、綁線 rect、倒刺座標、無 `fillText`），版本 pin 升至 1.4.197。驗證：`abilities` 18/0、`hkma-ui` 12/0、`custom-patterns` 10/0、`rules` 64/0、`payout` 14/0、`net` 2/0。

## 1.4.196 — 釣線與鉤子合併為同一個物件

- 用戶指出「鉤同線而家好似兩個物件」，要求合併成一個物件再睇效果。
- 原因：`drawRod()` 先畫一條 3px 白色 `lineTo`，再喺線尾用 `ctx.fillText('🪝')` 貼一個 56px 嘅橙色 emoji，兩者顏色、粗細、旋轉都各自獨立，所以睇落係「一條線 + 一個鉤」兩件物件。
- 新增 `drawLineAndHook(tipX, tipY, hookX, hookY, width = 3)`：由竿尖一路畫到鉤，**同一條 path** 完成魚絲、鉤柄、U 形鉤彎、鉤尖同倒刺（`arc()` + `lineTo()`），一次過描邊，所以鉤永遠貼住線尾，任何角度都唔會分離或走位。
- 鉤以「沿線方向」為本地 +y 旋轉（`ctx.rotate(angle - Math.PI / 2)`），所以出鈎方向改變時鉤身自動跟住線走，唔再需要另一套 `lineAngle` 計算。
- 先描一層半透明深色 `rgba(4, 32, 44, 0.45)` 光暈（`width + 2.5`），再描白色 `#eaf6fa`，令同一個物件喺明亮天空同深色海底都睇得清，但唔會變返兩件。
- `drawGhostRod()` 同步改用同一個 helper（沿用 `globalAlpha = 0.3`），對手幽靈竿嘅線同鉤亦一致。
- 移除兩處 `fillText('🪝', 0, 0)` 同相關 `ctx.font` / `lineAngle` 設定；`hookPositionFor()`、`maxHookLength()`、catch 判定同聯機 hook 同步全部不變（純視覺改動）。
- 測試：`tests/hkma-ui.test.mjs` 內 1.4.126／1.4.131 嘅靜態斷言改為檢查 `drawLineAndHook(...)` 同 helper 內容（`Math.atan2(dy, dx)`、`ctx.arc(`、無 `🪝`），版本 pin 升至 1.4.196。驗證：`abilities` 18/0、`hkma-ui` 12/0、`custom-patterns` 10/0、`rules` 64/0、`payout` 14/0、`net` 2/0。

## 1.4.195 — 回退 1.4.194 rod 改動（恢復 1.4.193 行為）

- 用戶回報 1.4.194 嘅單一時鐘統一喺實際遊戲中「broken」，要求回退到較好嘅 1.4.193 版本。
- 完整還原 1.4.193 rod 機制：`startCast()` 用 `aimPendulum()` 設 `rodAngle`；`drawRod()` 用 pendulum 視覺（`visTipX + sin(pendulum)*previewLen`）；gameLoop 用 `rodDir` 累積 swing。**保留 1.4.193 嘅 `aimClock` 凍結**（rod 離手時停擺，避免回位角度漂移）。
- 用戶觀察：1.4.193 下鉤子回位仍會偏右（annoying but acceptable）。此版本按用戶要求純回退，不再改動 rod 行為。

## 1.4.194 — 鉤子回位方向與出鈎方向統一

- 修復「鉤子回恆偏左、由左彈去右」：實測確認 `rodAngle`（gameLoop 用 rodDir swing，撞 limit 反向一路行去左，1.32→-0.14）同 `aimPendulum()`（aimClock sin，1.30→0.46）係兩個獨立時鐘，差距擴大至 0.63 rad，所以回位方向同出鈎方向唔一致。
- 修法（用戶選擇統一單一時鐘）：AWAIT_CAST 時 `rodAngle = aimPendulum()` 每幀同步（配合 1.4.193 已凍結嘅 aimClock），移除 rodDir 累積 swing；`startCast()` 不再 reassign rodAngle；`drawRod()` 用 `hookPositionFor(rodAngle, previewLen)` 同一公式計視覺鉤位。
- 實測所有取樣點 `rodAngle - pendulum = 0`，出鈎／視覺／回位角度完全一致，無側跳。

## 1.4.193 — 回退 rod 改動並 correct 修正 pendulum 回位跳變

- 按用戶要求先**回退 1.4.192 對 rod 機制的改動**，恢復發射／瞄準原有行為（`startCast()` 用 `aimPendulum()` 設定 `rodAngle`；`drawRod()` 用 pendulum 視覺；`rodDir` swing 照舊）。
- 用戶假設「rod 發射後 pendulum 仍繼續擺動，回收時角度突變」— **實測證實**：舊 `aimPendulum()` 由 `timeLeft` 計，rod 離手 2.5 秒期間角度由 1.316 rad 漂到 -0.229 rad（跳變 1.544 rad ≈ 88°）。
- 真正修法：加入獨立 `game.aimClock`，**只在 AWAIT_CAST 瞄準期間推進**；CASTING/REELING 期間凍結。回位 AWAIT_CAST 時 pendulum 由同一相位繼續，`jump=0`。保留 1.4.192 之前嘅 rod 機制不變，只換時鐘來源。

## 1.4.192 — 全角色番數提示驗證與鉤子位置修復

- 驗證並確保所有角色（尤其蜜蜂／熊貓／青龍嘅額外番）嘅聽牌提示「差 N 番」都係用實際 ron 計算 `claimWinResultFor()`；實測 12 個角色 hint fan === actual ron fan，蜜蜂 4 花牌 +2 番、熊貓 3 索 +1 番都正確計入。
- 修復鉤子位置跳動：原本瞄準階段有兩個角度時鐘 —— 視覺用 `aimPendulum()`（由 timeLeft 計）、實際 swing 用 `rodAngle`（逐幀累積），而 PNG rod tip 同數學 tip 起點又唔同。結果：(1) 空鉤回收後停在唔同位置；(2) 鉤到牌打出後，鉤子喺新位置重新開始鬱。
- 改為單一時鐘：AWAIT_CAST 時 `rodAngle = aimPendulum()` 每幀同步；`startCast()` 不再重新 assign `rodAngle`；`drawRod()` 用 `hookPositionFor(rodAngle, previewLen)` 同一公式計視覺鉤位。瞄準、發射、回收完全連續，冇跳位。

## 1.4.191 — 聽牌提示番數差距修正

- 「差 N 番」而家直接用實際食糊計算 `claimWinResultFor()`（ron context），即係「即刻從其他玩家攞到嗰張牌」嘅真實番數。之前用簡化版 `hintWinResult()`，對麻雀 WILD 唔做 substitution，顯示差 3 番但實際已夠 3 番胡牌。
- `hintWinResult()` 嘅 WILD substitution 同時擴展至自摸與 ron，保持一致。
- 合併分組仍然按相同番數差距歸類。

## 1.4.190 — 聽牌提示、企鵝公告、起始資金與房間代碼

- 修復聽牌提示喺 hooking／釣牌階段消失：`renderTarget()` 原本對 14 張手牌直接 `findWaits()`（等於加第 15 張），永遠搵唔到聽牌；改為用 `claimReadyTiles()` 去掉 lastDraw 後交 `waitsForHand()`，並支援麻雀 WILD substitute，兩階段一致。
- 聽牌提示合併：相同「差 N 番」嘅牌合併成一個提示（牌列表 + 差距番數），避免麻雀大量 wait 令 HUD 爆位。
- 企鵝冰凍技能移除所有 toast 公告（施術者與其他玩家皆不再收到），冰凍狀態仍喺海底可見。
- 預設起始資金由 128 改為 188。
- 按「加入房間」時清空舊房間代碼輸入，離開房間後再入不用手動刪除。

## 1.4.189 — 麻雀角色發牌與上碰槓食糊修復

- 修正麻雀（sparrow）角色嘅發牌：WILD 過去係喺正常 14/13 張之上**多加一張**（變成 15/14 張），令 `handReadyForClaim()`／`canDeclareMeld()` 對麻雀永遠 false，上碰槓食糊全部 disabled。改為發牌時少發一張隨機牌，再由 WILD 補上，保持**莊家 14 張、非莊家 13 張**（其中一張為 WILD）。
- 麻雀嘅 WILD 現在喺**食糊（ron／搶槓）**時亦會 substitute 34 種牌，取最高番合法結果，與自摸路徑一致；之前 `claimWinResultFor()` 直接 evaluate，WILD 當唔係任何牌，令麻雀食唔到糊。
- AI 座位嘅 claim hand-size 檢查（`bestAiClaim`、`scheduleAiKongRob`、`aiClaimStillValid`）同十三么判斷一併改用 `expectedClaimHandSize()`，對麻雀 AI 正確。
- 「複製連結」提示簡化：移除 toast，只保留按鈕短暫變成「已複製 ✓」（用戶確認任何裝置都見到）。
- 文字聊天氣泡改為水平置中稍偏右（不再釘喺發送者座位），手機上完整可見；emoji reaction 仍留在座位旁。

## 1.4.188 — 更快音效、跨裝置提示、角色預載與氣泡置中

- 打牌音效改用用戶提供嘅 `faster_mahjong_playing.m4a`（1.01 秒，原檔逐位元沿用）；改為啟動時預載 4 個 Audio 物件並輪替播放，消除每次 `new Audio()` 造成嘅 network/decode 延遲，打出牌即時出聲。
- 「分享連結已複製。」提示強化：`showToast()` 明確設定 inline `visibility/opacity/transform` 並強制 reflow，避免 iOS Safari／房間 `#hud` 嘅 inherited visibility 問題；同時短暫把複製按鈕文字改成「已複製 ✓」，確保電腦同 iPhone 都見到。
- 12 個角色圖片喺啟動時一次過預載（`characterFor()` 預熱 cache），房間選擇器與玩家列改為重用已載入嘅 Image src，入房即時顯示全部頭像。
- 聊天氣泡面板由「對齊 emoji 掣左邊」改為水平置中稍偏右，窄畫面手機上輸入框完整可見。
- 上碰槓食糊：重新核實 `canDeclareMeld()`／`buildClaimActions()`／`resolveDraw()` 喺真實瀏覽器都能正確產生「碰」「胡牌」按鈕（1.4.187 已移除阻礙麻雀嘅 WILD guard，1.4.186 已修復百搭牌胡牌）。

## 1.4.187 — 用戶提供音效、複製氣泡真正顯示、麻雀上碰槓修復

- 打牌音效改用用戶提供嘅 `assets/audio/mahjong_playing.m4a`（AAC-LC 48 kHz、約 1.48 秒），原檔逐位元沿用，未經合成、剪接或替換；`CREDITS.md` 同步更新來源與授權。
- 修復「分享連結已複製。」氣泡喺房間內完全睇唔到嘅根本原因：`#toast` 位於 `#hud` 之內，而 `body.waiting-room #hud { visibility: hidden }` 會遺傳落 toast；加上 `#toast { visibility: visible }` 明確覆蓋。同時簡化 `copyRoomLink()`，成功氣泡即時彈出，clipboard API／execCommand 只作背景複製最好努力。
- 修復麻雀（sparrow）任何情況都上碰槓唔到：`canDeclareMeld()` 入面 `hand.some(id === 'WILD') => false` 嘅舊 guard 因為麻雀開局必有 WILD 而永久停用曬所有上碰槓；碰槓材料本來就只用具體牌 ID、WILD 從不被 substitute 進 meld，故移除該 guard。百搭牌仍可用於胡牌。
- 承襲 1.4.186 嘅百搭牌胡牌修復：`evaluateWithWildcard()` 對 14 張完整手牌直接試 34 種 substitute。

## 1.4.186 — 複製連結通知修復與百搭牌胡牌 bug

- 修復「複製連結」按鈕：`navigator.clipboard` 不存在或 `writeText()` 被拒時不再 throw，改為 fallback 到 `document.execCommand('copy')`，成功時必定彈出「分享連結已複製。」氣泡提示；失敗時同時以 toast 提示手動複製。
- 修復麻雀「百搭牌」食唔到糊嘅 bug：`evaluateWithWildcard()` 原本錯誤地將 14 張完整手牌傳入只接受 13 張聽牌檢查嘅 `wildcardWaitTiles()`，導致 substitute 列表永遠為空、百搭牌從未被試過。改為直接試晒 34 種 substitute 並取最高番嘅合法胡牌結果。
- 打牌音效：待用戶確認 Pond5 原檔授權後替換（詳見 HANDOFF）。

## 1.4.185 — 複製連結通知與房主設定提示

- 按下「複製連結」後彈出 toast 通知「分享連結已複製。」，不再只寫在房間訊息欄。
- 非房主視角的提示文字由「(由房主設定)」改為「以下由房主設定」。
- 打牌音效維持 1.4.184 的原創木質撞擊聲（0.18 秒、峰值約 1678 Hz、CC0 1.0）。

## 1.4.184 — 更清脆的打牌聲與選單掣修正

- 打牌音效重製為更明亮、更清脆的木質撞擊聲：0.18 秒、峰值約 1678 Hz，聽起來像把牌或棋子拍到檯面（CC0 1.0）。
- 主選單所有按鈕（包括「單機遊戲」primary 掣）預設白底紅字，只在 hover／focus 時變紅。
- 房間「準備就緒」掣改為同「開始遊戲」／「離開房間」一樣的按鈕設計，未準備時為紅底、已準備為白底，不再隱形。

## 1.4.183 — 自然牌聲、表情文字與準備徽章

- 打牌音效重製為更自然的原創合成：五段木質共振加上 28ms 後的二次接觸，聽起來像把牌放到檯面（0.22 秒、峰值約 518 Hz、CC0 1.0）。
- 主選單所有按鈕（不只是房間選擇三掣）在 hover／focus 時變紅。
- 房間的「準備就緒」按鈕移到玩家列表正下方，不需捲動即可按下；準備狀態改為每個 Guest 名字旁的「已準備／未準備」徽章。
- 表情掣改為 💬 對話框圖示；彈出面板加入 40 字文字輸入，送出後以對話泡泡顯示並同步到所有裝置（新訊息類型 `chat`）。

## 1.4.182 — 清脆打牌聲、主選單按鈕與電腦補位

- 打牌音效由過沉的低頻版調回較清脆的中低頻「啪」聲：0.22 秒、峰值約 518 Hz，仍保留牌拍檯面的短促質感。
- 主選單三個房間選擇掣（單機遊戲、開新房間、加入房間）改為預設白底紅字，只在 hover／focus 時變紅；房間內「開始遊戲」恢復原本紅色主按鈕樣式。
- 訪客離席簡化：非莊家直接由電腦補位；只有莊家離席才保留空位，換莊時自動跳過。

## 1.4.181 — 準備就緒、開始按鈕與低沉打牌聲

- 房間新增 Guest「準備就緒」按鈕（已準備時可取消）；房主看到未準備名單，每位 Guest 的玩家列上方顯示「請準備」或「已準備」。所有 Guest 就緒前「開始遊戲」停用，`startMultiGame()` 另有硬性攔截；`ready`／`readyState` 由房主仲裁並廣播，離席、回大廳與開局都會清空。
- 準備狀態摘要整合到原本顯示「三位 AI 對手已自動補位」的 `roomWaitHint` 同一位置；全部就緒時顯示「房間所有人已就緒，房主可開始遊戲。」
- 「開始遊戲」按鈕改為預設白底紅字，只有滑鼠 hover 或鍵盤 focus 時才變紅。
- 打牌音效改為**原創低頻「啪」聲**：0.24 秒、峰值約 104 Hz、CC0 1.0，輸出為 `assets/audio/mahjong-tile-thud.wav`，不再使用原本較清脆的錄音。
- 最後一手換莊的邊界也改用 `nextActiveSeat()`，確保所有換莊路徑都跳過已離開的空位。

## 1.4.180 — 順子排序、離席座位與載入畫面

- 胡牌畫面與各家副露的**上**一律由小到大顯示（例如 1萬、2萬、3萬）；王牌標記隨原本的牌一起移動，不再因把別人打出的牌接在尾端而出现 2萬 在 1萬 前。
- 開局後訪客無法加入房間：房主拒絕並通知「遊戲已開始，無法加入房間。」；回到大廳重新設定時才再次開放加入。
- 訪客中途離席不再被 AI 取代，而是清空座位。空位不會出現在各家副露、本局信息、計分板、幽靈竿或任何座位 UI；其餘玩家照常遊戲，自摸不由空位付款，換莊自動跳過空位。
- 載入畫面改為完全不透明，重新整理時不再從半透明遮罩看到遊戲中背景。

## 1.4.179 — 潑墨近全螢幕、連勝隨機加成

- 敵方畫面的潑墨 PNG 由 68% x 60% 改為 **116% x 116%**、left/top 改為 -8%，幾乎遮滿整個畫面，仍保留 1.2 秒反覆放大縮小。
- 招財貓連勝第 2 場起由固定 **x2** 改為**額外 +20~100%** 隨機收益加成；原本的 +10~50% 胡牌收益被動不變。加成機率由 host 擲出並寫入 `catStreakPct`，保持結算可重現。
- 技能說明同步更新為「胡牌收益 +10~50%，連勝 2 場以上收益 +20~100%」。
- `AGENTS.md` 新增兩項永久規則：**一律以繁體中文回覆**；**所有檔案改動只在 WSL `/home/timmy/Mahjong-fishing` 進行**，WSL 版本為唯一最新版本。

## 1.4.178 — 潑墨回饋、連勝與玄武開局資金

- 潑墨圖在 5 秒效果期間**反覆放大／縮小**（`ink-pulse` 1.2 秒無限循環），不再只做一次展開。
- 墨魚自己的畫面會在被潑墨的**對手透明幽靈**上疊加同一張潑墨圖，讓施術者清楚看到哪些目標生效；
  被潑墨者仍維持全螢幕遮罩。
- 招財貓保留原本「胡牌收益 +10~50%」，並新增**連勝第 2 場起收益 ×2**；連勝中斷即重置。
- 玄武保留原本「輸錢 -10~50%」，並**額外**在新一場開始時取得比其他人多 **20%** 的資金；
  同一場的後續牌局不會重複加。
- 技能說明更新：猴子「偷一個隨機對手 1/20 資金」、朱雀「破產時以$1 復活，之後下一次胡牌收益 ×2」、
  墨魚「潑墨遮擋所有對手視野 5 秒」、企鵝補上「只有施術企鵝能鉤」。
- 墨魚 CD 由 45 秒改為 **40 秒**。

## 1.4.177 — 技能數值與萬眾一心

- 朱雀被動改為**破產時 $1 復活，之後下一次胡牌收益 ×2**。復活時設定 `phoenixDoublePending`，
  第一次有正收益的結算把 delta 加倍並清除標記；之後不再有加成。
- 小豬利息由 5% 提高到 **10%**。利息仍按結算後的資金計算，也就是**先完成本局輸贏，再加利息**，
  不是用開局前的錢預先計息。
- 主動技能 CD：企鵝 **20 秒**、長頸鹿 **20 秒**、墨魚 **45 秒**、猴子 **120 秒**；
  HUD、角色提示與技能一覽同步更新。
- 「萬眾一心」明確適用於 14、15、16、17、18 張全部同一種牌的胡牌（含 1～4 個槓），
  `custom-patterns.test.mjs` 補上五種張數回歸。
- 移除萬綠叢中一點紅、百萬石、紅孔雀說明的「（原十三番改十番）」舊註記。
- 招財貓與玄武的新技能仍待挑選，本次不改動。

## 1.4.176 — 開局王牌與聽牌番數修正

- 修正開局派牌時機：`startGame()` 先指派座位與角色再發牌，因此來賓以 `{ preset }` 開始時
  也能擲到開局王牌；原本整手開局牌會漏擲，使王牌出現率看起來低於 1/20。
- 聽牌的預期番數改為「此刻被人胡牌時實際可得分數」：計入目前手牌、副露、花牌中已持有的
  王牌，並納入蜜蜂／熊貓等角色被動加成與當下的海底番；不足番的差額因此與真的按胡牌一致。
- 百搭牌的**自摸**番數提示改用替代牌計分；人胡提示仍維持「持百搭不能胡別人打出牌」的實際規則。
- `tests/browser-king-tiles.test.html` 增至 28 項，新增開局指派與聽牌番數回歸。

## 1.4.175 — 王牌烘焙圖、花牌王牌與胡牌畫面

- 王牌改為**直接烘焙**進 42 張牌面 PNG（34 張普通牌＋8 張花牌）；牌角龍徽章會隨牌縮放、
  隨海底旋轉，不再使用 DOM 覆蓋層（`addKingBadge`／`.king-badge`／`kingBadgeImage` 已移除）。
- **花牌亦可成為王牌**：開局發牌與釣到花牌各擲一次 1/20；花牌王牌旗標隨海底／打出／碰槓／
  花牌同步訊息傳遞；青龍持有王牌花牌也 +1 番，花糊结算同样计入。
- 胡牌「牌型」新增 **王牌（N 番）**；結算文字與粵語語音都會報出。
- 胡牌畫面逐張保留王牌旗標（暗手、副露、花牌與胡牌那張），任何座位胡牌都顯示對應王牌圖；
  聯機 `compactWinResult` 同步攜帶 `kings`／`flowerKings`。
- 修正釣牌流程重擲王牌的問題：王牌由房主海底擲一次，`fishCaught`／`hook` 訊息帶旗標，
  玩家與 AI 收牌時不再重新判定。
- 新增 `assets/tiles/faces/king/` 共 42 張預先渲染圖；其餘玩法與角色不變。

## 1.4.174 — 青龍「點睛」王牌被動

- 青龍被動改為 **點睛**：場上只要有青龍，每張新出現的牌（開局手牌與海底新牌）都有
  **1/20** 機率成為**王牌**；多隻青龍不會提高機率，每張牌只擲一次。
- 王牌在**青龍**手中每張 **+1 番**；非青龍角色拿到王牌沒有任何加成。
- 碰、上、明槓、暗槓與胡牌取得的王牌都會保留 +1 番效果（副露以 `kings` 記錄）。
- 王牌牌面右上角加上**青龍徽章**：海底、手牌、自家副露、對手副露與打出牌的提示框都會顯示。
- 聯機時王牌的標記隨海底快照、打出訊息與碰槓訊息同步；胡牌番數由各裝置以自己看到的
  手牌與副露計算。
- 原本「別人不能碰上槓你的牌」已移除。
- 其餘玩法、角色與 43 張牌圖不變。

## 1.4.173 — 全角色技能回歸測試、移除 mf-fantotal／mf-hookspeed

- 新增 `tests/browser-abilities-all.test.html`：逐一驗證十二位角色的技能（潑墨 5 秒與墨跡開關、
  偷看 5 秒、偷 1/20 資金、冰凍 8 秒與施術者限定、青龍封碰、麻雀開局百搭牌、蜜蜂／熊貓番數加成、
  各主動技能 CD 與角色 ID 對應），共 23 項。
- `tests/abilities.test.mjs` 補上朱雀「復活後收益 +20%」、招財貓不放大輸錢、朱雀再次破產復活，
  共 15 項。
- 移除兩個已無用途的 localStorage 殘留鍵：`mf-fantotal`（舊 HUD 的累計番數）與
  `mf-hookspeed`（已移除的鉤速設定）。累計番數改為只在本次頁面記憶體中累加，不再讀寫；
  同時刪掉沒人呼叫的 `readNumber()`／`readNumberWithDefault()`。
- 其餘玩法、角色與 43 張牌圖不變。

## 1.4.172 — 技能一覽顯示 CD、每局時間改回每次載入重設

- 玩法說明的「角色技能」一覽：四個主動技能（墨魚、長頸鹿、猴子、企鵝）在技能徽章旁
  加上「冷卻 N 秒」標籤，不用再點開技能按鈕才知道 CD。
- 「每局時間」不再寫入／讀取瀏覽器的 `mf-gameseconds`：重新整理頁面後一律回到預設
  **05:00**。聯機對局結束後回到房間時，仍會沿用該局在 `game.roomSettings` 內設定的
  時間（同一頁面內不會被重設），由房主廣播給所有人。
- 其餘玩法、角色與 43 張牌圖不變。

## 1.4.171 — 玄武透明底修正、選角氣球提示

- 玄武改用你提供的透明 PNG 直接去背（是真實 alpha 通道，四角 alpha=0），
  不再有上一版亮度去背留下的半透明黑底方框；保留原本的青綠水花。
- 等待室選角改為**對話氣球提示**：滑鼠移過、鍵盤 Tab 或點一下角色，
  就在角色圖旁邊顯示「名稱＋被動能力／主動技能徽章＋技能描述（含 CD）」；
  尾巴會對準角色按鈕，靠近畫面邊緣時自動平移，上方空間不足時改到下方。
  點選角色後氣球會短暫留在選中的角色上作為確認，4 秒後自動消失。
- 原本要等一秒才出現的瀏覽器原生 `title` 已移除；
  `aria-label` 補上完整技能描述，鍵盤與螢幕閱讀器也能取得資訊。
- 其餘玩法與 43 張牌圖不變。

## 1.4.170 — 玄武新造型、角色技能分頁、朱雀／青龍改名、選角提示

- 玄武改用全新蛇龜纏繞造型（黑底去背，下半部保留綠色水浪，輪廓更清晰）。
- 玩法說明新增「**角色技能**」分頁：列出十二位角色的圖片、名稱與技能描述，並以徽章標示被動能力／主動技能。
- 角色改名：**鳳凰 → 朱雀**、**神龍 → 青龍**（英度 id `phoenix` / `dragon` 與存檔不受影響，只改顯示名稱）。
- 等待室點選角色時，會以 toast 顯示「角色名稱｜技能類型：技能描述」小提示。
- 其餘玩法與牌圖不變。

## 1.4.169 — 企鵝冰凍規則調整、冰霜跟隨牌面、玄武上半部淨化

- 企鵝冰凍時間由 5 秒改為 **8 秒**；只有**冰凍該牌的企鵝**能鉤起它，即使第二位玩家也是企鵝也不可鉤。
- 任何人的鉤子碰到別人冰凍的牌時會**立即切換為收竿**，不再穿過冰凍牌；房主仍會仲裁拒絕，guest 收到冰凍原因後同樣立即收竿。
- 冰霜覆蓋層改用與麻將牌相同的旋轉角度（含細微搖晃），冰殼不再與牌面方向不一致。
- 玄武移除上半部本體外的懸浮綠色／青色粒子與霧氣，只保留下半部效果，蛇與龜的輪廓更清楚。
- 其餘角色、牌圖與玩法不變。

## 1.4.168 — 企鵝改為冰凍牌、偷看卡片上移放大、玄武輪廓更清楚

- 企鵝技能重做：按技能後點海底一張牌，該牌**原地停 5 秒**且加上冰殼／霜花效果；
  冰凍期間**只有企鵝能鉤**（房主會再次裁定，賓客無法靠延遲偷鉤）。技能 CD 改為 **1 分鐘**。
  聯機時冰凍狀態隨海底快照與技能結果同步。
- 玄武降低外圍綠色光暈與粒子的不透明度，蛇頸龜本體輪廓更容易辨認，亮度維持。
- 偷看卡片改到 **HUD 上方（畫面最頂端）**並稍微放大，仍不遮住海底與手牌。
- 其餘角色、牌圖與玩法不變。

## 1.4.167 — 長頸鹿技能細節修正

- 修正賓客的冷卻判斷：按鈕的點擊監聽器原本快取了舊的 cooldown 物件（`startCooldown` 會換掉整個物件），
  導致冷卻中仍能打開「偷看誰的手牌？」視窗；現在點擊時與開啟視窗時都重新讀取即時冷卻，房主行為不變。
- 偷看的 5 秒內，對方出牌、抓牌或上碰槓後，卡片會即時更新手牌與副露；聯機時房主以
  `peekAsk`／`peekReply`／`peekFeed` 每 0.5 秒向目標裝置取最新狀態，且不會延長 5 秒期限。
- 選目標視窗不再暫停海底；牌會繼續移動，與設定視窗一致。
- 離開牌局／回主選單後立即移除技能按鈕。
- 技能可用時按鈕會上下跳動，冷卻時停止。
- 偷看卡片移到畫面上方並縮小，不遮擋海底與手牌；選目標視窗也縮小，並加入各玩家的
  角色圖示與門風。

## 1.4.166 — 長頸鹿技能重做、技能按鈕加大、玄武提亮

- 玄武（`assets/characters/turtle.png`）提亮約 30%，暗色海底上更易辨認。
- 長頸鹿技能：按下技能改為彈出選目標視窗（可取消），不再在 HUD 擠出一排按鈕。
- 偷看結果改為中央卡片，同時顯示對方手牌與副露，5 秒後自動關閉，不再永久停留。
- 被偷看的一方會收到提示，說明是誰偷看了自己的手牌（聯機時由房主轉發）。
- 聯機時若目標是人類玩家，房主會向對方裝置索取手牌（`peekAsk`／`peekReply`），
  不再因為房主沒有對方手牌而看到空面板。
- 所有角色技能按鈕加大（字級 15px、最小高度 44px），更好按。
- 技能冷卻中仍可按，會提示「技能冷卻中：還有 N 秒」；被冰凍時亦有提示。
- 其餘角色、牌圖與玩法不變。

## 1.4.165 — 玄武造型再更新

- 更換玄武（`assets/characters/turtle.png`）為新版翠綠水浪玄武造型，改用亮度去背重製透明 PNG：
  蛇頸龜身主體保持實色，外圍水霧與光暈依亮度漸淡，不再出現灰白霧塊或黑色方框。
- 角色圖改由 `CHARACTER_ASSET_VERSION` 統一帶 cachebust；替換角色 PNG 後，舊玩家不會再被
  瀏覽器快取卡住而看不到新造型。
- 其餘角色、牌圖與玩法不變。

## 1.4.164 — 玄武造型再更新

- 採用 Downloads 資料夾中最新的 `xuanwu_black_final_v10.png` 玄武新造型，移除黑色背景並轉為透明 PNG。
- 更新 `AGENTS.md` 並新增 `HANDOFF.md`，方便另一位代理接手後續開發。
- 其餘角色、牌圖與玩法不變。

## 1.4.163 — 玄武造型更新

- 換上 Downloads 資料夾中最新的玄武（烏龜）新造型，移除黑色背景並轉為透明 PNG。
- 其餘角色、牌圖與玩法不變。

## 1.4.162 — 企鵝與百搭牌素材更新

- 換上最新的企鵝造型。
- 白搭牌改用新版麻雀造型，延用白版牌面。

## 1.4.161 — 龍與招財貓圖示更新

- 更新神龍角色圖片為綠龍新設計。
- 改用新的釣魚招財貓圖片作為 favicon 與主選單圖示。

## 1.4.160 — 角色素材更新

- 更新長頸鹿、小豬、熊貓、麻雀的角色圖片（Downloads 最新 PNG，裁切透明背景）。
- 43 張已批准牌圖、玩法、計分與連線邏輯不變。

## 1.4.159 — 角色素材更新與技能按鈕修復

- 更新長頸鹿、猴子、鳳凰、蜜蜂、烏龜的角色圖片；烏龜更名為玄武。
- 修正技能按鈕因逐幀重建而無法點擊的問題；倒數改為只更新文字。
- 修正技能按鈕容器阻擋畫面點擊（iOS 無法操作）的問題。

## 1.4.158 — 顯示格式與技能按鈕樣式

- 提及玩家與角色時一律改為 `ID(角色)`，並使用英文括號。
- 破產訊息以玩家 ID 稱呼破產者。
- 技能按鈕改為與設定／玩法說明相同的長方形樣式，並即時倒數冷卻秒數。

## 1.4.157 — 技能按鈕樣式與破產結算

- 技能按鈕改用與表情相同的 chip 樣式；多人設定面板不再顯示重來這局。
- 修正單機重來沒有還原猴子偷錢前資金的問題。
- 猴子偷錢使對手資金降至 0 或以下時立即結束比賽，顯示偷錢過程、破產玩家與計分板。

## 1.4.156 — 技能按鈕與資金介面整理

- 猴子偷錢後立即更新各家副露、資金與本局信息的金額顯示。
- 技能按鈕移到海面右下角並顯示「技能: 名稱」，移除資料來源按鈕（主選單仍可開啟）。
- 聯機不再提供重來這局投票；單機重來會還原本局開始時的資金（退還猴子偷走的錢）。
- 潑墨圖案縮小並移到水平線以下。

## 1.4.155 — 單一大潑墨與猴子偷錢提示

- 潑墨改用單一大圖覆蓋整片海面，不再散佈多張小圖。
- 猴子偷錢依裝置角色顯示不同提示：發動者、被偷者與其他玩家各有專屬訊息。
- AI 被偷錢時有 50% 機率送出 😡。

## 1.4.154 — 猴子隨機偷對手資金

- 修正猴子偷錢只固定偷同一位對手的問題；每次發動改由房主隨機選一位對手。

## 1.4.153 — 潑墨覆蓋更廣與提示物件修正

- 潑墨圖案增至 30 個，向左右與畫面底部延伸，長螢幕也能完整遮蔽。
- 修正潑墨提示：施放者只看見確認訊息，受害者才看見「誰對你潑墨」；房主被潑墨不再誤顯示施放訊息。
- 角色「魷魚」改名為「墨魚」（id 不變）。

## 1.4.152 — 技能冷卻重置與潑墨覆蓋擴大

- 重新開始（投票或下一局）時清除所有角色技能冷卻與潑墨／冰凍狀態。
- 潑墨圖案增至 14 處並覆蓋左側，移除原本的暗化背景。
- 被潑墨的玩家會在畫面頂端看到是誰潑墨的提示。

## 1.4.151 — 潑墨更不透明與更大覆蓋

- 潑墨圖案改為完全不透明，並稍微加深底色阻擋對手視野。
- 潑墨數量由 7 個增加到 11 個，尺寸同時放大以補齊海面縫隙。
- 5 秒持續時間與房主仲裁同步不變；其他技能不受影響。

## 1.4.150 — 潑墨改用潑墨圖案

- 魷魚潑墨不再只是把畫面變暗，改為在海面上散佈數個真正的潑墨圖案（透明 PNG），持續 5 秒。
- 潑墨仍由房主計時同步到對手；其他技能、牌圖與玩法不變。

## 1.4.149 — 修復潑墨遮罩沒有顯示

- 修正 `#inkOverlay` 的 CSS 選擇器原本寫成 `#ink-overlay`，與 HTML id 不符，導致遮罩即使觸發也沒有樣式、完全看不見。
- 潑墨現在會在對手畫面正常蓋住海面並於 5 秒後消失。

## 1.4.148 — 技能由房主仲裁讓潑墨送達對手

- 賓客發動技能時先送房主仲裁，由房主廣播結果，對手螢幕才會出現潑墨遮罩與冰凍效果。
- 技能冷卻由房主結果同步到所有裝置，施放者按鈕立即顯示剩餘秒數。

## 1.4.147 — 修復魷魚潑墨與冷卻

- `inkUntil`／`frozenUntil` 改為以座位為索引的物件（原本初始化為數字 0，在嚴格模式下寫入屬性會拋錯，令技能中斷且冷卻沒有設定）。
- 潑墨廣播改為送出對手的遮擋到期時間，對手畫面才會出現遮罩；冷卻秒數即時更新。

## 1.4.146 — 麻雀百搭牌與角色能力基礎

- 麻雀角色開局獲得一張百搭牌，以新素材 `assets/tiles/wildcard.png` 顯示；百搭牌不能打出、碰或槓。
- 胡牌與聽牌提示皆試過全部 34 種替代牌，列出所有可聽的牌；原有 43 張牌圖不變。

## 1.4.145 — 魚竿握把移到角色右下

- 把魚竿握住的位置（PNG 竿尾與替代線段起點）往角色右下偏移，看起來更像角色用手握著竿子。
- 魚線仍從實際竿尖連到鉤子；鉤子、捕魚判定、多人同步與牌圖完全不變。

## 1.4.144 — 修正小船與魚線速度暴衝

- 修正把絕對時間乘以加速倍率造成的相位暴衝；改用以剩餘時間計算的固定 60 秒加速區間。
- 小船與魚線的相位改為速度的積分，30 秒局與 30 分鐘局的加速幅度一致；時脈仍由房主同步。

## 1.4.143 — 減慢角色速度並更新頭像與選單牌面

- 降低角色（小船漂移、魚線鐘擺）隨時間加快的幅度，避免速度過快。
- 各家副露與本局信息的頭像改用各玩家所選角色 PNG。
- 主選單 14 張牌縮小並改為單行排列。

## 1.4.142 — 角色層級與房間介面整理

- 飛行角色與其他角色置於同一水平線，避免魚鉤被 HUD 遮住。
- 選擇角色改為彩色圓形底色並移除下方四個頭像列；空位不再顯示角色圖。
- 鉤速固定為 1.0×；船漂移與魚線鐘擺隨時間流逝加快。
- 自訂牌型「一心一意」改名為「萬眾一心」。

## 1.4.141 — 只顯示四位玩家角色

- 移除天空中額外的小動物；畫面只顯示自己的角色與三位對手的透明幽靈。
- 聯機開始訊息現在帶上每位玩家的角色，對手會顯示各自選擇的動物，不再全是招財貓。

## 1.4.140 — 十二隻角色與開局選擇

- 加入十二隻 AI 生成的透明角色 PNG；開局前每位玩家可選角色，AI 隨機挑選。
- 房間內四個頭像與玩家列改為顯示已選角色；蜜蜂、麻雀、鳳凰、神龍在水平線上的天空飛行。
- 招財貓換成新的寶船造型；43 張已批准牌圖、HUD／畫布、計分與連線邏輯不變。

## 1.4.139 — 四位玩家皆為貓船對手顯示

- 四位玩家統一使用相同的招財貓小船與魚竿；自己為不透明，其餘三位以透明幽靈顯示。
- 移除原本背景中四隻細小貓船（舊玩家圖示），畫面只保留四位真正玩家的貓船。
- 幽靈船位置沿用各座位的房主時鐘漂移，無新增網路訊息；判定、同步、牌圖不變。

## 1.4.138 — 瞄準魚線平滑伸縮不再瞬移

- 出牌後魚線／魚鉤從竿尖平滑伸長到瞄準長度，不再瞬間跳到鐘擺位置；收竿時也平滑縮回。
- 捕魚判定、多人同步、魚竿角度與鐘摆擺幅全都維持不變；43 張牌圖與 HUD／畫布不改動。

## 1.4.137 — 魚竿提高並讓拋竿跟隨瞄準方向

- 固定在右側的魚竿角度提高，不再近乎平行水面。
- 按下拋竿時，把畫面上魚線＋魚鉤的鐘擺角度設為實際竿角，鉤子會沿玩家看到的瞄準方向射出（中魚判定與連線同步一致）。

## 1.4.136 — 魚竿固定朝右不再擺動

- 繪圖用的魚竿固定在右側不再左右擺動；魚線與魚鉤仍接在竿尖，繼續以 160 度鐘擺擺盪瞄準。
- 捕魚判定與多人同步沿用原本的 rodAngle，完全不變；43 張牌圖與 HUD／畫布不改動。

## 1.4.135 — 放大魚線鐘擺角度並加長魚線

- 瞄準時魚線與鉤子的左右鐘擺由約 ±17° 擴大至約 ±80°（來回約 160°）。
- 魚線預覽長度由 50 增加至 80，仍接在竿尖、與竿子擺動各自獨立。
- cachebust 升至 1.4.135（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.134 — 魚線與鉤子接竿尖獨立鐘擺

- 魚線固定在魚竿尖端，魚鉤從竿尖垂下，用自己的時鐘來回鐘擺以用作瞄準。
- 竿子仍照原本擺動，但與魚線／魚鉤的鐘擺完全獨立；捕魚判定、多人同步與牌圖不變。

## 1.4.133 — 魚線接回竿尖隨竿擺動瞄準

- 魚線重新接到竿尖，鉤子跟著竿子一起擺動，玩家可清楚看到瞄準方向。
- 改回 1.4.131 的呈現方式；捕魚判定、多人同步與 43 張牌圖完全不變。

## 1.4.132 — 魚線與鉤子獨立鐘擺

- 竿維持原本左右擺動；拋竿前的魚線與鉤子改從貓的位置垂下，用自己的節奏像鐘擺輕晃，不再指向竿尖。
- 純視覺改動：捕魚判定、連線同步、牌圖與玩法完全不變。

## 1.4.131 — 魚鉤跟隨魚線方向旋轉

- 魚鉤圖示現在會沿著魚線方向旋轉，瞄準時清楚指向鉤子前進的方向。
- 僅調整顯示；捕魚判定、連線同步與 43 張牌圖完全不變。

## 1.4.130 — 再縮短拋竿前預覽魚線

- 拋竿前的魚線與鉤子瞄準預覽長度由 200 再縮短至 50，只作視覺微調。
- 捕魚判定、連線同步、牌圖與玩法完全不變。

## 1.4.129 — 縮短拋竿前預覽魚線

- 將拋竿前跟隨竿子擺動的預覽魚線由 360 縮短至 200，避免釣鉤垂得太深。
- 只改視覺預覽；捕魚判定、連線同步與牌圖完全不變。

## 1.4.128 — 拋竿前魚線與鉤子跟隨竿子擺動

- 等待拋竿時加入魚線與鉤子的瞄準預覽，會跟隨竿子左右擺動，讓玩家看得出鉤子正指向哪裡。
- 僅改變 drawing：捕魚判定、連線同步、牌圖與玩法完全不變。

## 1.4.127 — 鉤子可更靠近左右邊緣

- 把鉤子左右邊界預留由半張牌寬（66px）縮小至 20px，拋竿可觸及更靠近畫面兩側的水域。
- 拋竿距離上限、水面/海底限制、捕魚判定、多人同步與牌圖皆不變。

## 1.4.126 — 合併單一鉤子

- 畫面魚線直接連到中魚判定用的同一個鉤子，線長自然跟著放線／收線增減。
- 移除先前 75° 視覺鉤子的重複計算，不再在竿子通過垂直時左右跳動；竿子擺動、貓咪乘船、漂移同步與中魚公平性全部不變。

## 1.4.125 — 鉤子碰到海底就收回

- 小船漂移後改從實際船身位置計算可拋竿長度，鉤子碰到海底或畫面左右邊緣便立刻收線，不再飛出畫面。
- 計算鉤與視覺鉤都限制在海面與海底之間；捕魚判定、host 同步與所有玩法幾何不變。

## 1.4.124 — 魚線固定與竿呈約 75 度

- 移除魚線長度固定為竿長 80% 的限制；線長改為跟隨實際鉤子距離。
- 魚線與竿的角度固定維持在約 75 度，不論竿擺到哪個角度都一致。
- 鉤子、捕魚判定、host 同步與所有玩法幾何完全不變；43 張牌圖、HUD／畫布、localStorage、計分與連線均未改動。

## 1.4.123 — 魚線與竿近乎垂直

- 魚線與鉤子改為從竿尖掛起、長度約為竿長 80%，並與魚竿近乎垂直，呈現更自然的垂釣角度。
- 僅調整顯示；捕魚判定、鉤子位置、host 同步與所有玩法幾何完全不變；43 張牌圖、HUD／畫布、localStorage、計分與連線均未改動。

## 1.4.122 — 魚線接上魚竿頂端

- 魚線起點改為實際渲染出來的竿尖位置（從魚竿 PNG 的旋轉變換計算），不再從畫面外的近似點拉出，避免線與鉤顯得飄浮。
- 鉤子、捕魚判定、host 同步與所有玩法幾何完全不變；43 張牌圖、HUD／畫布、localStorage、計分與連線均未改動。

## 1.4.121 — 貓咪握住魚竿

- 魚竿握把改為放在水面貓咪手中，竿身朝上，不再懸在半空；魚線由竿尖連到原本計算出的鉤子。
- 只改畫面呈現，鉤子位置、捕魚判定、船漂移同步與所有玩法邏輯不變。

## 1.4.120 — 小船行進更快、橫越整片海面

- 小船左右漂移加快，並在本風格的整片海域寬度來回移動；漂移仍由房主時鐘推導，四人同步。
- 小船改為正好浮在水面上，不再停留在畫面上方。

## 1.4.119 — 貓咪釣魚船原型

- 加入貓咪坐在小船上的角色圖與魚竿圖（透明 PNG），四人座位先共用同一隻貓示範。
- 小船緩慢左右漂移；竿尖與鉤子由程式計算，魚線由 canvas 繪製，漂移由房主時鐘同步到賓客。
- cachebust 升至 1.4.119（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.118 — 更清晰的招財貓圖示

- 換用下載資料夾中更清晰的 `lucky_cat_transparent.png`，裁切透明背景後作為 favicon 與主選單招財貓。
- 主選單招財貓移動到標題左側；其餘港式風格、牌圖與玩法不變。

## 1.4.117 — 招財貓遊戲圖示與港式風格

- 以 Gemini 生成的招財貓 PNG 作為 favicon 與主選單標題旁的小圖示，附 CSS 舉手動畫。
- 整體風格改用米白／墨黑／朱紅與細膩紋理；不加入線香，43 張已批准牌圖 PNG 完全不變。
- cachebust 升至 1.4.117（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.116 — 房間說明按鈕與本局信息顏色

- 等待房間的「玩法說明」按鈕改用與「表情」相同的樣式，不再顯示為白色而看不見。
- 「本局信息」恢復只顯示圈子數／起糊／上限番數／自訂牌型／金額倍數／每局時間（黑色），不再重複顯示場次與金額倍數。
- cachebust 升至 1.4.116（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.115 — 場次資訊與房間玩法說明

- 「本局信息」的場次／金額倍數／起糊文字恢復顯示並改為黑色。
- 等待房間新增「玩法說明」按鈕，房主與賓客皆可在開局前查閱。
- cachebust 升至 1.4.115（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.114 — 本局信息精簡與槓後即時開始

- 本局信息不再重複顯示場次、門風、金額倍數與起糊；資訊列改為灰色，計分板上方新增「計分」標題。
- 玩家開槓後，只有當其他座位確實可能搶槓（十三么聽牌或可胡該槓牌）才開啟等候視窗；沒人可搶時即時繼續補牌，不再卡五秒。聯機由房主判斷並廣播 `robPossible`，避免賓客因看不到 AI 手牌而誤判。
- cachebust 升至 1.4.114（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.113 — 本局信息與叫牌視窗

- 沒有十三么牌王時，棄牌後不再因 250 毫秒的安全緩衝短暫鎖住胡／槓／碰／上；先按先贏即時生效。
- 場次抬頭改為 `X風第 X 局・門風 X`，開局語音同步讀出；HUD 不再重複顯示門風與起糊。
- 「計分」分頁改名「本局信息」，頂端列出圈子數、起糊、上限番數、自訂牌型開關、金額倍數與每局時間，下方保留計分板與每局派彩紀錄。
- 「各家副露」改名「各家(副露)」；cachebust 升至 1.4.113（牌圖、audio、net 不變）；已直接 push 到 GitHub main。

## 1.4.112 — 胡牌後即時結束候胡視窗

- 單機 AI 胡牌時同步清除十三么牌王優先權與待搶槓狀態，避免其他人被迫等足五秒才輪下一家。
- cachebust 升至 1.4.112（`./tiles.js` 維持 1.4.99、`audio`/`net` 不變）；靜態 10／10、自訂 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.111 — 起始資金與房間開關樣式

- 起始資金預設由 20 改為 128，房間與設定面板同步。
- 房間「自訂牌型」開關改用與設定「背景音樂／音效與語音」相同的滑動開關樣式。
- cachebust 升至 1.4.111（`./tiles.js` 維持 1.4.99、`audio`／`net` 不變）；靜態 10／10、自訂 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.110 — 玩法說明固定關閉與文字更新

- 玩法說明標題列改為固定在面板頂端，捲到任何位置都能按下 ✕ 關閉。
- 移除七對子、人胡、綠一色、藍一色說明的「香港麻雀協會《香港麻雀總例》沒有此番種」一句，並更新牌型一覽的來源／自訂牌型說明文字。
- cachebust 升至 1.4.110（`./tiles.js` 維持 1.4.99，audio／net 不變）；靜態 10／10、自訂 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.109 — 創意自訂牌型

- 新增九個自訂牌型：萬眾一心（13 番，全部同一種牌；四槓共 18 張；不吸收其他牌型）、九五之尊（10 番）、四連刻（3 番）、三色同順／三色同刻／全帶么九／五門齊（2 番）、全求人／斷么九（1 番）。
- 全部受房主「自訂牌型」開關控制，且永遠顯示在牌型一覽底部；三色同順／三色同刻與既有鏡糊糊／雙色同刻並列計番，花么九吸收全帶么九、四連刻吸收對對糊。
- cachebust 升至 1.4.109（`./tiles.js` 維持 1.4.99、`audio`／`net` 不變）；靜態 10／10、自訂 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.108 — 牌型一覽與兩般低

- 牌型一覽固定顯示所有自訂牌型並排在表底，不論房間開關是否啟用；開關只影響計分與語音。
- 兩般低也可辨識同一花色兩組不連續的步高順子。
- cachebust 升至 1.4.108（`./tiles.js` 維持 1.4.99、`audio`／`net` 不變）；靜態 10／10、自訂 7／7、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.107 — 自訂牌型與房主開關

- 按粵語維基《香港麻將食糊牌型》加入自訂牌型（不含冧手胡、鐘鼓齊鳴）：一般高、一般低、缺門、三般高、三般低、一條龍、兩般高、兩般低、鏡糊糊、四般高、四般低、三槓子、三喜臨門、雙色同刻、四歸四、萬綠叢中一點紅、百萬石、紅孔雀；原十三番一律十番，一條龍被九子連環吸收。
- 房間新增房主專用的「自訂牌型」開關，預設關閉；關閉時所有自訂牌型（連既有七對子、人胡、綠一色、藍一色）都不計番、不語音、不在牌型一覽出現，官方牌型不受影響；賓客唯讀並標註「(由房主設定)」。
- cachebust 升至 1.4.107（`./rules.js` 同步，`./tiles.js` 維持 1.4.99，audio／net 不變）；規則 64／64、自訂 5／5、靜態 10／10、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.106 — 槓後鎖定改為灰顯而非隱藏

- 槓後補牌期間，胡／搶槓／碰／上／明槓不再從動作面板消失，改為保持可見但灰顯且停用；「過」仍可用。
- 收竿清空 grabPending 時立即重繪動作面板，按鈕不再因為舊的停用狀態多鎖幾秒。
- 補牌期間的胡／搶槓按鈕也會在按下時重新驗證，杜絕灰顯動作仍可被執行。
- cachebust 升至 1.4.106（`./tiles.js` 維持 1.4.99、`./rules.js` 維持 1.4.97、`audio`/`net` 不變）；靜態 10／10、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.105 — 設定提示、表情回覆延遲與槓後鎖定

- 設定面板在音樂音量下、回到主選單上加入淡灰提示：可能需要關閉靜音模式才聽得到語音廣播，部分裝置的音量滑桿可能無法作用。
- AI 對玩家表情的回覆延遲約一秒，不再即時彈出。
- 玩法說明第 8 項不再粗體。
- 槓後必須先補釣一張牌；補牌前對其他玩家打出的牌完全不能有胡／搶槓／碰／上／明槓動作。
- cachebust 升至 1.4.105（`./tiles.js` 維持 1.4.99、`./rules.js` 維持 1.4.97、`audio`/`net` 不變）；靜態 10／10、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.104 — 訪客表情去重與 iOS 快速點擊

- 非房主玩家送出的表情不再在自身裝置出現兩次：房主轉送時本人忽略自己的表情回傳，其他人仍只看到一次。
- 語音播放期間的快速點擊改為一次性解鎖，重複手勢不再反覆啟動音訊與語音引擎，減少 iOS 短暫卡頓。
- cachebust 升至 1.4.104（`./tiles.js` 維持 1.4.99、`./rules.js` 維持 1.4.97、`audio`/`net` 不變）；靜態 9／9、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.103 — 空位表情、氣泡錯開、語音流暢度與設定重來

- 房間中的空位不再以 AI 身分回覆表情；只有真正 AI 座位會回覆，返回房間時清掉殘留的 `aiStates`。
- 表情氣泡按同時出現数量錯開位置，不同席位或連續表情不再完全重疊。
- 語音相關的按鍵／點擊防護改用本機 `speechActive`，高頻手勢不再逐次查詢原生語音引擎，減少 iOS 快速點擊的短暫卡頓。
- 從主選單開啟設定時隱藏「重來這局」，只有牌局進行中才顯示。
- cachebust 升至 1.4.103（`./tiles.js` 維持 1.4.99、`./rules.js` 維持 1.4.97、`audio`/`net` 不變）；靜態 9／9、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

# 更新記錄

## 1.4.102 — 按鍵語音流暢度、PC ESC 與表情回應

- 語音播放中快速點擊按鈕不再送出 WebAudio 點擊聲，避免 iOS 語音與音訊工作階段互相干擾而短暫卡住；語音結束後恢復正常音效。
- PC 上設定／玩法說明／計分／資料來源可按 ESC 關閉；觸控裝置仍只能用 ✕ 關閉。牌局中按 ESC 會開啟設定。
- 每當你送出表情，每位 AI 有 30% 機會回覆 😀 或 👍；單機與房間等待畫面都適用，只有單機或房主產生並由房主轉送，不會影響計分。
- cachebust 升至 1.4.102（`./tiles.js` 維持 1.4.99、`./rules.js` 維持 1.4.97、`audio`/`net` 不變）；靜態 9／9、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.101 — 按鍵語音與訊息頁 ESC

- 語音播放中按鍵或觸控不再重新啟動音樂，避免 iOS 把正在讀出的句子中斷後再也無法恢復。
- 設定／玩法說明／計分／資料來源只能按右上角 ✕ 關閉；背景點擊與 ESC 都不會關閉，也不會讓操作穿透到牌桌。
- 單機房間／聯機房間／加入房間按 ESC 會先顯示「返回主選單？」確認；取消留在房間，確認才回主選單，避免藍畫面或未開始的牌局。
- cachebust 升至 1.4.101（`./tiles.js` 維持 1.4.99、`./rules.js` 維持 1.4.97、`audio`/`net` 不變）；靜態 9／9、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.100 — iOS 語音與音樂互不干擾

- 第一次點擊或按鍵不再在語音播放中送出靜音解鎖語句；語音引擎繁忙時不重複解鎖，避免 iOS 把正在讀出的句子中斷後再也無法继续。
- 音樂恢復改為短暫重試直到語音引擎真正空閒；長句的超時保護會在引擎仍在發聲時重新計時，不會提早切回背景音樂。
- cachebust 升至 1.4.100（`./rules.js` 維持 1.4.97）；靜態 9／9、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

本專案由單檔 `index.html` 重構為純靜態多檔結構；所有原本列出的問題 B1–B25 都已修復或改由新的規則引擎保證，並以 `tests/rules.test.mjs`（64 項，含 T1–T13 與 1000 場隨機模擬）驗證。

## 1.4.99 — HUD 起糊與 AI 表情

- 移除玩法說明的「前往番數表」按鈕與 `jumpToFanTable()`，三個分頁與 `#fanTableTitle` 保留。
- HUD 局數列新增本場「起糊 N 番」，與門風、資金並列，沿用房主同步的起糊設定。
- 加入 AI 表情回應：出銃 30% 😭／😡、胡牌 30% 😎／😀、你胡 10 番以上時出銃 AI 必定 😡 且其他 AI 55% 👏／👍／😮／🔥、上／碰／明槓 8% 😍／🙏、流局 30% 😮／😂、比賽結束 70% 🎉；只有單機或房主產生並由房主轉送，不影響計分。
- cachebust 升至 1.4.99（`./rules.js` 維持 1.4.97）；靜態 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過，已直接 push 到 GitHub main。

## 1.4.98 — 牌圖只保留平滑邊層

- 依預覽 C 的選擇重做 43 張牌圖：只保留綠／灰兩層平滑邊與圓角，移除烘焙柔陰影與面色重調；輸出改為 120×181 RGBA，`TILE_ASSET_VERSION = 8`，原始素材未改動。
- `css/style.css`、`js/game.js`、`./tiles.js` 的 cachebust 與 README 遊玩連結升至 `1.4.98`（`./rules.js` 維持 `1.4.97`）；靜態檢查 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過，本機驗證完成，未 push 或部署。

## 1.4.97 — 說明分頁、么字與新牌圖

- 玩法說明改為三個分頁：玩法說明、牌型一覽、派彩計算表；操作說明不再受限於六項，「前往番數表」按鈕會先切到牌型一覽再捲到牌型表標題，派彩表與規則來源仍保留。
- 四種自訂牌型（`七對子`、`人胡`、`綠一色`、`藍一色`）排在生成的香港麻雀牌型一覽最底，官方番種與花牌在前。
- 所有 tracked 檔案的舊字（U+5E7A）統一改為「么」（U+4E48）；加入靜態檢查防止回退，玩家字串、牌型 id 與文件一致。
- 43 張牌圖改用核准的烘焙立體邊：`scripts/restyle_tiles.py` 產生綠／灰邊與柔陰影，`scripts/process_assets.py` 可完整重產；輸出為 144×205 RGBA，`TILE_ASSET_VERSION = 7`。移除 1.4.96 的 CSS `::before` 與 canvas bevel，不雙重上色。
- `css/style.css`、`js/game.js`、`./tiles.js`、`./rules.js` 的 cachebust 與 README 遊玩連結升至 `1.4.97`；靜態檢查 8／8、規則 64／64、賠率 12／12、連線 2／2 全數通過。

## 1.4.96 — 番數表改採 HKMA 官方與玩法說明增強

- 番數表改以香港麻雀協會《香港麻雀總例》為唯一番數依據；`花么九` 由 5 番改為 4 番（總例稱「花么」）。
- `七對子`、`人胡`、`綠一色`、`藍一色` 標示為「自訂牌型」，保留原有番數與玩法；「特殊牌型」標籤已移除。
- 玩法說明加入 0–10 番金錢派彩計算表，列出倍率、出銃支付、自摸每家與三家合計，並保留原有公式說明。
- 牌面以 CSS 與 canvas 疊加細微斜角、反光與陰影，不重新產生 PNG。
- 資料來源加入 HKMA 官方規則；README、`CHANGELOG.md`、`AGENTS.md`、`CREDITS.md` 同步更新；三組測試維持 64／12／2 全數通過。

## 1.4.95 — 修正開局語音後的凍結

- 找出真正原因：`aiChooseAndDiscard()` 在 AI 強制出牌時誤用未定義的 `seat`，觸發 `ReferenceError`；例外從 `requestAnimationFrame(gameLoop)` 丟出，使下一次排程沒有執行，魚群、鉤子與計時因此永久停止。問題由 1.4.91 引入，與 1.4.93 的語音排隊改動無關。
- 診斷資料顯示語音呼叫本身即時返回（`durationMs: 0`），凍結發生在約 1.4 秒後 AI 出牌時，而非語音播放期間；已保留 1.4.93 的語音排隊與「前往番數表」按鈕。
- 新增 `tests/browser-ai-discard.test.html`：在真實瀏覽器載入遊戲，觸發 AI 強制出牌並確認手牌減少、河牌增加且沒有例外。修正前測試失敗，修正後通過。
- 加入只在 `?test=1&voice=1` 顯示的語音診斷面板，記錄影格數、最後影格時間、例外與語音呼叫，方便日後追查；一般玩家不會看到。
- README、`CHANGELOG.md` 與 `AGENTS.md` 同步更新；三組 Node 測試維持 64／12／2 全數通過。

## 1.4.93 — 玩法說明快速跳轉與語音不凍結

- 玩法說明標題列新增「前往番數表」按鈕；按下後在說明視窗內捲到牌型一覽，說明仍維持正好六項。
- 語音改為逐句排隊：新語音不再呼叫 `speechSynthesis.cancel()`／`resume()` 中斷正在播放的語句，避免在部分手機上讓語音引擎卡住並凍結畫面；沒有明確粵語語音時仍保持靜默。
- README、`CHANGELOG.md` 與 `AGENTS.md` 同步更新；三組測試維持 64／12／2 全數通過。

## 1.4.92 — 番數表對齊、特殊牌型與房間起糊／上限設定

- 依麻將百科香港麻將規則調整番數：`花么九` 5；`小四喜`、`大四喜`、`坎坎胡`、`十三么`、`十八羅漢`、`連槓開花`、`天胡`／`地胡`／`人胡`、`大花糊`、`綠一色`、`藍一色` 皆為 10。`七對子` 維持 3 番；十三么搶槓由 14 番變為 11 番。
- `七對子`、`綠一色`、`藍一色` 在玩法說明的牌型一覽標示「特殊牌型」；結算細項與語音不變。
- 起糊改為預設 3 番，房主可選 0–10 番。
- 新增「上限番數」房間設定：預設 10 番，亦可選無限。引擎的 `FAN_CAP` 仍是 `Infinity`；由於 PeerJS 不能傳送 `Infinity`，房間與比賽快照改帶可序列化的 `fanCapTen` 布林值，各裝置再推導出 10 或 `Infinity`。
- 保留既有偏離：無限番選項、十三么牌王與其餘先按先贏、出槓按出銃付 `V`；包牌、過水、碰槓優先、多家同胡等流程規則不改。
- 玩法說明維持正好六項；玩法說明、README 與 `AGENTS.md` 同步更新；三組測試維持 64／12／2 全數通過。

## 1.4.91 — 香港麻雀規則表對齊與出槓結算

- `平糊` 容許字牌作將；`小四喜` 吸收 `混一色`；`七對子` 必須七種不同牌，四張相同牌不可當兩對。
- `槓上開花`／`連槓開花` 不再同時計 `海底撈月`；槓與槓之間補花即中斷連槓。
- 開局或第一次補花已滿七花：莊家另計天胡、閒家另計地胡；槓後補花只計槓上開花／連槓開花。
- 新增 `出槓` 結算：第一槓為明槓時，由當初打出被槓牌的人付款；連槓沿用第一槓性質，暗槓／加槓首槓仍按自摸三家支付。派彩摘要與語音會顯示出槓者。
- 修正結算判斷：被天胡／地胡／人胡／花糊／槓上開花等吸收的自摸不再誤判為出銃；明確的吃胡自摸否決與出槓仍優先。
- 玩法說明、README 與 `AGENTS.md` 同步更新；三組測試維持 64／12／2 全數通過。

## 1.4.90 — 吃胡他人打出牌仍計門前清

- `門前清` 放寬為只要求完全沒有碰、上、槓（包括暗槓）；不論自摸或吃胡他人打出的牌都可計 1 番，只有自摸才會另外計 `自摸`。此規則覆蓋 1.4.71「胡對手打出牌不算門前清」的舊設定。
- `九子連環`、`坎坎胡`、`十三么`、`七對子` 等已吸收門前清的牌型番數不變；吃胡刻子仍降為 `對對糊`，但現在可同時計門前清。
- 聽牌提示的吃胡 `rawFan` 會計入門前清，補番建議不再重複列出門前清；玩法說明、README 與 `AGENTS.md` 同步更新。

## 1.4.89 — 九子連環吃胡、坎坎胡單騎、搶槓與十三么牌王

- `九子連環` 明確可在門前清聽牌時吃胡他人打出的牌，仍不加 `自摸`；門前清計算於 1.4.90 放寬。
- `坎坎胡` 吃胡他人打出牌時必須由該張牌完成單騎；吃胡已成刻子降為 `對對糊`，自摸不受影響。
- 新增 `搶槓`（1 番）：明槓可由任何合法聽牌搶，暗槓只有十三么可搶；被搶槓的開槓者視作出銃，槓子與補牌都取消。十三么搶槓共 14 番。
- 新增 `十三么牌王` 優先：該玩家聽牌時，其他胡／槓／碰／上按鈕在五秒視窗內停用，直到牌王胡牌、按「過」（聯機時同步給所有裝置）或視窗結束；多位牌王之間與其餘所有宣告一律先按先贏。玩法說明已明確標示只有十三么有優先權。

## 1.4.88 — 香港麻雀開局與聽牌提示規則修正

- `門前清` 改為必須完全沒有碰、上、槓（包括暗槓）；任何槓子都不再計門前清。
- `坎坎胡` 改為必須完全沒有碰、槓（包括暗槓），番數由 8 改為 13；四暗槓不再是坎坎胡，只保留十八羅漢、連槓開花等牌型。
- `地胡` 改為閒家食莊家開局第一隻打出牌；即使其他座位先打出牌，仍以莊家自己首張為準。只有該張牌的胡牌計 13 番，自摸不再計地胡。
- 新增 `人胡`（13 番）：閒家第一張**非花牌**的鉤中牌即自摸胡牌；先鉤到花牌只亮出，不消耗人胡機會。
- 移除非莊家開局的隱藏第十四張牌探查：莊家維持 14 張起手可即時天胡，其他三家一律 13 張直接拋竿；花牌開局即時胡仍照常。
- 聽牌提示的 `rawFan` 改為直接計算「胡別人打出牌」可得番數：保留無花 1 番，不再扣除自摸／門前清／海底／槓上開花／連槓開花，也不再把坎坎胡降級成對對糊 3 番。明槓與暗槓現在都會列入槓上開花／連槓開花提示。

## 1.4.86 — 延遲語音後的背景音樂恢復

- 語音結束時不再立刻呼叫 `music.resume()`，改為等待 250ms，讓 iOS 的音訊工作階段切換完成後再恢復背景音樂，減少 iPhone／iPad 上的卡頓聲。若期間又有新語音，計時器會取消，避免音樂在語音中途重新播放。

## 1.4.85 — 分開背景音樂與音效開關

- 設定面板把原本的聲音核取方塊改成兩個撥動開關：「背景音樂」只控制背景音樂，「音效與語音」控制語音、按鈕點擊音與打牌碰撞音。
- 兩個開關仍共用 `mf-sound` 一個 key，格式為 `背景音樂,音效語音`（`1`／`0`）；舊的 `true`／`false` 會同時套用到兩者，沒有新增 storage key。
- iOS 語音播放時系統仍會短暫暫停其他音訊；移除語音開始後 100ms 的強制 `music.resume()`，改為只在語音結束或失敗時恢復背景音樂，避免 iPhone／iPad 在語音瞬間出現卡頓。

## 1.4.84 — 修正 iOS 語音與背景音樂互相干擾

- 移除 `navigator.audioSession.type = 'playback'`：實測在 iPhone 上會讓語音與背景音樂落入獨佔的音訊工作階段，語音開始時背景音樂被停住；現在不再強制設定，回到 1.4.81 之前的行為。
- 語音結束或失敗時主動呼叫 `music.resume()`，即使 iOS 短暫暫停背景音樂，也會在廣播後自動接回。

## 1.4.83 — 載入時嘗試自動播放音樂

- 頁面載入時即呼叫 `music.start()` 嘗試播放背景音樂；允許自動播放的瀏覽器一進站就有聲音，封鎖自動播放的瀏覽器（包括 iPhone Safari）仍在主動點按或按鍵後立即開始，行為與之前一致。

## 1.4.82 — 讓網頁音效使用媒體播放設定（已於 1.4.84 移除）

- 曾使用 iOS 17+ 的 `navigator.audioSession.type = 'playback'`，希望能讓 WebAudio 音效走媒體通道；實測語音在 iPhone 靜音模式下仍被靜音，且語音開始時背景音樂會被停住，因此於 1.4.84 完全移除，除錯面板的 `audioSession` 欄位亦一併移除。

## 1.4.81 — 修正手機語音解鎖與測試按鈕

- 首次使用者操作時以靜音語句解鎖 iOS 語音引擎；找到 `Sinji`／`yue-HK` 卻沒聲音的裝置現在應可正常發聲。
- 語音除錯面板加入「測試粵語語音」按鈕，並顯示聲音開關、主音量、是否已解鎖與最後一次發出的句子，方便直接判斷靜音原因。

## 1.4.80 — 手機語音除錯面板

- 開啟 `?test=1&voice=1` 時會在畫面下方顯示語音狀態，列出手機回報的所有語音、是否被選為粵語語音，方便沒有瀏覽器開發者工具的手機直接查看；正常網址完全不會出現。
- 點一下畫面或在 1.5 秒後會重新整理，因為部分手機要在首次操作後才提供語音清單。

## 1.4.79 — 簡化音量標題並擴充粵語語音辨識

- 設定面板的兩個滑桿只顯示「主音量」與「音樂音量」，移除括號說明。
- 語音辨識也接受名稱含 `Hong Kong`／`香港`／`Sin-ji` 的中文語音，涵蓋部分手機把所有中文語音標成 `zh` 的情況；英文香港語音仍不會被選用，普通話亦不會被當成粵語替代。

## 1.4.78 — 主音量與音樂音量分開

- 設定面板新增「主音量」，控制語音、按鈕點擊音與打牌碰撞音；原有「音樂音量」改為只控制背景音樂。背景音樂實際音量為兩者相乘，主音量 0% 時全部靜音。
- 兩個音量仍共用同一個 `mf-volume` key，格式為 `主音量,音樂音量`；舊的單一數字會視為主音量，音樂音量預設 100%，沒有新增 storage key。
- 語音改跟隨主音量；在首次使用者操作時先快取裝置粵語語音，並同步呼叫 `speak()`，改善手機因語音清單延遲載入或 iOS 手勢限制而保持靜默的情況。沒有 `zh-HK`／粵語語音的裝置仍不會改讀普通話。

## 1.4.77 — 完全移除最佳番數

- 移除 `bestFan` 狀態、AI 與聯機訊息中的 `bestFan` 欄位，以及所有最佳番數計算與寫入。
- 不再讀寫 `mf-bestfan`；storage key 只剩 `mf-sound`、`mf-volume`、`mf-fantotal`、`mf-hookspeed`、`mf-gameseconds`。
- 玩法說明與文件同步移除最佳番數描述；胡牌、番數、派彩與聯機結算完全不變。

## 1.4.76 — 移除首頁最佳紀錄

- 主選單不再顯示「最佳紀錄：X 番」，也不再為它保留版面。
- `mf-bestfan` 仍只作為本機紀錄保存，不影響胡牌、番數、派彩或聯機訊息。

## 1.4.75 — 改回裝置粵語語音

- 語音改回使用瀏覽器／裝置提供的 `zh-HK` 或明確標示粵語的語音，音量仍跟隨 `mf-volume`，開關仍跟隨 `mf-sound`。
- 只接受香港／粵語語音；若裝置沒有，`zh-TW`、`zh-CN` 與一般 `zh` 普通話語音不會被拿來替代，該句直接略過，不影響牌局與結算。
- 移除 1.4.74 隨網站提供的 eSpeak NG WASM 與相關授權揭露；流局仍會讀出「流局 時間到，沒有胡牌。」。

## 1.4.74 — 共用粵語語音與流局宣告

- 語音改由隨網站提供的 eSpeak NG WASM 在瀏覽器內合成，固定使用 `yue` 粵語語音與完整粵語字典；所有裝置不論有沒有安裝粵語語音包，都會聽到同一把聲，也不需要為每句話準備 MP3。Web Worker 在第一次使用者操作時預先載入；若瀏覽器不支援或載入失敗，才退回原有的 `SpeechSynthesis`，語音始終不影響開牌與結算。
- 流局時（單機與聯機各裝置）都會讀出「流局 時間到，沒有胡牌。」；整場結束時同一句接著讀出結算結果，不會被第二則語音取消。
- `js/vendor/espeakng/` 收錄 eSpeak NG 的瀏覽器 Worker 與語音資料，採用 GPL-3.0-or-later；來源、版本與授權已列於 `CREDITS.md` 與遊戲內「資料來源」。沒有新增 `localStorage` key。

## 1.4.73 — 開局讀出局數

- 每局開始（含單機、聯機各裝置與重開該局）都會先以語音讀出 HUD 同一行 `X風第 X 局・X 圈`，語音仍是可選功能，不會影響開牌與結算。

## 1.4.72 — 字一色吸收風牌番子

- `字一色` 的 `ABSORBS` 加入 `番子:SEAT` 與 `番子:ROUND`：全字牌胡牌已包含場風／門風番子，不再另外疊加這兩筆番；牌型說明同步標示「已含花么九、對對糊與場風／門風番子」。
- 確認 `大四喜` 仍包含 `對對糊`，並在拆解細項中明確列出；`rules.js` 的快取版本號提升到 `1.4.72`。

## 1.4.71 — 胡對手打出牌不算門前清

- `門前清` 現在必須同時滿足「沒有碰、上、明槓」與「自己摸到胡牌」；即使整手完全暗牌，只要是胡對手打出的牌就不計此番，玩家、AI 與所有結算路徑一致。
- 胡牌細項的「已包含」只會列出實際計入的子牌型，因此胡對手打出牌時，`坎坎胡`、`七對子` 等不再顯示「已包含：門前清」。
- 聽牌補番建議改為「差 X 番；可用花牌、門前清、自摸、海底撈月、連槓開花補番」的寫法，明確標示這些是可用來補足起糊的番種。
- 玩法說明與 README 同步更新門前清定義；`rules.js` 的快取版本號一併提升到 `1.4.71`。

## 1.4.70 — 聽牌提示遵守起糊

- 聽牌提示仍會列出所有結構上可胡的牌，但會另外計算一組只供提示使用的 raw 番數：計算時保留目前花，但不把自摸、門前清、海底撈月、槓上開花、連槓開花與無花算入；坎坎胡在提示中回歸對對糊的 3 番基準。
- 若該張牌靠自摸已可達起糊，只顯示「差 X 番，自摸才夠番」；若連自摸都不夠，才列出補花、門前清（未副露時）、自摸、海底撈月與槓上開花／連槓開花建議。每張聽牌各自顯示自己的提示，多聽時不會混為一談。
- 實際胡牌判斷、語音與結算完全不變，仍由 `qualifyingWin()` 使用完整 result。

## 1.4.69 — 特殊牌型必須由不同牌組成

- 大／小三元與大／小四喜改為檢查不同牌種：兩副白板刻子加中將不再誤判小三元，重複的東風刻子也不能代替南西北風。小三元／小四喜的將必須是尚未組成刻子的那一種。
- 十三么、九子連環、一檯花、花糊與大花糊明確只能由要求的那一組不同牌組成；重複牌不能補足 missing tile。七對子仍按香港規則允許四張相同當兩對。
- `rules.js` 加入快取版本參數，避免玩家沿用舊的判定。

## 1.4.68 — 房主分頁時持續補牌

- 房主分頁或切到其他視窗時，魚海的權威計時改由背景計時器與畫面迴圈共同以真實經過時間推進；即使 `requestAnimationFrame` 被瀏覽器節流，仍會繼續移動、生成並廣播新的牌，不會再讓魚海被 guests 釣空後遲遲不補。
- 補牌改由同一個 `stepHostSea()` 統一處理，背景計時器與畫面迴圈不會重複計算同一段時間；回到前景時立即補足一次。

## 1.4.67 — 末局連莊條件與計分括號

- 修正末局結算：最後一局由莊家胡牌時，只有在結算後莊家已經是資金最高者才結束比賽；若莊家尚未領先，仍照常連莊，讓他繼續有機會追至領先。
- 結算計分板的本局損益改成括號格式，例如 `$185 (+$85)` 或 `$96 (-$4)`。

## 1.4.66 — 開局牌數、末局結算與計分顯示

- 莊家（東）開局直接持有 14 張牌，可先打出或立即暗槓；其他座位仍從 13 張開始，必須先釣起一張牌才會出現暗槓機會，避免開局暗槓少補一張後整局少一張牌。AI 莊家也遵守同一規則。
- 整個比賽最後一局若由莊家胡牌，現在不會再連莊：直接結束比賽並由資金最高者勝出。
- 比賽結束時語音在胡牌宣告後接著讀出 `比賽結束！資金最多：X（$N）.`；流局結束比賽時也會讀出。
- 小局結算畫面的計分板在每人的資金旁加上本局 `+x`／`-x`，方便對照這局的輸贏。

## 1.4.65 — 胡牌通知加確認與重送

- 胡牌通知改為只攜帶結算所需的精簡資料，不再把完整規則引擎結果（含內部欄位）放進 PeerJS 訊息，避免任何巢狀值讓整則通知序列化失敗。
- 訪客胡牌後會在 250/800/1600/2600 ms 重送，直到房主回覆 `winAck`；房主收到訪客胡牌時會先立即轉送，並在 250/800 ms 再轉送兩次，確保其他座位即使遇到短暫丟訊也能看到結算。重複訊息仍以 `winId` 去重。
- `README.md` 的遊玩連結加上版本查詢字串，避免 GitHub Pages 的快取讓玩家繼續執行舊版胡牌處理。

## 1.4.64 — 修正訪客胡牌無法同步

- 找出訪客胡牌只有自己看到結算的真正原因：真實胡牌結果帶有 `fanCap: Infinity`，PeerJS 的二進位序列化遇到 `Infinity` 會丟出 `Invalid integer`，而 `net.js` 又把錯誤靜默吞掉，導致胡牌通知根本沒有送出。房主胡牌之所以正常，是因為房主另外廣播的 `{t:'match'}` 派彩快照沒有 `Infinity`，訪客靠它顯示結算；訪客不會廣播 `match`，所以只有自己看到。
- 所有對外訊息現在先經 `networkSafe()` 轉換為 PeerJS 可序列化的純資料（非有限數字轉 `null`），胡牌通知不再被靜默丟棄。判斷邏輯維持不變：贏家通知房主、房主轉送、各裝置依 `winId` 結算一次；另加入 `tests/net.test.mjs` 防止序列化問題回歸。

## 1.4.63 — 胡牌流程簡化與草書蘭

- 胡牌改為單一權威通知：哪位玩家胡牌就送一個附帶 `winId` 的訊息給房主，房主原樣轉送給其他座位，所有裝置只依 `winId` 去重後直接執行結算；接收端不再因為自己的局次或起糊設定與贏家不同而丟棄通知。重送仍保留，用來補回單一遺失的 WebRTC 訊息。
- 「蘭」花牌改用 Liu Jian Mao Cao 的潦草毛筆字形（草字頭加上草書「兰」）重新繪製，比其他花牌更接近潑墨草書，不再像一般楷書字型；授權資料已更新於 `CREDITS.md`。

## 1.4.62 — 訪客胡牌同步與離房語音

- 房主收到訪客的胡牌訊息時先轉送給其他座位，再檢查自己的局次；即使訪客的間局快照落後房主一步，其他玩家仍會收到並顯示同一個胡牌結算畫面。
- 玩家離開房間時，剩餘裝置除了顯示提示，也會以粵語讀出離開者姓名；房主離開時讀出固定的「房主已離開，請重新開房間」。語音如前為加分功能，不影響連線或遊戲。

## 1.4.61 — 候房表情位置、真實打牌音效與花牌字形

- 候房「表情」按鈕移到四位玩家座位清單正下方，房主與訪客都更容易找到；開門表情選擇器仍會在按鈕下方展開。
- 打出牌的碰撞聲改用 Freesound CC0 錄音中截取的單次麻將牌撞擊聲，按鈕點擊音維持 WebAudio 合成；兩者仍受「背景音樂」開關與音量控制。
- 「蘭」花牌的紅色字樣改用與其他花牌相近的楷書筆觸，字型輪廓已內嵌於原始 SVG，並重新產生 120×160 牌面；素材來源與授權已補充於 `CREDITS.md`。

## 1.4.60 — 聯機胡牌同步、候房表情、音效與粵語宣告

- 胡牌訊息加入局次識別並重送數次；房主同時以派彩快照補發結算，即使某一則 WebRTC 訊息遺失，其他玩家也會看到同一個胡牌結算畫面，舊局的延遲訊息不會影響新局。
- 房間等待畫面加入「表情」按鈕，房主與訪客都能在開局前互送 emoji，氣泡顯示在各座位頭像旁。
- 所有按鈕加入短促點擊音，打出牌時加入麻將碰撞音；兩者都沿用「背景音樂」開關與音量，不使用新素材。
- 胡牌語音加入贏家名稱；自己宣告上／碰／槓時也會以粵語讀出動作。

## 1.4.58 — 胡牌必定結算、設定收納重來與粵語報牌

- 「重來這局」移入「設定」面板，HUD 左側只保留設定、玩法說明與表情。
- 胡牌按鈕不再因鉤子外出或剛釣到牌而失效；按下即結算，且結算畫面與語音失敗都不會讓牌局卡住。網路傳送失敗也不再中斷結算；靜態資源加入版本參數避免瀏覽器使用舊程式。
- 有人胡牌時以粵語讀出牌型與「共 XX 番」（例如「共十六番」），沒有粵語語音的瀏覽會自動略過。

## 1.4.56 — 胡牌即時結算與表情訊息

- 聯機胡別人牌時不再只是停用按鈕等待房主判定：按下「胡牌」即時在本機結算並廣播，所有座位立刻進入同一局結算畫面。
- HUD 加入「表情」按鈕，可送出 emoji；訊息以浮動氣泡顯示在該座位頭像旁，聯機由房主轉送給所有玩家。

## 1.4.55 — 開新場可重設房間與計分顯示起糊

- 聯機整場結束後，房主可在「開新一場」投票期間按「房間設定」回到房間重選設定；全體投完後也會一同回到房間，由房主按「開始遊戲」以新設定開新場。
- 「計分」面板的場次資訊加入本場起糊番數。
- 聯機胡牌宣告即使因網路延遲錯過房主五秒出牌欄，也不再被靜默丟棄；只要該張牌尚未被其他人宣告，仍會即時結算，避免繼續打卻沒有結算畫面。

## 1.4.54 — 起糊設定與聯機結算

- 房主可在房間設定選擇「起糊」0–13 番（預設 0，即不設最低番數）；未達起糊番數的牌型不會胡牌，花糊與天胡／地胡也一併遵守。客人看到相同選單但為停用狀態。
- 聯機胡牌或流局會先切換到結束狀態再派彩與顯示結算畫面，避免例外發生時牌局仍繼續進行。

## 1.4.53 — 等待室顯示房主設定

- 客人進入房間後看到與房主相同的設定畫面，所有設定與「開始遊戲」都停用，並顯示 `(由房主設定)`。

## 1.4.52 — 複製連結按鈕可見

- 房間的「複製連結」改用白底深紅字，不再因白色文字藏在白色卡片上而看不見。

## 1.4.51 — 各家副露顯示資金

- 「各家副露」中每位對手的名稱旁邊新增目前資金（`前有 $`），結算後立即更新。

## 1.4.50 — 結算與 HUD 的局數

- 結算畫面的 `X風第 X 局・X 圈` 改用剛結束那一局的局數，不再固定顯示第 1 局。
- HUD 右上方同一行會保留目前這一局，直到按下「進入下一局／準備下一局」真正開新局才更新。

## 1.4.49 — 關閉分頁即時離房

- 關閉分頁時透過 `pagehide`／`beforeunload` 立即送出離開通知：客人通知房主補 AI，房主通知所有客人顯示「房主已離開」，不必再等 WebRTC 逾時。
- 由設定或房間按離開也使用同一通知，避免房主或客人離開後其他人仍等待；同一房間只送一次通知。

## 1.4.48 — 主選單展示十三么

- 主選單的牌圖改為合法的十三么胡牌：十三種么九與字牌各一張，再加一張重複牌作將。

## 1.4.47 — 幽靈鉤子更緊密

- 竿子姿勢改為每秒廣播 20 次，接收端以速度平滑推估並逐幀校正，幽靈鉤子延遲更低，轉向時也不會跳位。
- 補充設定、玩法說明、重來這局投票與計分不暫停魚海的說明；單機與聯機行為一致。
- 移除「設定」面板中鉤速、每局時間、竿子加速、重來這局與音量提示文字。

## 1.4.46 — 面板不再暫停魚海

- 任何人開啟「設定」、「玩法說明」、「重來這局」投票或「計分」時，魚群、計時、鉤子與 AI 都繼續運作；單機與聯機一致，關閉面板後不會補償跳位。
- 只有切換到背景分頁或其他真正阻塞的視窗才會暫停共用魚海；面板開啟時仍會封鎖畫面與鍵盤輸入。

## 1.4.45 — 出牌欄增加「過」

- 對手出牌欄新增灰色「過」按鈕，按下只關閉該張牌的宣告框，不影響其他出牌欄、AI 宣告或五秒逾時。
- 鉤子外出時宣告按鈕仍會禁用，但「過」可隨時按下；已按「過」的欄位不再接受該次宣告。
- 玩法說明加入金額倍數 B 的派彩公式與出銃／自摸清算方式，並把門前清說明精簡為「碰、上、明槓不計門前清。」

## 1.4.44 — HUD 與設定整理

- 明槓後不再要求立即打牌：單機與聯機都改為回到拋竿、再釣一張牌補槓；碰／上仍須先打出一張牌。
- 「各家副露」移到自己花牌與暗槓的上方；「X風第 X 局・X 圈」移到 HUD 右側，門風與資金改列在其下方。
- 「設定」面板移除鉤速與每局時間，兩項統一在開始前的房間設定；賠率與結算文字統一使用「出銃」。

## 1.4.43 — 竿子擺幅覆蓋魚海上方

- 竿子擺幅改為固定左右各 85 度（合計近 170 度）；鉤子垂直放下直達海底，擺到最側時可觸及魚海上方兩側邊緣，不再只夠到下方。
- 收線上限同時檢查海底與左右邊緣，到達其中一邊就回收，避免近乎水平的鉤子飛出畫面。

## 1.4.42 — 鉤子範圍與宣告提示

- 竿子擺幅加寬，鉤子完全放下時可到達魚海左右邊緣，仍保持完整顯示在畫面內。
- 結算標題已有「胡牌!」，牌型細項不再重複顯示「胡牌！」。
- 對手打出的牌若能讓你胡牌，右側出牌欄會放大成與自己摸牌相同的綠色「可以胡牌！」提示與大按鈕。

## 1.4.41 — 結算排版與手機打牌

- 結算標題改為「圖示 名稱 胡牌!」；獲勝手牌圖片移到牌型細項下方、共 N 番之前。胡別人打出牌時，該張牌固定在手牌最右邊，與自己摸牌的位置一致。
- 整場勝利者改用大字顯示；單機下一局按鈕改為「進入下一局」，整場結束時兩邊都改為「開新一場」（聯機維持投票）。
- 手機／平板上點手牌第一下先選取並預覽聽牌，第二下點同一張選中的牌才打出；桌面仍可單擊打出。

## 1.4.40 — 遊戲畫面與結算畫面重整

- 遊戲畫面頂端改為顯示「X風第 X 局・X 圈」；計數器只保留門風與資金（金額前加 `$`），不再顯示巡數、番數與最佳。
- 「各家副露」每位對手依序顯示全身圖示、名稱與目前門風；計分板與派彩金額也一致加上 `$`。
- 結算畫面開頭顯示「X風第 X 局・X 圈」，接著是胡牌者、牌型細項、本局與累計番數及派彩金額，並附按資金排序的計分板。單機按「準備下一局」直接開新局；聯機由所有真人按「準備下一局」後同步開始，兩邊都可「回到主選單」。

## 1.4.39 — 精簡設定與宣告框顯示

- 「設定」移除計分設定（圈子數／起始資金／金額倍數），這些數值現在只能在單機房間或聯機房間調整；每局時間預設維持 05:00。
- 出牌宣告框在鉤子下降與收線時不再消失，改為保留方框並禁用其中的胡／碰／上／明槓按鈕；鉤子空手回來或鉤到牌並打出後才會重新啟用。

## 1.4.38 — 設定預設值、全身玩家圖示與動態胡牌宣告

- 起始資金預設改為 20、圈子數預設改為 1 圈；「底注 B」在玩家可見位置改名為「金額倍數」，賠率公式與數值不變。
- 四位玩家（竿旁與等待室）改用全身圖示：幼羚、允行、一心與念慈各有不同造型；一心與念慈為女性。
- 五秒宣告框在手牌改變後立即重算：先鉤到牌並打出後，原本只能上／碰／明槓（或完全不能動作）的舊出牌可以即時出現「胡牌」，失效的上／碰／明槓按鈕則不再保留。按鈕按下時也會重新驗證，避免過期或無效的宣告。
- 修正 AI 延遲宣告沒有即時重驗的問題：若 AI 在等待期間鉤到牌、補槓或打出牌，舊的胡／碰／上／明槓會被取消；四副露時仍可胡最後一張牌。

## 1.4.37 — 單機等待室、聯機用語與玩家圖示

- 主選單按「單機遊戲」現在先進入單機房間：三位 AI 對手自動補位，沒有房間代碼與分享連結，調整鉤速／每局時間／圈子數／起始資金／底注 B 後按「開始遊戲」才開局。
- 房間設定順序改為鉤速 → 每局時間 → 圈子數 → 起始資金 → 底注 B；所有玩家可見的舊用語統一改為「聯機」。
- 四位玩家（竿旁與房間等待室）改用四種不同圖示，不再重複使用同一個頭像。

## 1.4.36 — 場次計分、資金與連莊

- 新增純模組 `js/payout.js`（含 12 項測試）：按香港麻雀賠率表計算 V(f)＝`2^番 × B`（番 ≤ 4）／`16 × 2^⌊(番−4)/2⌋ × (單數番 1.5) × B`（番 ≥ 5）；出銃時由出銃者付 V，自摸三家各付 V／2、贏家共得 1.5V。
- 單機在「設定」、聯機由房主在大廳設定每人起始資金（1–100,000,000，滑桿加輸入）、圈子數（1–4）與底注 B（1×–100×）；開局後鎖定，資金與設定同步到其他玩家。
- 每局派彩後更新 HUD 資金；「計分」面板顯示四家資金排名、圈風／連莊與每局紀錄。結算畫面列出派彩與資金明細。
- 莊家胡牌即連莊（莊家與風位不變、不推進圈數）；非莊家胡牌或流局換莊並推進一手。有人破產或打完指定圈數即整場結束，資金最多者勝；「再玩一局／再來一局」以原設定重開新場。

## 1.4.35 — 暗槓內嵌提示、頭像與重新開始修正

- 開暗槓不再跳出全螢幕視窗，改成像胡牌一樣在竿子左側顯示「開槓／不開槓」內嵌提示；起手四張與摸牌後四張都適用。
- 竿子旁邊的玩家頭像移除白框、「你」字與名字，只保留四個依座位排列的彩色頭像；聯機等待室也加入同一組頭像。
- 修正按「重來這局」後魚群跳位：重新發牌時會清掉舊回合的暫停計時，不會把暫停時間補到剛生成的新魚上。

## 1.4.34 — 房間設定、死房間與玩家辨識

- 房主除了拖曳滑桿，也可以直接輸入每局時間（分:秒或純分鐘），設定會立即同步給所有客人。
- 已離開或失效的房間代碼在本次瀏覽器工作階段中會被記錄；再次輸入同一代碼會立刻顯示「房間已關閉，請重新開房間。」，不再重新連線到 PeerJS 的殘留 ID。客人也要收到房主的 welcome 才會進入房間畫面，不會再看到沒有房主的空房間。
- 竿子旁邊新增四位玩家的頭像（依座位排列，自己有白框標示），幽靈鉤子旁邊也會顯示所屬玩家的名字，一眼就能分辨是誰的竿子。
- 修正房主按下「設定／玩法說明／重來這局」時魚群凍結、關閉視窗後魚群位置對所有人大跳的問題：現在開啟任何彈窗與切換分頁採用同一套補齊機制，關閉後依實際暫停時間一次補齊並立刻廣播快照，魚群位置不會跳動。

## 1.4.33 — 宣告框、AI 收竿與魚海同步

- 打出牌的「宣告框」現在只在自己真的能胡／碰／上／明槓時才出現；單純的提示框不再佔滿畫面。補到新牌後若剛才的牌變得可宣告，也會立即重新計算。
- AI 鉤到魚的瞬間不再直接把牌放進手裡：鉤子會帶著牌一路收回，回到竿頭才入手、檢查胡牌與開槓，再稍微延遲才打出；其他裝置也能看到 AI 鉤子上的牌，收竿動畫與玩家一致。
- 魚速改為以固定參考寬度（1920）計算，不再取決於房主畫布寬度；手機房主與 PC 客人現在游速一致，房主轉向也不會改寫魚速。
- 房主切換分頁時魚海會暫停，回到遊戲時依實際離開時間一次補齊並立刻廣播快照，客人端不再出現魚群往回跳的現象；客人端推估也設有上限，長時間斷線不飄到畫面外。

## 1.4.32 — 固定 HUD 與魚海範圍

- HUD 改為固定高度，適度縮短並把剩餘空間平均分配到各列，不再在底部留下一大段空白；花牌、完整的各家副露、手牌與提示列仍能一次顯示，不需要捲動，也不會改變 HUD 或畫布大小。
- 各家副露回到原本的位置（手牌上方），固定展開、不能收合；牌圖大小與間距與原本完全相同，並保留「打出 → 暫無聽牌」提示列的完整高度，牌圖不會被裁切。
- 魚的座標改為相對於海寬的正規化數值，不再用絕對像素；房主切換分頁後返回、縮小化或調整視窗大小時，魚群不會再跳位或改變與其他玩家的相對位置。縮小化時出現的零尺寸畫布也被忽略，不會把海寬算成無限大。
- 畫布與魚海範圍只隨視窗大小改變；聯機遊戲中房主操作面板不會再讓其他玩家的魚群位置跳動。

## 1.4.31 — 聯機同步與房間狀態修正

- 修正 AI 永遠鉤不到魚的問題：收竿時也會判定鉤中，下降途中逐幀檢查，並保留出鉤到海底的動畫。
- 客人拋竿時改為先送給房主，再由房主轉送給其他三家；現在四位玩家都能看到彼此（含房主與客人）的幽靈竿。
- 客人端魚群改為以房主快照為目標平滑推估，不再每 0.1 秒硬跳一次，游速與節奏也跟房主一致。
- 各裝置的「宣告框」改用房主時鐘期限，倒數在同一時刻結束。
- 房間已滿時直接顯示「房間已滿，請換一個房間。」並回到輸入代碼畫面；若房主已離開但 PeerJS 仍接受連線，六秒內收不到房主回應即顯示「房間已關閉，請重新開房間。」，不會留下無法開始的房間。
- 玩家離開時其他裝置會收到通知；主動離開的人不會誤顯示「房主已離開」。結局回主選單再開新房間也不會再跳出舊的「流局」結果。
- 重新開始投票顯示發起人名稱（自己才是「你」），並在自己的座位後標註「（你）」。

## 1.4.30 — 共用魚海與完整 AI 玩家

- 移除有限牌牆與 AI 輔助發牌：魚和起手牌都來自無限加權牌池（普通牌每種權重 4、花牌每種權重 1），完全隨機、沒有四張上限，同一種牌可以同時出現在聯機手上；`decompose()` 與 `isSevenPairs()` 已放寬，規則測試增至 64 項。
- 四位玩家共用同一片海：房主擁有魚的位置快照與「先要求先贏」裁定，其他人看到的是同一條魚；對手鉤子以半透明幽靈竿顯示，客人端不再各自跑一套魚群。
- 三位對手（單機與房主端 AI 座位）改為完整玩家：各自有私人手牌、花牌、副露與竿子，會補花、開槓、選牌打出、自摸、花糊及對別人出牌宣告胡／碰／上／明槓；任何玩家（含 AI）胡牌都能結束牌局。
- 「各家副露」只列出其他三家的副露與花牌牌圖／花數（自己的部分仍在 HUD），並縮小牌圖以適應窄螢幕。
- 房主轉送客人端的幽靈鉤子位置，讓四人都能看到彼此的竿子；AI 開槓後也必須補到下一張魚才能打出，花牌補槓不會過早解除鎖定。
- 修正 AI 竿子等待出鉤時沒有跟著擺動的問題：現在與玩家使用同一個擺動上限，每次出鉤前先掃到選定角度（含兩側底角），下降與收竿途中都會判定鉤中，且仍會到達海底，而不是固定在約 30° 或半途收竿。
- 修正客人端魚群卡在畫面左側的問題：快照中的正規化座標現在換算成各裝置自己的畫面寬度。
- 單機也改用多位對手出牌宣告框（每位對手一個、各自五秒倒數）；聯機倒數改由房主系統時間同步，房主切換分頁不會暫停或與客人不同步。
- 牌局中按「重來這局」改為所有真人投票：好友加入時先填補空位、沒有空位才頂掉 AI，四位真人時拒絕加入。
- 玩法說明第 3 點改為完整 AI 玩家與出牌宣告說明，第 5 點改為無限隨機魚池說明；README 同步移除舊 AI 輔助章節。

## 1.4.29 — 等待室座位管理與碰上槓限制

- 等待室提示「所有人加入後，請等待房主按下「開始遊戲」。」移到最上方並放大。
- 新房間一開始只有房主與三個空位；房主可逐位按「加入 AI／移除 AI」決定要使用幾位 AI，好友加入時會優先頂掉一個 AI 座位；開局時剩下的空位才自動補 AI。
- 修正點擊房間背景會讓房間選單消失的問題。
- 從拋竿瞬間就鎖定碰／上／明槓，必須先把釣到的牌打出才能再宣告；同時限制最多四組面子，避免手牌超過 14 張或四組面子加一對將的上限。
- 再來一局投票放寬座位比對，確保加入房間的好友同意後房主能順利同步開局。

## 1.4.28 — 加入房間流程與再來一局

- 主選單不再顯示房間代碼輸入框；「聯機遊戲: 加入房間」會先跳出代碼輸入視窗。兩個聯機按鈕改為「聯機遊戲: 開新房間」與「聯機遊戲: 加入房間」。
- 加入房間後固定停留在等待室，畫面不再顯示遊戲中的 HUD 與倒數；必須由房主按下「開始遊戲」才會四人同步開局，`?room=XXXX` 連結也走同一流程。
- AI 座位在所有名稱顯示加上 `(AI)` 標記，包含座位表、出牌欄、各家副露與胡牌結果。
- 胡牌或流局時顯示明確的「遊戲結束」畫面，提供「再來一局」與「回到主選單」；所有真人玩家都同意後，房主自動同步開始新一局，有人未同意則繼續等待。

## 1.4.27 — 玩家名稱與副露顯示

- 單機與房主預設名稱改為「幼羚」，加入房間的好友依座位預設為「允行／一心／念慈」。主選單、房間大廳與設定皆有「玩家名稱」欄位可修改；聯機時名稱會同步到其他裝置，胡牌與出牌欄也改用該名稱。
- 「各家副露」不再顯示自己的副露，只列出其餘三家。

## 1.4.26 — 四人 P2P 聯機模式

- 主選單改為「單機遊戲／開新房間／加入房間」；新增 PeerJS 房間大廳，顯示四位房間代碼、分享連結（`?room=XXXX` 會自動帶入並加入）、座位表與空位 AI 補位。PeerJS 由 CDN 載入，並附本機副本作為 CDN 失敗時的備援；不需要帳號或自建伺服器。
- 房主在大廳選擇鉤速與每局時間，開始後同步給所有人並鎖定，任何人不能中途更改。房主只轉送訊息並以「先按先贏」裁定宣告；每台裝置仍各自執行自己的牌牆、魚群與手牌，不發牌也不驗證他人規則，胡牌由各裝置用本地 `rules.js` 判定後廣播。
- 聯機時改為每位對手各一個出牌欄（各五秒倒數），`上` 只在上家欄位出現；碰／上／明槓成功後必須先打出一張牌才能再宣告。單機與聯機的出牌欄都不再顯示「過」，逾時自動放棄；竿旁「可以胡牌！」提示仍保留「胡牌／過」。
- HUD 下方新增可折疊的「各家副露」，列出四家碰／上／明槓與暗槓（暗槓維持兩張蓋牌、兩張亮牌）；單機模式不顯示此面板。
- 任一玩家胡牌或時間到流局時，四台裝置一起結束並顯示相同結果。房主離線時顯示「房主已離開，請重新開房間」，不進行房主轉移。設定「回到主選單」在聯機模式會先離開房間再回主選單。

## 1.4.25 — 主選單與線上遊玩連結

- 載入完成後先顯示「香港麻雀釣魚」主選單，提供「開始遊戲／玩法說明／設定／資料來源」與最佳紀錄；按下「開始遊戲」才派牌並開始計時，選單顯示期間遊戲暫停。
- README 開頭加入 GitHub Pages 線上遊玩連結。
- 設定面板新增「回到主選單」按鈕：遊戲中可隨時放棄這局返回主選單，清除未處理的胡牌／宣告提示，下次開始會重新派牌。
- 竿旁「可以胡牌！」提示框放大：邊框、牌圖與「胡牌／過」按鈕都放大，更容易看清與點按。

## 1.4.24 — 竿旁胡牌提示與音樂音量

- 自己釣牌（或槓補牌）成胡時不再立刻彈出「可以胡牌！」視窗；改在釣竿左側顯示與右側對手出牌列相似的行內提示，列出胡牌牌圖與「胡牌／過」按鈕（同時可開槓時增加開槓按鈕）。按「胡牌」才進入原本的胡牌結算視窗；按「過」則回到打牌狀態。開局天胡／地胡仍即時結算；八花大花糊仍即時胡牌。
- 實作花糊拒絕：七花（含開局七花）出現時可在竿旁選「過」拒絕，之後只接受八花即時胡；若之後以手牌胡牌，`withFlowers()` 會在 `context.declinedFlowerWin` 時加計花糊 3 番（吸收自摸與花牌番），並新增對應規則測試。
- 「花么九」牌型說明補上「（已含對對糊）」，與疊加吸收規則一致。
- 「自摸」牌型說明精簡為「自己摸到胡牌。」，移除括號內的遊戲實作註記。
- 設定面板新增「音樂音量」滑桿（0%–100%，0% 即靜音），立即套用到背景音樂並存為 `mf-volume`；原有音樂開關仍可單獨停用音樂。HUD 上的「音樂：開／關」按鈕已移除，音樂改由設定面板統一控制。
- 「重新開始」按鈕由畫面底部控制列移到上方 HUD，並改名為「重來這局」；按鈕由左至右為「設定」「玩法說明」「重來這局」，計時器置中；底部不再顯示控制列。
- 「玩法說明」仍為六項，三位對手輪流出牌的說明獨立為第 3 項。

## 1.4.23 — 海底撈月與自摸分開計番

- 依玩家回饋，**海底撈月**不再吸收**自摸**：牌型說明改回「倒數剩餘 5 秒內胡牌。」，`ABSORBS['海底撈月']` 移除 `自摸`。倒數 5 秒內自摸胡牌時，海底撈月 1 番與自摸 1 番分開計算（例如門前清＋平糊＋海底撈月＋自摸共 4 番）；胡對手打出牌時仍計海底撈月 1 番，但沒有自摸。
- 花糊或大花糊在最後 5 秒胡牌時也另計海底撈月（七花＋海底撈月共 4 番）；花糊本身已含自摸的規則不變。玩法說明、README、AGENTS 與規則測試同步更新。

## 1.4.22 — 疊加吸收、地胡與花糊／海底撈月計番

- 規則引擎以 `ABSORBS` 表取代原本的互斥群組：牌型 A 若必定包含 B，就只計較高番的 A；偶爾重疊的牌型仍可疊加，共用的子牌型以「重疊扣減」扣回一次（例如坎坎胡＋花么九的對對糊扣 3 番）。胡牌細項會列出「已包含：…」與重疊扣減，`rawFan`／`totalFan` 都計入負數調整。
- 刪除 `番子` 的 blanket 抑制：每次三元牌或場風／門風刻子都產生一筆帶 `tile` 的番子，再由大三元／大四喜／小三元等吸收。番子也移出「小番」清單，只有番子時不再同時出現雞糊。
- 修正自摸與暗槓：`context.selfDraw` 不再受 `open` 副露影響；碰／上／明槓只抑制門前清。暗槓（`open: false`）仍視作暗刻，可計門前清與坎坎胡，因此九子連環／十三么／七對子仍保持必須完全沒有副露。
- 花糊由 2+自摸 1 改為固定 3 番（已含自摸），不再另列自摸；大花糊仍為 8 番。`flowerWinResult(flowers, seatWind, fanCap, context)` 現在可與槓上開花、連槓開花、海底撈月、天胡／地胡共用同一套吸收規則：七花補槓胡牌為 3+2−1=4 番。開局七／八花若該玩家為莊家／非莊家，也分別加計天胡／地胡。
- 新增 **地胡（13 番）**：非莊家開局補花後第一次自摸成牌，已含自摸與門前清，與天胡互斥。開局第一張自摸會依場風與門風決定天胡或地胡。
- **海底撈月**說明改為「倒數剩餘 5 秒內胡牌（已含自摸）」，仍為 1 番；除自摸外，倒數 5 秒內胡對手打出牌也計此番，且不另計自摸。
- 更新所有受影響的 PATTERN_TABLE 範例與說明、`specialHand`（凡 10 番以上或花糊／大花糊）、README、玩法說明與 CHANGELOG；規則測試由 44 項增至 60 項，新增 T1–T13、ABSORBS 番數不變式、開局花糊加計天胡／地胡與 claim-win 海底撈月測試。

## 1.4.21 — 記憶翻牌、對手出牌與碰／上／明槓

- 約每七張魚有一張在出現 3 秒後翻到背面，3 秒後再翻回正面考驗記憶；鉤起的瞬間會翻開。計時只在遊戲未暫停時推進。
- 牌背改為翠綠色（保留原有花紋），素材版本提升到 `v=4`；`scripts/process_assets.py` 重新產生時也會套用同一配色。
- 沒有花牌時不再顯示「花牌 0/8」，直接隱藏花牌面板。
- 加入三位對手（允行、一心、念慈），從開局起不停按門風順序輪流從牌牆隨機打出一張牌，不參考玩家手牌、也不套用 AI 輔助。每張牌展示 5 秒後自動換下一位，桿子持續擺動、玩家可照常遊戲；牌圖、出牌者與門風及胡／碰／上／明槓／過按鈕都顯示在釣竿右側，HUD 不再顯示對手資訊，也不再彈出通知視窗。胡／碰／明槓可向任一對手宣告，上只允許向玩家的上家（前一個門風）宣告；可選「過」或逾時自動換牌；碰／上後需再打一張，明槓後直接再釣補牌。
- 移除「無牌可釣」流局：牌牆用盡後會回收打出的牌繼續補魚及供對手出牌，海中不會無牌可釣；只有時間到才會流局。
- 修正打牌後沒有回到拋竿狀態、導致碰到對手出牌並碰／上後無法再釣牌的問題；現在打出牌（包含碰／上後的強制打牌）都會回到可拋竿狀態。
- 對手出牌面板上移到竿頭上方，避免遮住海中的牌；只有當玩家可胡／碰／上／明槓時面板才會上下跳動。
- 規則引擎新增 `open` 副露旗標並正確分辨上（順子）與碰／槓（刻子）；碰／上／明槓不再計自摸與門前清，暗槓維持原本可計自摸的行為。
- HUD、胡牌細項與範例牌型只把暗槓的首尾兩張蓋牌，開牌一律正面；玩法說明與 README 同步更新。

## 1.4.20 — 可輸入時間、更換古箏曲目與最佳番數修正

- 「每局時間」新增文字輸入框，可直接鍵入「分:秒」（例如 05:00、0:30、30:00）或純分鐘數，並與滑桿同步。
- 移除只有約 9 秒的 `lotus-guzheng-chops.mp3`，改用兩首較長的 CC0 古箏曲目：`Ghuzheng Fantasie`（約 1:43）與 `guzheng solo`（約 1:25）。
- 「最佳番數」改為記錄單局胡牌的最高番數，不再記錄累計番數。
- 玩法說明移除舊的步驟 2、3、4、5、11；聽牌提示不再顯示剩餘張數。
- 所有「落牌」用語統一改為「聽牌」。
- 「七對子（嚦咕嚦咕）」由 7 番改為 3 番。
- AI 輔助發牌移除強度選擇器，固定永遠開啟（約七成新魚配合手牌）。新的 `getAssistTiles()` 除了聽牌與補槓，還會針對十三么、七對子、綠一色、藍一色、花糊、大花糊及各種特殊牌型引導魚群；並改用輕量牌數統計，避免先前 `getUsefulTiles()` 每次約 640ms 的延遲。
- 打牌階段的聽牌提示改以牌面圖片顯示打出牌與聽的牌，不再只顯示文字牌名。
- 打牌階段滑鼠移過（或鍵盤聚焦）手牌即選中該牌，聽牌提示只顯示選中牌的結果；綠色框仍標示所有可令聽牌的打法。
- 暗槓改與花牌共用同一列顯示，移除獨立的「暗槓」區塊以節省 HUD 空間。
- 打牌階段能打出後聽牌的手牌會上下跳動，更容易注意到（系統偏好減少動態效果時不跳動）；打出、胡牌或流局後會立即停止，不再殘留動畫。
- 移除 AI 輔助發牌的開關，輔助固定永遠開啟；移除 HUD 上的「AI 輔助發牌」按鈕。
- 「鉤速」滑桿從 HUD 移到設定面板；番數上限固定為無上限並移除該設定，設定面板亦不再顯示 AI 與番數上限的說明文字。
- 修正「蘭」花牌素材上的簡體「兰」字為繁體「蘭」。
- 玩法說明調換第 2、3 點順序；詳細 AI 輔助規則改放在 README，不在遊戲內顯示，並新增測試驗證每種普通牌型的最後一張胡牌與各特殊牌型家族的候選牌。

## 1.4.19 — 每局時間下限改為 30 秒

- 「每局時間」範圍改為 00:30–30:00，移除 00:00 選項與即時流局行為，避免重新開始時一直卡在流局。
- 舊有或異常的 0 秒設定會自動提升到 30 秒。

## 1.4.18 — 自訂每局時間與 AI 說明

- 設定新增「每局時間」滑桿，範圍 00:00–30:00、以 1 秒為單位；調整後立即重新計時，00:00 會即時流局。鉤子的時間加速改以目前設定長度計算。
- 設定與玩法說明加入 AI 輔助發牌的簡短說明：魚群會較常出現目前聽的牌，強度越高越明顯，關閉則完全隨機。

## 1.4.17 — 雙番風刻計兩番

- 場風與門風重疊的風刻現在計 2 番，胡牌細項顯示「番子（場風／門風）（2 番）」；先前只計 1 番。
- 「鉤速」滑桿與隨巡數／時間的加速現在同時套用於竿子左右擺動、出鉤與收鉤；先前只影響出鉤與收鉤。
- 鉤到的花牌與補槓牌現在會跟鉤子一起被拖回，不再中途消失；一般魚牌行為不變。
- 點擊「重新開始」或「再玩一局」不再把巡數重設為 1；巡數與其帶來的逐步加速會沿用目前數值。
- 同步更新番子牌型說明與 README。

## 1.4.16 — 牌型說明與番種更新

- 番子刻子現在會在胡牌細項標明中、發、白或場風／門風；場風與門風重疊時顯示「場風／門風」。
- 加入自訂 13 番牌型 **綠一色**（二、三、四、六、八索或發財）與 **藍一色**（東南西北、白板或八筒），各有通過規則引擎的範例與測試。
- **對對糊**改為只有刻子的 3 番牌型；**坎坎胡**限沒有碰、槓過的四暗刻（8 番），兩者不疊加，花么九仍優先。
- 更新坎坎胡、十三么、大三元、小三元的說明；一檯花範例移除多出的春。
- 玩家可見文字不再提「牌牆」用罄；無牌可釣時只顯示流局，內部牌池仍照常運作。
- 測試由 30 項增至 35 項。

## 1.4.15 — 花牌與暗槓改由玩家自行鉤補牌

- 花牌牌面現在先疊在與其他牌相同的 CC0 `Front.png` 底圖上，不再透出背景；牌面路徑加入版本號，避免瀏覽器繼續使用快取的透明舊圖。
- 遊戲中釣到花牌只會亮在花牌區，不再自動從牌尾抽一張；玩家自行鉤起下一張。起手花牌仍補足 13 張，以保留天胡檢查。
- 開暗槓後不再自動補牌；玩家自行鉤起的下一張才視為槓上補牌，仍可計「槓上開花／連槓開花」。
- 玩法說明與 README 同步更新；規則引擎、番數與牌 ID 不變。

## 1.4.14 — 更換卡通化花牌牌面

- 8 張花牌由純文字框線改為真正的花／季節插畫，並沿用與現有牌面相同的 FluffyStuff 色系與卡通風格。
- 新素材來自 Lilia Chen May Wither 的 `mahjong-tiles` 花牌 SVG（CC0，延展自 FluffyStuff），原始 SVG 與柵格化 PNG 保留在 `assets/tiles/raw/flowers/`，產生腳本同步更新。
- `CREDITS.md`、`README.md` 與遊戲內「資料來源」已補上新作者與授權；規則、番數與牌ID 均未變動。

## 1.4.13 — 讓斜放鉤子也直達海底

- 修正上一版的假設：固定 `MAX_HOOK = 990` 只在竿子完全垂直時才會到畫面底緣；竿子擺動時，鉤子仍會離底 4–252px。
- 放線上限現在依目前竿角計算：`(WORLD_H - ROD_BASE_Y) / cos(角度) - ROD_LENGTH`。因此不論竿子擺到哪個角度，收線前鉤子都會剛好到達海底。
- 擺動上限同步改為 `atan((畫面半寬 - 鉤子邊距) / 水深)`，避免斜放加深後鉤子跑出畫面；直立時仍為 0°。

## 1.4.12 — 修正收線誤刪牌與加深鉤子行程

- **修正收線誤刪牌**：鉤子已經鉤到牌時，回程碰到其他牌不再觸發第二次抓取；先前 `lastDraw` 會被覆蓋，令新碰到的牌憑空消失、原本的牌也被丟掉。空鉤回程仍然可以補抓。
- **鉤子直達海底**：`MAX_HOOK` 由 940 增至 990，使 `ROD_BASE_Y + ROD_LENGTH + MAX_HOOK = WORLD_H`；鉤子現在能到達水面下的最底緣。

## 1.4.11 — 放大游動的牌

- 游在水中的牌由 108×144 增至 132×176 邏輯單位（約大 22%）；收線時掛在鉤子下的牌也同步變大。
- 碰撞、游動邊界與鉤子橫向範圍仍使用同一組常數，因此放大後仍可正常鉤到，也不會游出水面或超出畫面。

## 1.4.10 — 放大手牌與花牌

- 牌面尺寸改以可視寬度為主：桌面手牌約 54–57px（原 38–44px）、平板 52px、手機 38px；花牌與提示列的牌也按同一比例放大。
- 矮螢幕不再因 `vh` 把牌縮小；小型螢幕同時壓縮控制列、提高 HUD 上限並隱藏空白暗槓區，避免放大後手牌被捲動遮住。
- 各尺寸重新確認：HUD 不溢出、沒有水平捲動、鉤子仍在水線且收到底仍在畫面內。

## 1.4.9 — 加入天胡與 AGENTS.md

- **天胡（13 番）**：起手 13 張普通牌補花後，先偷看牌尾第一張自摸；若已胡牌即以 13 番例牌即時結局。必為門前清，不另計「自摸／門前清」；暗槓後補摸不算。未胡牌時牌牆與花牌完全不變，正常拋竿流程不受影響。
- 牌型一覽由 `PATTERN_TABLE` 自動產生，因此「玩法說明」會自動出現天胡；README、玩法說明與資料來源亦同步更新。
- 新增 `AGENTS.md`，記錄靜態架構、純規則引擎、驗證指令與多項注意事項，供 OpenCode／協作者遵循。

## 1.4.8 — 把過長的釣竿收短

- 竿長由 110 減至 86 邏輯單位；竿座仍在 y=4，因此居中的鉤子正好停在 y=90 的水線，不再深入水中一大段。
- 鉤子圖示由 64px 調回 56px（接近原本的 54px），整體看起來更輕巧，但仍比最初版本明顯。

## 1.4.7 — 加入岸邊陸地

- 山腳下新增一條微波起伏的岸地：土壤、草地與貼近水線的濕沙三層；小屋與竹子改為「種」在岸地上，而不是直接浮在水面。

## 1.4.6 — 加長釣竿與鉤子、海邊換成山水竹林

- **釣竿與鉤子更明顯**：竿長由 40 增至 110 邏輯單位，鉤子圖示由 54px 增至 64px；竿座仍在畫布頂端，所以鉤子只是稍微伸入水面，不會回到面板下方。
- **移除「鐵條」碼頭**：海面上的棕色橫條與木樁改成純 canvas 繪製的遠山、兩間小屋與數簇竹子；不需要額外素材。
- **釣到的牌不被截斷**：收線時掛在鉤子下方的牌現在會限制在畫面底部之內。

## 1.4.5 — 海面提到鉤子下方、HUD 調回適中大小

- **海面大幅上移**：水平線從邏輯 y=340 提到 y=90，畫面只剩鉤子與水面之間很短的一段「空氣」；魚群活動範圍變大。
- **鉤子行程加長**：`MAX_HOOK` 由 690 增至 940，讓鉤子仍能到達海底附近的魚；收放線時間只小幅增加。
- **HUD 調回較大尺寸**：牌面、字型、內距、倒數計時器與花牌區都比 1.4.4 大，但提示列仍保持單行橫向捲動，不會再把面板撐高。

## 1.4.4 — 提示常開、鉤子上移、HUD 縮小

- **移除聽牌提示開關**：HUD 的「聽牌提示」按鈕與設定中的核取方塊都已移除；胡牌與打牌的聽牌提示永遠顯示。
- **鉤子貼近 HUD**：縮短釣竿（110→40 邏輯單位）並把竿座移到畫布頂端（215→4）；靜止鉤子現在就在 HUD 下緣附近，而不是其下方一大段距離。擺動幅度同步改用新的釣竿長度計算。
- **HUD 更緊湊**：牌、字型、內距、間隔、倒數計時器與花牌面板都縮小；提示列改為單行可橫向捲動，避免長文字把 HUD 撐高，留出更多遊戲空間。

## 1.4.3 — 鉤子不再被 UI 遮住

- 畫布現在從 HUD 下緣開始繪製，而不是從視窗頂端；釣竿、魚線、靜止與下降中的鉤子都不會再被面板蓋住。
- HUD 高度會因花牌與手牌換行而改變，因此加入 `ResizeObserver`（視窗縮放時仍會重新計算）；320–1366px 寬度下，收線到最底的鉤子也維持在畫面內。

## 1.4.2 — 只計番數、牌型一覽移入玩法說明

- **移除分數換算**：HUD 改為顯示「番數／最佳」而不是「分數／最佳」，胡牌與流局訊息、共用牌型細項都只顯示番數；`HK_POINTS_TABLE` 與 `fanToPoints()` 已移除，`localStorage` 改用 `mf-fantotal`／`mf-bestfan`。
- **牌型一覽移入玩法說明**：不再有獨立的「牌型一覽」按鈕與視窗；點擊「玩法說明」即可在同一視窗看到玩法與完整牌型表。
- **海底撈月說明精簡**：不再加註「不需摸完牌牆」，規則本體仍為倒數 5 秒內摸到牌並胡牌。

## 1.4.1 — 花牌區放大、海底撈月加入時間條件

- **花牌顯示放大**：HUD 的花牌區改為有邊框與底色的面板，標籤字體加大，花牌由 `--tile-h` 的 0.5× 放大到 0.85×；有花牌時邊框會高亮。
- **海底撈月改規則**：改為**倒數剩餘 5 秒內摸到牌並胡牌**即計 1 番；5 秒前摸到則不算。`winContext().haidi` 改為 `timeLeft <= 5`；牌型說明、玩法說明與文件同步更新。

## 1.4.0 — 回程也可鉤牌、加入花牌

- **收線時也能鉤到牌**：鉤子出去與收回時都會做碰撞判定；先前收線碰到魚只會穿過去，現在同樣會鉤起。
- **加入八張花牌**：牌牆由 136 張改為 144 張（34 種普通牌各 4 張 + 春、夏、秋、冬、梅、蘭、菊、竹各 1 張）。花牌不進手牌；起手或釣到花牌會先亮在 HUD「花牌」區，並自動從牌尾補一張普通牌（補花）。
- **花牌番數依[維基百科香港麻雀番牌列表](https://zh.wikipedia.org/wiki/%E9%A6%99%E6%B8%AF%E9%BA%BB%E9%9B%80%E8%83%A1%E7%89%8C%E5%88%97%E8%A1%A8)**：無花 1 番、每張正花 1 番（東＝春／梅，南＝夏／蘭，西＝秋／菊，北＝冬／竹）、一檯花 2 番（同系列正花不再另計）；集齊七張花牌即「花糊」（2 + 自摸 1 = 3 番）、八張即「大花糊（八仙過海）」8 番，皆為即時胡牌。
- **修正舊有誤名**：原本把七對子叫「花糊」，現已按維基百科改為「七對子（嚦咕嚦咕）」；「花糊」專指七張花牌。
- **牌型一覽與說明更新**：新增花牌番型與範例，玩法說明加入補花、正花與一檯花；牌面素材新增 8 張自行產生的花牌（以 CC0 空白牌為底）。

## 1.3.0 — 計時、選牌、音樂與畫面調整

- **5 分鐘倒數**：HUD 加入大字計時器，最後一分鐘轉紅並閃動；時間到即流局。切換分頁或開啟遮罩時計時暫停。
- **釣到的牌自動成為唯一黃色選取**：移除「剛摸到」的黃色外框，改為直接選取該張牌，不再同時出現兩個黃色框。
- **移除底部「🎣 釣魚」按鈕**：改為點擊畫面或按空白鍵拋竿；提示文字更新為「拋竿釣起你需要的牌吧！(點擊屏幕)」。
- **移除「牌牆」計數**：內部仍使用 136 張牌牆，只是不再於 HUD 顯示。
- **鉤子逐步加速**：速度除既有滑桿外，現在同時隨巡數與已流逝時間提高，最多約為初始的 2.6×。
- **改用真實中國風器樂**：移除程式合成旋律，改用四段 Freesound CC0 曲目（二胡、古箏、揚琴），每首結束後隨機切換不同曲目；可一鍵靜音。來源與授權已加入 `CREDITS.md` 與遊戲內「資料來源」。

## 1.2.0 — 設定與體驗微調

- **番數上限可選**：設定提供「無上限」與「13 番」兩個選項，預設無上限；選擇 13 番時回到封頂計分。
- **背景音樂**：加入三首以 Web Audio API 即時合成的快板中國風（五聲音階）旋律，每次循環隨機切換，不需下載音檔。
- **可關閉聲音**：HUD 的「音樂」按鈕及設定中的核取方塊都能關閉／開啟背景音樂，選擇會存入 `localStorage`。
- **移除中央空狀態文字**：不再顯示「暫無胡牌聽牌」。
- **修正鉤子卡邊**：鉤子擺動幅度現在按畫面寬度計算，全強度高頻擺動時仍不會貼住側邊。
- **每張魚的微小速度差異**：每條魚在生成時除了基礎隨機速度外，再乘以 0.8×–1.2× 的個別係數。

## 1.1.0 — 依玩家回饋調整

- **番數無上限**：移除 8／13／16 番上限設定，`FAN_CAP` 改為 `Infinity`，所有番型確實累加；分數表補上 16／20／25／32 番以上級距，高番胡牌可拿到更高分數。
- **水中牌隨機 360° 旋轉**：每條魚在生成時取得一個隨機角度，並保留輕微的左右晃動。
- **不再鏡像牌面**：移除依游動方向翻轉牌面的處理，由左邊出現的魚也顯示正常牌面。
- **移除「河」的顯示**：打出的牌仍記錄在狀態中，但 HUD 不再顯示河。
- **新增鉤速滑桿**：HUD 上方提供 0.5×–2.0× 滑桿，即時控制拋竿與收線速度並存入 `localStorage`。
- **修正鉤子消失／卡在側邊**：鉤子 X 坐標現在會限制在可見畫面內，狹窄螢幕上摆动時不再跑出畫面。

## 1.0.0 — 完整可玩版本

### 規則引擎（`js/rules.js`，純模組）

| 項目 | 修正內容 |
| --- | --- |
| B1 | 1／2／3／4 個暗槓都能胡；四槓一將判定為十八羅漢。 |
| B2 | 聽牌枚舉涵蓋兩面、坎張、邊張、單騎與九子連環九面聽；尊重牌牆剩餘張數。 |
| B3 | 同一手牌枚舉所有分解，取最高番；`111222333萬` 可正確取順子分解得到平糊。 |
| B4 | 十三么、九子連環、花糊仍需合法牌型，不得用亂牌觸發。 |
| B5 | 槓子在清一色／混一色／坎坎胡中等同刻子。 |
| B6 | 花么九優先於坎坎胡；大／小三元、大／小四喜、清／混一色、花糊／平糊互斥；番數不封頂。 |
| B7 | 槓上開花只在開槓補摸的那一張生效；連續開槓改計連槓開花。 |
| B10 | `PATTERN_TABLE` 的每個範例都由規則引擎產生並經測試驗證，一覽表不再有錯誤範例。 |
| B11 | 十三么、九子連環、花糊必須門前清。 |
| B12 | 牌牆固定 136 張、每種 34 類各 4 張；未釣到的魚放回牌牆，不會複製牌。 |
| B13 | `getUsefulTiles` 對聽牌也回傳可胡的牌，AI 輔助發牌可用。 |

### 前端（`index.html` / `css/style.css` / `js/game.js` / `js/tiles.js`）

| 項目 | 修正內容 |
| --- | --- |
| B8–B9 | AI 輔助發牌分級（低／中／高／關），依聽牌、開槓與向聽挑選水中牌。 |
| B14–B15 | Canvas 使用固定 1080 邏輯高度與 DPR 縮放，滑鼠／觸摸／繪製坐標一致；`dt` 上限 0.05 秒避免切分頁後暴衝。 |
| B16–B17 | 魚的生成有上限與間隔，游出畫面會還牌；完整狀態機（派牌→拋竿→收線→結算→打牌→胡／流局→重開）。 |
| B18–B19 | HUD 改為 CSS 響應式配置；已於 375×667、768×1024、1366×768、1920×1080 驗證無水平捲動。 |
| B20–B21 | 空白鍵／畫面點擊／按鈕皆可拋竿；←/→ 選牌、Enter 打牌、直接點手牌打牌皆可用；河與暗槓可見。 |
| B22–B23 | 提示顯示胡牌聽牌與剩餘張數；打牌階段顯示各牌打出後的聽牌；圈風／門風會隨局數改變並計入番子。 |
| B24–B25 | 牌面全面改用 CC0 PNG（emoji 僅作載入失敗備援）；加入牌型一覽、玩法說明、設定、資料來源、最佳分數。 |

### 其他

- 加入 `CREDITS.md`、`README.md` 與素材下載／處理腳本，所有圖片可在授權明確的情況下重新產生。
- 消除所有已知的主控台錯誤；禮貌降級：圖片載入失敗時改用 emoji，背景載入失敗時改用純色。

## 待牌主確認的設計決定

以下為目前實作的預設值，若與牌主習慣不同，只要修改 `FAN_VALUES`／`evaluateHand` 的 context 預設即可：

1. **標題**：原檔名為「香港麻雀釣測多種胡牌型」，本版本改為「香港麻雀釣魚」（按鈕文字亦由「釣測」改為「釣魚」）。請確認是否沿用。
2. **番數表**：`FAN_VALUES` 採用香港常見玩法（雞糊 0、平糊 1、門前清 1、自摸 1、番子 1、海底撈月 1、槓上開花 2、混一色 3、花么九 4、小三元 5、小四喜 6、清一色 7、花糊 7、大三元 8、坎坎胡 8、連槓開花 8、字一色／清么九／九子連環 10、大四喜／十三么／十八羅漢 13）。依玩家回饋已取消番數上限，全部照實累加。
3. **自摸處理**：每一次釣到的牌都視為自摸，`selfDraw` 預設為 `true`。若希望部分情況不算自摸，需加入其他牌牆來源。
4. **坎坎胡 vs 對對糊**：視為同一牌型（對對糊是別名），永不疊加；花么九優先於兩者。若牌主要分開計番，請調整 `EXCLUSION_GROUPS`。
5. **牌牆設計**：136 張、每種 4 張；游走的魚歸還牌牆，釣到的牌則留在手牌／河／槓中。
