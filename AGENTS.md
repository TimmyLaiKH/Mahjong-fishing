# Project instructions

`Mahjong-fishing` is **香港麻雀釣魚**, a static Hong Kong mahjong fishing game published at
https://timmylaikh.github.io/Mahjong-fishing/. Four seats cast rods into one shared underwater
sea, hook tiles from an endless weighted pool and race to a legal winning hand. Solo play fills
three AI seats; 聯機 uses PeerJS P2P room codes. No backend, accounts, build step, framework or
bundler — all state lives in the browser.

Current version: **1.4.253**. History lives in `CHANGELOG.md`; the latest handover (what just
changed, verification, pending ideas) lives in `HANDOFF.md`. This file holds only the rules that
stay true.

## 1. Working rules

- **Language.** Reply to the user in Traditional Chinese (繁體中文). All player-facing text,
  `CHANGELOG.md`, `HANDOFF.md` and `CREDITS.md` are Traditional Chinese. Code, identifiers, file
  paths and test names stay as they are.
- **Where to work.** The user's newest checkout is WSL `/home/timmy/Mahjong-fishing`
  (`wsl.exe -e bash -lc 'cd /home/timmy/Mahjong-fishing && ...'`); never edit Windows copies.
  Work directly on `main`; no PRs or feature branches.
- **Always push.** A change is finished only when it is committed on `main`, pushed, and GitHub
  Pages serves the new `?v=` pin. Do not stop at a local commit or ask whether to push.
- **Never give the user a localhost URL.** Local servers are for the agent's headless checks only.
  Hand over `https://timmylaikh.github.io/Mahjong-fishing/?v=<version>`.
- **Docs in the same commit.** Every change updates `AGENTS.md` (only if a durable rule changed,
  plus the version line), `HANDOFF.md` (header version, 目前版本, what changed, verification) and
  `CHANGELOG.md`.
- **Version bump on every change.** Replace the old version in every `?v=` pin and version string
  (`*.html`, `*.js`, `*.mjs`, `README.md`, the escaped forms in `tests/`), then restore historical
  labels the sed touched (test names such as `'1.4.235 …'`, comments like `(1.4.234, …`).
  Pinned values that do **not** follow the release version: `underwater.jpg?v=1.4.216` in CSS,
  `CHARACTER_ASSET_VERSION = '1.4.171'` (bump only when a character PNG changes) and
  `TILE_ASSET_VERSION` in `js/tiles.js` (currently 19; bump only when tile PNGs change, together
  with the regex in `tests/hkma-ui.test.mjs`).
- **Cachebusts.** `index.html` pins `css/style.css`, `css/theme.css` and `js/game.js`; `js/game.js`
  pins `./audio.js`, `./rules.js`, `./tiles.js` etc. Stale pins leave players on old code.
- Keep changes small, explicit and tested. The play link stays at the top of `README.md`.

## 2. Repository map

| Path | Role |
| --- | --- |
| `index.html` | Markup only (canvas, HUD, lobbies, modals, help, 資料來源). Loads PeerJS from CDN with `js/vendor/peerjs.min.js` fallback, then `js/game.js` as a module. The inline script picks the menu backdrop scene. |
| `css/style.css` | Base layout and responsive rules. Many tests regex-match it — do not delete rules. |
| `css/theme.css` | Loaded after `style.css`; all visual restyling goes here as overrides. |
| `js/tiles.js` | Node-safe tile ids, names, image paths, draw helpers; `TILE_ASSET_VERSION`. DOM work only inside functions. |
| `js/rules.js` | Pure scoring engine; imports only `tiles.js`; no DOM, audio, timers or storage. |
| `js/payout.js` | Pure payout/settlement engine. |
| `js/abilities.js` | Character definitions, cooldowns, passive money/fan helpers. |
| `js/items.js` | Node-safe item defs, 1/36 drop rate, money helpers. |
| `js/net.js` | Thin PeerJS wrapper; `networkSafe()` on every outgoing message. |
| `js/audio.js` | Four-track original BGM player, button clicks, tile sound. |
| `js/scenery.js` | Above-waterline scenery per seat wind; free of game state. |
| `js/game.js` | Orchestration: state machine, sea, rendering, input, AI, network protocol, HUD, settlement UI. |
| `assets/` | Runtime assets only (see §9). |
| `scripts/` | Offline asset builders: `bake_tiles.py`, `restyle_tiles.py`, `process_assets.py` (wrapper), `make_king_badge.py`, `compose_music.py`, `compose_tile_sfx.py`. |
| `tools/` | Browser renderers: `render-tiles.html`, `render-sea.html`, `render-menu-bg.html`. |
| `tests/` | `*.test.mjs` Node suites and `browser-*.test.html` regression pages (see §11). |

