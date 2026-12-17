# 交接文件 · 香港麻雀釣魚（給下一位代理）

> 最後更新：2026-12-16 · 版本 **1.4.253** · 主分支 `main`（已推送上線）

## 1.4.253

- 用戶要求：胡牌語音唔使再讀「胡牌」，因為已經有動畫表示胡咗。
- `speakWin()` 句子由「胡牌，允行，對對胡、混一色，共五番。」改做「允行，對對胡、混一色，共五番。」；出槓、全場結束句子照舊接喺後面。
- 測試：hkma-ui 新增 1.4.253 測試。Node 全綠（hkma-ui 34/0），瀏覽器 14 頁全部 0 失敗。

## 1.4.252

- 用戶要求：「change the 廣東話語音 to play after the winning screen is there」。
- `showWinEnd()`：胡牌語音文字照舊即時砌好（出槓、全場結束句子用返當刻狀態），但改為喺 `holdOverlayForWinFx(seat, result, log, announce)` 嘅 `onReveal` 先讀，即係胡牌動畫播完或者撳略過、結算畫面出現嗰刻。動畫圖層唔存在或者出錯時即刻讀（後備）；`spoken` 旗確保只讀一次。
- 新增 `__mf.winAnnouncedAt()` 俾測試用。
- 測試：`browser-win-fx` 加 3 項（動畫期間未讀、略過後先讀、自動播完約 3.6 秒後先讀，38/0）；hkma-ui 新增 1.4.252 測試，1.4.249 測試嘅 regex 放寬接受新參數。Node 全綠（hkma-ui 33/0），瀏覽器 14 頁全部 0 失敗。

## 1.4.251

- 用戶問胡牌有冇音效（之前得廣東話語音報牌，動畫冇聲），之後要求「每個角色配一段專屬音效」。
- 新檔 `js/win-sfx.js`：全部用 Web Audio 即時合成（振盪器＋濾波噪音），冇任何錄音或音效檔，唔涉第三方版權。共用骨架：開場呼嘯、0.25 秒金章砸落「咚」、0.85 秒印章「啪」，自摸多一下鐘聲；之後每個角色一段專屬旋律／音效：
  - 招財貓：一串金幣叮噹，尾段「叮」收銀聲。
  - 蜜蜂：嗡嗡蜂群，兩下光刃「唰」加鋼鐵回響（對應兩道斬擊）。
  - 青龍：低沉大鑼、兩輪煙花炮仗、五聲音階上行。
  - 長頸鹿：沿大道步步上行嘅音階，接光明和弦。
  - 猴子：金箍棒呼嘯、粵劇木魚卜卜聲、鑼鼓「鏘」。
  - 熊貓：三下戰鼓，皇冠落下配銅管號角。
  - 企鵝：冰晶鈴聲、搖兩下嘅顫音之後企定一聲「叮」。
  - 朱雀：灰燼低鳴、爆火轟聲、鳳鳴。
  - 小豬：彈跳大調琶音、金幣聲、豎琴式彩虹滑音。
  - 麻雀：每次彈跳一對雀鳴，加洗牌啪啪聲。
  - 墨魚：開幕小鼓滾奏、大鑼、墨點「啵」聲。
  - 玄武：水湧低音、龜殼鐘、連串金幣滾動聲。
- `audio.js`：`winFanfare(id, opts)`（跟音效開關同主音量，播嘅時候背景音樂降到 35%）、`stopWin()`（撳略過時 0.2 秒淡出）。`playWinFx` 開始時播、finish 時停。`MOTIF_GAIN` 按實測 RMS 平衡 12 段音量。
- 測試：新增 `tests/browser-win-sfx.test.html`（53 項，用 OfflineAudioContext 離線渲染 12 段：聽得到、冇爆音、角色段落有聲、結尾收乾淨、節奏各唔同、自摸鐘聲）；`browser-win-fx` 加 spy 檢查播放／略過停聲（35 項）；hkma-ui 新增 1.4.251 測試。Node 全綠（hkma-ui 32/0），瀏覽器 14 頁全部 0 失敗；真 Chromium 播放同音效關閉都驗證過。
- 注意：廣東話胡牌語音（speakWin）同音效同時出，冇改語音時序。

## 1.4.250

- 用戶提供 12 句新口號，要求「lets use these and design the according animations」。胡牌動畫口號全部換晒，並按口號意思重新設計各角色嘅標誌動畫（`WIN_FX_THEMES` 同 theme.css 1.4.250 段落）：
  - 招財貓「招財進寶」：保留招手貓爪、福字菱形、金幣雨。
  - 蜜蜂「蜂芒畢露」：蜂巢之後兩道金色鋒芒交叉斬過畫面（`win-slash`）。
  - 青龍「龍顏大悅」：龍珠繞圈，兩邊放喜慶煙花（`win-firework`）。
  - 長頸鹿「鹿路亨通」：金色大道由下面升起、中線向前流動（`win-road`），頂有光拱（`win-arch`）。
  - 猴子「齊天大勝」：筋斗雲、金箍棒，再加金色緊箍落喺金章頂（`win-band`）。
  - 熊貓「熊霸天下」：金皇冠由天跌落金章（`win-crown`），兩邊竹林升起。
  - 企鵝「企定定贏」：冰台座升起，角色晃兩下之後企定（`win-podium`、`win-steady`），極光雪花保留。
  - 朱雀「涅槃重生」：角色由灰燼（灰階）一下爆火變返彩色（`win-rebirth`、`win-ignite`），火翼之後先展開。
  - 小豬「豬事順利」：元寶、大金幣，加彩虹拱（`win-rainbow`）。
  - 麻雀「雀躍萬分」：角色彈跳（`win-hop`），牌爆發同翼保留。
  - 墨魚「粉墨登場」：紅色舞台布幕由中間拉開（`win-curtain-l/r`，z-index 5 喺金章前面）、射燈，墨點同粉紅粉撲爆開（bit `splat`）。
  - 玄武「財玄滾滾」：金幣喺下半畫面左右滾過（motion `roll`，`--yy`、`.win-roll-back`），龜殼盾同水波保留。
- 測試：hkma-ui 新增 1.4.250 測試（口號、keyframes）；`browser-win-fx` 口號斷言改「龍顏大悅」。Node 全綠（hkma-ui 31/0），瀏覽器 13 頁全部 0 失敗；桌面 1366×768 同手機 390×844 截圖檢查過。

## 1.4.249

- Date: 2026-12-16 · Version: 1.4.249
- 用戶要求（英文）：幫每個角色設計一個胡牌嘅史詩級動畫，喺入結算畫面之前播。
- 做法：`showWinEnd()` 照舊即刻建立結算畫面（狀態、結算、讀出胡牌都唔變），但加 `#overlay.win-fx-hold` 隱藏住；`playWinFx()` 喺 `#winFx` 全螢幕播 3.6 秒（撳一下可略過），完咗結算畫面淡入。
- 流程：暗場＋角色色光 → 旋轉光芒 → 角色頭像金章從大到細「砸」落 → 震波＋畫面震動 → 紅色印章「胡」或「自摸」蓋落 → 彩帶顯示「X 胡牌！」、四字口號、番數 → 胡牌手牌逐張翻出。
- 12 個角色主題：招財貓（銅錢雨、招手貓爪、福字菱形）、蜜蜂（蜜蜂環繞、蜂巢、花開）、青龍（龍鱗旋渦、龍珠繞圈、玉環）、長頸鹿（星星斑紋爆發、兩支射燈）、猴子（壽桃上升、筋斗雲、金箍棒）、熊貓（竹葉雨、兩枝竹急長）、企鵝（雪花、極光、冰山）、朱雀（火焰上升、火翼拍動）、小豬（元寶雨、大金幣轉動、粉紅光環）、麻雀（麻雀牌爆發、啡色翼）、墨魚（氣泡上升、兩層墨浪）、玄武（龜殼碎片、六角盾、水波）。口號：招財進寶、百花齊放、青龍出海、高瞻遠矚、大鬧天宮、竹報平安、冰封千里、浴火重生、金豬滿屋、雀神降臨、翻江倒海、玄武鎮海。
- 字體：印章同口號用 Noto Serif TC 等，後備到常見黑體，避免冇襯線中文字型嘅機出方格。
- Verification: Node 測試全綠（hkma-ui 30/0，新增 1.4.249 測試）；瀏覽器 13 頁全部 0 失敗（新增 `browser-win-fx` 31/0：真實 `commitAiWin` 後狀態即 WIN、結算畫面已建立但隱藏、撳略過／3.6 秒自動顯示、12 個角色都播到）。截圖確認 12 個角色（1366×768）同手機（390×844）效果，冇 JS 錯誤。未做真聯機胡牌測試（每部機都經 `showWinEnd()`，理論上一樣）。

## 1.4.248

- Date: 2026-12-16 · Version: 1.4.248
- 用戶要求（英文）：長頸鹿偷看時對手手牌會擋住自己手牌，加個掣收起偷看；幫每個主動技能設計發動動畫。
- 偷看卡收起：卡頭加「收起／展開」掣（`.peek-toggle`，有 `aria-expanded`）。收起後只剩頭像、名稱、倒數同時間條，手牌同副露（`.peek-body`）隱藏，自己手牌唔再被擋。收起狀態按每次偷看記住（`game.peekCollapsedKey`），對手手牌更新時唔會彈返開；卡片關閉後重設，下一次偷看預設展開。
- 技能動畫：`playCastFx()` 喺 `#castFx` 圖層（`pointer-events: none`，只用 DOM／CSS）播放。自己發動：海面中間大型爆發＋技能卡（頭像、「X 發動技能」、技能名、效果說明）；其他人發動：海面頂部細橫額。墨魚＝墨滴落下濺開、墨點四散；長頸鹿＝放大鏡掃視、長頸鹿斑紋彈出；猴子＝金幣飛入、大金幣翻轉；企鵝＝冰晶生長、虛線霜環、雪花四散加畫面邊冰霜。同時最多 3 個，播完自動移除；`prefers-reduced-motion` 時只淡入淡出技能卡。
- Verification: Node 測試全綠（hkma-ui 29/0，新增 1.4.248 測試）；瀏覽器 12 頁全部 0 失敗（新增 `browser-peek-fold-cast` 30/0，giraffe-peek 43/0、abilities-all 49/0）。截圖確認 1366×768 同 390×844 下偷看卡展開／收起、四個技能動畫（自己及他人）都正常，冇 JS 錯誤。

## 1.4.247

- Date: 2026-12-16 · Version: 1.4.247
- 用戶要求（英文，附截圖）：西風場景嘅纜車條纜喺半空斷開，好怪。
- 原因：`js/scenery.js` 西 W 場景 `out.cable` 由 `[bx + 46, pl - 10]` 開始，即大佛右邊、山頂上面約 10 個場景單位嘅半空，冇任何建築。
- 修正：喺大佛右邊山上加昂坪站（`st = { x: bx + 40, w: 18, top: pl - 14, base: pl + 3 }`，`extrude()` 立體白牆、紅瓦斜頂、窗、深色纜車出入口），條纜起點改為車站右牆 `st.x + st.w`，纜車由出入口開出。右端仍然伸出畫面外。
- Verification: Node 測試全綠（hkma-ui 28/0，新增 1.4.247 測試）；瀏覽器 11 頁全部 0 失敗；單獨渲染西場景截圖確認條纜駁入車站、冇 JS 錯誤。

## 1.4.246

