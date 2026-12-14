# Project instructions

## What this project is

`Mahjong-fishing` is **香港麻雀釣魚**, a static Hong Kong mahjong fishing game published at
https://timmylaikh.github.io/Mahjong-fishing/. Four seats cast rods into one shared underwater
sea, hook random tiles from an endless weighted pool, and race to form a legal winning hand.
Solo play opens a solo lobby with three automatically filled AI seats and no room code; casual
4-player 聯機 uses PeerJS P2P room codes. There is no backend, account system, matchmaking service, build step,
framework or bundler. All gameplay state lives in the browser.

The play link must stay at the top of `README.md`. All player-facing text is **Traditional
Chinese**. Keep changes small, explicit and testable; this repository has grown through careful
incremental fixes, each recorded in `CHANGELOG.md`.

## Current state and handoff (2026-12-03)

- User preference: **always reply in Traditional Chinese (繁體中文)**, including progress messages and final answers. Keep code, identifiers, file paths and test names unchanged.
- **Always push — never leave a local-only commit (2026-12-06).** Finishing a change means: commit on `main`, `git push origin main`, then confirm GitHub Pages serves the new `?v=` pin. Do not ask the user whether to push and do not stop at "committed locally"; the user plays on the live site.
- **Never hand the user a localhost URL (2026-12-06).** They cannot open a local server from their machine. Running the game for inspection is the agent's job (headless Chrome against files served from WSL); what the user gets is the live link `https://timmylaikh.github.io/Mahjong-fishing/?v=<version>`.
- **Always update both `AGENTS.md` and `HANDOFF.md` in the same commit (2026-12-07).** The user may switch to another agent at any moment, so both files must always match the pushed code: `AGENTS.md` carries the durable rules/invariants, and `HANDOFF.md` states the current version, what just changed, verification results and anything still pending. A change is not finished until both files are updated and pushed. The separate rule above already requires **all chat replies in Traditional Chinese** — keep that in every progress message and final answer.
- Source of truth: **make every change inside WSL at `/home/timmy/Mahjong-fishing`**. The WSL checkout is the newest version of the game; do not edit Windows copies or other directories. Use `wsl.exe -e bash -lc 'cd /home/timmy/Mahjong-fishing && ...'` for edits. Windows Chrome may only be used to run browser tests against files served from WSL.
- Current version: **1.4.236**, pushed to `main` and verified on live Pages; the live link is at the top of `README.md`. Bump every `?v=` pin on every change.
- Dealer rule (1.4.230): the dealer's 門風 is ALWAYS 東 in every round (`seatZeroWind()` = `WINDS[(4 - dealerSeat) % 4]`); the 莊 marker in `renderStandings()` follows the seat whose shown wind is 東, because `match.dealerSeat` already points at the next dealer once a hand is settled.
- Music (1.4.231/1.4.233): background music is original, rendered offline by `scripts/compose_music.py` into `assets/audio/bgm-*.mp3`. Four tracks that must stay clearly different in style, instruments and melody (1.4.233 user feedback "too similar"): 茶樓早晨 traditional Chinese 古箏+洞簫 60 BPM / 維港夜色 lo-fi jazz-hop Rhodes 80 BPM swung / 漁港晨曦 beatless ambient pads + celesta + waves / 南丫島午後 bossa nova nylon guitar + vibraphone 108 BPM. Re-run one track per command (~10–15 s each); never reintroduce third-party music. Keep it relaxing (1.4.232 "too sharp"): no woodblock/cymbal/gong/rim/shaker, soft attacks, low registers, warm 3.2 kHz master low-pass.
- Tile sound (1.4.234): `music.tile()` plays the original synthesised `assets/audio/tile-slap.wav` from `scripts/compose_tile_sfx.py`, matched to the owner's ASMR reference clip (two-stage slap: crisp click + ~330 Hz woody body, softer second landing at 62 ms). Never copy audio from the reference or from 雀魂; the old `faster_mahjong_playing.m4a` was removed in 1.4.235 (git history only).
- 1.4.209 派彩順序：每局必須按「贏家的招財貓／朱雀 → 贏家的中國結 → 每位輸家的玄武 → 同一位輸家的玉珮」計算及顯示。`applyAbilityMoney()` 把玄武與玉珮合併成單一 payer 迴圈，所以自摸三位輸家各自依玄武→玉珮處理；`payoutSummary()` 的減少支付行與 `abilityPercentNote()` 的百分比都要照同一順序（贏家先招財貓後中國結，輸家先玄武後玉珮）。百分比仍逐筆四捨五入，零和不變。
- 1.4.208 自訂牌型與百搭牌：七對子是 `自訂牌型`，房主關閉自訂牌型時必須完全不能胡；`isSpecialHand()` 只在 `context.customPatterns !== false` 時接受 `isSevenPairs()`，十三么／九子連環／四槓子不受影響，不帶 context 的評估仍預設可用（rules 64 項基線）。麻雀的 `WILD` 百搭牌在胡牌畫面必須保持百搭牌本身：`evaluateWithWildcard()`／`claimWinResultFor()` 另存含 WILD 的 `displayConcealed`，`handEndTiles()` 優先渲染它，`compactWinResult()` 帶到聯機；番數仍用替代後的牌計算。
- 1.4.207 Cat rule: a win streak **replaces** the base 招財貓 earnings bonus instead of stacking with it. `applyAbilityMoney()` computes `streakActive` and picks `catStreakPct` (2nd+ consecutive win, +20–100%) or `earnPct` (first win, +10–50%), never both; `catExtra` and `catStreakExtra` are mutually exclusive so `payoutSummary()` prints exactly one Cat line even for old logs that carry both fields, and `abilityPercentNote()` likewise shows a single percentage. When several buffs stack, only the first extra-payment line says `對手多付`; every later one says `對手再多付` (tracked by `extraPaymentLines`). 玩法說明 has a fifth `道具效果` tab (`#helpTabItems` + `renderHelpItems()`) listing all six item icons, short badges and full effects with the same card layout as `角色技能`.
- 1.4.206: held 中國結／玉珮 are public in each opponent's `#meldRows` row and local `#itemsHeld`; penguin freeze applies to item fish too; 墨筆 uses `convertInkTile()` to roll the existing 1/20 青龍 king chance; `#hud` grows with content so `#target` is never clipped; 利是 uses `laiSeeGain()` and only increases the picker's balance (no donor deductions).
- 1.4.205 freeze fix: never draw canvas art inside `applyItemPickup()`. It is called from `gameLoop() → checkCatch() → handleCatchRequest()`, so any exception aborts the trailing `requestAnimationFrame(gameLoop)` and freezes the game. Item PNG drawing belongs only in `drawItemToken()`; held-chip rendering belongs in `renderItemsHeld()`.
- Sea items (1.4.203): `js/items.js` owns the six item defs and the 1/36 drop rate (half the 1/18 flower rate). 中國結／玉珮 are held in `game.abilityState[seat].itemKnot/itemJade` across hands in the current match, shown as HUD chips, consumed by `applyAbilityMoney({itemEarn,itemReduce})` and printed in `payoutSummary()`/`abilityPercentNote()` like Cat/Turtle. 利是 uses `laiSeeGain()` and only credits the picker (the amount is a house credit; no other seat is charged or changed), 破洞錢包 uses `pocketLoss()` (min $1, may bankrupt). 羅盤／墨筆 open `#itemPicker`; the host rolls all random values and broadcasts `t:'item'` plus a `match` snapshot, while the win notice carries `itemFlags` so guests settle identically. The PNG artwork in assets/items/ is now loaded by loadItemImages() and drawn by drawItemToken() with glyph fallback. The new item-image test in hkma-ui checks the six PNG paths and files.
- UI theme layer (1.4.209-ui / 1.4.210): `css/theme.css` loads **after** `css/style.css` and holds all visual restyling as overrides. Keep existing `style.css` rules (many tests regex-match them) and put new look-and-feel in `theme.css`. `--hud-height` is now `clamp(250px, 33vh, 330px)`; ≥920px puts `#meldPanel` in a left grid column beside the hand; ≤700px forces `#hud .hud-bar { display: grid }` into two rows (options + timer / round-money strip + 💬) and sizes `--tile-h` so 14 tiles fit one row. `#scoreBtn` lives in `#game-options`, `#emojiBtn` in `.hud-right`. Inputs/selects use `font: inherit` (CJK names rendered as □ without it). Main-menu buttons stay white until hover/focus (then jade, never red); `#roomStart` is solid jade `#1f7a4d` since 1.4.215 (asserted as rgb(31, 122, 77)).
- Game loop (1.4.214): `gameLoop()` is only a try/catch around `gameStep()` followed by `requestAnimationFrame(gameLoop)` — keep it that way so one bad frame can never freeze the game. Item/ability code for AI seats must use `game.aiStates[seat]` for `rod`/`hand`/`caught`; `abilityStateFor(seat)` only holds cooldowns and item flags.
- Tiles (1.4.220, restyled 1.4.221–1.4.229): every tile is original artwork in a calm hand-drawn doodle style (gentle `blob()` outlines, slight off-register fills via `inked()`, `ribbon()` brush strokes, seeded per tile id so renders are reproducible). User feedback: 1.4.220 too formal, 1.4.221 (cursive font, heavy wobble, splashes) too chaotic — the target is 潦草-but-instantly-readable, and do NOT use a font. Edit `tools/render-tiles.html` (canvas paths at a 120×160 base, `?scale=2` default, `?only=m1,p1`, `?sheet=1` contact sheet; every character is hand-drawn stroke data in `STROKES` (100×100 grid, `[x, y, widthFactor]` points; `upright()` levels horizontals / plumbs verticals (1.4.223 feedback: characters must stand upright, bold, even stroke width); `brushStroke()` adds only mild nib modulation (0.88+0.2), a pressed entry and ends; base width 14 × `WEIGHT`^0.9 — 16.5 was too bold, strokes merged (1.4.224 feedback)) — keep all strokes of the traditional character so tiles stay readable), export `window.done` (id → PNG data URL) into `assets/tiles/raw/original/<id>.png` (240×320, 44 files incl. `Blank`), then run `python3 scripts/bake_tiles.py`: 43 faces (120×181 via `restyle_tiles.py`), 42 `faces/king/` variants with `raw/king-badge.png` at (70,3), and `wildcard.png` (Blank + sparrow). Bump `TILE_ASSET_VERSION` in `js/tiles.js` (and the hkma-ui regex) whenever the PNGs change. 1索 = classic mahjong peacock (`peacock()`, 孔雀開屏: tail fanned open upright behind the bird with two rings of eye-spots, on a bamboo perch, NO red seal; per user 1.4.225–1.4.227), 萬 numerals 四–九 thickened via `glyph(..., { bold })` so they match 一二三, 夏 has rain, 1筒 = big plain coin (green dotted ring, red band, blue petals — NO fish, per user), 筒 = swirl coins, 索 = segmented bamboo, always straight/upright (no random tilt; 8索 is the traditional connected layout drawn with `bambooUnit()` so each row is ONE fused bamboo shape (outer posts x=24/96 + inner peak/dip sharing one outline and joints) — user rejected "I V I" (1.4.227) and four separate sticks (1.4.228); the diagonal ends must sit BEHIND the posts (two `bambooUnit()` layers, 1.4.229)), 白板 = hand-drawn blue frame, back = jade with doodled wave curls.
- Scenery (1.4.211–1.4.219): everything above the waterline is drawn by `js/scenery.js` (`drawScenery` + `drawWaterGlint`, called from `drawBackground()` with `scene: game.seatWind || 'E'`); keep it free of game state. Since 1.4.218 the landmark layer is magnified `SZ = 1.6` about the waterline: `renderStatic` and the `front` hook receive width/SZ, while `sky`, `animate` and `under` stay in world units (planes live in `animate`, Cathay livery #006564). `drawWaterGlint` takes `height` (game passes `WORLD_H`); the S scene paints a deep-navy night sea over the whole water column. Four scenes keyed by seat wind: E exactly one 萬宜水庫東壩 (with dolos) and one 破邊洲 column stack, 蚺蛇尖 and hazy far hills — no other column rocks (user request, 1.4.219) (morning), S 維港夜景＋山頂纜車 (night), W 天壇大佛＋268級石階＋大澳＋planes (airport) + 中華白海豚 pod (morning), N 米埔 with the Shenzhen Bay skyline — 平安金融中心, 華潤春筍, 深圳灣大橋 (morning). 3D helpers: `peakShade` (lit/shaded mountain faces), `extrude` (front+side+roof boxes), `reflection` (mirrors the cached static layer below the waterline; strength = scene `reflect`). Optional scene hook `under()` draws below the waterline (called from `drawWaterGlint`). Static layers are cached per scene|width|scale|top. Menu/room/loading backdrop (1.4.219): a random still of one of the four scenes, `assets/bg/menu-{e,s,w,n}.jpg` (3200×560), picked by the inline script in `index.html` (sets `--menu-bg` + `html[data-menu-scene]`); re-render with `tools/render-menu-bg.html?scene=X` whenever a scene changes (if the JPEG bytes contain 0xE5B9BA the hkma-ui old-character test fails — re-encode at another quality). Path2D: `moveTo(cx + rx, cy)` before every `ellipse()` on a shared path, or stray joining lines appear. The Buddha is matte bronze, not gold. 胡／碰／上／槓 claim buttons are red (#c62828); everything else stays jade. Room rows show no 風位; the dealer (hence every 門風) is drawn at random when a fresh match starts from the room. Theme colour is jade green + gold (no lanterns): menu card = green lacquer signboard, paper cards get the jade header band; since 1.4.215 every action button / hover / selection is jade (`--jade-btn` #1f7a4d) — red is reserved for money losses, the 莊 marker and 紅中. Since 1.4.216 text on paper cards (玩法說明 headings/bold/links/tabs, room hints, overlays, peek labels, and since 1.4.217 all table `th` headers) is dark ink; only buttons/badges are jade. `#loading` background-color must stay `#06384a` (asserted).
- Skill orb (1.4.210): the active-skill button is built by `paintAbilityButton(btn, id, { cooling, frozen, remain })` — `.ability-orb` (portrait + `conic-gradient` ring driven by `--cd`, 1 = just used, 0 = ready) + `.ability-count` + `.ability-name` ribbon. Never set `textContent` on the button again (it would wipe the orb); `aria-label` carries the `技能: <name> Ns` text.
- Character art carries its own cachebust (`CHARACTER_ASSET_VERSION` in `js/game.js`); bump it whenever a `assets/characters/*.png` file is replaced, otherwise returning players keep the cached old art.
- Giraffe peek (1.4.166/167): skill opens a compact modal target picker (icons + 門風) that does NOT pause the sea; the result card is docked at the top, shows hand + 副露, follows hand changes during the five seconds, and closes itself. The peeked seat gets a `peekNotice` toast. Human opponents' hands live only on their own device, so the host asks for them with `peekAsk` / `peekReply` / `peekFeed`.
- Penguin freeze (1.4.169): the caster picks a sea tile; `fish.frozenUntil` / `fish.frozenBy` hold the tile still for `FREEZE_SECONDS = 8`, and `canHookFish()` allows **only the caster**, never another penguin. A hook that touches someone else's frozen tile switches to REELING immediately via `retractFromFrozenFish()` / `retractAiFromFrozenFish()`; `handleCatchRequest()` still rejects authoritatively and `catchRejected.reason = 'frozen'` retracts guests. Deadlines travel with `abilityResult` and sea snapshots; `drawFrozenOverlay(f, rotation)` paints the ice shell at the tile's own orientation. Cooldown is 20 seconds in `js/abilities.js` (giraffe 20, squid 40, monkey 120).
- Chow display order (1.4.180): a 上's meld tiles are stored and rendered ascending via `orderedMeldTiles()`, carrying each 王牌 flag with its tile. This also sorts the concealed tiles and meld rows on every win screen; never append the claimed discard to the end of a 上.
- Multiplayer seat lifecycle (1.4.180/182): a guest connecting while `game.match.active` receives `t: 'started'` and is rejected with 「遊戲已開始，無法加入房間。」. A non-dealer guest who leaves is replaced by a computer player via `replaceGuestWithBot()`; only a dealer leaving mid-match uses `removeGuestSeat()` to keep an empty seat so the next dealer rotation can skip it. `activeSeatIndices()` still filters empty seats from payouts, wind rotation, targeting and every seat-based UI. Empty seats never pay, receive, win or appear in 各家副露／本局信息／計分板; `reopenMultiRoomSettings()` clears `match.active` so new guests can join the lobby again.
- Loading screen (1.4.180): `#loading` is a fully opaque `#06384a` layer at z-index 100; a refresh must never reveal the live game canvas through the modal backdrop.
- Lobby readiness (1.4.181): human guests must all press 準備就緒 before the host can start. `game.readySeats` is host-authoritative; `ready` updates it and `readyState` rebroadcasts it. `renderRoom()` disables `roomStart` until `allGuestsReady()`, `startMultiGame()` re-checks, and every guest row has a `room-ready-note` above it. `roomWaitHint` carries the unready names or 「房間所有人已就緒，房主可開始遊戲。」. Reset readiness on join/leave/backToRoom/start. The main-menu room-choice buttons (`#menuStart`, `#menuHost`, `#menuJoin`) are white by default and turn red only on hover/focus; `#roomStart` keeps the normal red primary style.
- Unused assets (1.4.235): every file under `assets/` must be referenced by the runtime (index.html / css / js) or be a build input of a script in `scripts/`/`tools/` (`assets/tiles/raw/**`). Old audio (`faster_mahjong_playing.m4a`, `mahjong_playing.m4a`, `mahjong-tile-thud.wav`, `mahjong-tile-strike.mp3`) and `icons/king-dragon.png`/`icons/maneki-neko-gemini.png` were deleted — recover from git history if ever needed; do not re-add unused files.
- King badge (1.4.235): `assets/tiles/raw/king-badge.png` is built by `scripts/make_king_badge.py` (whole dragon face from `assets/characters/dragon.png`, `HEAD_BOX` crop centred so snout/mouth are not cut off; user feedback). Rebuild it, then run `scripts/bake_tiles.py` and bump `TILE_ASSET_VERSION`.
- Penguin skill (1.4.236): pressing the skill button while `game.freezeSelection` is on cancels the selection (`cancelFreezeSelection({ restoreStatus: true })`, no cooldown spent) and returns to fishing; the button shows `.is-selecting` meanwhile. Prompt text is 「點擊一張牌/道具來冰凍」; the 玩法說明 desc is 「冰凍一張牌/道具 8 秒，只有施術企鵝能鉤」.
- Credits (1.4.236 user feedback): `CREDITS.md` and the 資料來源 panel are Chinese only and describe the CURRENT assets only — never mention removed/old assets or "since version X" history (that belongs in CHANGELOG). Rule sources are all in the first section 規則來源. State that all characters are AI-generated.
- Menu hover (1.4.236): `#menuHelp`/`#menuSettings` have ID-level white backgrounds, so their hover/focus rule in theme.css must also set `background: var(--jade-btn)` or the white hover text disappears.
- Emoji panel (1.4.183): `#emojiBtn`/`#roomEmojiBtn` show a 💬 dialog-bubble icon. The panel holds a 6-column `.emoji-grid` plus a `.emoji-chat-form` text input (max 40 chars); `sendChat()` broadcasts `t: 'chat'` and every device renders it as a `.chat-bubble` via `showEmojiBubble(seat, text, true)`. The document keydown handler ignores game shortcuts while the focus is inside an input/textarea/select.
- Room ready UI (1.4.183): the `#roomReady` button sits directly under the player list (`.room-ready-action`) so no scrolling is needed; readiness is a `.room-ready-badge` (「已準備」／「未準備」) beside each guest's name instead of a note above the row. Every `.menu-actions` button turns red on hover/focus, not just the room-choice ones.
- Money passives (1.4.177/178/179/200/201/202): 朱雀 revives to $1 and arms `phoenixDoublePending`; the next win takes **double from the actual payers** and the flag is consumed. 小豬 credits `round(settledMoney * 0.10)` from the house after the round's win/loss. 招財貓 keeps its random +10~50% win boost and adds a host-rolled +20~100% bonus from the 2nd consecutive win; the winner's extra is **collected from the payers**. 玄武 keeps 輸錢 -10~50% (paid less, so the winner receives less) and starts a fresh match with `round(startingMoney * 1.2)`. Since 1.4.200, `recordRoundResult()` rolls one percentage per hand but passes **four-seat arrays** for `earnPct` / `losePct` / `catStreakPct`; scalars stay on `log.abilities` for display. `log.rawAfter` is the pure payout, `log.after` the post-passive purse, and `log.abilities.moneyTransfers` records `catExtra` / `catStreakExtra` / `phoenixDoubleExtra` / `payerExtra` / `turtleSaved` / `winnerReduction` for the end screen. Since 1.4.201, the 計分 delta carries the rolled percentage via `abilityPercentNote()`: `招財貓 +X%`, optional `連勝 +X%`, `玄武 -X%`, or `朱雀 ×2`. Never reduce a passive display to a bare cash amount; the percentage the user actually rolled must be visible. Settlement stays zero-sum for Cat/Turtle/Phoenix: `applyAbilityMoney()` redistributes deltas with `distributeInteger()` instead of minting or deleting money. A passive that bankrupts a seat ends the match.
- Monkey bankruptcy (1.4.202): `resolveAbility()` steals `max(1, floor(victimMoney / 20))`. If the victim reaches 0 or below it calls `showStealBankruptEnd()` immediately: `match.over = true`, the 破產 end overlay opens, and guests receive `abilityResult.bankrupt`. A non-bankrupting steal leaves the match running. Verified in `tests/browser-scoring-fixes.test.html`.
- Squid ink (1.4.178/179): `.ink-splash` pulses between scale 0.86 and 1.14 every 1.2s; on the victim's screen the PNG is 116% wide/high at left/top -8% so it nearly covers the viewport. The caster also sees `inkSplashImage` painted over inked opponent ghosts via `isInkedGhostForSquid()` inside `drawGhostRod()`; opponents still get the full-screen DOM `#inkOverlay`.
- 青龍 passive (1.4.174/175) is **點睛**: while any dragon is seated, every new tile — including flowers — rolls `Math.random() < KING_TILE_ODDS` (1/20) once for `king: true`; four dragons do not raise the odds. Each 王牌 held by a dragon adds +1 fan (`kingCountForSeat()` → `applyPassiveBonus()` / `applyKingBonus()`), while non-dragons get nothing. The fan also appears in `result.patterns` as `王牌（N 番）`. 碰／上／明槓／暗槓 keep flags in `meld.kings[]`; flowers use the parallel `flowerKings[]` arrays. King flags travel in sea snapshots, `fishCaught`/`hook` messages, discards, claim messages, peek replies and `compactWinResult`. Rendering uses **pre-baked** `assets/tiles/faces/king/<id>.png` via `loadKingImages()` / `king: true`; never add a DOM badge overlay again — it would not scale or rotate with the tile. The old "opponents cannot pung/kong your discard" rule was removed from `canDeclareMeld()`. Since 1.4.202, 蜜蜂 and 熊貓 passive fan also get display-only 牌型 rows `• 蜜蜂（N 番）` / `• 熊貓（N 番）` from `applyPassiveBonus()`, in exactly the same format as `王牌（N 番）`; never add the fan a second time.
- Characters (1.4.171): 玄武 (`assets/characters/turtle.png`) now uses the user-supplied transparent PNG directly — no luminance matte, corners alpha 0, no dark box. `CHARACTER_ASSET_VERSION = '1.4.171'`. The waiting-room picker has a body-level fixed balloon help (`#characterTip`, `showCharacterTip()` / `pinCharacterTip()` / `hideCharacterTip()`) with name + passive/active badge + skill description; hover/focus previews, a pick pins the bubble for 4 seconds. Event listeners are delegated on `#roomCharacters` because `renderRoom()` rebuilds the buttons; re-anchor an open bubble after each rebuild. 玩法說明 has a fourth tab 角色技能 (`renderHelpCharacters()` fills `#helpCharacterList`). 鳳凰→朱雀 and 神龍→青龍 are display-name only changes (ids `phoenix` / `dragon` unchanged).
- Always re-read `game.abilityState[game.seat].cooldowns` inside click handlers: `startCooldown()` replaces the object, so captured references go stale (this was the guest-side "cooling giraffe still opens the picker" bug).
- Working tree: work directly in the main checkout `/home/timmy/Mahjong-fishing` on branch `main` and push it (no PR, no merge step). The old `/home/timmy/Mahjong-fishing/.worktrees/hkma-fan-table` worktree is **stale** (branch `hkma-fan-table` is far behind `main`) — do not develop there unless you first rebase it onto `main`.
- Recent work: character art and skill buttons (玄武 / 企鵝 / 龍 / 招財貓 etc.) are complete; fixed HUD/canvas geometry, the five allowed localStorage keys and `FAN_CAP = Infinity` are unchanged.
- **See `HANDOFF.md` at the repo root for the full handover**: workflow, version bump order, verification commands, constraints and pending ideas.

## Quick start

```sh
cd /home/timmy/Mahjong-fishing
python3 -m http.server 8000 --bind 127.0.0.1
# open http://localhost:8000/index.html?test=1&v=<unique-number>
```

`?test=1` exposes `window.__mf` for browser probes; it must not change production behaviour.
Use a fresh cache-busting `v` for every browser check. If `node` is not on PATH use
`/home/timmy/.local/node/bin/node`.
That local server exists only for the agent's own headless checks — the user cannot open a
`localhost` URL, so never send them one; push and give them the Pages link instead.

Before committing, run:

```sh
node --check js/rules.js
node --check js/payout.js
node --check js/game.js
node --check js/net.js
node --check js/abilities.js
node --check js/items.js
node tests/abilities.test.mjs    # must print 20 通過，0 失敗
node tests/items.test.mjs        # must print 11 通過，0 失敗
node tests/rules.test.mjs        # must print 64 通過，0 失敗
node tests/payout.test.mjs       # must print 14 通過，0 失敗
node tests/net.test.mjs          # must print 2 通過，0 失敗
node tests/hkma-ui.test.mjs      # must print 15 通過，0 失敗
node tests/custom-patterns.test.mjs  # must print 12 通過，0 失敗
node tests/payout-order.test.mjs # must print 3 通過，0 失敗
git diff --check
```

`npm test` currently runs **only** `tests/rules.test.mjs`; always run the payout and static suites explicitly.
All suites use a tiny local harness with `process.exitCode`, not an external test framework.

Regenerating image assets (requires `curl`, `file`, `python3`, Pillow):

```sh
# 1. open tools/render-tiles.html via the local server, save window.done PNGs (240×320)
#    into assets/tiles/raw/original/<id>.png
python3 scripts/bake_tiles.py   # or scripts/process_assets.py (wrapper)
```

`scripts/bake_tiles.py` calls `scripts/restyle_tiles.py` to bake the approved smooth edge layers into
each runtime PNG without a baked shadow or face recolour; the restyle script can also be run alone as
`python3 scripts/restyle_tiles.py INPUT_FOLDER OUTPUT_FOLDER`.

Deployment is GitHub Pages from `main`. Commit, push, then verify the live site with distinct
cachebusts (`index.html`, `js/game.js`, `js/payout.js`, `css/style.css`). `index.html` also pins a
`?v=` version on `css/style.css` and `js/game.js`; bump it whenever those files change so players do
not keep a stale cached 胡 handler. `js/game.js` also pins `./audio.js?v=...`,
`./rules.js?v=...` and `./tiles.js?v=...`; bump those imports when the audio helper, rules engine
or tile drawing helpers change so players do not keep stale sounds, scoring or tile faces.

## Repository map

| Path | Role and constraints |
| --- | --- |
| `index.html` | Markup only: canvas, HUD, lobbies, modals, claim bars, score panel, help/settings. No inline CSS or JS. Loads PeerJS from CDN with `js/vendor/peerjs.min.js` fallback, then `js/game.js` as a module. |
| `css/style.css` | All styling and responsive rules. Fixed HUD height, canvas positioning, claim bars, modals, score UI. |
| `js/tiles.js` | Node-safe tile IDs, names, image paths and draw helpers. 34 regular kinds + 8 flowers; DOM work only inside functions. |
| `js/rules.js` | Pure scoring engine. Node-runnable; imports only `tiles.js`; never touches DOM, audio, images, timers or `localStorage`. |
| `js/payout.js` | Pure payout/settlement engine. Node-runnable; no DOM or storage. |
| `js/game.js` | Browser orchestration: state machine, shared sea, canvas rendering, input, AI, network messages, HUD, settings and score UI. |
| `js/items.js` | Node-safe item definitions, 1/36 drop rate, 1–10% money helpers and non-flower tile roll. No DOM/timers. |
| `js/net.js` | Thin PeerJS wrapper: room IDs, host/guest connections, message relay. |
| `js/audio.js` | Original background-music player (four tracks) plus the original synthesised tile slap; enable/volume controls. |
| `js/vendor/peerjs.min.js` | Local fallback when the CDN script fails. |
| `assets/` | Runtime tile faces, underwater background, four original BGM MP3s and `tile-slap.wav`. Tile sources are original artwork drawn by `tools/render-tiles.html` (2× PNGs in `assets/tiles/raw/original/`, king badge `assets/tiles/raw/king-badge.png`); `assets/bg/underwater.jpg` is generated by `tools/render-sea.html`. |
| `scripts/` | Asset download and processing scripts. Not part of runtime. |
| `tests/abilities.test.mjs` | 20 pure ability tests: cooldowns, fan bonuses, zero-sum Cat/Turtle/Phoenix transfers, revival, pig interest and wildcard waits. |
| `tests/items.test.mjs` | 11 pure item tests: half-flower drop odds, six defs with PNG paths, 1–10% rolls, picker-only 利是 gain, minimum 破洞錢包 loss, 中國結／玉珮 settlement and flag consumption. |
| `tests/rules.test.mjs` | 64 rule tests: T1–T13, table-driven patterns, flowers, weighted pool, 1000-game simulation. |
| `tests/payout.test.mjs` | 14 payout/settlement tests. |
| `tests/net.test.mjs` | 2 tests for PeerJS-safe outgoing message normalisation. |
| `tests/hkma-ui.test.mjs` | 15 static checks: no old character, five help tabs, HUD min-fan and AI emoji wiring, iOS speech/music guards, modal/ESC wiring, custom-pattern order, bands-only 120×181 tiles, version cachebusts, money passives, no `已夠番` and item picker wiring. |
| `tests/browser-ai-discard.test.html` | Browser regression page: loads the real game with `?test=1`, forces an AI discard via `aiTick()`, and fails on any exception or missing river tile. |
| `tests/browser-item-drop.test.html` | Browser regression page (1.4.207, 30 checks): item spawn shape, no-throw catch path, pickup toasts, one-at-a-time holds, picker-only 利是 gain, 破洞錢包 bankruptcy, sea snapshot metadata, per-seat 副露 held items, penguin item freeze, 墨筆 青龍 roll, packed-HUD target visibility, stacked `對手再多付` wording, the six-card `道具效果` help tab, both selectors and settlement rows. |
| `tests/browser-scoring-fixes.test.html` | Browser regression page (1.4.202, 27 checks): Cat win/streak payer extra, Turtle winner reduction, Phoenix ×2 payer double, Bee/Panda 牌型 rows, Monkey bankruptcy/non-bankruptcy, duplicate 正花, no-`已夠番` hint and rolled percentages through the real settlement/HUD paths. |
| `tests/custom-patterns.test.mjs` | 12 pure tests: approved custom patterns and their fan values, toggle behaviour, validated examples, and 七對子／十三么／九子連環 under `customPatterns: false`. |
| `tests/browser-wildcard-display.test.html` | Browser regression page (1.4.208, 10 checks): custom-pattern toggle, WILD win, `displayConcealed` in the result and compact notice, win screen and overlay showing wildcard.png. |
| `tests/payout-order.test.mjs` | 3 pure tests: Cat → 中國結 → 玄武 → 玉珮 amounts on an 出銃 and a 自摸, plus zero-sum conservation. |
| `tests/browser-payout-order.test.html` | Browser regression page (1.4.209, 10 checks): summary and 計分 board order for 出銃／自摸 with Cat + knot winner versus Turtle + jade loser, and the exact saved amounts. |
| `README.md`, `CHANGELOG.md`, `CREDITS.md`, `AGENTS.md` | Player docs, change history, asset licences, agent instructions. |

## Core game invariants

- **No finite wall.** The sea and opening tiles use `randomTileKind()` from the endless weighted
  pool: each of the 34 regular kinds has weight 4, each of the 8 flowers weight 1 (4:1).
  Sampling is independent; there is no depletion, no wall display, no four-copy cap. The
  evaluator deliberately allows 5+ identical tiles, but 七對子 needs seven distinct pairs and
  four identical tiles cannot be split into two pairs. `createWall()` exists as a tested utility
  but gameplay must not depend on it.
- **Sea items are optional, tile-free drops.** Each spawned sea object rolls once for an item at 1/36 (half the flower rate). An item replaces the tile: `tileId` is null, `itemId` travels in sea snapshots/`fishCaught`/hooks, and the host alone rolls money percentages and broadcasts `item`. Items never enter the concealed hand except when 羅盤 deliberately grants the chosen wind tile; 墨筆 only swaps an existing hand tile. 中國結／玉珮 are held one each for the current match and consumed by settlement; never let a guest re-roll or re-charge an item.
- **No dealing help.** AI seats are real players with private hands, their own rods, their own
  fishing and their own decisions. They never read other hands and never receive dealt tiles.
  `shanten`, `getUsefulTiles` and `getAssistTiles` are engine/test utilities; `game.js` does not
  import them. Do not reintroduce an assist mode or an AI strength/fan-cap setting.
- **Flowers are separate.** Flower IDs `H1`–`H8` are 春／夏／秋／冬／梅／蘭／菊／竹. They are
  revealed in the HUD flower panel, never enter the concealed hand, and never auto-replace a
  tile. Seat mapping is 東＝春/梅, 南＝夏/蘭, 西＝秋/菊, 北＝冬/竹. A full season or plant
  series gives 一檯花 (2) and suppresses that series' own 正花. 七花＝花糊 (3, includes 自摸),
  八花＝大花糊 (10); 七花 can be declined, after which only 八花 wins immediately and a later
  hand win adds 花糊. 七對子 is never called 花糊. 正花 is **per copy** (1.4.200): two copies
  of 春 held by 東 are two fan, because the sea is endless. Only the set patterns need distinct
  IDs: 一檯花 needs all four seasons or all four plants, 花糊 needs seven distinct flowers and
  大花糊 needs all eight; duplicates never complete a set. A completed series still suppresses
  that series' own 正花 copies.
- **Combination patterns need distinct tiles.** 大／小三元 require all three dragon kinds (the
  small form's pair must be the missing dragon), and 大／小四喜 require the four wind kinds the
  same way. 十三么 needs all 13 distinct orphans plus a duplicate of one of them; 九子連環 needs
  one suit's `1112345678999` plus one extra tile of that suit. Repeated triplets or pairs cannot
  substitute. 七對子 follows the same distinct-kind rule: exactly seven kinds, each appearing
  twice.
- **Every fished tile is a self-draw.** `evaluateHand` defaults `context.selfDraw` to `true`;
  claim wins pass `selfDraw: false`. 門前清 only needs no meld at all — 碰／上／明槓／暗槓 break it,
  but winning off a discard still counts. 九子連環 may be claimed from another player's discard
  while still 門前清; it still never adds 自摸 (門前清 is absorbed by the limit hand). 坎坎胡 also
  requires no melds and is 10 fan, but a discard claim only counts when the claimed tile completes
  the 單騎 pair; claiming a completed triplet downgrades to 對對糊 and still scores 門前清. 搶槓 is a
  claim-only 1-fan bonus; 明槓 may be robbed by any winning hand and 暗槓 only by 十三么, with the
  kong declarer as 出銃 and the kong plus its replacement draw cancelled. A win after a kong keeps
  its 槓上開花／連槓開花 fan, but settles as 出槓 when the FIRST kong is 明槓: the seat that discarded
  the kong tile pays like 出銃, including through 連槓. A concealed/added first kong stays 自摸 with
  three payers. 補花 may not sit between kongs: a flower caught while a replacement is pending ends
  the chain, so the next ordinary tile is no longer a kong replacement.
- **Opening wins.** The dealer starts with 14 tiles and checks 天胡; other seats are dealt exactly
  13 and fish immediately, with no virtual fourteenth tile. 人胡 (10 fan) is a non-dealer's first
  fished non-flower tile; a flower caught first is only revealed and does not burn the chance.
  地胡 (10 fan) is a non-dealer claiming the dealer's first discard of the hand. All three include
  自摸 and 門前清 where applicable; dealt-flower wins still apply to every seat. Dealt seven flowers,
  or seven flowers completed on the first 補花, also score 天胡 for the dealer and 地胡 for a
  non-dealer; flowers caught after a kong only score 槓上開花／連槓開花.
- **海底撈月.** Any win with `game.timeLeft <= 5` gains 1 fan, self-draw or claim; 自摸 is
  added separately when applicable, but 槓上開花／連槓開花 excludes 海底撈月. No wall needs to be empty.
- **Engine fan cap stays `Infinity`.** `FAN_CAP` never changes and `context.fanCap` remains an
  internal/test override, but the room host picks 上限番數 before the deal: 10 (default) or 無限.
  `Infinity` cannot cross PeerJS, so room/match snapshots carry only the boolean `fanCapTen`
  (`false` = 無限) and every device derives `game.settings.fanCap = 10` or `Infinity` locally.
  All evaluate/withFlowers/flowerWinResult calls already read that local cap. There is no separate
  point system.
- **Official fan authority.** HKMA《香港麻雀總例》is the sole authority for pattern names and fan
  values. `花么九` keeps its in-game ID but is 4 番 (the 總例 calls it `花么`). `七對子`, `人胡`,
  `綠一色` and `藍一色` are explicitly in-game custom patterns (`category: '自訂牌型'`) and keep
  their existing fan values; do not present them as official 總例 patterns. The full wiki custom list
  (一般高／一般低／缺門／三般高／三般低／一條龍／兩般高／兩般低／鏡糊糊／四般高／四般低／三槓子／
  三喜臨門／雙色同刻／四歸四／萬綠叢中一點紅／百萬石／紅孔雀) is also `自訂牌型`; wiki 13 番 maps
  to 10 番 and 一條龍 is absorbed by 九子連環.
- **Player-facing strings are contractual.** Waiting-to-cast status is exactly
  `拋竿釣起你需要的牌吧！(點擊屏幕)`. Other fixed strings include `房主已離開`,
  `房主已離開，請重新開房間`, `房間已滿，請換一個房間。`,
  `房間已關閉，請重新開房間。`, and
  `所有人加入後，請等待房主按下「開始遊戲」。` at the top of the 聯機 room screen.
  The solo lobby instead shows `三位 AI 對手已自動補位，按下「開始遊戲」即可開始。` and hides all
  room-code/share-link UI.
- **Help and pattern table.** 玩法說明 has three tabs (`data-help-tab` = `rules`/`patterns`/`payout`,
  panels `#helpTabRules`/`#helpTabPatterns`/`#helpTabPayout`); the `玩法說明` list may exceed six
  `<li>` items. There is no `前往番數表` button or `jumpToFanTable()`; the 牌型一覽 tab keeps `#fanTableTitle`. The 十三么 牌王 item is a plain `<li>`, not bolded.
  Custom patterns sort to the bottom of the generated table. The separate `派彩計算表` tab has a
  static 0–10 番 payout table (`#payoutTableTitle`) that shows
  倍率 V/B, 出銃支付, 自摸每家 and 自摸三家合計, followed by a note that B is the host's 金額倍數
  (default 1, range 1–100), 自摸 rounds to an integer and 無限番 continues the same formula. A HKMA
  source note sits beside it. The `牌型一覽` tab is generated from `PATTERN_TABLE` +
  `FLOWER_PATTERN_TABLE`; every pattern needs a validated `example` there. HKMA《香港麻雀總例》is the
  sole fan authority; `花么九` is 4 番 (花么). Patterns carrying `category: '自訂牌型'`
  (all custom patterns above) get a small 自訂牌型 tag in the name cell only; settlement and speech
  never show it. The creative custom list is also `自訂牌型`: 萬眾一心 13 (全部同一種牌；不論 14～18 張，含 1～4 個槓；不吸收其他
  牌型), 九五之尊 10 (只有 5 與 9), 四連刻 3, 三色同順／三色同刻／全帶么九／五門齊 2, 全求人／斷么九 1.
  13 番在預設 10 番房間只被派彩上限限制，不改變引擎番數。The host-only `customPatternsToggle` room switch (default OFF) disables their scoring, but the
  牌型一覽 always shows these rows at the bottom; guests see a read-only `(由房主設定)` note. The closing footnote says
  `碰、上、槓才不計門前清，吃胡他人打出的牌仍可計門前清（但不計自摸）。`
- **No bottom `釣魚` button.** Click/tap the canvas or press Space to cast. Hints are always on;
  terminology is 聽牌, not a hint toggle. Wait hints are advisory and never gate settlement: for
  each wait they show a claim-win `rawFan`: the real evaluate result with `selfDraw: false`,
  `haidi: false` and `kongReplacementChain: 0`, including 無花 1 fan, 門前清 1 fan when there is no
  meld, and the full 坎坎胡 10 fan. If a self-draw of that tile reaches 起糊, the note is only
  `差 X 番，自摸才夠番`; otherwise the note is `差 X 番；可用…補番`, listing 花牌, 自摸, 海底撈月
  and kong bonuses. A wait that already reaches 起糊 shows **no note at all** (1.4.200); never
  print `已夠番`. 門前清 is already included in claim `rawFan` when eligible, so it is not
  listed as a top-up. One declared kong (open or concealed) suggests 槓上開花 and two or more
  suggest 連槓開花.

## Rules engine (`js/rules.js`)

Keep it pure and side-effect free. It imports only `./tiles.js`; `tiles.js` also stays
Node-importable by keeping DOM access inside functions.

Key exports:

- Tile groups: `WINDS`, `DRAGONS`, `TERMINALS`, `ORPHANS`.
- Scoring tables: `FAN_VALUES` (fan dictionary), `PATTERN_TABLE` (29 ordinary patterns with
  `desc` and executable `example`), `FLOWER_PATTERN_TABLE` (5 flower patterns), `ABSORBS`
  (transitive higher-pattern → absorbed-pattern map, including `番子:*` pseudo-keys), `FAN_CAP`.
- Core: `countTiles`, `normalizeMelds`, `decompose`, `isValidWinningHand`, `isThirteenOrphans`,
  `isSevenPairs`, `isNineGates`.
- Flowers: `evaluateFlowers`, `flowerWin`, `withFlowers`, `flowerWinResult`.
- Evaluation: `evaluateHand`, `findWaits`, `shanten`, `getUsefulTiles`, `getAssistTiles`.
- Pool/utilities: `createWall`, `randomTileKind`, `shuffle`, `formatWinBreakdown`.
- UI helper: `sortPatternRows` keeps 自訂牌型 rows at the bottom of the help pattern table;
  generate that table with this export instead of sorting inline.

Scoring notes:

- `decompose()` enumerates all 4-sets+pair decompositions from the lowest remaining tile and
  dedupes them; do not restore the old greedy "first key only" behaviour.
- `evaluateDecomposition()` scores special/limit hands first, then suit/honour families, then
  timing and seat patterns. `betterResult()` picks by `totalFan → rawFan → pattern count`.
- `resolveOverlaps()` drops transitively absorbed patterns and emits `重疊扣減` once per shared
  sub-pattern with fan `-base × (sharers - 1)`. Attach `includes` only for absorbed patterns that
  were actually scored, so a hand with a meld never shows 門前清 in the breakdown. `海底撈月` never
  absorbs `自摸`; `天胡`/`地胡`/`人胡` absorb 自摸+門前清; any meld (including 暗槓) suppresses
  門前清, but a claim win no longer does. 坎坎胡 is 10 fan and also needs no melds. 平糊 allows an
  honor-pair 將; 七對子 needs seven distinct pairs; 小四喜 absorbs 混一色. 槓上開花／連槓開花 suppress
  海底撈月. `字一色` absorbs 花么九, 對對糊 and the seat/round 番子 pseudo-keys; `大四喜` still absorbs
  對對糊. A 番子-only hand is not 雞糊.
- `formatWinBreakdown()` is the shared zh-Hant text used by win dialogs; it reports **fan only**
  and must never print money or 分. The game adds payout text separately.
- Adding a pattern requires entries in both `FAN_VALUES` and `PATTERN_TABLE` (or the flower
  tables), a validated example, and explicit tests. Preserve the 64-test baseline when adding
  coverage.

`tests/rules.test.mjs` has six named groups and exactly 64 tests: basic wins/waits, kongs and
decomposition, fan rules/table, flowers, pool/AI/simulation (including 1000 seeded games), and
T1–T13. Keep the seeded simulation meaningful: no exceptions, `wins > 0`, and fan within bounds.

## Payout engine (`js/payout.js`)

- `payoutMultiplier(fan)` and `payoutValue(fan, base)` implement
  `V(f)=2^f×B` for `f<=4` and
  `V(f)=16×2^floor((f-4)/2)×(1.5 if (f-4) odd else 1)×B` for `f>=5`.
  Reference multipliers: 0=1, 1=2, 2=4, 3=8, 4=16, 5=24, 6=32, 7=48, 8=64, 9=96, 10=128,
  11=192, 12=256, 13=384, 14=512, 15=768, 16=1024, 17=1536, 18=2048, 19=3072, 20=4096,
  22=8192, 25=24576.
- `winPayout()` returns `{ value, each, total, selfDraw }`. 出銃: discarder pays `V`. 自摸:
  each other seat pays `Math.round(V/2)`; winner receives `each × 3`. 自摸 always has at least
  1 fan. Draw pays nothing.
- `settleRound()` is **non-mutating** and returns `{ money, payout, log, dealerSeat,
  repeatCount, handNumber, windIndex, over }`. 連莊 keeps the dealer, increments `repeatCount`
  and does not advance `handNumber`; otherwise dealer advances by one and the hand number
  increments. Match ends when any seat has `<= 0` money or `handNumber >= winds × 4`; every
  seat tied for the most money is a winner.
- Game-side settlement must stay idempotent by
  `roundKey = ${handNumber}:${repeatCount}:${dealerSeat}` stored on `match.lastPayout`, so relayed
  win/match messages cannot double-pay. Keep the pure engine free of that runtime detail.

## Game orchestration (`js/game.js`)

- **State machine.** `S` has nine states: `LOADING`, `DEAL`, `AWAIT_CAST`, `CASTING`, `REELING`,
  `RESOLVE_DRAW`, `AWAIT_DISCARD`, `WIN`, `DRAW_GAME`. The menu, solo/聯機 lobby and rematch
  screens are modals, not states. `setState()` clears stale discard highlights, sets the exact status text, selects
  the just-drawn tile by uid for `AWAIT_DISCARD`, and refreshes the HUD. Exact statuses:
  `派牌中…`, `拋竿釣起你需要的牌吧！(點擊屏幕)`, `鉤子下降中，看準時機！`, `收線中…`,
  `檢查牌型…`, `請選一張牌打出（或直接點擊手牌）`, `胡牌！`, `流局`.
- **Deal.** `startGame()` resets the sea, uids, hands, flowers, melds, river, clocks, votes and
  kong/claim state; sets `match.active`; derives `roundWind`/`seatWind` from
  `match.dealerSeat` + `match.handNumber` (never from a random per-hand roll); deals private
  hands; checks dealt-flower wins for all seats and 天胡 for the dealer only; spawns fish. The
  dealer starts with 14 tiles and reaches `AWAIT_DISCARD` (offering an inline concealed-kong
  prompt first), while other seats start with exactly 13 and reach `AWAIT_CAST` with no virtual
  draw. 人胡 is scored in `resolveDraw()` / `finishAiReel()` on a non-dealer's first non-flower
  fish, and 地胡 on a claim on the dealer's first public discard. Only the dealer may take an
  opening 暗槓 before fishing; every other seat's quad is only offered after a real draw.
  The AI dealer follows the same rule through `prepareAiDealerOpening()`. `speakRoundStart()`
  reads the same `roundInfoText()` heading aloud at the start of each hand using the device's
  explicit Hong Kong/Cantonese voice; without one it stays silent, never Mandarin, and never
  blocks the deal.
- **Cast/reel.** Only host/solo (`fishAuthority()`) spawns and moves fish. Casting and reeling
  both check catches; the host arbitrates first-request-wins, broadcasts `fishCaught`, and
  rejects stale requests with `catchRejected`. Flowers go to the HUD panel and trigger another
  fish without consuming a turn; a flower caught during a kong replacement breaks the chain, so
  the next ordinary tile is no longer a kong replacement. Ordinary/kong tiles enter the hand only
  when the hook returns, then `resolveDraw()` checks win → inline kong prompt → `AWAIT_DISCARD`.
- **Discard and claims.** `discard()` bumps the turn, publishes a 5-second claim window with a
  shared `sourceKey`, and returns the human to fishing. AI forced discards go through
  `aiChooseAndDiscard(state)`; it must use `state.seat` when resetting the kong chain — using an
  undefined `seat` threw inside `gameLoop()` and permanently stopped the sea. `claimBoxes[]` gives each opponent one
  box; `renderClaimBoxes()` renders a box whenever `buildClaimActions({ potential: true })` is
  non-empty, even while the hook is out. Potential actions are rebuilt from the live
  13-tile-equivalent hand, so a tile that becomes winning after the player fishes and discards
  gains a `胡牌` button inside the same five-second window, and stale 上／碰／明槓 buttons
  disappear instead of spending tiles that are no longer held. While the rod is out, the box
  stays visible but every button is disabled; it unlocks when the hook returns empty or when a
  caught tile has been discarded. 胡／碰／明槓 can target any opponent; 上 only the previous
  wind's 上家 (label prefix `上家・`). **Only a 十三么 wait is 牌王:** while that player's wait is
  valid for the tile, every other seat's 胡／槓／碰／上 button is disabled until the 十三么 player
  wins, sends `過`, or the window closes. The host relays `priority` registrations and
  `priorityPass` messages and queues other presses in arrival order. Among multiple 十三么 players,
  and among every other action, it is still strictly first-press-wins. Otherwise first valid claim
  wins; a claimant must discard before claiming again; timeout implicitly passes.
  `canDeclareClaim()` requires a 13-tile-equivalent hand with the rod home, no pending kong
  replacement or forced discard; `canDeclareMeld()` adds the four-meld limit. After a 槓 the replacement
  tile must be fished first: while `game.kongChain > 0 || game.grabPending`, `buildClaimActions()`
  keeps every action visible but sets `disabled: claimBlocked` on 胡／搶槓／碰／上／明槓 (the panel is not
  hidden), and `finishReel()` re-renders as soon as the lock clears so buttons unlock promptly.
  Delayed AI claims are revalidated at execution for the same conditions and recomputed as wins.
  Opponent claim boxes include a local `過` button that marks that box `passed` and hides it; it
  never cancels AI or other seats' claims on the same discard. A 十三么 candidate's `過` is also
  sent to the host and relayed to every device, because it releases the blocked claims.
  `claimFromBox()` also ignores a passed box. A 胡 never enters the wait-for-ruling path: it calls
  `commitWin()` at once, settling locally and broadcasting `{t:'win'}` so every device ends the
  hand even if the claim message or host relay is late. `announceWin()` gives the win a unique
  `winId` and sends a compact result containing only settlement fields. A guest retries at
  250/800/1600/2600 ms until the host returns `{t:'winAck'}`; the host relays every copy at
  0/250/800 ms, and receivers dedupe by `winId` so repeats cannot settle a later hand. A guest that
  misses `win` entirely still ends the hand from the host's `{t:'match'}` payout fallback. Its button is never disabled by
  `canDeclareClaim()`: a rod in flight or a freshly fished tile must not make 胡 a no-op. Network
  sends are guarded in `net.js` so a dead peer cannot throw into the settlement path. Self wins, concealed kongs and 七花 use the
  enlarged inline `selfWinBar` left of the rod with `胡牌`／`開槓` and `過`／`不開槓` — never a
  blocking popup. 碰／上 show `成功！請選一張牌打出。`; 明槓 (solo and multiplayer) shows
  `明槓成功！等待是否搶槓…`, starts `kongChain = 1` and records
  `kongOrigin` (first kong's open/source seat), never asking for an immediate discard. A flower
  during the chain clears both. 連槓 keeps the first `kongOrigin`; `kongClaimMeta()` routes a win
  after a first 明槓 to that source seat as 出槓 in all three settlement paths. `winIsSelfDraw()`
  also recognises patterns that absorb 自摸 (天胡、地胡、人胡、花糊、大花糊、槓上開花、連槓開花);
  claim paths still pass explicit `selfDraw: false`, and 出槓 overrides a first 明槓.
- **AI seats.** `createAiState()` deals private tiles and a rod to each AI. `aiTick()` sweeps the
  rod, casts to `maxHookLength()`, and checks catches on both descent and return; the tile is
  added in `finishAiReel()` only when the hook reaches the rod, and is drawn on the hook while
  reeling. AI handles flowers, concealed kongs, self-draw wins, delayed 胡／碰／上／明槓 claims,
  and discards the tile leaving the most waits. AI names render with ` (AI)`. AI states and
  ticks exist only on host/solo; the host relays their hooks and actions.
- **End of hand/match.** `commitWin`, `commitAiWin` and `finishMultiWin` settle through
  `recordRoundResult()` and show a shared terminal overlay; `endDrawGame` / `applyMultiDraw`
  settle a no-payment draw. Multiplayer settlement switches to `S.WIN` / `S.DRAW_GAME` **before**
  settling or rendering, so a failure in payout/overlay code can never leave rods, AI and the clock
  still running without a settlement screen. All three win paths call `showWinEnd(seat, result, log)`,
  which wraps the overlay in a fallback and then calls `speakWin(result, seat)`:
  the device's `zh-HK`/Cantonese voice reads the winner's name, pattern names and
  `共 XX 番` (Chinese numerals via `fanInCantonese()`). `speakAction()` uses the same helper for
  locally declared 上／碰／槓, and `speakDraw()` reads `流局 時間到，沒有胡牌。` from both
  draw paths. Only an explicit Hong Kong/Cantonese voice is accepted: `zh-TW`, `zh-CN` and generic
  `zh` voices are Mandarin and are never used as a fallback, so a device without one stays silent.
  Voice failures never affect settlement, and utterances are queued one at a time without
  cancelling the current one so speech cannot stall the game loop. The overlay leads with
  `X風第 X 局・X 圈`, then `ICON ID 胡牌!` and
  `formatWinBreakdown()` with its leading `胡牌！` line stripped (the heading already says `胡牌!`);
  `showOverlay({ inlineTiles })` inserts `handEndTiles(result)` between
  the 牌型 bullets and `共 N 番`, so a claimed tile sits at the far right like a self-drawn one.
  `payoutSummary()` adds the 出銃／出槓／自摸 and 連莊 lines, `matchEndMessage()` is rendered as a larger
  standalone line and appended to the 胡/draw speech as `比賽結束！資金最多：X（$N）.`, and
  `renderStandings()` supplies the ranked 計分 board with this 小局's `(+x)`／`(-x)` beside each purse.
  `進入下一局` advances
  solo immediately; multiplayer requires every human to press `準備下一局` (AI auto-agrees).
  A finished match swaps the button to `開新一場` in both modes, keeping the multiplayer vote.
  In multiplayer the host also gets a `房間設定` button during that vote; when every human has
  voted (or the host presses it early), `reopenMultiRoomSettings()` broadcasts `backToRoom` and
  returns all devices to the waiting room with host-only controls re-enabled. `startMultiGame()`
  calls `resetMatch()` when the finished match is left, so the newly chosen settings (including
  起糊) apply to the fresh match. `回到主選單` quits in both modes. Mid-hand `重來這局`
  opens a separate `重新開始投票` requiring all humans; anyone can cancel. Requester is stored as
  a seat so `你` appears only on that device; each seat is marked `（你）` in vote lists.
- **Scoring integration.** `normalizeMatchSetup()` clamps money `1–100000000` (default 20),
  winds `1–4` (default 1), the UI-named 金額倍數 `1–100` (default 1×), 起糊 `minFan` `0–10`
  (default 3) and the serialisable cap flag `fanCapTen` (default `true` = 10 番; `false` = 無限).
  `fanCapFromSetup()` / `applyFanCap()` derive the local `game.settings.fanCap` in
  `resetMatch()`, `adoptMatch()` and `applyMatchSetup()`; `cloneMatch()` emits `fanCapTen`, never
  `Infinity`. `qualifyingWin()` is the only game-side 起糊 gate: every self-draw,
  claim, flower and AI win decision calls it, so a hand below the chosen minimum is never offered
  or settled; 0 keeps the original behaviour. `handleClaim()` never silently drops a 胡 just
  because the host's claim box expired in transit: only a tile already claimed by another seat is
  rejected, so latency cannot leave the hand running with no settlement. `minFan` rides in `roomSettings`, `matchSetup`,
  `match`, `cloneMatch()` and `adoptMatch()`, as does `fanCapTen`, so guests use the host's rules.
  `resetMatch()` builds
  the four-purse runtime state; `cloneMatch()` /
  `adoptMatch()` snapshot it for the network. `recordRoundResult()` is the only settlement
  funnel: it checks `lastPayout.roundKey`, calls pure `settleRound()`, writes money/dealer/
  repeat/hand/history/over/winner, and has the host broadcast `{t:'match'}`. A dealer win on the
  final scheduled hand ends the match only when that dealer is already among the highest purses
  after settlement; otherwise the normal 連莊 applies and play continues. `payoutSummary()`
  emits only the payment/連莊 lines; `handEndMessage()` adds the breakdown, and
  `matchEndMessage()` supplies the large match-over notice. `moneyText()` prefixes every displayed
  purse or payout with `$`. `roundInfoText()` supplies `X風第 X 局・X 圈` to the HUD top line,
  計分 panel and end overlay. With a settled `log` it uses the log's `windIndex` and the
  pre-settlement `handNumber` stored by `recordRoundResult()`, so the end overlay names the hand
  that just finished. The HUD uses a frozen `hudRoundInfo` captured in `startGame()`, so the top
  line keeps showing the current hand until the next hand actually starts; the 計分 panel still
  shows the latest match state and adds `起糊 N 番` from the match so players can see the deal's
  minimum. `renderStandings()` is shared by the 計分 modal and overlay; the overlay passes the
  settled log so each row also shows its `(+x)`／`(-x)` movement.
  Solo lobby score settings lock once `match.active`; 聯機 uses host lobby controls only.
- **Test hook.** `window.__mf` is created only when the URL contains `test` and exposes the
  broad internal surface used by browser probes (`game`, `S`, `view`, `startFromMenu`,
  `startGame`, `commitWin`, `endDrawGame`, `updateHUD`, scoring helpers, `renderRoom`, `net`,
  votes, etc.). With both `test` and `voice` query flags, `showVoiceDebug()` also renders
  `voiceStatus()` as an on-screen panel for phones without a browser console. Do not depend on
  either path in production. The panel also has a 測試粵語語音 button that speaks the draw line
  inside a user gesture.

## Multiplayer (`js/net.js` and game-side protocol)

- `createNet()` wraps PeerJS with room prefix `mf-`, four-character 聯機 room codes, host/guest
  connections, `on`/`emit`, `sendToHost`, `sendToPeer`, `broadcast`, `close`, `isHost`,
  `available`. `index.html` loads PeerJS from CDN and falls back to `js/vendor/peerjs.min.js`.
  The solo lobby never calls `createNet()`.
- **Lobby.** `openRoom()` creates a host plus three empty seats; the host toggles AI per seat.
  Guests fill the first empty seat before replacing AI; four humans means
  `房間已滿，請換一個房間。`. A stale PeerJS id with no responding host is rejected after an
  8-second watchdog with `房間已關閉，請重新開房間。`; that code is added to a session-only
  `deadRooms` set and never reopened. Guests stay on the join screen until `welcome`, then see
  the room screen with the large waiting hint at the top and a `表情` chip beside 離開房間.
  Clicking the room background must not
  dismiss it. The solo lobby reuses the same screen with `mode: 'solo'`: four AI icons, editable
  room settings, a `開始遊戲` button, no code/link, and `返回主選單` instead of `離開房間`.
- **Names.** Solo/host default `幼羚`; joining guests default by seat `允行`, `一心`, `念慈`.
  Names are editable from menu/lobby/settings, limited to 12 characters, synced via `name`, and
  AI seats always render ` (AI)`.
- **Authority.** The host owns the room code, seat list, fish sea, host-clock timer, catch and
  claim arbitration, AI seats, settings, and match snapshots. Guards keep private hands on each
  device: there is no dealing, no hand validation, and no server. A win is an authoritative
  notice: the winner sends `{t:'win', winId, seat, result, ...}` to the host, the host relays the
  exact notice to every other seat, and each device settles once. The notice carries a compact
  settlement-only result instead of the full evaluator object. Repeats share the same `winId`
  and are deduped; receivers do not reject a win for a round-key or local 起糊 mismatch. A guest
  retries until the host sends `{t:'winAck', winId}`; the host also repeats its relay at 0/250/800 ms.
  Every outgoing message passes through `networkSafe()` in `js/net.js`, which converts non-finite
  numbers to `null`; PeerJS's binary packer throws on `Infinity`, so a raw evaluator result could
  never leave a guest's device. The host's `{t:'match'}` payout snapshot remains a fallback for a
  device that missed `win` entirely.
- **Message types.** `welcome`, `full`, `players`, `name`, `settings`, `start`, `discard`, `sea`,
  `time`, `hook`, `catch`, `catchRejected`, `fishCaught`, `item`, `flowers`, `claim`, `claimResult`,
  `priority`, `priorityPass`, `meld`, `win`, `winAck`, `match`, `draw`, `emoji`, `rematch`,
  `rematchStatus`, `backToRoom`, `restartRequest`,
  `restartVote`, `restartCancel`, `restartStatus`, `restartNow`, `leave`, `hostGone`, `notice`.
  `backToRoom` carries the host's current `settings` and returns every device to the read-only
  waiting room so the host can pick settings again for a new match. Host re-stamps guest
  discard deadlines with its own clock; guests apply `clockOffset` so claim timers end together
  and the round timer keeps counting when the host changes tabs.
- **Sea sync.** Fish x is a 0..1 sea fraction and vx a fraction of fixed `REFERENCE_W = 1920`
  per second. Snapshots every 0.1 s; guests ease toward targets and extrapolate briefly (capped
  at 30 s). `stepHostSea()` advances the authoritative sea from wall-clock time and is called by
  both rAF and a 250 ms background interval, so a hidden host keeps fish moving and replenishing
  instead of letting guests empty the sea; each call consumes the elapsed time once, and catch-up
  is capped at 30 s. 設定, 玩法說明, 計分 and the 重來這局 vote are informational:
  `simulationPaused()` ignores them on every device, so the timer, rod and AI keep moving whether
  the host or any guest opened them. `paused()` still blocks direct canvas/keypad input while any
  modal is open. `startGame()` resets the sea step clock. Guest hooks are relayed through the host
  so all four rods are visible.
- **Hook sync.** Hook poses broadcast every 0.05 s (`HOOK_BROADCAST_INTERVAL`), including host-simulated
  AI hooks and guest hooks relayed through the host. `applyHook()` keeps the latest target plus a
  smoothed vx/vy (fractions of sea width per second for x, world pixels per second for y); phase
  changes zero the velocity. `renderGhostRods()` extrapolates up to 80 ms past the last target and
  eases `renderX/renderY` toward it, clamping x to 0..1 and y to the canvas, so ghost rods track
  live rods without visible stepping or reversal overshoot. Draw it every frame even when input is
  paused.
- **Disconnect.** `hostClose` and the explicit `hostGone` notice both show exactly
  `房主已離開` / `房主已離開，請重新開房間` and return to menu. There is no host migration.
  `pagehide` and `beforeunload` call `notifyOthersOnExit()`: a closing guest sends `leave` to the
  host, a closing host broadcasts `hostGone` to guests, so seats change immediately instead of
  waiting for the WebRTC timeout. One notice per room is enforced across both events and reset
  when a new room opens or a guest receives `welcome`. Guest departures show and speak a notice
  on every remaining device and leave the seat to AI; a host departure speaks the fixed message.
  A deliberate leaver does not see the host-left message.

## UI, HUD and layout

- The HUD opens with one bar: **設定 → 玩法說明 → 表情** on the left, a large centered timer,
  and **計分 + round block** on the right. The round block stacks `X風第 X 局・X 圈` above
  counters that read `起糊 N 番` (from `match.minFan ?? matchSetup.minFan ?? 0`), 門風 and 資金
  (with a `$` prefix); 巡, 番數 and 最佳 are not shown during play. The main menu appears before any lobby or game starts and shows a legal 十三么
  winning hand (all 13 orphans plus one duplicate), but no fan record line. The 設定 panel keeps only
  player name, two switches (背景音樂, 音效與語音), 主音量, 音樂音量, 重來這局 and 回到主選單 —
  鉤速 (default 1.0×) and
  每局時間 (default 05:00) live in
  the solo/聯機 room alongside money, winds and 金額倍數, ordered 鉤速 → 每局時間 → 圈子數 →
  起始資金 → 金額倍數. Each seat uses a distinct full-body icon from `AVATAR_ICONS`, beside the
  rod, in the lobby avatars and in `各家副露` as ICON → ID → live `$` purse → current 門風; 允行 is male, and
  一心 and 念慈 are female.
- `#hud` has a fixed `--hud-height`, `overflow: hidden` and a grid that distributes spare
  vertical space. Status, toast, claim boxes, meld rows, flowers, hand, score UI and modals must
  never resize the HUD, canvas or sea; only viewport resizes may change geometry. `resizeCanvas()`
  syncs CSS `top`/`height` to the HUD bottom with `ResizeObserver`, ignores zero-size dimensions,
  and keeps the resting hook at the waterline (`ROD_BASE_Y + ROD_LENGTH === WATER_TOP`).
  Since 1.4.216 `WATER_TOP = 190` (was 90, lowered at the user's request so the 門風 scenery shows)
  and `ROD_BASE_Y = WATER_TOP - ROD_LENGTH`; `WORLD_H` stays 1080.
  `swingLimit()` is a fixed ±85° (`MAX_SWING_ANGLE`), covering almost 170° under the rod so the
  ray reaches the sea's top corners as well as its floor. `maxHookLength()` stops at whichever
  comes first: the floor (`WORLD_H`) or the nearest side (`view.width / 2 - TILE_W / 2`), and
  `hookPositionFor()` clamps only at half a tile so the hook still reaches the edge without
  leaving the canvas.
- **The string and the hook are one object, and the hook is dressed like tackle (1.4.196/197).**
  `drawLineAndHook(tipX, tipY, hookX, hookY)` runs the line into the hook's eye and draws the body
  (`hookBodyPath()`: shank, bend, point) from that same eye, rotated by the line's own
  `Math.atan2(dy, dx)`, so the two can never detach at any cast angle. Both `drawRod()` and
  `drawGhostRod()` call it (the ghost passes its `globalAlpha = 0.3` through). The dressing is
  deliberate — brass eyelet (`#e8c06a`), red snell wrap (`#c0392b`, three white thread lines), steel
  gradient body with a dark outline plus a left-edge rim light, and a filled barb at the point — because
  a plain white curl reads as "more string", not as a hook. Never restore the old
  `ctx.fillText('🪝', 0, 0)` glyph either: it rendered as a separate orange object with its own colour,
  weight and rotation. A caught tile hangs at `hookY + 112` so the whole hook stays visible above it.
  `hookPositionFor()`, `maxHookLength()`, catch detection and hook network sync are untouched.
- Tile faces are 43 runtime PNGs at 120×181 RGBA with `TILE_ASSET_VERSION = 18`; only the two smooth
  green/grey edge layers and rounded corners are baked into the PNGs by `scripts/restyle_tiles.py`
  (called by `scripts/bake_tiles.py`) — there is no baked shadow and no face recolour. There is
  no CSS `::before` bevel and no canvas gradient/edge-stroke bevel in `drawTile()`; `.tile-img img`
  only keeps its separation `drop-shadow`. `js/game.js`
  pins `./tiles.js?v=...`; bump it when tile drawing changes.
- `各家副露` sits above your own 副露 (flowers and concealed kongs), below status/toast and above
  the hand; it is always expanded (never collapsible) and lists only the other three seats' live
  `$` purse, melds and flower counts with original tile sizes. `updateScoreUI()` refreshes these
  rows after every settlement. Your own flowers and concealed kongs stay in the
  HUD flower/meld panels. The `打出 → 暫無聽牌` preview row keeps a
  full tile image of height. Mouse users discard with one click; on touch-only devices
  `isTouchOnly()` makes the first tap select a tile (via `selectDiscard`) and only a second tap on
  that same tile call `discard()`, with hover/focus auto-selection disabled so the first tap cannot
  discard accidentally.
- Claim bars are anchored above the waterline, not in the HUD: one compact box per opponent with
  tile, name/wind, `N.N 秒`, progress bar and actionable buttons. The self-win/暗槓 bar is larger
  and anchored left of the rod. A claim box offering 胡牌 gets `win-claim`: the same enlarged green
  prompt with `可以胡牌！` and a big tile/button, still anchored on the right. Claim action buttons
  stay visible but disabled while the rod is out; the grey `過` dismissal stays enabled and hides
  only its own box.
- The `表情` chip opens a fixed emoji picker (`emojiPanel`) with 12 emojis; the same chip and id
  `roomEmojiBtn` sits directly under `#roomPlayers` in the waiting room, available to host and
  guests before the deal. `toggleEmojiPanel(anchor)` positions the picker under whichever chip was
  pressed.
  Picking an emoji calls `sendEmoji()`, sends `{t:'emoji', seat, emoji}` (host relays to other
  guests) and appends a `#emojiLayer` bubble beside that seat's sea avatar, or beside the matching
  `.room-avatar` while `body.waiting-room` is active. The layer sits above modals (`z-index:65`) but
  is `pointer-events:none` so casts, room controls and HUD clicks still work; bubbles remove
  themselves on `animationend`. The picker closes on outside click, Escape, resize or selection.
- AI seats may react with existing emojis: 30% 😭/😡 on 出銃, 30% 😎/😀 on AI win, a forced 😡 from the 出銃 AI plus 55% 👏/👍/😮/🔥 from other AIs when you win 10+ fan, 8% 😍/🙏 on 上/碰/明槓, 30% 😮/😂 on 流局 and 70% 🎉 at match end. Each human emoji also gives every AI a 30% chance to reply 😀/👍 about one second later, in the room as well as during play. Empty lobby seats (空位) never react, even if stale `aiStates` linger after a match. A guest ignores the host echo of its own emoji so it appears once on every device. Floating bubbles stagger by the number of active bubbles so different seats do not overlap. Only solo/host generates AI emojis and the host broadcasts `{t:'emoji', seat, emoji}`; they never affect scoring.
- A document-level click listener plays a short WebAudio click for every enabled `<button>`, while
  `discard()` plays the original synthesised `assets/audio/tile-slap.wav` via `music.tile()`. Both live in
  `js/audio.js`. They follow the 音效與語音 switch and the master volume, while the music track
  follows the 背景音樂 switch and master × music volume; both switches share one `mf-sound` value
  (`music,effects` as `1`/`0`) and no storage keys are added.
- Modals: `設定`, `玩法說明`, `計分` and `資料來源` close with their ✕ button; backdrop clicks never
  dismiss them, and they keep blocking input behind them. On PC they also close with Escape;
  on touch/iOS they stay ✕-only. `overlay`, `loading`, `menuScreen`, `joinScreen` and `roomScreen`
  also never close on backdrop. Escape in `roomScreen` (solo or multiplayer room) or `joinScreen`
  opens the `#exitConfirm` dialog asking whether to return to the main menu; confirming calls
  `quitToMenu()`, cancelling keeps the lobby open. Escape during an active hand opens `設定`. Other
  ESC behaviour is unchanged. The `重新開始投票` overlay is informational — it blocks input but not
  simulation. In-game `回到主選單` quits the round, clears pending prompts, sets `LOADING`, and
  shows the menu.
  The 設定 modal must not mention AI, 起糊 or 番數上限 — those live in the room lobby; host hook
  speed and duration lock after start; both
  volume sliders save into `mf-volume`, and both switches save into `mf-sound`.
   The `設定` panel hides `重來這局` when opened from the main menu; `openSettingsPanel()` shows it
   only while `game.match.active`. A greyed-out `#settingsNote` below 音樂音量 warns that silent mode may
   mute voice announcements and that volume sliders may not work on some devices.
- Exact waiting status, help tabs, pattern table source and no-bottom-button rules are listed
  under **Core game invariants**; keep them in sync with `index.html`.

## Assets, audio and credits

- Tile faces are 43 runtime PNGs (34 regular, 8 flowers, 1 back) at 120×181 RGBA, generated (since
  1.4.220) from original artwork drawn in `tools/render-tiles.html` (hand-drawn glyphs, no font)
  with only the smooth edge layers baked by
  `scripts/restyle_tiles.py` (no shadow, no face recolour). `H6.png` uses 繁體「蘭」.
- `assets/bg/underwater.jpg` (3840×1000, ~95 KB) is project-made: open `tools/render-sea.html`
  through the local server (add `?n=<time>` to dodge cache) and save `window.done` as JPG (q84).
  Since 1.4.216 it is plain murky Hong Kong coastal water (jade-olive gradient, silt clouds, faint
  light shafts, particles, muddy bottom) with **no props** — the user rejected coral/wrecks/fish
  ("HK's undersea does not look like this"). Use the `soft()` low-res upscale helper, not large
  CSS `filter: blur()` (times out). `drawBackground()` draws it over WATER_TOP→WORLD_H only.
  Above-waterline scenery is drawn by `js/scenery.js`.
- `js/audio.js` plays three original tracks (bgm-teahouse/harbour/village.mp3, rendered by
  `scripts/compose_music.py`; needs numpy + `pip install lameenc`, no scipy.signal because it hangs
  in the sandbox), switches to a different track after each one,
  attempts audible autoplay on load and falls back to the first user gesture where blocked, and
  supports separate music/effects enables plus master/music volumes. Both volumes live in
  `mf-volume` as `main,music`; a legacy single number is read as the master volume with music at
  100%. The two enables live in `mf-sound` as `music,effects`.
- Announcements follow the 音效與語音 half of `mf-sound` and the master half of `mf-volume`, and
  use only an explicit `zh-HK`/Cantonese `SpeechSynthesis` voice cached on the first user gesture.
  A device without one stays silent instead of falling back to Mandarin; the iPhone silent switch
  still mutes `speechSynthesis`, so the switch must be off (or Chrome on iOS used). Do not set
  `navigator.audioSession.type = 'playback'`: on iPhone it made speech and music share an
  exclusive session and stopped the background track whenever speech began. Announcements go
  through a small queue: `speakCantonese()` speaks a cached voice immediately when idle (to keep
  the iOS user gesture), otherwise lines wait their turn. `speakVoiceNow()` never calls
   High-frequency gesture guards use the local `speechActive` state only, so tapping fast does
   not synchronously query the native speech engine.
   A one-time `gestureAudioUnlocked` flag stops repeated taps from re-running audio/voice setup.
  `speechSynthesis.cancel()`/`resume()` when a new line arrives; those calls can interrupt a line
  and are avoided for safety, but diagnostics proved they were not the cause of the reported
  freeze. It schedules `music.resume()` 250 ms after
  `onend`/`onerror` so the audio session has settled; a queued utterance cancels that timer so
  music does not restart mid-speech. A watchdog releases the queue if an engine never fires
  `onend`, and the unavoidable audio pause itself cannot be prevented from a web page.
- `CREDITS.md` is the licence source of truth. The in-game 資料來源 panel must show the required
  attribution strings and links. Do not add assets with unclear licences.

## Storage

Only these keys may be read or written:

```
mf-sound  mf-volume
```

They cover the two sound switches (in one `mf-sound` value) and master and music volumes (in one
`mf-volume` value). `mf-fantotal` (cumulative fan) and `mf-hookspeed` were removed in 1.4.173 —
the HUD no longer shows 番數／最佳 and the hook-speed slider is gone, so both were dead keys.
Round length (每局時間) is **not** stored since 1.4.172: a fresh page always starts at 05:00,
while a multiplayer room keeps its chosen length in runtime `game.roomSettings` across
`backToRoom`. Match setup, money, dealer continuity and payout history also live in runtime
state only — never add a localStorage key for them. Do not reintroduce `mf-strength`,
`mf-fancap`, `mf-assist`, `mf-hints` or any point-related key.

## Verification checklist

Beyond syntax/tests:

- Use `?test=1&v=...` and check widths 320, 375, 768, 1073 and 1366 px.
- No console warnings/errors, no horizontal overflow, no HUD scrolling. HUD height stays fixed;
  status, toast, claim boxes, meld rows, flowers, hand and score UI must not resize the canvas
  or sea. Only viewport resizes may change geometry.
- Resting hook sits at the waterline; a vertical cast reaches the sea floor and a full ±85° swing
  reaches the top side edges while staying fully on screen.
- Solo: settings editable before the first deal and locked afterwards; `重來這局` preserves turn
  count; money/dealer/winds survive mid-match restart; new match resets purses.
- Scoring: typed and slider inputs stay in sync (`1–100000000`, `1–4`, `1×–100×`); payout values,
  出銃/自摸, 連莊, dealer rotation, match winner and history are exact; settlements happen once.
  Cat wins (including 2nd+ streak), Turtle losses, Phoenix ×2, Bee/Panda 牌型 rows,
  Monkey bankruptcy and duplicate 正花 must also pass `tests/browser-scoring-fixes.test.html`;
  enough-fan wait hints show only the wait tiles. Money passives must move money between seats.
- 聯機: host controls sync to guests; guests see the same room layout with all host controls
  disabled, 開始遊戲 disabled and the `(由房主設定)` note; 起糊 syncs with the host and blocks
  below-minimum wins, and 上限番數 (10／無限) derives the same local cap on every device; room join,
  full/dead room messages, start lock, rematch/restart votes,
  win/draw settlement and host disconnect behave as specified. Real two-device PeerJS WebRTC smoke tests are still pending; message-level/browser
  simulations are the current practical check.
- Deployment: after push, fetch live assets with distinct cachebusts and confirm the new code is
  served.