## 3. Core game rules

- **Endless pool.** `randomTileKind()` samples independently: 34 regular kinds weight 4, 8 flowers
  weight 1. No wall, no depletion, no four-copy cap; 5+ identical tiles are legal. `createWall()`
  is a tested utility only.
- **No dealing help.** AI seats have private hands and rods and never read other hands.
  `shanten` / `getUsefulTiles` / `getAssistTiles` are engine/test utilities not imported by
  `game.js`. No assist mode, AI strength or fan-cap setting.
- **Dealer.** The dealer's 門風 is always 東 (`seatZeroWind()` = `WINDS[(4 - dealerSeat) % 4]`).
  `roundWind`/`seatWind` derive from `match.dealerSeat` + `match.handNumber`. The 莊 marker in
  `renderStandings()` follows the seat whose shown wind is 東 (after settlement
  `match.dealerSeat` already points at the next dealer). `roundInfoText()` has no 圈.
- **Flowers** `H1`–`H8` (春夏秋冬梅蘭菊竹) go to the HUD flower panel, never into the hand.
  東＝春/梅, 南＝夏/蘭, 西＝秋/菊, 北＝冬/竹. 正花 counts per copy. 一檯花 (2) needs all four
  of a series and suppresses that series' 正花; 七花＝花糊 (3, may be declined), 八花＝大花糊 (10).
  Set patterns need distinct ids.
- **Distinct-kind patterns.** 大/小三元, 大/小四喜, 十三么 (13 orphans + one duplicate),
  九子連環 (`1112345678999` + one), 七對子 (seven distinct pairs).
- **Self-draw by default.** `evaluateHand` defaults `selfDraw: true`; claims pass `false`. 門前清
  only needs no meld (a discard win still counts). 坎坎胡 10 fan, no melds; a claim counts only
  when it completes the 單騎 pair. 搶槓 1 fan: 明槓 robbable by any win, 暗槓 only by 十三么.
  A win after a first 明槓 settles as 出槓 (kong-tile discarder pays). A flower during a kong
  replacement ends the chain.
- **Opening wins.** Dealer starts with 14 and checks 天胡; others get 13 and fish. 人胡 (10) =
  non-dealer's first non-flower fish; 地胡 (10) = claim on the dealer's first discard. Only the
  dealer may take an opening 暗槓 (AI via `prepareAiDealerOpening()`).
- **海底撈月** +1 when `game.timeLeft <= 5`; excluded by 槓上開花／連槓開花.
- **Fan cap.** `FAN_CAP` stays `Infinity`. The host picks 上限番數 10 (default) or 無限; snapshots
  carry only boolean `fanCapTen` and each device derives `game.settings.fanCap` locally
  (`Infinity` cannot cross PeerJS).
- **Fan authority.** HKMA《香港麻雀總例》 is the sole authority for official names/values (`花么九`
  = 4 番). Custom patterns carry `category: '自訂牌型'`: 七對子, 人胡, 綠一色, 藍一色, the wiki list
  (一般高…紅孔雀; wiki 13 番 → 10) and the creative list (萬眾一心 13, 九五之尊 10, 四連刻 3,
  三色同順／三色同刻／全帶么九／五門齊 2, 全求人／斷么九 1). The host-only `customPatternsToggle`
  (default OFF) disables their scoring; with it off 七對子 cannot win (`isSpecialHand()` checks
  `context.customPatterns !== false`).