- Date: 2026-12-16 · Version: 1.4.246
- 用戶要求（粵語）：修正 1.4.245 報告咗嘅 bug；魚鈎條線改短少少；長頸鹿偷看人哋手牌嘅 UI 改靚啲。
- 修正：(1) 羅盤／墨筆競態：房主通知遲過客人再拋竿時，`pendingItemPick` 保留，`gameStep()` 每格檢查，返到 `AWAIT_CAST` 而冇其他框開住就開 `#itemPicker`；(2) `chooseInkTile()` 換牌後 `sortHand()`，AI 墨筆亦排序 `ai.hand`（暗槓留畀下次摸牌 `findKongTile()` 提出）；(3) `hookStartFor()` 用 asin 限制掛線角度，船貼邊時鈎唔會出畫面（以前右邊出界約 12 px）；(4) `browser-hook-return` 每格移動改用 rAF timestamp 計，唔再受 dt 上限影響而偶發失敗。
- 魚絲：`AIM_STRING_LEN` 96 → 86（擺幅約 ±55° → ±50°）；拋竿角度仍係 ±88°，上角照夾得到。
- 偷看卡：`renderPeekPanel()` 重寫——角色頭像、「長頸鹿偷看中」、名稱（角色）、門風 pill、倒數「N 秒後關閉」＋時間條、手牌張數 badge、副露分組（`.peek-meld`）、冇資料時 `.peek-empty`。樣式全部喺 theme.css（`#peekPanel` 深翠綠實色漸變、金邊、進場動畫；手機牌縮細）；目標選擇框 `#giraffeTargetOptions` 頭像金圈、hover 上浮、門風 pill。
- Verification: Node 測試全綠（hkma-ui 27/0 等）；瀏覽器 11 頁全部 0 失敗（新增 `browser-item-race` 8/0，拆走修正會 3 項失敗；hook-return 23/0；giraffe-peek 43/0；abilities-all 49/0）。真實 PeerJS 聯機：客人鉤到羅盤後即刻再拋竿，選擇框正常彈出、`pendingItemPick` 清空，無錯誤。截圖確認偷看卡 1366 及 390 闊都正常。
- 已知未修：`pendingItemPick` 只得一格，同一竿期間收到兩件選擇道具會覆蓋（極罕見）。

## 1.4.245

- Date: 2026-12-16 · Version: 1.4.245
- 用戶要求（粵語）：擺動角度再大少少，而家收唔到最右上角或者左上角啲牌；並問可唔可以用兩部機聯機測試。
- 原因：拋竿方向係瞄準角（最大 ±85°），闊屏世界約 2870 px，船喺一邊時拋去另一邊要行約 2670 px，cos 85° 令鈎沉約 230 px，去到邊時 y≈423，最頂排牌（中心 y = 294）只喺鈎 y ≤ 398 先夾到。
- 修正：`MAX_SWING_ANGLE`、`AIM_SWING_AMPLITUDE` 85° → 88°（最多沉約 100 px）；`AIM_STRING_LEN` 88 → 96（可見擺幅約 ±55°）。AI 經 `swingLimit()` 一齊用 ±88°。
- Verification: hkma-ui 26/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 22/0（新增上角測試：左 y=284）、giraffe-peek 43/0、abilities-all 49/0、item-drop 32/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。截圖確認 -88° 拋竿貼頂排橫過並釣到牌。
- 真實聯機（兩個獨立 Chromium context 經 PeerJS 雲端）：開房／加入／準備／開局正常，35 秒對打無錯誤；客人釣利是／中國結後房主同客人 `match.money` 同 `itemKnot` 完全一致。
- 已知未修（用戶要求先報告）：(1) 客人鉤到羅盤／墨筆收回後如果即刻再拋竿，房主通知到時唔係 `AWAIT_CAST`，選擇框唔會開、`pendingItemPick` 卡住，效果消失（真聯機 3 次重現 1 次）；(2) `chooseInkTile()` 改牌後冇 `sortHand()`，亦冇再檢查暗槓；(3) `browser-hook-return`「每格移動」門檻喺高負載（dt 上限 0.05 s → 49 px）會偶發失敗。

## 1.4.244

- Date: 2026-12-15 · Version: 1.4.244
- 用戶要求（英文）：魚鈎擺動角度闊啲；鉤到道具唔好即刻生效同出拾得訊息，要等收返嚟先生效（好似牌要返到手先入手牌咁）。
- 擺幅：`AIM_STRING_LEN` 80 → 88、`HOOK_WATER_MARGIN` 5 → 0 → 魚絲最闊約 ±51°（之前 ±41°），盡頭鈎 y = 190 貼水面。`hookPositionFor()` 嘅 X 邊界限制改為唔會限制入掛鈎點本身（`Math.min(HOOK_EDGE_MARGIN, startX)`／`Math.max(view.width - HOOK_EDGE_MARGIN, startX)`），船近畫面邊時魚絲唔會變短。
- 道具：`handleCatchRequest()` 唔再即刻 `applyItemPickup()`。本機座位喺 `finishReel()` 道具分支 `setState(AWAIT_CAST)` 後套用（房主／單機直接套用；客人 `sendToHost({ t: 'itemReeled' })`）；房主收到 `itemReeled` 時核對 `game.reelingItems.get(seat) === itemId` 先套用並刪除（每手 `resetAbilityState()` 清空）。AI 喺 `finishAiReel()` 套用；羅盤設定 `state.caught` 為風牌後再呼叫一次 `finishAiReel()` 當普通釣牌。鉤到時狀態列「釣到X！」保留。`finishAiReel` 加入 `window.__mf`。
- Verification: hkma-ui 25/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 21/0、browser-item-drop 32/0、giraffe-peek 43/0、abilities-all 49/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。Playwright 實際循環：鉤到中國結時 itemKnot=false、無 toast；收回 AWAIT_CAST 時 itemKnot=true、toast「你拾得中國結！…」。
- 未測：真實兩部機聯機（`itemReeled` 路徑只有靜態測試）。

## 1.4.243

- Date: 2026-12-15 · Version: 1.4.243
- 用戶回報（英文）：「the string is way too long now」。
- 修正：`AIM_STRING_LEN` 135 → 80、`HOOK_WATER_MARGIN` 10 → 5。竿頭喺水面上約 55 px，所以魚絲最少要 > 60 px 先可以喺水下；80 px 時擺幅約 ±41°，兩邊鈎 y = 195。想再改長短只需改 `AIM_STRING_LEN`（同步改 hkma-ui 1.4.243 測試同 browser-hook-return 嘅 80）。
- Verification: hkma-ui 24/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 20/0（魚絲 80.0 px 固定；盡頭唔停門檻改為平均速度 1/4）、giraffe-peek 43/0、abilities-all 49/0、item-drop 30/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。截圖確認短魚絲、鈎喺水中。

## 1.4.242

- Date: 2026-12-15 · Version: 1.4.242
- 用戶回報（英文）：魚鈎擺動時魚絲長度會變，去到中間最長、兩邊最短，想佢永遠一樣長。
- 原因：1.4.241 嘅 `rodPivotFor()` 以竿頭正下方水面為圓心擺動，但魚絲由竿頭（水面上約 55 px）畫到鈎，所以可見魚絲中間約 135 px、兩邊約 93 px。
- 修正：新增 `AIM_STRING_LEN = 135`、`HOOK_WATER_MARGIN = 10`、`HOOK_SETTLE_RATE = 3` 同 `hookStartFor(angle, seat)`：未放線時鈎喺以竿頭為圓心、半徑 135 嘅圓上，±85° 瞄準角線性對應到最闊約 ±61°（兩邊鈎 y ≥ 200，水面 190）。`hookPositionFor()` = 掛鈎位置 + `hookLen`·(sin, cos) 瞄準角，`maxHookLength()` 由掛鈎位置計。新增 `game.hookAim`（`hookPosition()` 用）：AWAIT_CAST 時 = `aimPendulum()`，拋竿時 = `rodAngle`，其他等待狀態以 `exp(-3·dt)` 回到 0。`resetAimSwing()` 反推 `aimPendulum()`，由現時 `hookAim` 隨機方向繼續。`startCast` 改 `hookLen = 0`。`drawRod()` 直接用遊戲位置；移除 `AIM_PREVIEW_LEN`／`aimPreviewLen`／`rodPivotFor()`。
- Verification: hkma-ui 23/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 20/0（魚絲 135.0–135.0 px，211 格）、giraffe-peek 43/0、abilities-all 49/0、item-drop 30/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。截圖確認中間同左盡頭魚絲都係 135 px、鈎喺水中。

## 1.4.241

- Date: 2026-12-15 · Version: 1.4.241
- 用戶回報（附截圖）：1.4.240 後魚鈎可以瞄到水面以上，收回後永遠停在右邊竿頭、對住天。
- 原因：1.4.240 為了讓鈎在盡頭不停，線長 ≤ 80 時取消水面下限，鈎由竿頭（水面上 55 px）自由擺動，所以會高過水面，線長 0 時就停在竿頭半空。
- 修正：新增 `rodPivotFor(seat)` = 竿頭 x、`pivotY = Math.max(WATER_TOP, tipY)`。`hookPositionFor()` 改為 `pivotY + cos·len`（仍保留 `Math.max(WATER_TOP, …)` 安全下限），`maxHookLength()` 由 `pivotY` 計；移除 `HOOK_SINK_LEN`／`rawY` 過渡。釣線仍由竿頭畫到鈎。擺動曲線（0.99、±85°、中間隨機方向開始）不變。
- Verification: hkma-ui 22/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 17/0、giraffe-peek 43/0（無 pageerror）、abilities-all 49/0、item-drop 30/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。截圖確認靜止時鈎垂直掛在竿頭下水面、擺到左盡頭時在水中。

## 1.4.240

- Date: 2026-12-15 · Version: 1.4.240
- 用戶要求：(1) 修正長頸鹿偷看測試頁 console 的 `angle` 錯誤；(2) 魚鈎去到兩邊盡頭唔好停，要繼續擺。
- (1) 原因：`tests/browser-giraffe-peek.test.html` 2b 步驟設 `aiStates[1] = { hand }`（無 `rod`／`seat`），下一次 `draw()`（ResizeObserver 觸發）時 `renderGhostRods()` → `aiHookPosition()` 讀 `state.rod.angle` 出錯。改用 `Object.assign(mf.createAiState(1), { hand })`。生產碼未改。
- (2) 原因：1.4.239 的瞄準預覽用 `hookPositionFor()`，其 Y 下限 `WATER_TOP` 在 47° 以外把鈎壓在水面（竿頭在水面上 55 px，線長 80），47°→85° 期間鈎只移動約 20 px，每邊約 0.8 秒看似停住。修正：`hookPositionFor()` 線長 ≤ `AIM_PREVIEW_LEN` 時不壓水面，之後在 `HOOK_SINK_LEN = 70` 內線性過渡到 `Math.max(WATER_TOP, rawY)`；`AIM_SWING_SHARPNESS` 0.99、`AIM_SWING_PERIOD_DIV` 0.94。收線完成（線長 0）時鈎停在竿頭本身。
- Verification: hkma-ui 21/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 16/0、giraffe-peek 43/0（無 pageerror）、abilities-all 49/0、item-drop 30/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。

## 1.4.239

- Date: 2026-12-15 · Version: 1.4.239
- 用戶滿意 1.4.238（魚鈎收回停在中間），再要求：(1) 恢復擺動時由中間向左或右隨機開始；(2) 去到左右盡頭停留太耐；(3) 盡頭角度唔夠，釣唔到太側邊的牌。
- 實作：`aimPendulum()` 改為 `asin(AIM_SWING_SHARPNESS·sin(aimClock/AIM_SWING_PERIOD_DIV))/asin(k)·AIM_SWING_AMPLITUDE`（k=0.97、除數 0.98、擺幅 85°）；新增 `resetAimSwing()`（`aimClock` 隨機設 0 或 π·0.98，`aimPreviewLen = 0`），`setState()` 由非 `AWAIT_CAST` 進入 `AWAIT_CAST` 時呼叫。`__mf` 匯出 `aimPendulum`、`resetAimSwing`。AI 魚竿擺動邏輯未改。
- 數據：盡頭 5% 內停留 0.76 s → 0.38 s；中間角速度 1.17 → 1.06 rad/s；週期 7.5 → 6.2 s。
- 已知（非本版造成）：`browser-giraffe-peek` 會在 console 報一次 `Cannot read properties of undefined (reading 'angle')`——1.4.240 已修正。
- Verification: hkma-ui 20/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 14/0、abilities-all 49/0、giraffe-peek 43/0、item-drop 30/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。

## 1.4.238

- Date: 2026-12-15 · Version: 1.4.238
- 用戶回報：魚鈎收回後永遠停在左手邊（有冇釣到都一樣），之後（尤其釣到牌等出牌後再拋竿時）突然彈去右手邊；要求停低後由停低位置繼續擺動。
- 原因：不是擺動時鐘在背景繼續走（`aimClock` 在拋竿／收線期間本來就凍結）。而是兩個不同的竿頭：遊戲判定用 `baseX ± sin(angle)·ROD_LENGTH`、Y 夾在 `WATER_TOP`，畫面竿頭（PNG 尖端）在 `baseX + ~163`、`WATER_TOP - 55`。收線到 `hookLen = 0` 時鈎停在判定竿頭（左邊），到 `AWAIT_CAST` 時瞄準預覽改由畫面竿頭畫出，所以跳回右邊。
- 修正：新增 `rodTipFor(seat)`；`hookPositionFor()`／`maxHookLength()` 由畫面竿頭起計（仍保留水面 Y 下限）；`drawRod()` 瞄準預覽改用 `hookPositionFor(pendulum, previewLen)`；`startCast()` 的 `hookLen` 由 `game.aimPreviewLen` 開始。`drawRod()` 每格寫入 `game.drawnHook` 供瀏覽器測試讀取。`__mf` 匯出 `rodTipFor`。
- 測試：hkma-ui 更新舊 regex（`boatOffset(seat)` → `rodTipFor(seat)`、`hookLen = game.aimPreviewLen`、瞄準用 `hookPositionFor`）及新增 1.4.238 測試；修正 1.4.237 留下的失敗測試（資料來源切片包含 section 屬性）。新增 `tests/browser-hook-return.test.html`（8 項：每格移動 < 40 px、收回停在竿頭正下方 dx=0、拋竿不縮回、恢復擺動由停低位置開始等）。
- Verification: hkma-ui 19/0、abilities 20/0、custom-patterns 12/0、rules 64/0、payout 14/0、net 2/0、items 11/0、payout-order 3/0；瀏覽器 browser-hook-return 8/0、abilities-all 49/0、giraffe-peek 43/0、item-drop 30/0、king-tiles 31/0、scoring-fixes 27/0、character-tip 28/0、payout-order 10/0、wildcard-display 10/0、ai-discard 通過。沙盒用 Playwright + `/usr/bin/chromium`（`--virtual-time-budget` 的 dump-dom 不會跑完 rAF 驅動的測試）。

## 1.4.237

- Date: 2026-12-15 · Version: 1.4.237
- 用戶要求：(1) 資料來源面板番數規則一行改為「自訂牌型參考維基百科「香港麻雀番牌列表」及麻將百科「香港麻將」」；(2) 打牌音效一行刪去「不使用任何錄音取樣」；(3)「詳見 CREDITS.md」加上 GitHub 連結；(4) 刪除本檔待辦中「兩台裝置 PeerJS 實測」一項；(5) CREDITS.md 刪去打牌音效的「設計參考」一行；(6) 大幅重寫 AGENTS.md——改為按主題整理、只保留現行規則及測試約束，版本歷史交由 CHANGELOG。
- 測試：hkma-ui 1.4.236 資料來源測試的剝除清單加入 `GitHub`（連結文字「GitHub 上的 CREDITS.md」）。
- Verification: 見 CHANGELOG 1.4.237。

## 1.4.236

- Date: 2026-12-14 · Version: 1.4.236
- 用戶要求：(1) 企鵝選牌時再按技能鍵取消；(2) 玩法說明改「冰凍一張牌/道具 8 秒」、提示改「點擊一張牌/道具來冰涷」（用戶打成「涷」，實作用正字「凍」）；(3) 玩法說明按鈕 hover 文字消失——原因是 `.menu-actions #menuHelp` 的 ID 規則把背景固定為白色，而 hover 只改字色為白；`#menuSettings` 同樣問題，一併修正；(4) CREDITS.md／資料來源面板全中文、不提舊素材、次要規則參考併入第一節、註明角色為 AI 生成。新增測試「1.4.236 資料來源只用中文…」及 giraffe-peek 瀏覽器測試的取消檢查。
- Verification: 見 CHANGELOG 1.4.236。

## 1.4.235

- Date: 2026-12-14 · Version: 1.4.235
- 用戶要求刪除所有未使用素材（git 歷史已有），並指出 king-badge.png 的龍面沒有置中、部分被裁走。逐一比對 `assets/` 與 index.html／css／js 的引用（角色、門風選單背景、牌面為動態路徑，均有使用），刪除 6 個無引用檔案；`assets/tiles/raw/**` 是 `bake_tiles.py` 的輸入所以保留。新增 `scripts/make_king_badge.py`（`HEAD_BOX` 610–918 × 118–428 裁切 dragon.png 的龍面），重跑 `bake_tiles.py`：只有 `faces/king/*` 改變，普通牌面不變；`TILE_ASSET_VERSION` 18 → 19。測試：移除 thud.wav 斷言，新增「1.4.235 未使用素材已移除、王牌徽章重做」。
- Verification: 見 CHANGELOG 1.4.235。

## 1.4.234

- Date: 2026-12-14 · Version: 1.4.234
- 用戶提供 YouTube 麻雀 ASMR 片段（3:15–3:17 的錄影 zip），要求合成相似的打牌聲。以 PyAV（`pip install av`，沙盒無 ffmpeg）解碼分析：主擊在 1.76 秒，兩段式（接觸＋62 ms 後平放），主共鳴 290／328／403 Hz。`scripts/compose_tile_sfx.py` 合成 `assets/audio/tile-slap.wav`，`js/audio.js` 的 `TILE_SOUND` 改為此檔；測試改為檢查 `tile-slap.wav?v=`。另做了兩個候選（單擊版 x、較脆較短版 y）未提交，在沙盒 `/home/sandbox/tile_sfx/`。
- Verification: 見 CHANGELOG 1.4.234。

## 1.4.233

- Date: 2026-12-14 · Version: 1.4.233
- 用戶覺得三首背景音樂「風格、樂器、旋律太相似」，要求改成不同風格並做四首，全部輕鬆。`compose_music.py` 重寫四首：茶樓早晨（古箏＋洞簫，傳統古樂）、維港夜色（lo-fi 爵士，電鋼琴＋刷鼓＋黑膠聲）、漁港晨曦（氛圍長音＋鋼片琴＋海浪，無鼓）、南丫島午後（新，巴薩諾瓦，尼龍結他＋顫音琴）。新增 `pluck_slide`／`vibes`／`celesta`／`rhodes`／`pad`／`soft_kick`／`brush_snare`／`brush_swish`／`vinyl`／`waves`／`hum`。`js/audio.js` 的 `TRACKS` 增至四首（`bgm-lamma.mp3`）。打牌音效改版暫停（用戶說「forget this first」），候選音效未提交。
- Verification: 見 CHANGELOG 1.4.233。

## 1.4.232

- Date: 2026-12-14 · Version: 1.4.232
- 用戶覺得音樂「太尖、會令人警覺」，要更放鬆。`compose_music.py`：放慢速度、旋律降八度、茶樓改二胡、移除全部敲擊（只剩維港每小節一下輕低鼓）、撥弦起音 25 ms 及泛音上限 4.5 kHz、主輸出 3.2 kHz 一階低通、殘響 1.0–1.3 s、RMS 0.085。numpy 版 `lfilter` 改用 2 的冪 FFT 長度，否則長曲目會超出 3 GB 記憶體。每次只渲染一首。
- Verification: 見 CHANGELOG 1.4.232。

## 1.4.231

- Date: 2026-12-14 · Version: 1.4.231
- 用戶要求自行設計港式背景音樂取代現有音樂。`scripts/compose_music.py` 以 簡譜 字串寫旋律，numpy 合成揚琴／秦琴／古箏（加法撥弦）、高胡／二胡／笛子（連奏、滑音、揉弦）、電鋼琴、木魚、梆子、鑼、鼓；輸出 `assets/audio/bgm-teahouse|harbour|village.mp3`。`js/audio.js` 的 `TRACKS` 改為這三首（附 `?v=` 版本參數），播放邏輯不變。
- 注意：沙盒內 `import scipy.signal` 會卡死，所以腳本自帶 numpy 版 butter/lfilter/fftconvolve（頻域濾波）。連奏聲部按泛音能量歸一，否則會蓋過撥弦樂器。
- Verification: 見 CHANGELOG 1.4.231。

## 1.4.230

- Date: 2026-12-14 · Version: 1.4.230
- 用戶回報「東風局莊家不是東、贏了之後同一人繼續做莊」。原因：(1) `renderStandings()` 用 `match.dealerSeat`（結算後已是下一任莊家）配上一局門風；(2) `seatZeroWind()` 令莊家帶圈風。修正：莊字標在 `seatWindOf(seat) === 'E'` 的座位；`seatZeroWind()` 改為 `WINDS[(4 - dealerSeat) % 4]`；`seatWinContext()` 以 `seat === dealerSeat` 判斷莊家。輪莊邏輯（js/payout.js）本身正確，未改。
- Verification: 見 CHANGELOG 1.4.230。

## 1.4.229

- Date: 2026-12-14 · Version: 1.4.229
- 用戶要求八索斜竹末端收在直竹後面：`bambooUnit()` 分兩層呼叫（後層斜竹、末端 x=27/93；前層直竹），端蓋只畫在直竹。
- Verification: 見 CHANGELOG 1.4.229。

## 1.4.228

- Date: 2026-12-14 · Version: 1.4.228
- 用戶要求八索的 W 要像一個整體：`bambooUnit(c, lines, w, nodes, joints)` 把多條竹枝折線合成一個外框（先畫深色粗線，再畫綠色），關節處加圓節。
- Verification: 見 CHANGELOG 1.4.228。

## 1.4.227

- Date: 2026-12-14 · Version: 1.4.227
- 用戶反映八索像「I V I」，要兩個 W（附傳統牌圖）：外枝 x=24/96 直立，內枝長 42、±0.7 rad、x=44/76 與外枝相接。孔雀改為開屏（13 根尾羽扇形、內外兩圈眼斑）。
- Verification: 見 CHANGELOG 1.4.227。

## 1.4.226

- Date: 2026-12-14 · Version: 1.4.226
- 用戶要求移除一索孔雀右上角紅色印章（`peacock()` 不再畫印章）。 八索中間兩枝改回傳統斜放（上 W 下 M）。
- Verification: Node 及瀏覽器測試全部通過。

## 1.4.225

- Date: 2026-12-14 · Version: 1.4.225
- 用戶要求：夏加雨、5–9萬太幼、一索改經典孔雀。新增 `peacock()`（取代 `kingfisher()` 用於 s1，舊函數保留未用）；`man()` 以 `BOLD` 陣列按數字加粗；H2 加雨絲及漣漪。
- Verification: 見 CHANGELOG 1.4.225。

## 1.4.224

- Date: 2026-12-14 · Version: 1.4.224
- 用戶反映 1.4.223 太粗、筆劃黏在一起，竹枝東歪西倒：筆闊改為 14 × WEIGHT^0.9；`stick()` 不再隨機旋轉／彎曲，八索改 4×2 直排。
- Verification: 見 CHANGELOG 1.4.224。

## 1.4.223

- Date: 2026-12-14 · Version: 1.4.223
- 用戶反映牌面字「歪」、粗幼不一、太幼，及一筒不要魚：`upright()` 拉平橫畫／拉直直畫並移除斜切；筆闊 13→16.5（`WEIGHT` 取平方根），筆鋒調制 0.88+0.2，寬度係數壓縮為 0.55+0.45k；一筒改為無魚大銅錢。
- Verification: 見 CHANGELOG 1.4.223。

## 1.4.222

- Date: 2026-12-13 · Version: 1.4.222
- 用家認為 1.4.221 太亂：要潦草但一眼認得。牌面不再使用任何字型，所有漢字及數字改為親手繪畫的半草書毛筆字（`tools/render-tiles.html` 的 `STROKES`）；減少線條抖動、移除墨點、減淡錯位套印。
- `TILE_ASSET_VERSION` 11。
- Verification: 見 CHANGELOG 1.4.222。

## 1.4.221