- **起糊.** `qualifyingWin()` is the only game-side minimum-fan gate for every win path.
- **Wait hints** are advisory: claim `rawFan` with `selfDraw:false, haidi:false,
  kongReplacementChain:0`. Notes are `差 X 番，自摸才夠番` or `差 X 番；可用…補番`; a wait that
  already qualifies shows no note. Never print `已夠番`.
- **Chow order.** 上 tiles are stored/rendered ascending via `orderedMeldTiles()` with king flags.

## 4. Rules engine (`js/rules.js`)

- Exports: tile groups, `FAN_VALUES`, `PATTERN_TABLE` (each with `desc` + validated `example`),
  `FLOWER_PATTERN_TABLE`, `ABSORBS`, `FAN_CAP`, decomposition/evaluation helpers, flower helpers,
  `randomTileKind`, `formatWinBreakdown`, `sortPatternRows` (custom rows last).
- `decompose()` enumerates all decompositions; `betterResult()` picks
  `totalFan → rawFan → pattern count`; `resolveOverlaps()` emits `重疊扣減` once per shared
  sub-pattern and attaches `includes` only for scored absorbed patterns.
- `formatWinBreakdown()` reports fan only — never money.
- A new pattern needs `FAN_VALUES` + table entry + validated example + tests.

## 5. Payout engine (`js/payout.js`)

- `V(f) = 2^f × B` for f ≤ 4; `16 × 2^floor((f-4)/2) × (1.5 if odd) × B` for f ≥ 5
  (10 番 = 128). 出銃: discarder pays V. 自摸: each pays `Math.round(V/2)`.
- `settleRound()` is non-mutating. 連莊 keeps the dealer and increments `repeatCount`. The match ends
  when a purse ≤ 0 or `handNumber >= winds × 4`; ties for top purse all win.
- Settlement is idempotent via `match.lastPayout.roundKey` =
  `${handNumber}:${repeatCount}:${dealerSeat}`, applied only in `recordRoundResult()`.

## 6. Game orchestration (`js/game.js`)

- **Loop.** `gameLoop()` is only `try { gameStep() } catch` + `requestAnimationFrame(gameLoop)`.
  Never draw canvas art inside `applyItemPickup()` / catch handlers (an exception there used to
  freeze the game); item art belongs in `drawItemToken()`, held chips in `renderItemsHeld()`.
- **States** `LOADING, DEAL, AWAIT_CAST, CASTING, REELING, RESOLVE_DRAW, AWAIT_DISCARD, WIN,
  DRAW_GAME`; menus and lobbies are modals. Exact statuses: `派牌中…`,
  `拋竿釣起你需要的牌吧！(點擊屏幕)`, `鉤子下降中，看準時機！`, `收線中…`, `檢查牌型…`,
  `請選一張牌打出（或直接點擊手牌）`, `胡牌！`, `流局`.
- **Cast/reel.** Only `fishAuthority()` (host/solo) spawns and moves fish and arbitrates catches
  (`fishCaught` / `catchRejected`). Tiles enter the hand when the hook returns. Cast by clicking the
  canvas or Space; there is no bottom 釣魚 button.
- **Claims.** Each discard opens a 5 s window with a shared `sourceKey`; one claim box per opponent,
  rebuilt from the live hand. Buttons stay visible but disabled while the rod is out or a kong
  replacement is pending (`game.kongChain > 0 || game.grabPending`); `過` stays enabled and only
  hides its own box. 上 only from 上家. Only a 十三么 wait is 牌王 and blocks other claims until it
  wins, passes or times out. 胡 calls `commitWin()` immediately (never waits for a ruling and is
  never disabled by `canDeclareClaim()`).
- **AI.** `createAiState()` per seat; AI code reads `game.aiStates[seat]` for rod/hand/caught
  (`abilityStateFor(seat)` holds only cooldowns and item flags). Forced discards go through
  `aiChooseAndDiscard(state)` using `state.seat`. AI exists only on host/solo.