- Date: 2026-12-13 · Version: 1.4.221
- 用家認為 1.4.220 牌面字體太正規、畫風太標準 → 全套改為手繪墨線塗鴉風格，漢字改用行草毛筆字型志莽行書（Zhi Mang Xing，OFL）；萬東發蘭以同字型部件組合，保持繁體。
- 管線不變：`tools/render-tiles.html` → `assets/tiles/raw/original/` → `python3 scripts/bake_tiles.py`；`TILE_ASSET_VERSION` 10。
- Verification: 見 CHANGELOG 1.4.221。

## 1.4.220

- Date: 2026-12-13 · Version: 1.4.220
- 全套牌面改為本專案原創繪畫：43 張牌、42 張王牌變體、百搭牌；不再使用 FluffyStuff／Lilia Chen May Wither 素材（原始檔及 `scripts/fetch_assets.sh` 已移除）。
- 牌面管線：`tools/render-tiles.html`（canvas 繪畫，漢字用 OFL 字型霞鶩文楷 TC）→ 匯出 `window.done` 至 `assets/tiles/raw/original/<id>.png`（240×320）→ `python3 scripts/bake_tiles.py`（或 `scripts/process_assets.py`）→ `assets/tiles/faces/*.png`（120×181）、`faces/king/*.png`、`wildcard.png`。
- `TILE_ASSET_VERSION` 9。
- Verification: 見 CHANGELOG 1.4.220。

## 1.4.219

- Date: 2026-12-13 · Version: 1.4.219
- What changed: 東景只留一壩一石；大佛臉修正＋啞色古銅；宣告按鈕紅色；房間表情置中；房間不顯示風位、開局隨機抽莊；選單背景隨機四景。
  - Path2D 注意：同一 path 連續 `ellipse()` 前要先 `moveTo(cx + rx, cy)`，否則會畫出連線（大佛臉破損的原因）。
  - 選單背景：`index.html` 內聯 script 隨機設定 `--menu-bg`（絕對 URL）及 `html[data-menu-scene]`；theme.css 用 `var(--menu-bg, url('../assets/bg/menu-e.jpg'))`。重新輸出：開 `tools/render-menu-bg.html?scene=E|S|W|N`，`window.done` 為 PNG data URL（W=1600、TOP=210、×2 → 3200×560），存成 JPEG；如 JPEG 含 0xE5B9BA 會觸發「舊字」測試，換 quality。
  - 風位：房間列只顯示名字；單機 `startRoomGame` 用 `resetMatch(setup)`（隨機莊），聯機 `startMultiGame` 在新一場（handNumber 0、無 history）時於 active seats 隨機 `dealerSeat`。
- Verification: 見 CHANGELOG 1.4.219。

## 1.4.218

- Date: 2026-12-13 · Version: 1.4.218
- What changed: 四個門風場景大幅加細節（js/scenery.js 重寫）。
  - `SZ = 1.6`：靜態層及 `front` hook 收到 width/SZ 並以水平線為中心放大；`sky`、`animate`、`under` 仍用世界座標。
  - 東：萬宜水庫東壩＋扭工字、蚺蛇尖、`columnIsland()` 岬角、糧船灣洲、快艇；破邊洲在 W*0.56。
  - 南：`drawWaterGlint({height: WORLD_H})` 先鋪深藍夜海；兩排天際線、凌霄閣、山頂纜車、天星小輪。
  - 西：`bigBuddha()` 細緻版（施無畏印、蓮座）、正面 268 級石階＋牌坊、`poLin()`、昂坪 360；飛機在 `animate` 內，`airliner()` 為國泰塗裝（#006564 尾翼＋白色翹首書法翼）。
  - 北：`shenzhenSkyline()`——深圳灣大橋、華潤春筍、平安金融中心（網上資料指平安 Free Sky 觀景台晴天可望見米埔，即反向視線成立）。
  - harbour-morning.jpg 由臨時頁面 import scenery.js（W=1600、TOP=210、×2）輸出後刪除臨時頁。注意：JPEG 二進位如碰巧含 0xE5B9BA（舊字 UTF-8）會令 hkma-ui「舊字」測試失敗，換 quality 重新壓縮即可。
- Verification: 見 CHANGELOG 1.4.218。

## 1.4.217

- Date: 2026-12-13 · Version: 1.4.217
- What changed: 牌型一覽及派彩計算表的表頭（牌型、說明、番數、範例、倍率 V/B、出銃支付、自摸每家、自摸三家合計）由綠色改為黑色（`css/theme.css` 尾段 `.modal-card th`）。
- Verification: 見 CHANGELOG 1.4.217。

## 1.4.216

- Date: 2026-12-13 · Version: 1.4.216
- What changed: 海底改為樸素香港海水＋降低水平線＋玩法說明文字改回黑色。
  - `tools/render-sea.html` 重寫：3840×1000 混濁近岸海水，無珊瑚／沉船／魚等裝飾（用戶指香港海底唔係咁）。用 `soft()` 低解像度放大做柔化，唔好用大型 CSS blur（會超時）。
  - `WATER_TOP` 90→190，`ROD_BASE_Y = WATER_TOP - ROD_LENGTH`；`drawBackground()` 只把海底圖畫喺 WATER_TOP 至 WORLD_H，遮罩改為偏綠。
  - `css/theme.css` 尾段 1.4.216：玩法說明及其他紙卡文字改深色，只有按鈕／標籤保留翡翠綠；`#helpPanel .modal-head` 修正 sticky 標題遮住分頁列。
- Verification: 見 CHANGELOG 1.4.216。

## 1.4.215

- Date: 2026-12-13 · Version: 1.4.215
- What changed: 自家繪畫海底背景＋全面翡翠綠按鈕。
  - `tools/render-sea.html` 生成 `assets/bg/underwater.jpg`（3840×1200，JPG q84，約 290 KB）。重新生成：開本地 server，Playwright 打開該頁（加 `?n=<時間>` 避開快取），讀 `window.done`（PNG data URL）轉 JPG；改圖後要同時升 `game.js`／`style.css`／`theme.css` 內 `underwater.jpg?v=` pin（CSS 不在一般 sed 升版範圍內，要手動）。
  - `css/theme.css` 尾段 1.4.215：`--cinnabar` 變數改為翡翠綠，並逐一覆寫 style.css 的紅色按鈕／選取狀態。`#roomStart` 斷言改為 rgb(31, 122, 77)。
- Verification: 見 CHANGELOG 1.4.215。

## 1.4.214

- Date: 2026-12-13 · Version: 1.4.214
- What changed: 修復凍結。AI 釣到羅盤／墨筆時 `applyItemPickup()` 對技能狀態寫 `rod.phase`／讀 `hand` 而拋錯，殺死 rAF 迴圈；改用 `ai`（`game.aiStates[seat]`）。`gameLoop()` 現在只是 try/catch 包住 `gameStep()` 再排程 rAF，任何一幀出錯都不會再凍結（錯誤記錄一次於 console，`diagnostic.loopErrors` 計數）。
- 除錯提示：如再有用戶報告「凍結」，打開 console 找 `gameLoop error (loop kept running)`，或用 `?test=1` 讀 `__mf.diagnostic.loopErrors`。
- Verification: 見 CHANGELOG 1.4.214。

## 1.4.213

- Date: 2026-12-13 · Version: 1.4.213
- What changed: 背景立體化＋東景純破邊洲＋西景飛機／白海豚／大佛石階。
  - `js/scenery.js` 新 helper：`peakShade`、`extrude`、`reflection`（重用靜態快取畫水中倒影）；場景物件新增可選 `reflect`（倒影強度）及 `under()`（水線下繪畫，`drawWaterGlint` 依次呼叫 reflection → under → glint）。`renderStatic` 回傳 k。
  - 東只畫破邊洲；西用 `airliner()` 取代雀鳥（在 `front()` 畫）、`dolphin()` 水底海豚群、`bigBuddha()` 1.4 倍＋268 級石階＋牌坊。
  - `assets/bg/harbour-morning.jpg` 已由新東景重新渲染（W=1600、TOP=210、×2）。
  - 所有 `?v=` pin 升至 1.4.213。
- Verification: 見 CHANGELOG 1.4.213。

## 1.4.212

- Date: 2026-12-13 · Version: 1.4.212
- What changed: 門風場景＋早上綠色主題。
  - `js/scenery.js` 重寫為四個場景物件 `SCENES = { E, S, W, N }`（每個有 `static`／`sky`／`animate`／`front`），快取鍵加入場景 ID。`drawBackground()` 傳入 `scene: game.seatWind || 'E'`。東＝破邊洲＋西貢海鮮（早）、南＝維港夜景＋山頂纜車（夜）、西＝天壇大佛＋大澳（早）、北＝米埔（早）。
  - 主選單／房間／載入背景改用 `assets/bg/harbour-morning.jpg`（東景靜態渲染，3200×560）；刪除 `harbour-dusk.jpg` 與 `assets/ui/lantern.svg`（燈籠已移除）。
  - `css/theme.css`：主選單卡、標題帶、房間代碼、紙卡邊框改為翡翠綠＋金。
  - 所有 `?v=` pin 升至 1.4.212。
- Verification: 見 CHANGELOG 1.4.212。

## 1.4.211

- Date: 2026-12-13 · Version: 1.4.211
- What changed: 遊戲背景與選單／房間 UI 重新設計。
  - `js/scenery.js`（新）：`drawScenery(ctx, { width, top, k, t })` 畫天空至水線（黃昏天空、雲、海鷗、大澳棚屋、維港天際線、寶塔竹林、紅帆船、燈籠）；`drawWaterGlint(ctx, { width, top, t })` 畫水面下暖色反光。`game.js` 的 `drawBackground()` 呼叫兩者，舊海岸函數已刪除。
  - `css/theme.css`：主選單黑漆招牌卡、麻雀牌面按鈕、燈籠、共用黃昏海港背景；紙卡朱漆標題帶。
  - 新素材：`assets/bg/harbour-dusk.jpg`（scenery.js 靜態渲染，3200×560）、`assets/ui/lantern.svg`。
  - 所有 `?v=` pin 升至 1.4.211。
- Verification: 見 CHANGELOG 1.4.211；全部 Node 與瀏覽器測試通過，六個寬度無水平溢出。

## 1.4.210

- Date: 2026-12-13 · Version: 1.4.210
- What changed: UI 調整（接續 PR #1 的 `css/theme.css` 主題）。
  - `index.html`：`#scoreBtn` 與 `#emojiBtn` 對調（本局信息在左、💬 在右）。
  - `js/game.js`：新增 `paintAbilityButton()`，技能按鈕改為頭像＋冷卻環＋名稱絲帶的「技能球」；`renderAbilityButtons()`／`updateAbilityCountdown()` 改為呼叫它，不再直接寫 `textContent`。
  - `css/theme.css`：技能球樣式；≤700px 手機 HUD 兩行網格、各家卡片收窄、手牌一行；闊屏左欄門檻 1100→920px；≤360px 按鈕縮細。
  - 所有 `?v=` pin 升至 1.4.210。
- Verification: 見 CHANGELOG 1.4.210；全部 Node 與瀏覽器測試通過，六個寬度無水平溢出。
- Pending: 真機（iPhone Safari）確認技能球 `conic-gradient` 冷卻環與手牌一行的點擊準確度。

## 1.4.209

- Date: 2026-12-12 · Version: 1.4.209
- What changed: 統一被動技能與道具的派彩順序為「贏家的招財貓／朱雀 → 贏家的中國結 → 每位輸家的玄武 → 同一位輸家的玉珮」。
  - `js/abilities.js` 的 `applyAbilityMoney()` 把原本兩個獨立 payer 迴圈（先全部玄武、再全部玉珮）合併成單一迴圈：每位輸家先跑玄武、再跑同一位輸家的玉珮，自摸三位輸家都跟返出銃順序；`relieveLoss()` helper 保留原有四捨五入、零和與消耗旗標。贏家端仍是招財貓／朱雀 → 中國結。
  - `js/game.js` 的 `payoutSummary()` 把玉珮行移到玄武行之後；`abilityPercentNote()` 把中國結移到招財貓／朱雀之後，所以計分板係「招財貓 +30%・中國結 +10%」同「玄武 -30%・玉珮 -10%」。金額同百分比唔變，只係次序。
  - 所有 `?v=` pin 由 1.4.208 升至 1.4.209（index.html、README.md、js/game.js、js/audio.js；`ITEM_ASSET_VERSION`／`CHARACTER_ASSET_VERSION` 因素材未改動而保留）；`tests/hkma-ui.test.mjs` 的版本正則同步更新。