- **End of hand.** Win paths settle through `recordRoundResult()` and `showWinEnd()`; multiplayer
  switches to `S.WIN`/`S.DRAW_GAME` before settling or rendering. Next hand needs every human's
  準備下一局; the host's 房間設定 sends `backToRoom`. Mid-hand 重來這局 needs a unanimous vote.
- **Match setup.** `normalizeMatchSetup()` clamps money 1–100000000 (20), winds 1–4 (1), 金額倍數
  1–100 (1), `minFan` 0–10 (3), `fanCapTen` (true). These ride in room settings and match
  snapshots so guests use the host's rules.
- **Speech.** Only an explicit `zh-HK`/Cantonese voice; no Mandarin fallback, silence otherwise.
  Utterances queue one at a time without `cancel()`/`resume()`; music resumes 250 ms after
  `onend`. Never set `navigator.audioSession.type = 'playback'` (it stops BGM on iPhone). The
  iPhone silent switch still mutes speech.
- **Test hook.** `window.__mf` exists only with `?test` in the URL; `?test&voice` shows the voice
  debug panel. Production must never depend on either.

## 7. Characters, skills and items

- Character PNGs in `assets/characters/` (12, AI-generated) use `CHARACTER_ASSET_VERSION`.
  Display names 朱雀 (`phoenix`) and 青龍 (`dragon`); ids unchanged. The room picker uses the
  body-level `#characterTip` balloon with delegated listeners on `#roomCharacters`.
- **Skill orb.** `paintAbilityButton(btn, id, {cooling, frozen, remain})` builds `.ability-orb` +
  `.ability-count` + `.ability-name`; never set `textContent` on the button. `aria-label` carries
  `技能: <name> Ns`; game.js keeps `技能: ${abilityLabel(` and `ability-btn chip`.
- Always re-read `game.abilityState[game.seat].cooldowns` inside click handlers
  (`startCooldown()` replaces the object).
- Cooldowns: giraffe 20 s, penguin 20 s, squid 40 s, monkey 120 s.
- **Giraffe** opens a non-pausing target picker; the docked result card follows the hand for 5 s.
  Human hands are fetched via `peekAsk` / `peekReply` / `peekFeed`; the target gets `peekNotice`.
  1.4.246 card (`renderPeekPanel()`): `.peek-head` with `.peek-avatar`, `.peek-kicker`, `.peek-name`,
  `.peek-wind`, `.peek-timer[data-peek-timer]`; `.peek-progress > span[data-peek-bar]` (scaled in
  `syncPeekTimer()`); hand in `.peek-tiles.peek-hand`, melds in `.peek-melds > .peek-meld`. Its look
  lives in theme.css under `#peekPanel` / `#giraffeTargetOptions` (style.css rules are test-locked).
  1.4.248: a `.peek-toggle[data-peek-toggle]` button folds the card to its title row + time bar
  (`.peek-body` hidden, `.peek-collapsed`); the fold is remembered per peek as
  `game.peekCollapsedKey = peekFoldKey(peek)` (`target|until`), survives `peekFeed` re-renders and
  resets when the card closes. One delegated click listener (`bindPeekToggle()`).
- **Cast animations (1.4.248).** `playCastFx(seat, id, info)` appends one `.cast-fx.cast-<id>` to the
  fixed, pointer-events-none `#castFx` layer (glow, ring, `.cast-bit` particles, `.cast-prop`,
  caster card); `.cast-mine` = full centre burst, `.cast-other` = compact banner; max 3 at once,
  removed by timeout. Called at the end of a successful `resolveAbility()` (host/solo) and after the
  dedupe in `applyAbilityResult()` (guests), so it plays once per device. DOM/CSS only (theme.css),
  never the canvas; only the four active skills (squid ink drop/splats, giraffe lens + patches,
  monkey coins flying in, penguin crystal + snowflakes).
- **Win animations (1.4.249).** `showWinEnd()` (the single funnel for solo, AI and multiplayer wins)
  still builds the settlement overlay immediately, then `holdOverlayForWinFx()` adds `#overlay.win-fx-hold`
  (visibility hidden) and `playWinFx()` fills the `#winFx` layer for `WIN_FX_MS` (3.6 s) or until a tap,
  then swaps to `.win-fx-reveal`. Game state, settlement and speech are unchanged — never delay those.
  `WIN_FX_THEMES` gives every one of the 12 characters a slogan, particle shape and motion
  (rain / rise / burst / orbit / swirl); colours and `.win-sig-a/b` signature props live in theme.css
  under `.win-<character id>`. New characters need a theme entry and CSS block
  (`tests/browser-win-fx.test.html`).
  1.4.250: slogans are the owner's 四字口號 (招財進寶、蜂芒畢露、龍顏大悅、鹿路亨通、齊天大勝、熊霸天下、
  企定定贏、涅槃重生、豬事順利、雀躍萬分、粉墨登場、財玄滾滾) — do not change them without the owner.
  Each CSS block acts out its slogan; props may also use `.win-<id> .win-hero::before/::after` and
  override `.win-portrait` animation. Motion `roll` (玄武 coins) uses `--yy`; odd bits get `.win-roll-back`.
  墨魚 bits use `splat` with alternating `.win-splat-ink` / `.win-splat-powder`.