- Tests added: 新建 `tests/payout-order.test.mjs` 3/0（pure engine 的出銃／自摸四步順序金額與零和）；新建 `tests/browser-payout-order.test.html` 10/0（真實 `recordRoundResult()`／`payoutSummary()`／`renderStandings()`，驗證出銃與自摸的摘要與計分板順序及金額）。
- Verification: `node --check` rules/payout/game/net/abilities/items 全通過；abilities 20/0、items 11/0、rules 64/0、payout 14/0、net 2/0、hkma-ui 15/0、custom-patterns 12/0、payout-order 3/0；瀏覽器 browser-payout-order 10/0、browser-item-drop 30/0、browser-scoring-fixes 27/0；`git diff --check` 無輸出。

## 1.4.208

- Date: 2026-12-12 · Version: 1.4.208
- What changed: 修正兩項與自訂牌型／百搭牌有關的行為。
  - 七對子是 `自訂牌型`：房主關閉自訂牌型時，七對子必須完全不能胡。`js/rules.js` 的 `isSpecialHand()` 新增 `const allowSevenPairs = context.customPatterns !== false;`，七對子條件改為 `(allowSevenPairs && isSevenPairs(concealed))`；`isValidWinningHand()` 與 `evaluateHand()` 都把 context 傳入。十三么／九子連環／四槓子屬官方牌型不受影響；不帶 context 的評估仍預設七對子可用，維持 rules 64 項基線。
  - 麻雀（`sparrow`）胡牌畫面保留百搭牌本身：`js/game.js` 的 `evaluateWithWildcard()` 與 `claimWinResultFor()` 在替代 WILD 後另存 `displayConcealed`（含 WILD 的原始手牌），`handEndTiles()` 優先渲染它，`compactWinResult()` 把 `displayConcealed` 帶到聯機；番數仍用替代後的牌計算。
  - `__mf` 測試匯出新增 `evaluateWithWildcard`。
- Tests added: `tests/custom-patterns.test.mjs` 新增兩項共 12/0（七對子關閉自訂牌型時不胡；十三么／九子連環關閉時仍胡）；新建 `tests/browser-wildcard-display.test.html` 10/0（自訂牌型開關、WILD 可胡、displayConcealed、胡牌畫面與聯機畫面顯示 WILD、compact 攜帶、wildcard.png 圖示）。
- Verification: `node --check js/rules.js js/game.js` 通過；abilities 20/0、items 11/0、rules 64/0、payout 14/0、net 2/0、hkma-ui 15/0、custom-patterns 12/0、browser-wildcard-display 10/0；`git diff --check` 無輸出。
- All `?v=` pins bumped to 1.4.208（index.html、README.md、js/game.js、js/audio.js；`ITEM_ASSET_VERSION`／`CHARACTER_ASSET_VERSION` 因素材未改動而保留）。

## 1.4.204

- Date: 2026-12-12 · Version: 1.4.204
- What changed: wired the sea-item PNG artwork in assets/items/ into the game — js/items.js image paths, js/game.js loadItemImages(), drawItemToken() and renderItemsHeld() with glyph fallback, css/style.css held-item image sizing, index.html and README.md version pins, tests in hkma-ui and items, CHANGELOG.md and AGENTS.md updates.
- Fallback behaviour: glyph and colour remain as fallback if an image fails to load.
- Verification is pending live Pages check.

## 1. 專案是什麼

`Mahjong-fishing` 是純靜態的 **香港麻雀釣魚** 網頁遊戲，上線網址見 `README.md` 頂端
（https://timmylaikh.github.io/Mahjong-fishing/ ）。四位玩家在同一片海底拋竿釣牌，
從無限加權牌池釣起麻將牌，湊成合法牌型胡牌。單機模式由三位 AI 自動補位；聯機用 PeerJS P2P 房間碼。

- 沒有後端、帳號、配對服務、框架、打包步驟；所有狀態都在瀏覽器內。
- 所有玩家可見文字一律 **繁體中文**。
- 每次改動都要小而明確、可測試，並記錄在 `CHANGELOG.md`。
- `AGENTS.md` 是完整專案規格（規則引擎、派彩、 state machine、聯機協定、UI、素材、Storage 與驗證清單），
  **接手時請先完整讀過一遍**，本文件只補充交接所需的實務資訊。

## 2. 目前狀態

- 目前版本 **1.4.253**（胡牌語音唔再讀「胡牌」）；各版本細節見 `CHANGELOG.md`。
- 1.4.209：派彩順序統一為招財貓／朱雀 → 中國結 → 玄武 → 玉珮，出銃與自摸一致。
  - 計算：`applyAbilityMoney()` 每位輸家先玄武後玉珮；金額與零和不變，只把兩個全域迴圈合併成一個 payer 迴圈。
  - 顯示：`payoutSummary()` 玉珮改在玄武之後；`abilityPercentNote()` 中國結改在招財貓／朱雀之後，計分板與摘要次序跟返計算次序。
  - 驗證：`abilities` 20/0、`items` 11/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 15/0、`custom-patterns` 12/0、`payout-order` 3/0；瀏覽器 `browser-payout-order` 10/0、`browser-item-drop` 30/0、`browser-scoring-fixes` 27/0；`git diff --check` 無輸出。所有 `?v=` pin 已升級至 1.4.209。
- 1.4.208：自訂牌型關閉時七對子不再可胡、麻雀胡牌畫面保留百搭牌本身。
  - 七對子：`isSpecialHand()` 只在 `context.customPatterns !== false` 時接受 `isSevenPairs()`；房主關閉自訂牌型時，七對子完全不能胡，唔會再出現「雞糊＋門前清＋自摸＋無花」假胡。十三么／九子連環／四槓子不受影響；不帶 context 的評估仍預設可用（rules 64 項基線）。
  - 百搭牌：`evaluateWithWildcard()`／`claimWinResultFor()` 另存含 `WILD` 的 `displayConcealed`，`handEndTiles()` 優先渲染它，`compactWinResult()` 帶到聯機；胡牌畫面顯示百搭牌本身，唔顯示替代後嘅具體牌，番數仍用替代後的牌計算。
  - 驗證：`abilities` 20/0、`items` 11/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 15/0、`custom-patterns` 12/0、`browser-wildcard-display` 10/0；`git diff --check` 無輸出。所有 `?v=` pin 已升級至 1.4.208。
  - commit `9d03103` 已 push；以全新 cachebust 確認線上 `index.html`／`js/game.js`／`js/rules.js`／`css/style.css` 全部係 1.4.208。
- 1.4.207：招財貓連勝唔再同基本收益疊加、疊加時第二行改用「對手再多付」、玩法說明新增道具分頁。
  - 招財貓：`applyAbilityMoney()` 以 `streakActive = Boolean(catStreak?.[seat])` 判斷，連勝（第 2 場以上）只計 `catStreakPct` +20～100%，首勝只計 `earnPct` +10～50%；`catExtra` 同 `catStreakExtra` 互斥，同一場勝局只會有一個百分比。
  - 派彩摘要：`payoutSummary()` 只會印一行招財貓（`招財貓連勝 +86%` 或 `招財貓胡牌收益 +35%`），舊紀錄同時帶兩個欄位亦唔會重複計算；`abilityPercentNote()` 同樣只顯示一個百分比。
  - 疊加措辭：`extraPaymentLines` 計數，第一條額外付款寫「對手多付」，之後（中國結、朱雀等）寫「對手再多付」。
  - 玩法說明：新增第五個分頁「道具效果」（`data-help-tab="items"`、`#helpTabItems`、`#helpItemList`），`renderHelpItems()` 用 `ITEM_IDS` 逐項建立 PNG 圖示、名稱、效果標籤同完整說明，沿用角色技能卡片樣式；三個開啟玩法說明嘅入口都會呼叫它。
  - 驗證：`abilities` 20/0、`items` 11/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 15/0、`custom-patterns` 10/0；瀏覽器 `browser-item-drop` 30/0、`browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。另以 headless Chrome 截圖確認道具分頁六張卡完整顯示、無裁切。
  - commit `bc92bbe` 已 push；以全新 cachebust 確認線上 `index.html`／`js/game.js`／`js/abilities.js`／`css/style.css` 全部係 1.4.207，`data-help-tab="items"`、`#helpTabItems`、`#helpItemList`、`renderHelpItems`、`對手再多付` 同 `streakActive` 都喺線上檔案揾到；直接對線上跑 `browser-item-drop` 30/0、`browser-scoring-fixes` 27/0。