- **Win sounds (1.4.251).** `js/win-sfx.js` synthesises each character's win sound live with Web Audio
  (oscillators + filtered noise — no samples/recordings, so no third-party audio). `scheduleWinSfx(ctx,
  dest, id, { selfDraw })` is pure scheduling (also used by OfflineAudioContext in
  `tests/browser-win-sfx.test.html`); timing follows the animation (0.25 s slam, 0.85 s stamp, motif,
  ends by `WIN_FX_SECONDS` 3.5 s ≤ `WIN_FX_MS`). `music.winFanfare(id, opts)` in audio.js obeys the
  effects switch + master volume, ducks the BGM to 35 %, and `music.stopWin()` (called from
  `playWinFx`'s finish) fades it out on skip. `MOTIF_GAIN` balances loudness — re-measure if a motif
  changes. New characters need a `MOTIFS` entry.
- **Win speech timing (1.4.252).** `showWinEnd()` builds the `speakWin()` text immediately (so
  kong / match-end notes reflect this hand) but only speaks it from `holdOverlayForWinFx`'s
  `onReveal`, i.e. when the settlement screen appears (animation ends or is skipped). If the
  animation layer is missing or throws, it speaks at once. Do not move `speakWin` back before the
  animation — it would talk over the win sound. `__mf.winAnnouncedAt()` is for tests.
  1.4.253: the line is `「<name>，<patterns>，共 N 番。」` — no leading「胡牌」(owner's request; the
  animation already shows the win).
- **Penguin** picks a sea tile or item; `fish.frozenUntil` / `frozenBy` for `FREEZE_SECONDS = 8`.
  `canHookFish()` allows only the caster; other hooks retract (`retractFromFrozenFish()`,
  `catchRejected.reason = 'frozen'`). Pressing the skill again while `game.freezeSelection` is on
  calls `cancelFreezeSelection({ restoreStatus: true })` (no cooldown); the button shows
  `.is-selecting`. Prompt 「點擊一張牌/道具來冰凍」; desc 「冰凍一張牌/道具 8 秒，只有施術企鵝能鉤」.
- **Squid** ink: victim gets the full-screen `#inkOverlay`; the caster sees `inkSplashImage` over
  inked ghosts (`isInkedGhostForSquid()`).
- **Monkey** steals `max(1, floor(victimMoney / 20))`; a bankrupting steal ends the match at once
  via `showStealBankruptEnd()`.
- **青龍 點睛.** While a dragon is seated, every new tile rolls `KING_TILE_ODDS` (1/20) once for
  `king: true`; each king held by a dragon is +1 fan, shown as `王牌（N 番）`. Flags travel in sea
  snapshots, catches, discards, claims, melds (`meld.kings[]`, `flowerKings[]`), peeks and
  `compactWinResult`. Render pre-baked `assets/tiles/faces/king/<id>.png`; never a DOM badge.
- **Fan passives** 蜜蜂 / 熊貓 add display rows `• 蜜蜂（N 番）` / `• 熊貓（N 番）` like 王牌; never
  add the fan twice. 麻雀 starts with a `WILD`; win screens show the wildcard itself via
  `displayConcealed`, while fan uses the substituted tiles.
- **Money passives** (zero-sum via `distributeInteger()`, except 小豬 and 利是 house credits):
  招財貓 +10–50% on a win, **replaced** (not stacked) by +20–100% from the 2nd consecutive win;
  玄武 starts at `round(startingMoney * 1.2)` and pays 10–50% less; 朱雀 revives to $1 and doubles
  the next win from the payers; 小豬 +10% of the settled purse. Percentages are rolled per hand as
  four-seat arrays and must stay visible (`abilityPercentNote()`); never show a bare cash amount.
- **Payout order** (summary and 計分 board): winner 招財貓/朱雀 → winner 中國結 → each loser's 玄武 →
  that loser's 玉珮. Only the first extra-payment line says `對手多付`, later ones `對手再多付`.
- **Items** (`js/items.js`, six PNGs in `assets/items/`): a sea object rolls 1/36 for an item that
  replaces the tile (`tileId` null, `itemId` set). The host rolls all values and broadcasts
  `item` + `match`. 中國結／玉珮 are held for the match, public in `#meldRows`/`#itemsHeld`, and
  consumed by settlement; 利是 (`laiSeeGain()`) only credits the picker; 破洞錢包 (`pocketLoss()`, min
  $1) may bankrupt; 羅盤／墨筆 open `#itemPicker` (墨筆 uses `convertInkTile()` with the 青龍 roll).
  A 羅盤／墨筆 notice that arrives while the rod is out stays in `game.pendingItemPick`; `gameStep()`
  opens it once the state is `AWAIT_CAST` and no modal is open (1.4.246, `browser-item-race`). 墨筆 re-sorts the hand.
  Never let a guest re-roll or re-charge an item. 1.4.244: an item takes effect (and shows its
  拾得 toast) only when the hook brings it home — `finishReel()` / `finishAiReel()`; a guest sends
  `itemReeled` and the host applies it once via `game.reelingItems`. Never apply at catch time.

## 8. Multiplayer

- `createNet()`: prefix `mf-`, four-character codes, CDN PeerJS with local fallback. Solo never
  calls it. The host owns codes, seats, sea, clock, arbitration, AI, settings and snapshots;
  hands stay on their own device. No host migration.
- **Lobby.** Guests fill empty seats before AI; full room → `房間已滿，請換一個房間。`; dead id after
  8 s → `房間已關閉，請重新開房間。` (added to `deadRooms`). Joining an active match gets
  `t:'started'` → 「遊戲已開始，無法加入房間。」. All guests must press 準備就緒
  (`game.readySeats`, `ready` / `readyState`) before `#roomStart` enables. Waiting hint:
  `所有人加入後，請等待房主按下「開始遊戲」。`; solo: `三位 AI 對手已自動補位，按下「開始遊戲」即可開始。`.
- **Seats.** A leaving non-dealer guest becomes AI (`replaceGuestWithBot()`); a leaving dealer
  leaves an empty seat (`removeGuestSeat()`). `activeSeatIndices()` filters empty seats everywhere.
  Default names 幼羚 / 允行 / 一心 / 念慈, max 12 chars; AI names end with ` (AI)`.
- **Wins.** Winner sends `{t:'win', winId, …}` with a compact result; guests retry at
  250/800/1600/2600 ms until `winAck`; the host relays at 0/250/800 ms; receivers dedupe by
  `winId`. The host's `{t:'match'}` snapshot is the fallback.
- **Sync.** Fish x is a 0..1 fraction, vx a fraction of `REFERENCE_W = 1920`/s; snapshots every
  0.1 s. `stepHostSea()` also runs on a 250 ms interval so a hidden host keeps the sea alive.
  Hooks broadcast every 0.05 s; `renderGhostRods()` extrapolates ≤ 80 ms. Informational modals
  never pause simulation (`simulationPaused()`), only input (`paused()`).
- **Leaving.** `pagehide`/`beforeunload` → `notifyOthersOnExit()` (`leave` / `hostGone`). Host
  loss shows `房主已離開` / `房主已離開，請重新開房間`.
- Chat/emoji: `t:'emoji'` and `t:'chat'` (max 40 chars) render bubbles; AI may react with emojis
  (host/solo only; empty seats never react; never affects scoring).

## 9. UI, layout and assets

- **Geometry.** `#hud` has a fixed `--hud-height` (`clamp(250px, 33vh, 330px)`); status, toasts,
  claim boxes, melds, flowers and modals must never resize the canvas or sea. `WATER_TOP = 190`,
  `ROD_BASE_Y = WATER_TOP - ROD_LENGTH`, `WORLD_H = 1080`, swing ±88° (1.4.245; at ±85° a far cast on a
  wide sea sank below the top row of tiles before reaching the corner). Line and hook are one
  object drawn by `drawLineAndHook()`; never the 🪝 glyph. Hook geometry (`hookPositionFor`,
  `maxHookLength`, the aim preview) starts at the visible rod tip `rodTipFor(seat)`, so the hook
  returns under the drawn tip and resumes swinging there (`tests/browser-hook-return.test.html`).
  Aim swing: `aimPendulum()` is a rounded triangle wave (±88°, `AIM_SWING_SHARPNESS` 0.99); entering
  `AWAIT_CAST` calls `resetAimSwing()` so it restarts from the middle in a random direction.
  1.4.242: the wound-in hook hangs on a string of constant length `AIM_STRING_LEN` (86 since 1.4.246, ±50° swing; 96 still felt long, 135 far too long; the cast stays ±88°) from the
  visible tip (`hookStartFor(angle, seat)`); the ±88° aim maps to a string angle that keeps the hook
  `HOOK_WATER_MARGIN` under the water, and a cast pays out `hookLen` from there along the aim angle.
  `game.hookAim` is the angle used by `hookPosition()` (aim pendulum / cast angle / settling to 0
  while waiting). Don't swing round a point on the water (1.4.241: string length varied 135→93 px),
  clamp a tip-centred hook to the water (looked stopped) or swing it unclamped (rose into the sky).
  1.4.246: `hookStartFor()` also clamps the hanging string angle (asin) so the hook stays
  `HOOK_EDGE_MARGIN` inside both world edges when the boat drifts to a side (length unchanged).
- **Theme.** Jade (`--jade-btn` #1f7a4d) + gold. 胡／碰／上／槓 claim buttons are red #c62828; red
  is otherwise only for money losses, 莊 and 紅中. Menu buttons are white until hover/focus, then
  jade; `#menuHelp`/`#menuSettings` hover/focus must also set `background: var(--jade-btn)`.
  `#roomStart` is rgb(31, 122, 77). `#loading` is an opaque `#06384a` layer at z-index 100.
  Inputs/selects use `font: inherit`. `#scoreBtn` reads `本局信息`.
- **HUD.** 設定 / 玩法說明 / 表情 left, timer centre, 本局信息 + round block right (`起糊 N 番`, 門風,
  `$` purse). 各家副露 lists the other three seats. Touch-only devices discard with two taps.
- **Modals** close with ✕ (and Escape on PC), never on backdrop. Escape in room/join screens opens
  `#exitConfirm`. 設定 holds only name, two switches, 主音量, 音樂音量, 重來這局 (only while a match is
  active) and 回到主選單 — no AI/起糊/番數上限 options.
- **玩法說明** tabs: rules / patterns (generated from `PATTERN_TABLE` + `FLOWER_PATTERN_TABLE`, custom
  rows last with a 自訂牌型 tag) / payout table / 角色技能 / 道具效果.
- **Tiles.** 43 runtime PNGs (34 + 8 flowers + back), RGBA 120×181, plus 42 king faces and
  `wildcard.png`. Original doodle artwork drawn without any font in `tools/render-tiles.html`
  (`STROKES` hand-drawn glyphs, upright and even-weight; 1索 peacock, 1筒 plain coin, 8索 fused
  bamboo rows). Export 240×320 originals to `assets/tiles/raw/original/`, then
  `python3 scripts/bake_tiles.py` (edge layers via `restyle_tiles.py`; no shadow, no recolour) and
  bump `TILE_ASSET_VERSION`. The king badge `assets/tiles/raw/king-badge.png` comes from
  `scripts/make_king_badge.py` (whole dragon face, `HEAD_BOX` crop).
- **Scenery.** `js/scenery.js` draws four scenes by seat wind (E 萬宜東壩/破邊洲, S 維港夜景,
  W 大嶼山/大澳/白海豚, N 米埔/深圳灣). `assets/bg/underwater.jpg` (murky HK water, no props) comes
  from `tools/render-sea.html`; menu backdrops `assets/bg/menu-{e,s,w,n}.jpg` from
  `tools/render-menu-bg.html?scene=X`. No tracked file may contain the bytes `E5B9BA`
  (re-encode a JPEG at another quality if it does).
  西 W: the 昂坪360 cable starts inside the 昂坪站 terminal (`st`, beside the Buddha on the hill) —
  a cable end must always meet a station or run off-screen, never stop in mid-air (1.4.247).
- **Music.** Four original tracks from `scripts/compose_music.py` (numpy + `lameenc`; avoid
  `scipy.signal`): 茶樓早晨 古箏+洞簫, 維港夜色 lo-fi Rhodes, 漁港晨曦 ambient pads, 南丫島午後
  bossa nova. They must stay distinct and relaxing: soft attacks, no woodblock/cymbal/gong/rim/
  shaker. Never add third-party music.
- **Tile sound.** `assets/audio/tile-slap.wav` from `scripts/compose_tile_sfx.py`, played by
  `music.tile()` on discard (pinned `tile-slap.wav?v=<version>`). Never copy audio from 雀魂 or any
  reference clip. Button clicks are WebAudio-synthesised.
- **No unused assets.** Every file under `assets/` is used by the runtime or is a build input
  (`assets/tiles/raw/**`). Old files live in git history only.
- **Credits.** `CREDITS.md` is the licence source of truth and the 資料來源 panel mirrors it. Both
  are Chinese only and describe current assets only — no removed assets or version history.
  Rule sources sit in the first section 規則來源; state that all characters are AI-generated.
  Do not add assets with unclear licences.

## 10. Storage

Only `mf-sound` (`music,effects` as 1/0) and `mf-volume` (`main,music`) may be used. Match setup,
round length, money and history are runtime-only. Never add other keys (`mf-strength`,
`mf-fancap`, `mf-assist`, `mf-hints`, point keys, etc.).

## 11. Verification

```sh
python3 -m http.server 8000 --bind 127.0.0.1   # agent-only; open index.html?test=1&v=<unique>
for f in js/*.js; do node --check "$f"; done
for t in tests/*.test.mjs; do node "$t" || echo "FAIL $t"; done
git diff --check
```

- Node suites print `結果：N 通過，0 失敗` (rules 64, abilities 20, payout 14, custom-patterns 12,
  items 11, payout-order 3, net 2, hkma-ui static checks). `npm test` runs only rules.
- Open each `tests/browser-*.test.html` through the local server with a fresh cachebust; each must
  report 0 failures.
- Check widths 320/375/390/768/1073/1366 px: no horizontal overflow, no console errors, fixed HUD.
- After pushing, poll the live `index.html` until it serves `game.js?v=<new>`, then give the user
  the live link.