- 1.4.206：四項 UI／道具行為同利是規則調整。
  - 中國結／玉珮：對手嘅「各家(副露)」列新增 `道具` 標籤同 `held-item` 徽章；自己嘅持有道具仍然喺 `#itemsHeld`。`renderMeldsPanel()` 會喺 `updateScoreUI()` 同道具通知後刷新。
  - 企鵝：`resolveAbility()` 會選中任何 `game.fish` 物件，`canHookFish()` 同 `drawFrozenOverlay()` 都唔檢查 `tileId`，所以道具魚本來就可以被冰凍；新增回歸確認其他座位會被擋住。
  - 墨筆：新增 `convertInkTile()`，人類同 AI 共用；擲現有 `rollKingTile()` 1/20 機會，青龍在座時新牌可帶 `king`，無青龍時會清除舊王牌旗標。
  - HUD：`#hud` 由固定高度改為 `height: auto`、`max-height: none`、`overflow: visible`，`#target` 加 `flex: 0 0 auto` 同 `overflow-wrap: anywhere`；花牌／副露／手牌全滿時聽牌提示仍然完整顯示。
  - 利是：`laiSeeGain()` 只增加拾取者資金，金額由全場資金 1～10% 計算並由屋主注入；其他座位餘額完全不變，移除舊 `laiSeeTransfer()` 的扣款邏輯。
  - 驗證：`items` 11/0、`abilities` 20/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 14/0、`custom-patterns` 10/0；瀏覽器 `browser-item-drop` 28/0、`browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。
  - commit `71b9e78` 已 push；以全新 cachebust 確認線上 `index.html`／`js/game.js`／`js/items.js`／`css/style.css` 全部係 1.4.206。
- 1.4.205：修復 1.4.204 釣道具 freezes。
  - 根因：commit `c87519a` 誤將 `drawItemToken()` 的 PNG 繪圖碼貼入 `applyItemPickup()`，在道具圖片已載入時呼叫未定義的 `context`，拋出 `ReferenceError`。該呼叫位於 `gameLoop() → checkCatch() → handleCatchRequest()`，game loop 無 try/catch，例外令最後的 `requestAnimationFrame(gameLoop)` 不執行，鉤子、計時、AI 與畫面全部停下。
  - `drawItemToken()` 保留唯一 canvas 繪圖路徑；`applyItemPickup()` 只套用效果、廣播、更新 HUD。槓後補牌釣到道具時 `fromKong: true` 的狀態現在可正常走完 `finishReel()`，不再卡住。
  - 同時修復 `tests/hkma-ui.test.mjs` 無效 regex（`assets/items/` 的 `/` 未跳脫）；新增靜態與瀏覽器回歸，確認道具拾取不會觸碰 canvas 或拋錯。
  - 驗證：`items` 11/0、`abilities` 20/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`hkma-ui` 13/0、`custom-patterns` 10/0；瀏覽器 `browser-item-drop` 22/0、`browser-abilities-all` 49/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0、`browser-scoring-fixes` 27/0、`browser-ai-discard` 通過。
  - commit `fe64f55` 已 push；Pages deployment success，以全新 cachebust 確認線上 `index.html`／`js/game.js`／`js/items.js`／`css/style.css` 全部係 1.4.205。根路徑短暫被 CDN cache 住 1.4.204，改用 `/index.html?v=...` 驗證到新 pin。
- 1.4.204：Sea-item PNG artwork `assets/items/*.png` 用於海底道具與 HUD 持有徽章，圖片失敗時退回 glyph token；版本 pin 升至 1.4.204。此版誤將繪圖碼貼入 `applyItemPickup()`，造成 1.4.205 修復的 freezes。
- 1.4.203：用戶要求新增海底隨機道具，機率約為花牌一半。
  - `js/items.js` 定義六種道具與 1/36 生成率（花牌 8/144 = 1/18 的一半）；道具在海裡取代牌，`itemId` 隨海底 snapshot／`fishCaught`／hook 廣播，不計花、不計王牌。
  - 中國結／玉珮：本場下次胡牌 +10%／下次輸錢 -10%，各只持有一個，跨小局保留；`applyAbilityMoney()` 以零和方式由實際贏家／付款者承擔，胡牌畫面與計分板顯示 `中國結 +10%`、`玉珮 -10%`。HUD 持有徽章在 `#itemsHeld`。
  - 利是：即時拿全場資金 1～10%，由其他座位按資金比例扣款（不印錢、不把別人扣到 0）；破洞錢包：即時失去自己資金 1～10%（最少 $1），歸零即時破產結束。房主擲骰、扣錢並廣播 `item` + `match`。**1.4.206 已改為只增加拾取者資金，其他座位不扣款。**
  - 羅盤／墨筆：共用 `#itemPicker` 模態框選風牌或選手牌；墨筆排除花牌與 WILD。道具選擇中海底仍運行，取消即放棄效果。
  - 胡牌通知攜帶 `itemFlags`，確保 guest 與 host 用相同旗標結算；道具旗標用完即清。
  - commit `090bfa7` 已 push；稍待 Pages 部署後，以全新 cachebust 確認線上 `index.html`／`js/game.js`／`js/items.js`／`css/style.css` 全部係 1.4.203 新程式碼。
- 1.4.202：用戶要求技能真正影響勝負金錢、蜜蜂／熊貓同朱雀要喺胡牌訊息顯示、猴子破產要核實。
  - 根因：舊 `applyAbilityMoney()` 只改動單一座位嘅 delta，招財貓加成／朱雀 ×2 係凭空印錢，玄武減免係凭空消錢。現在改為零和轉帳：招財貓／連勝／朱雀 ×2 嘅額外收益由實際付款者承擔（`payerExtraBySeat`），玄武慳咗嘅錢由贏家少收（`winnerReductionBySeat`）；`distributeInteger()` 用最大餘數法確保四座位總額不變。小豬利息同朱雀復活仍係屋主注入，刻意不守恒。
  - `log.abilities.moneyTransfers` 記錄 `catExtra`／`catStreakExtra`／`phoenixDoubleExtra`／`payerExtra`／`turtleSaved`／`winnerReduction`；`payoutSummary()` 改寫成 `招財貓胡牌收益 +30%，對手多付 $2`、`玄武輸錢減免 30%，少輸 $2／對手少收 $2`、`朱雀下一次胡牌 ×2，對手多付 $8`。計分板再加 `・朱雀 ×2`。
  - 被動令對手破產時 `recordRoundResult()` 會重新判定 `match.over = true`，唔會等到下一局。
  - 蜜蜂／熊貓被動番數由 `applyPassiveBonus()` 加入 display-only 牌型行 `• 蜜蜂（N 番）`／`• 熊貓（N 番）`，同 `王牌（N 番）` 同一格式；`totalFan` 唔會再加多次。
  - 猴子實測：`resolveAbility()` 偷 `max(1, floor(資金/20))`；偷到 0 或以下即刻 `showStealBankruptEnd()` —— `match.over = true`、彈出「破產」結束畫面、`abilityResult.bankrupt` 廣播；未破產則繼續。已喺 `browser-scoring-fixes.test.html` 驗證。
  - `AGENTS.md` 規則核實：「一律繁體中文回覆」原本已喺第 18 行；另新增「每次改動要同時更新 `AGENTS.md` 同 `HANDOFF.md`」嘅明確規則。
  - 驗證：`abilities` 20/0、`hkma-ui` 12/0、`custom-patterns` 10/0、`rules` 64/0、`payout` 14/0、`net` 2/0、`browser-scoring-fixes` 27/0、`browser-abilities-all` 49/0。
  - commit `58eab9f` 已 push；以全新 cachebust 抓取線上 `index.html`／`js/game.js`／`js/abilities.js`／`js/audio.js`，確認全部係 1.4.202 新程式碼；直接用 live Pages 跑 `browser-scoring-fixes` 亦係 27/0。
- 1.4.201：用戶要求招財貓／玄武要顯示**每局骰出嘅百分比**，唔好淨係顯示多得／少輸嘅金額。計分板小局盈虧後面直接寫 `招財貓 +30%`／`連勝 +60%`／`玄武 -30%`，同 `payoutSummary()` 用同一局骰出嘅 `earnPct`／`catStreakPct`／`losePct`。
  - 新增 `abilityPercentNote(log, seat, delta)`，`renderStandings()` 喺 `(+$10)`／`(-$6)` 後面接 `・招財貓 +30%`／`・玄武 -30%`；連勝時同時列出兩段百分比。
  - commit `2fc5eec`、`b0161ef` 已 push；以全新 cachebust 抓取線上 `index.html`／`js/game.js`／`js/rules.js`／`js/audio.js`，確認全部係 1.4.201 新程式碼；直接用 live Pages 跑 `browser-scoring-fixes` 亦係 15/0。
- 1.4.200：按用戶要求先把 code 回退到 1.4.197（移除 1.4.198／1.4.199 嘅竿尖／世界座標錨定），再修三項計分：招財貓胡牌收益、玄武輸錢減免、每張正花疊 1 番；夠番聽牌提示唔再顯示「已夠番」。
  - 根因：`recordRoundResult()` 擲出單一 `earnPct`／`losePct`／`catStreakPct` 數字，但 `applyAbilityMoney()` 用 `[seat]` 索引，數字索引攞到 `undefined`，所以被動完全冇生效；現在轉成四座位陣列傳入。
  - 結算 log 之前只保存被動前嘅 `after`，計分板減 `before` 時睇唔到加成；現在保存 `rawAfter`，再將 `after` 設為被動後實際資金，並喺派彩摘要列出招財貓／玄武嘅實際金額。
  - commit `12277a0`、`4f3ecee` 已 push；以全新 cachebust 抓取線上 `index.html`／`js/game.js`／`js/rules.js`／`js/audio.js`，確認全部係 1.4.200 新程式碼。
- 1.4.197（本次回退起點）：鉤子加上真正釣具裝飾（黃銅鉤眼、紅色綁線、鋼質漸變鉤身＋左緣高光、鉤尖倒刺），鉤柄加長、鉤彎縮細；魚絲仍然入鉤眼，兩者係同一個物件。收線時釣到的牌改掛在 `hookY + 112`，整個鉤保持可見。
- 目前版本 **1.4.196**：釣線同鉤子合併成同一個物件（`drawLineAndHook()` 一條 path 畫完魚絲＋鉤柄＋鉤彎＋倒刺，`drawRod()` / `drawGhostRod()` 共用），唔再係「白線 + 橙色 🪝 emoji」兩件物件。
- 目前版本 **1.4.195**：按用戶要求回退 1.4.194 嘅 rod 單一時鐘統一（實際遊戲 broken），完整恢復 1.4.193 rod 機制（rodAngle=aimPendulum 發射、pendulum 視覺、rodDir swing）+ 保留 aimClock 凍結。
- 1.4.194：修復鉤子回位方向 — rodAngle 與 pendulum 兩時鐘漂移 0.63rad 导致回位偏左彈右；統一為 rodAngle=aimPendulum 單一時鐘（配合 1.4.193 aimClock 凍結），實測 gap=0，方向一致。
- 1.4.193：按用戶要求回退 1.4.192 rod 改動；實測證實 rod 離手 2.5s 期間 pendulum 漂移 1.544rad (88°)，回位角度突變；加入只在瞄準時推進嘅 aimClock，rod 離手時凍結，回位 jump=0。
- 1.4.192：驗證全 12 角色聽牌提示番數與實際 ron 一致（含蜜蜂/熊貓/青龍額外番）；修復鉤子瞄準/發射/回收時因兩個角度時鐘造成嘅跳位，統一為 rodAngle 單一時鐘。
- 1.4.191：聽牌提示嘅「差 N 番」改用實際 ron 計算 claimWinResultFor()，修正麻雀 WILD 未 substitution 導致番數顯示錯誤；WILD substitution 同時擴展至 hint 自摸路徑。
- 1.4.190：修復 hooking 階段聽牌提示（改用 13 張 waitsForHand，支援麻雀 WILD）；相同番數差距嘅聽牌合併成一組；企鵝冰凍移除公告；起始資金 188；加入房間清空舊 code。
- 1.4.189：修正麻雀角色發牌（WILD 取代一張隨機牌，莊家 14／非莊家 13），令上碰槓食糊按鈕正常；麻雀 ron 食糊加入 WILD substitution；複製連結移除 toast 只留按鈕「已複製 ✓」；文字聊天氣泡置中偏右。
- 1.4.188：更快音效 faster_mahjong_playing.m4a＋Audio pool 即時播放；複製提示強化（inline visibility＋按鈕「已複製 ✓」）；角色圖片啟動預載；聊天氣泡置中偏右；上碰槓食糊經真實瀏覽器核實正常。
- 1.4.187：打牌音效改用用戶提供嘅 mahjong_playing.m4a 原檔；修復複製連結成功氣泡喺房間被 `body.waiting-room #hud` 嘅 visibility:hidden 遺傳遮蔽；修復麻雀因 WILD guard 而永久不能上碰槓；承襲 1.4.186 嘅百搭牌胡牌修復。驗證：abilities 17/0、hkma-ui 12/0、rules 64/0、payout 14/0、net 2/0、custom-patterns 10/0；browser 四套 49/0、28/0、40/0、31/0。
- 1.4.186：修復複製連結 toast（clipboard 唔存在／被拒時 fallback execCommand，成功必彈氣泡）；修復麻雀百搭牌食唔到糊（evaluateWithWildcard 對 14 張手牌直接試 34 種 substitute，唔再用 13 張用嘅 wildcardWaitTiles）。打牌音效待用戶確認 Pond5 原檔授權。
- 1.4.185：按下「複製連結」後彈出 toast 通知「分享連結已複製。」；非房主玩家在房間看到的提示由「(由房主設定)」改為「以下由房主設定」；打牌音效維持 1.4.184 的原創木質撞擊聲（0.18 秒、峰值約 1678 Hz、CC0 1.0）。驗證：abilities 16/0、custom-patterns 10/0、hkma-ui 12/0、payout 14/0、net 2/0、rules 64/0、browser-abilities-all 49/0、browser-character-tip 28/0、browser-giraffe-peek 40/0、browser-king-tiles 31/0。
- 1.4.184：打牌音效重製為更明亮、更清脆的木質撞擊聲（0.18 秒、峰值約 1678 Hz，CC0 1.0）；主選單**所有**按鈕（包括「單機遊戲」primary 掣）預設白底紅字，只在 hover／focus 變紅；房間「準備就緒」掣改為同「開始遊戲」／「離開房間」一樣的按鈕設計，未準備時紅底、已準備白底，不再隱形。驗證：abilities 16/0、custom-patterns 10/0、hkma-ui 12/0、payout 14/0、net 2/0、rules 64/0、browser-abilities-all 49/0、browser-character-tip 28/0、browser-giraffe-peek 40/0、browser-king-tiles 31/0。
- 1.4.182：打牌聲調回較清脆（峰值約 165 Hz、0.20 秒）；主選單三個房間選擇掣（單機、開新房間、加入房間）改為預設白底紅字、僅 hover／focus 變紅，房間內「開始遊戲」恢復原本紅色。非莊家訪客離席直接由電腦補位；只有莊家離席才保留空位，讓換莊跳過。驗證：`abilities` 16/0、`custom-patterns` 10/0、`hkma-ui` 12/0、`payout` 14/0、`net` 2/0、`rules` 64/0、`browser-abilities-all` 47/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0。
- 1.4.181：房間新增 Guest「準備就緒／取消準備」按鈕；房主在 `roomWaitHint`（原本顯示「三位 AI 對手已自動補位」的同一位置）看到未準備名單，每位 Guest 的玩家列上方顯示「請準備」或「已準備」。所有 Guest 就緒前 `roomStart` 停用，`startMultiGame()` 另有硬性攔截；`ready`／`readyState` 由房主仲裁並廣播，離席、回大廳與開局都會清空。開始遊戲按鈕改為預設白底紅字，僅 hover／focus 變紅；最後一手換莊邊界也走 `nextActiveSeat()`。打牌音效改為原創低頻「啪」聲（`assets/audio/mahjong-tile-thud.wav`，峰值約 104 Hz、0.24 秒、CC0 1.0）。驗證：`abilities` 16/0、`custom-patterns` 10/0、`hkma-ui` 12/0、`payout` 14/0、`net` 2/0、`rules` 64/0、`browser-abilities-all` 44/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0。
- 目前版本 **1.4.180**：修正胡牌畫面順子牌序（`orderedMeldTiles()` 讓上牌由小到大，王牌標記跟牌走）；開局後訪客收到「遊戲已開始」並被拒絕加入；訪客離席改為清空座位而非換成 AI，從各家副露、本局信息、計分板、幽靈竿與所有座位 UI 移除，其餘玩家續玩、換莊跳過空位；載入畫面改為完全不透明，重新整理時不再透出遊戲畫面。驗證：`abilities` 16/0、`custom-patterns` 10/0、`hkma-ui` 11/0、`payout` 14/0、`net` 2/0、`rules` 64/0、`browser-abilities-all` 35/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 31/0。
- 1.4.179：敵方畫面的潑墨 PNG 放大到 **116% 寬高**、left/top -8%，幾乎覆蓋全螢幕，仍保留 1.2 秒脈動。招財貓連勝第 2 場起由固定 ×2 改為**額外 +20~100%** 隨機收益加成（`catStreakPct` 由 host 擲出並寫入 log）；原本 +10~50% 被動不變。技能說明同步更新。所有修改與回覆語言偏好已寫入 `AGENTS.md`：一律繁體中文回覆，且所有檔案改動只在 WSL `/home/timmy/Mahjong-fishing` 進行。驗證：`abilities` 16/0、`custom-patterns` 10/0、`hkma-ui` 10/0、`browser-abilities-all` 28/0、`browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 28/0。
- 1.4.178：潑墨圖在 5 秒內反覆放大縮小（CSS `ink-pulse` 1.2 秒）；
  墨魚自己畫面會在被潑墨的對手透明幽靈上疊潑墨圖（`isInkedGhostForSquid()`），
  對手仍是全螢幕 `#inkOverlay`。招財貓保留 +10~50% 胡牌收益，連勝第 2 場起收益 ×2（1.4.179 起改為 +20~100%）
  （`game.winStreak`）；玄武保留輸錢 -10~50%，並額外開局資金 +20%（`startingGoldApplied`
  防止每局重複加）。技能說明同步更新；墨魚 CD 改 **40 秒**。
  驗證：`abilities` 16/0、`custom-patterns` 10/0、`hkma-ui` 10/0、`browser-abilities-all` 26/0、
  `browser-character-tip` 28/0、`browser-giraffe-peek` 40/0、`browser-king-tiles` 28/0。
- 1.4.177：技能與牌型數值調整——朱雀改為破產 $1 復活後**下一次胡牌收益 ×2**
  （`phoenixDoublePending` 用完即清）；小豬利息改 **10%**，並維持在當局輸贏結算**之後**才計入；
  CD 改為企鵝 20 秒、長頸鹿 20 秒、墨魚 45 秒、猴子 120 秒。
  「萬眾一心」明確涵蓋 14～18 張全同牌胡牌；三個自訂牌型說明移除「（原十三番改十番）」。
- 1.4.176：青龍被動「點睛」——場上有青龍時，每張新出現的牌（開局、海底與花牌）
  各擲一次 1/20 成為王牌；青龍持有時每張 +1 番，非青龍無效；碰／上／槓／胡保留標記。
  修正開局派牌早於座位／角色指派的問題：來賓收到 `{ preset }` 時原本會漏擲整手開局王牌。
  聽牌預期番數改為即時人胡的實際番數，納入既有王牌、花牌、副露與角色被動加成，
  不足番時顯示的差額因此與真的胡牌一致。
  王牌改為烘焙圖 `assets/tiles/faces/king/<id>.png`（42 張，含 8 張花牌），
  不再用 DOM 徽章，因此副露縮放與海底旋轉都一致；胡牌「牌型」顯示「王牌（N 番）」，
  胡牌畫面逐張顯示王牌圖，聯機結果攜帶 `kings`／`flowerKings`。多隻青龍不疊加機率。
- 1.4.173：新增全角色技能回歸測試（`browser-abilities-all.test.html` 23 項、
  `abilities.test.mjs` 15 項）；移除 `mf-fantotal`／`mf-hookspeed` 兩個殘留 storage 鍵。
- 1.4.172：玩法說明「角色技能」一覽的主動技能補上「冷卻 N 秒」標籤；
  每局時間不再存入瀏覽器（重新整理回到 05:00），聯機 backToRoom 仍用房間設定。
- 1.4.171：玄武改用你提供的**真透明 PNG**（四角 alpha=0，不再有亮度去背造成的黑底方框）；
  等待室選角加上對話氣球提示（`#characterTip`：名稱＋被動／主動徽章＋技能與 CD），
  hover／鍵盤 focus 預覽，點選後釘住 4 秒；事件用委派綁在 `#roomCharacters`，
  `renderRoom()` 重建按鈕後要重新錨定。
- 1.4.170：玩法說明新增「角色技能」分頁（`renderHelpCharacters()` 填 `#helpCharacterList`：圖片＋名稱＋被動／主動徽章＋描述）；
  鳳凰改名**朱雀**、神龍改名**青龍**（只改顯示名稱，id `phoenix` / `dragon` 與存檔不變）。
- 1.4.139–1.4.171 已完成：角色被動能力／主動技能、技能按鈕 UI、host 仲裁技能效果
  （魷魚潑墨、猴子偷錢、長頸鹿偷看、企鵝冰凍等）、角色與圖示素材更新（玄武／企鵝／龍／招財貓／麻雀百搭牌）。
- 企鵝冰凍資料時態：牌物件欄位 `frozenUntil` / `frozenBy`；`frozenBy()` 只看 8 秒期限內的值，
  `canHookFish()` 只回傳 `by === null || by === seat`（另一位企鵝也不能鉤）；
  `hookTouchesFish()` 在玩家／AI 的 checkCatch 中判斷碰撞，`retractFromFrozenFish()` /
  `retractAiFromFrozenFish()` 立即改為收竿；host 在 `handleCatchRequest()` 再擋一次並送
  `catchRejected.reason = 'frozen'`，guest 收到後也立即收竿。
  `abilityResult.fishId/frozenUntil` 與海底 snapshot 同步各裝置，`updateFish()` 跳過冰凍牌，
  `drawFrozenOverlay(f, rotation)` 用同一旋轉角的半透明冰殼、白框與向量霜花雪花標示。
- 43 張牌面 PNG、HUD/canvas 幾何、Storage 鍵與 `FAN_CAP = Infinity` 全部維持原狀。
- 1.4.174 驗證：`tests/hkma-ui.test.mjs` 10/0、`tests/abilities.test.mjs` 15/0、
  `tests/browser-king-tiles.test.html` 16/0（機率邊界 0.049/0.05、無青龍為 0、四青龍不疊加、
  新牌與海底標記、百搭牌排除、+1 番、手牌徽章、打出標記、舊封碰已移除）。
- 1.4.173 驗證：`tests/hkma-ui.test.mjs` 10/0、`tests/abilities.test.mjs` 15/0、
  `tests/browser-abilities-all.test.html` 23/0（12 個角色技能逐一實測）。
- 1.4.172 驗證：`tests/hkma-ui.test.mjs` 10/0、`tests/abilities.test.mjs` 12/0、
  `tests/browser-character-tip.test.html` 28/0（含以預先寫入 `mf-gameseconds=600` 驗證重新載入回到 05:00、
  回到房間沿用 600 秒、技能一覽四個 CD 標籤）、`tests/browser-giraffe-peek.test.html` 40/0。
- 1.4.171 驗證：`node --check js/game.js`、`tests/abilities.test.mjs` 12/0、`tests/hkma-ui.test.mjs` 10/0。
  玄武透明底以 PNG IHDR/IDAT 解碼檢查四角 alpha=0，並以 CSS／DOM 靜態斷言檢查氣球提示。
- 1.4.170 驗證：`node --check js/game.js`、`node --check js/abilities.js`、
  `tests/abilities.test.mjs` 12/0、`tests/hkma-ui.test.mjs` 10/0、
  `tests/browser-giraffe-peek.test.html` 40/0（WSL 缺 libnspr4，改用 Windows Chrome headless 執行）。

## 3. 工作環境與流程

- **直接在 `/home/timmy/Mahjong-fishing`（`main`）改，commit 完即刻 `git push origin main`。**
  舊 worktree `.worktrees/hkma-fan-table` 已經落後好多，**唔好再用**（要用就先 rebase 上 `main`）。
- **每次改動都一定要 push**，唔可以只留 local commit、亦唔需要問用戶要唔要推。
  push 後用新 cachebust 抓 `index.html`／`js/game.js` 確認線上真係新版本。
- **每次改動都一定要同時更新 `HANDOFF.md`**（同一個 commit）：版本號、改咗乜、驗證結果、待辦。
  用戶隨時會換 agent 接手，`HANDOFF.md` 同已推上線嘅程式碼唔一致就等於冇做完。
- **唔好叫用戶開 localhost**：佢開唔到本機伺服器。起 server、headless Chrome 檢查係 agent 自己做，
  用戶只會收到線上連結 `https://timmylaikh.github.io/Mahjong-fishing/?v=<版本>`。
- Node 不在 PATH 時用 `/home/timmy/.local/node/bin/node`；Pillow 只在 `/home/timmy/miniconda3/bin/python3`。
- push 用 `~/.git-credentials-mahjong`（如需重新設定 credential helper）。
- 瀏覽器檢查一律用 `?test=1&v=<全新數字或版本>`，例如 `?test=1&v=1.4.164-check-1`。
  headless 分頁不會跨工具呼叫保留，請在同一次呼叫完成 setup、probe 與截圖。
  `.playwright-mcp/` 是暫存檔，**永不 commit**。
- 以原生／inline 方式執行，不派遣 subagent（使用者要求）。

### 版本號遞增（每次改動都做，順序很重要）

1. **TDD RED**：先把 `tests/hkma-ui.test.mjs` 內所有版本 pin
   （形式如 `1\.4\.164` 的 escaped regex）改成下一版，例如 `1\.4\.165`；執行靜態測試應得到
   `9 通過，1 失敗`。
2. 再生產碼 pin 全部改掉：
   - `js/game.js`（`rules.js?v=`、`abilities.js?v=`、`wildcard.png?v=`、`ink-splash.png?v=`）
   - `index.html`（`css/style.css?v=`、`js/game.js?v=`）
   - `README.md` 頂端遊玩連結
   - `CHANGELOG.md` 最前面新增 `## <新版本> — ...`
   - 若改到規則引擎／音訊／牌面繪製，記得同步 `js/game.js` 內對應 import 的版本。
3. 重跑驗證，靜態測試回到 `10 通過，0 失敗`。
4. 每次版本只 +1（1.4.163 → 1.4.164 → 1.4.165 …）；`js/tiles.js` 的 `1.4.99` pin 是獨立的，
   除非真的改到牌面繪製否則不要動。

### 驗證指令（commit 前必跑）

```sh
cd /home/timmy/Mahjong-fishing
NODE=/home/timmy/.local/node/bin/node
$NODE --check js/rules.js && $NODE --check js/payout.js && \
$NODE --check js/game.js && $NODE --check js/net.js && $NODE --check js/abilities.js
$NODE tests/abilities.test.mjs     # 20 通過，0 失敗
$NODE tests/hkma-ui.test.mjs       # 12 通過，0 失敗
$NODE tests/custom-patterns.test.mjs # 10 通過，0 失敗
$NODE tests/rules.test.mjs         # 64 通過，0 失敗
$NODE tests/payout.test.mjs        # 14 通過，0 失敗
$NODE tests/net.test.mjs           # 2 通過，0 失敗
git diff --cached --check
```

注意：`npm test` 只跑 `tests/rules.test.mjs`，其餘 suites 必須手動執行。
所有測試用極簡本地 harness + `process.exitCode`，沒有外部測試框架。

下列瀏覽器回歸頁可用（不必每次都跑，但改到相關路徑要跑）：

- `tests/browser-ai-discard.test.html`：AI 強制出牌。
- `tests/browser-hook-return.test.html`（1.4.238–1.4.244，21 項）：魚鈎拋竿→收線→等出牌→再瞄準逐格位置，不可瞬移、收回停在畫面竿頭正下方；恢復擺動由中間隨機方向開始、±85°、盡頭不停（每邊慢過 25 px/s < 0.15 秒）、任何角度／長度不高過水面、收回後鈎喺水中；1.4.242 起未放線時每格魚絲長度固定 88±1 px（1.4.242 為 135、1.4.243 為 80）、擺幅約 ±51°、±85° 每個角度長度一樣、等待時回到中間、恢復擺動由現時角度繼續。需實時 rAF（Playwright），dump-dom 不行。
- `tests/browser-giraffe-peek.test.html`：選目標彈窗、角色圖示／門風、海底不停、手牌＋副露卡片、
  5 秒關閉與即時更新、被偷看提示、冷卻提示、按鈕尺寸與跳動、回主選單移除按鈕、企鵝選牌冰凍／
  8 秒停住／只有施術企鵝能鉤／碰撞即收竿／60 秒 CD／旋轉冰霜繪製（40 項）。WSL 的 chromium 缺 `libnspr4`，改用 Windows Chrome：
  `"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --no-sandbox --virtual-time-budget=6000 --dump-dom "http://127.0.0.1:8765/tests/browser-giraffe-peek.test.html"`。
- `tests/browser-character-tip.test.html`（1.4.171／1.4.172）：選角氣球提示 28 項——容器在 body 層級、
  12 個按鈕無原生 title、aria-label 含技能、hover/focus 顯示、被動／主動徽章與 CD、
  尾巴對準按鈕、移開收起、觸控不誤顯示、點選後釘住 4 秒、回主選單收起；
  1.4.172 另加：頁面載入前先寫 `mf-gameseconds=600`，確認重新載入仍為 05:00、
  `game.roomSettings` 改 600 後房間顯示 10:00（回到房間沿用）、技能一覽四個 CD 標籤。
  同樣用 Windows Chrome headless，`--virtual-time-budget=6000`。
- `tests/browser-abilities-all.test.html`（1.4.173）：十二個角色技能逐一實測 23 項——
  角色→技能 ID 對應、墨魚三名對手 5 秒墨跡與施術者免疫、長頸鹿 3 個目標與 13 張手牌、
  猴子 1/20 偷錢、企鵝 8 秒冰凍與施術者限定、青龍封碰（含非青龍對照）、麻雀開局百搭牌、
  蜜蜂／熊貓番數加成與不誤加，以及各主動技能 CD。
  `--virtual-time-budget=7000`。
- `tests/browser-king-tiles.test.html`（1.4.176）：青龍點睛 28 項——1/20 邊界（0.049 中、0.05 不中）、
  無青龍機率為 0、四隻青龍不提高機率、開局派牌與海底牌都擲王牌、百搭牌例外、每張王牌 +1 番、
  牌型「王牌（N 番）」、非青龍無加成、手牌／副露／花牌計數、烘焙王牌圖（含花牌）、
  無 DOM 徽章、打出訊息帶標記、胡牌畫面與聯機結果逐張保留王牌旗標、舊封碰已移除、
  開派牌前的角色指派回歸、聽牌預期番數與即時胡牌一致。
  `--virtual-time-budget=9000`。
- `tests/browser-scoring-fixes.test.html`（1.4.202）：27 項——招財貓胡牌／連勝由對手多付、玄武由贏家少收、
  朱雀 ×2 由對手多付並顯示 `朱雀 ×2`、蜜蜂／熊貓牌型行、猴子偷到 0 即刻破產同未破產繼續、
  兩張正花共 2 番、一檯花仍只計一次、胡牌 totalFan +2、夠番提示不出現「已夠番」，全部百分比仍有顯示。
  `--virtual-time-budget=9000`。

### 素材替換流程（角色圖）

1. 來源通常是 `/mnt/c/Users/timmy/Downloads/`，或使用者直接貼上的剪貼簿圖
   （`/mnt/c/Users/timmy/.workbuddy-ai/clipboard-images/`）。先用 Pillow 看 mode、size、alpha、角落像素。
   若角落 alpha 已是 0（例如 1.4.171 的玄武來源），**直接用原圖**：裁切至內容、補小透明邊、縮到 720px、
   `save(optimize=True)` 即可；不要再做亮度去背，否則會把透明底變成黑底。
2. 若是黑底不透明圖，**不要**只做近黑 flood-fill 或把顏色除以 alpha：前者會在淺底留下灰白霧塊，
   後者會把暗部煙霧變成白色光斑。改用亮度去背：
   - `L = max(r,g,b)`；用 `ImageDraw.floodfill` 從外框對 `L <= 30` 的區域灌出背景，其餘為 `body`。
   - `alpha = smoothstep(L, 22, 110)`，再把 `body` 內全部設為 255，`alpha < 6` 歸零。
   - 對 alpha 做 `GaussianBlur(0.6)` 柔邊，`getbbox()` 裁切，縮到寬 720px 後 `save(optimize=True)`。
   - 存成 RGBA 覆蓋 `assets/characters/<id>.png`。
3. 換完圖記得把 `js/game.js` 的 `CHARACTER_ASSET_VERSION` 改成當前版本，否則玩家的瀏覽器快取
   會繼續用舊圖。
4. 絕對不要動 `assets/tiles/` 那 43 張 120×181 牌面 PNG。

## 4. 不可違反的限制

- 43 張牌面 PNG 不可改；`TILE_ASSET_VERSION` 與牌面繪製保持原樣。
- HUD 高度固定，canvas / 海底幾何只能因 viewport resize 改變；status / toast / claim box /
  meld / flowers / hand / score UI 不得撐大 HUD。
- localStorage 只允許 `mf-sound`、`mf-volume`；
  1.4.172 起 `mf-gameseconds` 不再讀寫（每局時間每次載入重設 05:00，聯機回到房間沿用
  `game.roomSettings.gameSeconds`）；1.4.173 移除 `mf-fantotal`／`mf-hookspeed`
  （累計番數改為只在記憶體累加，鉤速固定 1.0×）。
  絕不新增金錢／番數上限／AI 強度／提示等鍵。
- `FAN_CAP` 保持 `Infinity`；房間只傳 `fanCapTen` boolean，10 或無限由各裝置本地推導。
- `js/rules.js` 必須保持 pure（只 import `tiles.js`，不碰 DOM／audio／timer／storage）。
- 玩家可見字串是合約（例如等待狀態必須是 `拋竿釣起你需要的牌吧！(點擊屏幕)`、
  `房主已離開` 等）；改之前先查 `AGENTS.md`。
- HKMA《香港麻雀總例》是最終番數依據；`自訂牌型` 標籤只出現在牌型一覽，結算與語音不出現。
- 不使用 subagent；回覆使用者一律繁體中文。
- **每次改動都要 push 上 `main`，並在同一個 commit 更新本文件 `HANDOFF.md`**（用戶 2026-12-06 明確要求）。
- **不要給用戶 localhost 連結**：他開不到本機伺服器，只給 GitHub Pages 線上連結。

## 5. 檔案地圖（速查）

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 純 markup：canvas、HUD、大廳、modals、claim bars、計分、說明。無 inline CSS/JS。 |
| `css/style.css` | 原有樣式與響應式規則（測試以正則檢查內容，勿刪規則）。 |
| `js/scenery.js` | 遊戲背景（水線以上景物＋水面反光）；1.4.212 起按門風分四個場景（東破邊洲／南維港夜景／西大佛大澳／北米埔），1.4.213 起立體明暗＋水中倒影＋`under()` 水底層，純 canvas，靜態層離屏快取。 |
| `css/theme.css` | 1.4.209-ui 起的主題覆寫層（HUD、手牌架、主選單、房間、對話框、技能球、手機版面），在 style.css 之後載入。 |
| `js/tiles.js` | Node-safe 牌 ID／名稱／圖片路徑／繪製 helper（34 常規 + 8 花）。 |
| `js/rules.js` | Pure 規則引擎：`evaluateHand`、`findWaits`、`PATTERN_TABLE`、`FLOWER_PATTERN_TABLE`、`ABSORBS` 等。 |
| `js/payout.js` | Pure 派彩／結算：`payoutMultiplier`、`winPayout`、`settleRound`（non-mutating）。 |
| `js/abilities.js` | 角色能力 pure helper（被動／主動技能資料與計算）。 |
| `js/game.js` | 瀏覽器編排：state machine、海底、畫面、輸入、AI、網路訊息、HUD、技能 UI。 |
| `js/net.js` | PeerJS wrapper；`networkSafe()` 把非有限數轉 null（避免 Infinity 讓 PeerJS 打包丟錯誤）。 |
| `js/audio.js` | CC0 背景音樂、音色、原創低沉打牌「啪」聲；`mf-sound` / `mf-volume` 讀寫。 |
| `assets/characters/*.png` | 角色圖（含 `turtle.png` = 玄武）。 |
| `assets/tiles/*.png` | 43 張牌面（不可改）。 |
| `tests/*.test.mjs` | abilities / hkma-ui / custom-patterns / rules / payout / net 六套測試。 |
| `tests/browser-ai-discard.test.html` | 瀏覽器回歸頁：強制 AI 出牌，檢查例外與河牌。 |
| `tests/browser-hook-return.test.html` | 瀏覽器回歸頁：魚鈎收回位置與恢復擺動連續（1.4.238）。 |
| `tests/browser-giraffe-peek.test.html` | 瀏覽器回歸頁：長頸鹿選目標、偷看卡片、5 秒關閉、被偷看提示、冷卻提示。 |
| `README.md` / `CHANGELOG.md` / `CREDITS.md` / `AGENTS.md` / `HANDOFF.md` | 玩家文件、變更歷史、授權來源、完整規格、本交接文件。 |

## 6. 待辦與注意事項

- 語音只接受明確的 `zh-HK`／粵語 voice；沒有就靜音，絕不 fallback 到普通話。
- iPhone 靜音開關仍會靜音 `speechSynthesis`；切勿設定 `navigator.audioSession.type = 'playback'`。
- 部署是 GitHub Pages from `main`；push 後用不同 cachebust 抓取
  `index.html`、`js/game.js`、`js/payout.js`、`css/style.css` 確認線上為新程式碼。
- 每次改 `css/style.css` 或 `js/game.js` 記得 bump `index.html` 的 pin；改 `audio.js` / `rules.js` /
  `tiles.js` 記得 bump `js/game.js` 內對應 import 的 pin。

## 7. 接手第一步建議

1. 讀 `AGENTS.md` 與 `CHANGELOG.md` 最近幾條，確認目前行為與限制。
2. 跑一次第 3 節的完整驗證，確認工作樹是綠的。
3. 用 `?test=1&v=<新值>` 開瀏覽器確認玄武新造型與技能按鈕正常、無 console 錯誤、
   320/375/768/1073/1366 px 無水平溢出。
4. 有新需求時，照第 3 節的「版本號遞增」順序做，完成後 commit → merge → push → 線上驗證 →
   更新 `CHANGELOG.md`／`AGENTS.md`（必要時更新本文件）。
