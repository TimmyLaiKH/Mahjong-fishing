/* Static checks for tracked text files. Run: node tests/hkma-ui.test.mjs */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { sortPatternRows } from '../js/rules.js';
import { drawTile } from '../js/tiles.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  ✗ ${name}\n    ${error.message.split('\n').join('\n    ')}`);
  }
}

const oldChar = String.fromCharCode(0x5E7A);

test('所有 tracked 檔案都不再有舊字', () => {
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
    .trim().split('\n').filter(Boolean);
  const offenders = files.filter((name) => {
    try { return readFileSync(name, 'utf8').includes(oldChar); }
    catch { return false; }
  });
  assert.deepEqual(offenders, []);
});

const html = readFileSync('index.html', 'utf8');

test('玩法說明有玩法、牌型、派彩、角色與道具分頁', () => {
  for (const name of ['rules', 'patterns', 'payout', 'characters', 'items']) {
    assert.match(html, new RegExp(`data-help-tab="${name}"`));
    assert.match(html, new RegExp(`id="helpTab${name[0].toUpperCase()}${name.slice(1)}"`));
  }
  assert.doesNotMatch(html, /id="helpFanTableBtn"/);
  assert.doesNotMatch(html, /前往番數表/);

  // Rooms ask before leaving on ESC. Informational panels are ✕-only on touch
  // devices, but PC ESC closes them; ESC during play opens 設定.
  assert.match(html, /id="exitConfirm"/);
  assert.match(html, /id="exitConfirmBack"[^>]*>返回主選單<\/button>/);
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /CLOSE_ONLY_WITH_X/);
  for (const id of ['helpPanel', 'settingsPanel', 'scorePanel', 'creditsPanel']) {
    assert.match(game, new RegExp(`CLOSE_ONLY_WITH_X[^\\n]*'${id}'`));
  }
  assert.match(game, /function handleEscape\(\)/);
  const escape = game.slice(game.indexOf('function handleEscape('), game.indexOf('/** Title screen shown'));
  assert.match(escape, /CLOSE_ONLY_WITH_X\.has\(top\.id\)[\s\S]*?!isTouchOnly\(\)[\s\S]*?closeModal\(top\.id\)/);
  assert.match(escape, /if \(!open\.length && game\.match\?\.active\) openModal\('settingsPanel'\);/);
  assert.match(game, /event\.key === 'Escape'[\s\S]{0,120}handleEscape\(\)/);
  assert.match(game, /function quitToMenu\([\s\S]*?closeModal\('exitConfirm'\)/);
  const backdrop = game.slice(game.indexOf("modal.addEventListener('pointerdown'"));
  assert.match(backdrop, /CLOSE_ONLY_WITH_X\.has\(modal\.id\)/);

  // 設定 opened from the menu must not offer 重來這局.
  assert.match(game, /function openSettingsPanel\(\)/);
  const settingsOpen = game.slice(
    game.indexOf('function openSettingsPanel('),
    game.indexOf('function closeTopModal('),
  );
  assert.match(settingsOpen, /restart\.hidden = !game\.match\?\.active/);
  assert.match(game, /el\('menuSettings'\)[^\n]*openSettingsPanel\(\)/);
  assert.match(game, /el\('settingsBtn'\)[^\n]*openSettingsPanel\(\)/);

  // A small greyed-out note explains iOS silent mode / slider limitations.
  assert.match(html, /id="settingsNote"/);
  const settingsNote = html.slice(html.indexOf('id="settingsNote"'), html.indexOf('class="settings-quit"'));
  assert.match(settingsNote, /靜音模式/);
  assert.match(settingsNote, /音量滑桿/);

  // The 十三么 牌王 rule in item 8 must not be bolded.
  const helpItems = html.slice(html.indexOf('<ol class="help-list">'), html.indexOf('</ol>', html.indexOf('<ol class="help-list">')));
  const itemEight = helpItems.split('<li>').filter((line) => line.includes('十三么') && line.includes('牌王'))[0] ?? '';
  assert.ok(itemEight.length > 0, 'item 8 not found');
  assert.doesNotMatch(itemEight, /<strong>/);
});

test('HUD 起糊與 AI 表情已接上', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.doesNotMatch(html, /id="minFanCount"/);
  assert.match(game, /scoreMatchInfo/);
  assert.match(game, /ui\.scoreMatchInfo\.textContent =/);
  for (const name of [
    'AI_DISCARD_EMOJI_CHANCE', 'AI_WIN_EMOJI_CHANCE', 'DRAW_EMOJI_CHANCE',
    'MATCH_END_EMOJI_CHANCE', 'BIG_WIN_AI_EMOJI_CHANCE', 'AI_MELD_EMOJI_CHANCE',
  ]) {
    assert.match(game, new RegExp(name));
  }
  assert.match(game, /function aiEmoji\(/);
  assert.match(game, /function maybeAiEmoji\(/);
  assert.match(game, /function emitAiReactions\(/);
  assert.match(game, /function recordRoundResult\([\s\S]*?emitAiReactions\(\{/);
  assert.match(game, /function applyAiMeldClaim\([\s\S]*?maybeAiEmoji\(/);
  const emit = game.slice(
    game.indexOf('function emitAiReactions('),
    game.indexOf('function closeEmojiPanel()'),
  );
  assert.match(emit, /if \(game\.mode === 'multi' && !net\.isHost\) return;/);
  assert.match(emit, /if \(isAiSeat\(winner\)\)/);
  assert.match(emit, /if \(isAiSeat\(discarder\)\)/);
  assert.doesNotMatch(emit, /else if \(isAiSeat\(discarder\)\)/);
  assert.match(game, /net\.broadcast\(\{ t: 'emoji', seat, emoji \}\)/);

  // A human emoji (in the room or during play) may get a happy AI reply.
  assert.match(game, /HUMAN_EMOJI_AI_REPLY_CHANCE = 0\.3/);
  assert.match(game, /function maybeReplyToHumanEmoji\(/);
  const reply = game.slice(
    game.indexOf('function maybeReplyToHumanEmoji('),
    game.indexOf('function emitAiReactions('),
  );
  assert.match(reply, /game\.mode === 'multi' && !net\.isHost/);
  assert.match(reply, /maybeAiEmoji\(seat, HUMAN_EMOJI_AI_REPLY_CHANCE, \['😀', '👍'\]\)/);
  const send = game.slice(game.indexOf('function sendEmoji('), game.indexOf('function aiEmoji('));
  assert.match(send, /maybeReplyToHumanEmoji\(\);/);
  const inbox = game.slice(game.indexOf("net.on('emoji'"), game.indexOf("net.on('catch'"));
  assert.match(inbox, /net\.isHost && !isEmojiAiSeat\(msg\.seat\)\) maybeReplyToHumanEmoji\(\);/);
  // A guest must not show its own emoji twice when the host relays it back.
  assert.match(inbox, /if \(msg\.seat === game\.seat\) return;[\s\S]*?showEmojiBubble\(msg\.seat, msg\.emoji\)/);

  // Empty room seats are not AI, even if aiStates from a finished hand linger.
  assert.match(game, /function isEmojiAiSeat\(/);
  const emojiSeat = game.slice(
    game.indexOf('function isEmojiAiSeat('),
    game.indexOf('function showEmojiBubble('),
  );
  assert.match(emojiSeat, /player\.isEmpty \|\| !player\.isBot/);
  const emojiHelpers = game.slice(
    game.indexOf('function aiEmoji('),
    game.indexOf('function emitAiReactions('),
  );
  assert.match(emojiHelpers, /isEmojiAiSeat\(seat\)/);
  assert.match(reply, /isEmojiAiSeat\(seat\)/);
  const reopen = game.slice(
    game.indexOf('function reopenMultiRoomSettings('),
    game.indexOf('function addRematchVote('),
  );
  assert.match(reopen, /game\.aiStates = \{\}/);
  const backRoom = game.slice(
    game.indexOf("net.on('backToRoom'"),
    game.indexOf("net.on('start'"),
  );
  assert.match(backRoom, /game\.aiStates = \{\}/);

  // Bubbles from different seats are staggered instead of stacking.
  const bubble = game.slice(
    game.indexOf('function showEmojiBubble('),
    game.indexOf('function sendEmoji('),
  );
  assert.match(bubble, /bubble\.dataset\.seat/);
  assert.match(bubble, /querySelectorAll\('\.emoji-bubble'\)/);
  assert.match(bubble, /stagger/);

  // AI replies to a human emoji arrive about a second later, not instantly.
  assert.match(game, /HUMAN_EMOJI_REPLY_DELAY_MS = 1000/);
  assert.match(reply, /setTimeout\([\s\S]*?HUMAN_EMOJI_REPLY_DELAY_MS/);
});

test('槓後補牌前不能吃別人的牌', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const build = game.slice(
    game.indexOf('function buildClaimActions('),
    game.indexOf('function robKong('),
  );
  // Actions stay visible but disabled until the 槓 replacement is fished.
  assert.match(build, /const claimBlocked = game\.kongChain > 0 \|\| game\.grabPending;/);
  assert.match(build, /disabled: claimBlocked/);
  assert.doesNotMatch(build, /return includePass \? \[/);
  const claim = game.slice(
    game.indexOf('function claimFromBox('),
    game.indexOf('function declareOpenMeldMulti('),
  );
  assert.match(claim, /!fresh \|\|/);
  assert.match(claim, /fresh\.disabled/);
  const reel = game.slice(
    game.indexOf('function finishReel('),
    game.indexOf('function resolveDraw('),
  );
  assert.match(reel, /renderClaimBoxes\(\);/);
});

test('玩法說明清單可多於六項且保留固定入口', () => {
  assert.match(html, /id="payoutTableTitle"/);
  assert.match(html, /id="patternsBody"/);
});

test('自訂牌型排在牌型表最底', () => {
  const rows = [
    { id: '人胡', fan: 10, category: '自訂牌型' },
    { id: '平糊', fan: 1 },
    { id: '花糊', fan: 3 },
    { id: '七對子', fan: 3, category: '自訂牌型' },
  ];
  assert.deepEqual(sortPatternRows(rows).map((r) => r.id),
    ['平糊', '花糊', '七對子', '人胡']);
});

test('牌圖版本已升級且沒有雙重立體疊圖', () => {
  const tiles = readFileSync('js/tiles.js', 'utf8');
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(tiles, /TILE_ASSET_VERSION = 19;/);
  assert.doesNotMatch(tiles, /createLinearGradient\(-width \/ 2, -height \/ 2/);
  assert.doesNotMatch(css, /\.tile-img:not\(\.tile-fallback\)::before/);
  assert.equal(statSync('scripts/restyle_tiles.py').isFile(), true);
});

test('43 張牌圖都是 RGBA 120x181', () => {
  const files = readdirSync('assets/tiles/faces').filter((f) => f.endsWith('.png'));
  assert.equal(files.length, 43);
  for (const file of files) {
    const buf = readFileSync(`assets/tiles/faces/${file}`);
    assert.equal(buf.subarray(1, 4).toString(), 'PNG');
    assert.equal(buf.readUInt32BE(16), 120, file);
    assert.equal(buf.readUInt32BE(20), 181, file);
    assert.equal(buf[25], 6, `${file} must be RGBA`);
  }

  // Canvas tiles must keep the PNG's natural aspect, like DOM tiles do.
  const drawn = [];
  const ctx = {
    save() {}, translate() {}, restore() {},
    drawImage(...args) { drawn.push(args); },
  };
  const image = { complete: true, naturalWidth: 120, naturalHeight: 181 };
  drawTile(ctx, 'T1', 0, 0, 132, 176, { images: { T1: image } });
  assert.equal(drawn.length, 1);
  const [, dx, dy, dw, dh] = drawn[0];
  const expectedHeight = 176;
  const expectedWidth = 120 * expectedHeight / 181;
  assert.ok(Math.abs(dh - expectedHeight) < 1e-6, `drawImage height ${dh}`);
  assert.ok(Math.abs(dw - expectedWidth) < 1e-6, `drawImage width ${dw}`);
  assert.ok(Math.abs(dw / dh - 120 / 181) < 1e-6, 'drawImage must keep the PNG aspect');
  assert.ok(Math.abs(dx + dw / 2) < 1e-6 && Math.abs(dy + dh / 2) < 1e-6,
    'drawImage must centre the fitted tile');
});

test('iOS 語音鎖定與音樂恢復有防護', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /function speechEngineBusy\(\)/);
  assert.match(game, /const speechBusy = \(\) => speechActive;/);
  const unlockMusic = game.slice(
    game.indexOf('function unlockMusic('),
    game.indexOf('function setMainVolume('),
  );
  assert.match(unlockMusic, /if \(speechBusy\(\)\) return;/);
  assert.match(unlockMusic, /if \(game\.settings\.musicEnabled\) music\.start\(\);/);
  // Repeated taps must skip the audio/voice setup after the first gesture unlock.
  assert.match(game, /let gestureAudioUnlocked = false/);
  assert.match(unlockMusic, /if \(gestureAudioUnlocked\) return;/);
  const clickHandler = game.slice(
    game.indexOf("document.addEventListener('click', (event) => {"),
    game.indexOf("el('creditsBtn')"),
  );
  assert.match(clickHandler, /button && !button\.disabled && !speechBusy\(\)\) music\.click\(\);/);
  const unlock = game.slice(
    game.indexOf('function unlockSpeechEngine('),
    game.indexOf('function voiceStatus('),
  );
  assert.match(unlock, /speechUnlocked \|\| speechActive/);
  assert.doesNotMatch(unlock, /speechEngineBusy\(\)/);
  const resume = game.slice(
    game.indexOf('function resumeMusicAfterVoice('),
    game.indexOf('function scheduleMusicResumeAfterVoice('),
  );
  assert.match(resume, /speechEngineBusy\(\)/);
  assert.match(resume, /voiceResumeAttempts/);
  const watchdog = game.slice(
    game.indexOf('function armSpeechWatchdog('),
    game.indexOf('function finishVoiceUtterance('),
  );
  assert.match(watchdog, /speechEngineBusy\(\) && Date\.now\(\) < deadline/);
  assert.match(watchdog, /armSpeechWatchdog\(deadline\)/);
  assert.match(game, /armSpeechWatchdog\(Date\.now\(\) \+ watchdogMs\)/);
});

test('玩家版本與 cachebust 已更新', () => {
  const html = readFileSync('index.html', 'utf8');
  const game = readFileSync('js/game.js', 'utf8');
  const readme = readFileSync('README.md', 'utf8');
  const changelog = readFileSync('CHANGELOG.md', 'utf8');
  assert.match(html, /css\/style\.css\?v=1\.4\.253/);
  assert.match(html, /js\/game\.js\?v=1\.4\.253/);
  assert.match(game, /\.\/tiles\.js\?v=1\.4\.253/);
  assert.match(game, /\.\/rules\.js\?v=1\.4\.253/);
  assert.match(readme, /\?v=1\.4\.253/);
  assert.match(changelog, /^## 1\.4\.185/m);

  // 1.4.174: 青龍「點睛」— every new tile rolls 1/20 for 王牌 while a dragon is
  // seated (one roll per tile, never scaled by dragon count). Each 王牌 held by
  // a dragon adds one fan; other characters gain nothing.
  assert.match(game, /const KING_TILE_ODDS = 1 \/ 20;/);
  assert.match(game, /function dragonSeated\(/);
  assert.match(game, /function rollKingTile\(/);
  assert.match(game, /function kingCountForSeat\(/);
  assert.match(game, /\? \(id !== 'WILD' && rollKingTile\(\)\)/);
  assert.match(game, /king: itemId \? false : rollKingTile\(\),/);
  assert.match(game, /king: Boolean\(fish\.king\),/);
  assert.match(game, /function applyKingBonus\(/);
  assert.match(game, /id: '王牌', name: '王牌', fan: kingCount/);
  assert.match(game, /orderedMeldTiles\(type,\s*\[\.\.\.removed\.map\(\(tile\) => tile\.id\), discardId\]/);
  assert.match(game, /kings: ordered\.kings/);
  assert.match(game, /loadKingImages\(\[\.\.\.TILE_IDS, \.\.\.FLOWER_IDS\]\)/);
  assert.match(game, /king: Boolean\(f\.king\)/);
  assert.doesNotMatch(game, /addKingBadge|kingBadgeImage|king-badge/);
  const kingCss = readFileSync('css/style.css', 'utf8');
  assert.doesNotMatch(kingCss, /\.king-badge/);
  const kingFaces = readdirSync('assets/tiles/faces/king');
  assert.ok(kingFaces.includes('m1.png') && kingFaces.includes('H1.png'));
  assert.equal(kingFaces.filter((name) => name.endsWith('.png')).length, 42);
  const abilities174 = readFileSync('js/abilities.js', 'utf8');
  assert.match(abilities174, /dragon: \{ id: 'dragon', kind: 'passive', desc: '每張出現的牌 1\/20 機率成為王牌/);

  // 1.4.173: mf-fantotal and mf-hookspeed were leftovers — the cumulative fan
  // and hook-speed slider no longer exist in the UI, so neither key is stored.
  assert.doesNotMatch(game, /(save|localStorage\.(getItem|setItem))\('mf-fantotal'/);
  assert.doesNotMatch(game, /(save|localStorage\.(getItem|setItem))\('mf-hookspeed'/);
  assert.doesNotMatch(game, /function readNumber\(/);
  assert.doesNotMatch(game, /function readNumberWithDefault\(/);

  // 1.4.171: 玄武 uses the supplied RGBA art directly — the old luminance
  // matte left no fully transparent pixel, so the sprite carried a dark box.
  // Decode IHDR + IDAT with the five PNG row filters so the corner pixels can
  // be checked without an image library (Node has zlib built in).
  const turtlePng = readFileSync('assets/characters/turtle.png');
  assert.equal(turtlePng.readUInt32BE(0), 0x89504e47, 'turtle.png must be a PNG');
  let pngOffset = 8;
  let turtleHeader = null;
  const turtleIdat = [];
  while (pngOffset < turtlePng.length) {
    const length = turtlePng.readUInt32BE(pngOffset);
    const type = turtlePng.toString('latin1', pngOffset + 4, pngOffset + 8);
    if (type === 'IHDR') turtleHeader = turtlePng.subarray(pngOffset + 8, pngOffset + 8 + length);
    if (type === 'IDAT') turtleIdat.push(turtlePng.subarray(pngOffset + 8, pngOffset + 8 + length));
    pngOffset += 12 + length;
  }
  assert.ok(turtleHeader && turtleIdat.length, 'turtle.png must have IHDR and IDAT');
  const turtleWidth = turtleHeader.readUInt32BE(0);
  const turtleHeight = turtleHeader.readUInt32BE(4);
  assert.equal(turtleHeader[8], 8, 'turtle.png must be 8-bit');
  assert.equal(turtleHeader[9], 6, 'turtle.png must be RGBA (colour type 6), not RGB+black');
  assert.equal(turtleHeader[12], 0, 'turtle.png must be non-interlaced');
  const turtleRaw = inflateSync(Buffer.concat(turtleIdat));
  const turtleStride = turtleWidth * 4;
  const turtleRows = [];
  for (let y = 0, at = 0; y < turtleHeight; y += 1) {
    const filter = turtleRaw[at];
    const row = Buffer.from(turtleRaw.subarray(at + 1, at + 1 + turtleStride));
    const prior = turtleRows[y - 1];
    for (let i = 0; i < turtleStride; i += 1) {
      const a = i >= 4 ? row[i - 4] : 0;
      const b = prior ? prior[i] : 0;
      const c = i >= 4 && prior ? prior[i - 4] : 0;
      if (filter === 1) row[i] = (row[i] + a) & 255;
      else if (filter === 2) row[i] = (row[i] + b) & 255;
      else if (filter === 3) row[i] = (row[i] + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        row[i] = (row[i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      } else if (filter !== 0) {
        assert.fail(`turtle.png row ${y} has unknown filter ${filter}`);
      }
    }
    turtleRows.push(row);
    at += turtleStride + 1;
  }
  const cornerAlphaAt = (x, y) => turtleRows[y][x * 4 + 3];
  assert.deepEqual([[0, 0], [turtleWidth - 1, 0], [0, turtleHeight - 1], [turtleWidth - 1, turtleHeight - 1]]
    .map(([x, y]) => cornerAlphaAt(x, y)), [0, 0, 0, 0],
  'turtle.png corners must be fully transparent');
  let turtleOpaque = 0;
  for (const row of turtleRows) {
    for (let x = 0; x < turtleWidth; x += 1) if (row[x * 4 + 3] === 255) turtleOpaque += 1;
  }
  assert.ok(turtleOpaque > turtleWidth * turtleHeight * 0.4, 'turtle.png must keep a solid creature body');
  assert.match(game, /const CHARACTER_ASSET_VERSION = '1\.4\.171'/);
  // 1.4.171: waiting-room character picker explains itself with a speech
  // bubble (name + passive/active badge + skill) instead of a native title.
  assert.match(html, /id="characterTip"/);
  assert.match(game, /function showCharacterTip\(/);
  assert.match(game, /function hideCharacterTip\(/);
  assert.match(game, /function positionCharacterTip\(/);
  assert.match(game, /function pinCharacterTip\(/);
  assert.match(game, /pinCharacterTip\(next\)/);
  assert.match(game, /button\.dataset\.character = def\.id/);
  const roomFn171 = game.slice(
    game.indexOf('function renderRoom('),
    game.indexOf('function copyRoomLink('),
  );
  assert.doesNotMatch(roomFn171, /button\.title = def\.name/);
  const tipCss171 = readFileSync('css/style.css', 'utf8');
  assert.match(tipCss171, /\.character-tip\.show \{ opacity: 1; \}/);
  assert.match(tipCss171, /\.character-tip::before \{ bottom: -12px; border-top: 12px solid #8c1d1d; \}/);
  assert.match(tipCss171, /\.character-tip::after \{ bottom: -8px; border-top: 10px solid #fff8e1; \}/);
  assert.match(tipCss171, /\.character-tip\.below::before \{[^}]*border-bottom: 12px solid #8c1d1d/);
  assert.match(tipCss171, /\.character-tip\.below::after \{[^}]*border-bottom: 10px solid #fff8e1/);
  assert.match(tipCss171, /\.character-tip::before,\s*\.character-tip::after \{[^}]*left: var\(--tip-tail, 50%\)/);
  assert.match(tipCss171, /\.character-choice:hover \{ background: rgba\(255, 213, 79, 0\.35\); \}/);
  assert.match(tipCss171, /\.character-choice\[data-tip-pinned\] \{ border-color: #ffd54f/);
  // Must sit above the room modal (z 30) and ignore the pointer so it never
  // blocks the click that selects the character.
  assert.match(tipCss171, /\.character-tip \{[^}]*z-index: 90;[^}]*pointer-events: none;/);

  // 1.4.172: the 角色技能 help page must spell out each active skill's CD.
  const helpFn172 = game.slice(
    game.indexOf('function renderHelpCharacters('),
    game.indexOf('function openSettingsPanel('),
  );
  assert.match(helpFn172, /help-character-cd/);
  assert.match(helpFn172, /冷卻 \$\{def\.ability\.cdSeconds\} 秒/);
  assert.match(helpFn172, /def\.ability\.kind === 'active'/);
  const helpCss172 = readFileSync('css/style.css', 'utf8');
  assert.match(helpCss172, /\.help-character-cd \{[^}]*color: #8c1d1d/);

  // 1.4.172: 每局時間 is a per-page setting, not a stored preference. A fresh
  // load always starts at 05:00; 聯機 backToRoom keeps it in roomSettings only.
  assert.doesNotMatch(game, /function readGameSeconds\(/);
  assert.doesNotMatch(game, /save\('mf-gameseconds'/);
  assert.match(game, /fanCapTen: DEFAULT_FAN_CAP_TEN \}\)/);
  assert.match(game, /gameSeconds: GAME_SECONDS,/);
  assert.match(game, /game\.roomSettings = \{ \.\.\.game\.roomSettings, \.\.\.game\.matchSetup \}/);
  assert.match(game, /t: 'backToRoom', settings: game\.roomSettings/);

  // 1.4.150: ink splash PNGs replace the flat dim overlay.
  const inkCss150 = readFileSync('css/style.css', 'utf8');
  assert.match(game, /assets\/icons\/ink-splash\.png/);
  assert.match(game, /function renderInkSplashes\(/);
  assert.match(inkCss150, /\.ink-splash/);
  // 1.4.152: cooldowns reset on every new hand, wider ink, no dim, who-inked toast.
  assert.match(game, /function resetAbilityState\(/);
  assert.match(game, /resetAbilityState\(\);/);
  assert.match(game, /對你潑墨/);
  const inkCss152 = readFileSync('css/style.css', 'utf8');
  assert.doesNotMatch(inkCss152.slice(inkCss152.indexOf('#inkOverlay, #ink-overlay'), inkCss152.indexOf('.ink-splash')), /rgba\(10,10,10,0\.28\)/);
  // 1.4.151: ink splashes more opaque, bigger, more numerous to close gaps.
  assert.match(inkCss150, /opacity: 1;/);
  // 1.4.153: 30 ink splashes, correct caster/victim toasts, 墨魚 rename.
  assert.match(game, /name: '墨魚'/);
  assert.match(game, /function showInkToast\(/);
  // 1.4.155: one full-sea ink PNG; per-device steal toasts; AI angry emoji.
  assert.match(game, /img\.style\.width = '116%'/);
  assert.match(game, /img\.style\.height = '116%'/);
  assert.doesNotMatch(game, /const spots = \[/);
  // 1.4.178: ink pulses repeatedly, and the caster sees it on inked ghosts.
  assert.match(inkCss150, /@keyframes ink-pulse/);
  assert.match(inkCss150, /animation: ink-pulse 1\.2s ease-in-out infinite/);
  // 1.4.179: the victim's ink PNG nearly covers the whole viewport.
  assert.match(game, /img\.style\.left = '-8%'/);
  assert.match(game, /img\.style\.top = '-8%'/);
  assert.match(game, /img\.style\.width = '116%'/);
  assert.match(game, /img\.style\.height = '116%'/);
  assert.match(game, /function isInkedGhostForSquid\(seat\)/);
  assert.match(game, /drawInkOnGhost\(baseX, handleY, cw, ch\)/);
  assert.match(game, /function showStealToast\(/);
  assert.match(game, /成功從/);
  assert.match(game, /偷到\$/);
  assert.match(game, /maybeAiEmoji\(monkeyVictim, 0\.5, \['😡'\]\)/);
  // 1.4.154: monkey steals from a random opponent, not a fixed first seat.
  const abilityClick154 = game.slice(game.indexOf('btn.addEventListener(\'click\''), game.indexOf('function openGiraffeTargetPicker('));
  assert.match(abilityClick154, /requestAbility\(myId, null\)/);
  assert.doesNotMatch(abilityClick154, /abilitySeats\(game\.seat\)\[0\]/);
  assert.doesNotMatch(game, /name: '魷魚'/);
  // 1.4.156: live money UI, skill button bottom-right, no multi restart, solo money snapshot, smaller ink.
  assert.match(game, /updateHUD\(\); \/\/ sync money UI after ability/);
  assert.match(game, /技能: \$\{abilityLabel\(/);
  assert.doesNotMatch(html, /id="creditsBtn"/);
  assert.match(game, /soloMoneySnapshot/);
  assert.match(game, /if \(game\.mode === 'multi'\) return false; \/\/ no multiplayer restart vote/);
  assert.match(game, /style\.width = '116%'/);
  const inkCss156 = readFileSync('css/style.css', 'utf8');
  assert.match(inkCss156, /\.ability-buttons[^}]*bottom/);


  // 1.4.195: reverted to 1.4.193 rod behaviour (user preferred it). The
  // 1.4.194 single-clock unification was broken in real play, so restore the
  // original rodDir swing + pendulum visual while keeping the frozen aimClock.
  // 1.4.242: the cast starts from the hanging hook (hookLen 0) along hookAim.
  assert.match(game, /game\.rodAngle = aimPendulum\(\);[\s\S]{0,200}game\.hookLen = 0;/);
  assert.match(game, /game\.hookAim = aimPendulum\(\);/);
  assert.match(game, /game\.aimClock = \(game\.aimClock \?\? 0\) \+ dt;/);
  assert.match(game, /const theta = \(game\.aimClock \?\? 0\) \/ AIM_SWING_PERIOD_DIV;/);
  assert.match(game, /game\.rodAngle \+= game\.rodDir/);

  // 1.4.191: the displayed fan shortfall must come from authoritative ron
  // scoring (claimWinResultFor), not the simplified hintWinResult copy.
  const hintRawBlock = game.slice(game.indexOf('function hintRawFan('), game.indexOf('function hintSelfDrawResult('));
  assert.match(hintRawBlock, /claimWinResultFor\(game\.seat, waitId, concealed, \{\}\)/);

  // 1.4.190: hooking-phase wait hints use the 13-tile equivalent hand
  // (waitsForHand supports WILD), and equal-short waits are grouped.
  const renderTargetBlock = game.slice(
    game.indexOf('function renderTarget()'),
    game.indexOf('/* ------------------------------------------------------------------ *', game.indexOf('function renderTarget()')),
  );
  assert.match(renderTargetBlock, /waitsForHand\(concealed\.map/);
  assert.doesNotMatch(renderTargetBlock, /findWaits\(concealedIds\(\)/);
  assert.match(game, /function appendGroupedWaits\(/);
  assert.doesNotMatch(game, /冰凍了一張牌 8 秒/);
  assert.match(game, /if \(ui\.joinRoomCode\) ui\.joinRoomCode\.value = ''/);

  // 1.4.189: the sparrow's WILD replaces a random tile (dealer 14 / others 13),
  // so openingTileCount deals one fewer for that seat; claim hand-size checks
  // must use the shared helper, and ron must substitute the WILD.
  assert.match(game, /seat === sparrowSeat \? 1 : 0/);
  assert.match(game, /function expectedClaimHandSize\(/);
  assert.match(game, /if \(concealedIds\.includes\('WILD'\)\) \{/);
  assert.doesNotMatch(game, /return Math\.max\(0, 13 - meldCount \* 3\) \+ \(handIds\.includes\('WILD'\) \? 1 : 0\)/);

  // 1.4.187: 麻雀 must be able to 上碰槓 even though its passive grants a WILD.
  // The old guard `if (game.hand.some(tile.id === 'WILD')) return false`
  // disabled every claim for the whole hand.
  const canMeld = game.slice(
    game.indexOf('function canDeclareMeld('),
    game.indexOf('function buildClaimActions('),
  );
  assert.doesNotMatch(canMeld, /WILD.*return false/);
  assert.match(canMeld, /game\.melds\.length < 4 && game\.hand\.length >= 4/);

  // 1.4.146: sparrow 百搭牌 (wildcard) integration.
  assert.match(game, /wildcardWaitTiles\(/);
  // 1.4.186: wildcard win must try all 34 substitutes on the full 14-tile
  // hand; using wildcardWaitTiles() here silently blocked every wildcard win.
  const evalWildcard = game.slice(
    game.indexOf('function evaluateWithWildcard('),
    game.indexOf('function waitsForHand('),
  );
  assert.match(evalWildcard, /for \(const substitute of TILE_IDS\)/);
  assert.doesNotMatch(evalWildcard, /wildcardWaitTiles\(/);
  assert.match(game, /'WILD'/);
  assert.match(game, /百搭牌不能打出/);
  assert.match(readFileSync('CREDITS.md', 'utf8'), /wildcard\.png/);

  // 1.4.146 Task 3: passive abilities + settlement money adjustments.
  assert.match(game, /abilityState\[/);
  assert.match(game, /applyAbilityMoney\(/);
  assert.match(game, /bonusFanFor\(/);
  assert.match(game, /角色能力/);
  const claimBlock3 = game.slice(
    game.indexOf('function canDeclareMeld('),
    game.indexOf('function buildClaimActions('),
  );
  // 1.4.174: 青龍 no longer blocks claims; its passive is 點睛 instead.
  assert.doesNotMatch(claimBlock3, /'dragon'/);

  // 1.4.146 Task 4: active abilities + host arbitration messages.
  assert.match(game, /t:'ability'/);
  assert.match(game, /t:'abilityResult'/);
  assert.match(game, /actionId/);
  assert.match(game, /isFrozen\(/);
  assert.match(game, /inkUntil\[/);
  assert.match(game, /fish\.frozenUntil =/);
  assert.match(game, /giraffeTarget/);
  const abilityHandler = game.slice(
    game.indexOf("net.on('abilityResult'"),
    game.indexOf("net.on('match'"),
  );
  assert.doesNotMatch(abilityHandler, /Math\.random\(\)/);

  // 1.4.146 Task 5: ability UI wiring.
  assert.match(html, /id="abilityButtons"/);
  assert.match(html, /id="giraffeTargetPicker"/);
  assert.match(html, /id="peekPanel"/);
  assert.match(html, /id="inkOverlay"/);
  assert.match(game, /ui\.abilityButtons/);
  assert.match(game, /ui\.giraffeTargetPicker/);
  assert.match(game, /ui\.peekPanel/);
  assert.match(game, /ui\.inkOverlay/);
  const abilityCss = readFileSync('css/style.css', 'utf8');
  assert.match(abilityCss, /#ink-overlay/);
  assert.match(abilityCss, /\.ability-btn/);
  // 1.4.149: the ink overlay CSS must target the REAL html id (#inkOverlay),
  // not the stale hyphenated (#ink-overlay) which never matched anything.
  assert.match(abilityCss, /#inkOverlay/);
  assert.doesNotMatch(abilityCss, /#ink-overlay \{[^}]*height:\s*\d+px/);

  // Final review: giraffe peeks the chosen target, and tiles are sent only
  // to the requester (never attached to the broadcast abilityResult).
  const giraffeFix = game.slice(
    game.indexOf("else if (canonical === 'giraffe')"),
    game.indexOf('  state.cooldowns = startCooldown', game.indexOf("else if (canonical === 'giraffe')")),
  );
  assert.match(giraffeFix, /peekSnapshotFor\(giraffeTarget\)/);
  assert.match(giraffeFix, /deliverPeek\(/);
  assert.match(giraffeFix, /t: 'peekAsk'/);
  assert.doesNotMatch(game, /notice\.tiles = game\.pendingPeek/);

  // 1.4.166: giraffe opens a modal target picker, the peek card shows hand +
  // 副露 for five seconds only, and the peeked player is told who looked.
  assert.match(html, /id="giraffeTargetOptions"/);
  assert.match(html, /id="giraffeTargetCancel"/);
  assert.match(game, /const PEEK_SECONDS = 5;/);
  assert.match(game, /function closeGiraffeTargetPicker\(/);
  assert.match(game, /until: nowSec\(\) \+ PEEK_SECONDS/);
  assert.match(game, /function syncPeekTimer\(/);
  assert.match(game, /秒後關閉/);
  assert.match(game, /function peekMeldsFor\(/);
  assert.match(game, /副露/);
  assert.match(game, /function showPeekNotice\(/);
  assert.match(game, /偷看了你的手牌/);
  assert.match(game, /t: 'peekNotice'/);
  assert.match(game, /t: 'peekReply'/);
  assert.match(game, /function relayPeekReply\(/);
  // A cooling skill stays tappable so the tap can explain the wait.
  assert.match(game, /技能冷卻中：還有/);
  assert.doesNotMatch(game, /btn\.disabled = frozen \|\| cooldownReady/);
  const abilityCss166 = readFileSync('css/style.css', 'utf8');
  assert.match(abilityCss166, /\.ability-btn \{[^}]*min-height: 44px/);
  assert.match(abilityCss166, /\.ability-btn\.is-cooling/);
  assert.match(abilityCss166, /\.skill-target-btn/);
  assert.match(abilityCss166, /\.peek-panel \{[^}]*position: fixed/);

  // 1.4.167: guests re-read live cooldowns; the picker keeps the sea moving;
  // the peek card follows hand changes and is docked at the top of the screen.
  assert.match(game, /const liveCd = game\.abilityState\?\.\[game\.seat\]\?\.cooldowns/);
  assert.match(game, /MOVING_MODALS = new Set\(\[[^\]]*'giraffeTargetPicker'/);
  assert.match(game, /function refreshPeekFeed\(/);
  assert.match(game, /function applyPeekFeed\(/);
  assert.match(game, /t: 'peekFeed'/);
  assert.match(game, /refresh: Boolean\(msg\.refresh\)/);
  assert.match(game, /skill-target-icon/);
  assert.match(game, /skill-target-wind/);
  assert.match(game, /seatWindOf\(seat\)/);
  const abilityCss167 = readFileSync('css/style.css', 'utf8');
  assert.match(abilityCss167, /@keyframes skill-bob/);
  assert.match(abilityCss167, /\.ability-btn:not\(\.is-cooling\) \{[^}]*animation: skill-bob/);
  assert.match(abilityCss167, /\.peek-panel \{[^}]*top: max\(4px/);
  assert.match(abilityCss167, /\.peek-tiles \.tile-img img \{[^}]*height: 32px/);

  // 1.4.170: penguin freezes one sea tile for eight seconds; only the caster hooks it.
  assert.match(game, /const FREEZE_SECONDS = 8;/);
  assert.match(game, /function isPenguinSeat\(/);
  assert.match(game, /function frozenBy\(/);
  assert.match(game, /function canHookFish\(/);
  assert.match(game, /return by === null \|\| by === seat;/);
  assert.match(game, /function hookTouchesFish\(/);
  assert.match(game, /function retractFromFrozenFish\(/);
  assert.match(game, /function retractAiFromFrozenFish\(/);
  assert.match(game, /function openPenguinFreezeMode\(/);
  assert.match(game, /function pickFreezeFishAt\(/);
  assert.match(game, /function drawFrozenOverlay\(f, rotation = 0\)/);
  assert.match(game, /ctx\.rotate\(rotation\);/);
  assert.match(game, /frozenUntil = nowSec\(\) \+ FREEZE_SECONDS;/);
  assert.match(game, /if \(!hookTouchesFish\(fish, hookX, hookY\)\) continue/);
  assert.match(game, /retractFromFrozenFish\(fish\)/);
  assert.match(game, /retractAiFromFrozenFish\(state, fish\)/);
  assert.match(game, /reason: 'frozen'/);
  assert.match(game, /frozenUntil: fish\.frozenUntil \?\? 0/);
  assert.match(game, /只有施術/);
  const abilities169 = readFileSync('js/abilities.js', 'utf8');
  assert.match(abilities169, /penguin: \{ id: 'penguin', kind: 'active', cdSeconds: 20/);

  // 1.4.177: 朱雀 revive reward is armed on revive and consumed on the next win.
  assert.match(game, /doublePending: \[0, 1, 2, 3\]\.map/);
  assert.match(game, /phoenixDoublePending = Boolean\(applied\.doublePending\?\.\[seat\]\)/);
  assert.match(abilities169, /const targetGain = Math\.round\(baseDeltas\[seat\] \* 2\)/);
  assert.match(abilities169, /moneyTransfers\.phoenixDoubleExtra = extra/);

  // 1.4.178/179: 招財貓 連勝 random bonus and 玄武 one-off starting gold.
  assert.match(abilities169, /catStreak\?\.\[seat\]/);
  assert.match(abilities169, /streakActive \? catStreakPct\?\.\[seat\] : earnPct\?\.\[seat\]/);
  assert.match(abilities169, /連勝 2 場以上改計 \+20~100%/);
  assert.match(game, /winStreak\.map\(\(count\) => count >= 2\)/);
  assert.match(game, /const catStreakPct = 0\.20 \+ Math\.random\(\) \* 0\.80;/);
  assert.match(game, /catStreakPct,/);
  assert.match(game, /startingGoldApplied/);
  assert.match(game, /money\[player\.seat\] = Math\.round\(game\.match\.money\[player\.seat\] \* 1\.2\)/);

  // 1.4.200: 被動 percentages are rolled once per hand but applyAbilityMoney
  // indexes them by seat, so settlement must pass four-seat arrays. The end
  // overlay must read the post-passive money, not the pure payout snapshot.
  assert.match(game, /catStreakPct: seats\.map\(\(\) => catStreakPct\)/);
  assert.match(game, /earnPct: seats\.map\(\(\) => earnPct\)/);
  assert.match(game, /losePct: seats\.map\(\(\) => losePct\)/);
  assert.match(game, /settled\.log\.rawAfter = \[\.\.\.settled\.log\.after\]/);
  assert.match(game, /settled\.log\.after = applied\.money/);
  assert.match(game, /changes: applied\.changes/);
  assert.match(game, /招財貓胡牌收益 \+/);
  assert.match(game, /招財貓連勝 \+/);
  assert.match(game, /玄武輸錢減免 /);
  assert.match(game, /function abilityPercentNote\(log, seat, delta\)/);
  assert.match(game, /const percentNote = abilityPercentNote\(log, seat, delta\)/);
  assert.match(game, /招財貓 \+\$\{Math\.round\(earn \* 100\)\}%/);
  assert.match(game, /玄武 -\$\{Math\.round\(lose \* 100\)\}%/);
  assert.doesNotMatch(game, /已夠番/);

  // 1.4.202: money passives must move money between seats, not mint it.
  const abilities = readFileSync('js/abilities.js', 'utf8');
  assert.match(abilities, /function distributeInteger\(amount, weights\)/);
  assert.match(abilities, /moneyTransfers/);
  assert.match(abilities, /payerExtraBySeat/);
  assert.match(abilities, /turtleSavedBySeat/);
  assert.match(game, /moneyTransfers: applied\.moneyTransfers/);
  assert.match(game, /對手多付/);
  assert.match(game, /對手少收/);
  assert.match(game, /朱雀下一次胡牌 ×2/);
  assert.match(game, /parts\.push\('朱雀 ×2'\)/);
  assert.match(game, /id === 'bee' \? '蜜蜂' : id === 'panda-raft' \? '熊貓' : null/);
  assert.match(game, /\{ id: passiveName, name: passiveName, fan: bonus \}/);

  // 1.4.147: squid ink must initialise as an object (strict mode throws on
  // property writes to a number), and the broadcast must carry the opponents'
  // ink deadlines rather than checking the requester's own (never-set) value.
  assert.match(game, /inkUntil: \{\}/);
  assert.match(game, /frozenUntil: \{\}/);
  assert.match(game, /notice\.inkUntil = opponents\.map\(\(s\) => game\.inkUntil\[s\]\)/);

  // 1.4.148: guest abilities are arbitrated by the host so ink reaches all opponents.
  assert.match(game, /function requestAbility\(/);
  assert.match(game, /net\.sendToHost\(\{t:'ability'/);
  const applyAbility = game.slice(
    game.indexOf('function applyAbilityResult('),
    game.indexOf('function broadcastOrSend('),
  );
  assert.match(applyAbility, /startCooldown\(/);
  assert.match(applyAbility, /renderAbilityButtons\(\)/);

  // 1.4.157: chip-style skill button, no multi restart, money revert on restart, bankruptcy end.
  assert.match(game, /ability-btn chip/);
  assert.match(game, /restart\.hidden = game\.mode === 'multi'/);
  assert.match(game, /soloMoneySnapshot[^\n]*/);
  assert.match(game, /破產/);
  assert.match(game, /stealBankrupt/);

  // 1.4.158: ID(角色) format with ASCII brackets, rectangle chip, CD countdown.
  assert.match(game, /\$\{scoreSeatName\(casterSeat\)\}\(\$\{who\}\)對你潑墨/);
  assert.match(game, /\$\{scoreSeatName\(victimSeat\)\}資金為0或以下/);
  // 1.4.159: updated character art, turtle rename, clickable skill button, iOS pointer fix.
  assert.match(game, /name: '玄武'/);
  // 1.4.162: penguin art + wildcard refreshed with new sparrow design.
  assert.match(game, /wildcard\.png\?v=1\.4\.253/);
  assert.match(game, /ink-splash\.png\?v=1\.4\.253/);
  // 1.4.161: new dragon design + new favicon/menu cat.
  assert.match(html, /rel="icon" href="assets\/icons\/cat-fishing-boat\.png"/);
  assert.match(html, /src="assets\/icons\/cat-fishing-boat\.png" alt="招財貓"/);
  assert.doesNotMatch(html, /maneki-neko-gemini\.png/);
  assert.match(game, /function updateAbilityCountdown\(/);
  assert.match(game, /updateAbilityCountdown\(\); \/\/ refresh cooldown countdown/);
  const abilityCss159 = readFileSync('css/style.css', 'utf8');
  assert.match(abilityCss159, /\.ability-buttons \{[^}]*pointer-events: none/);
  assert.match(abilityCss159, /\.ability-btn \{[^}]*pointer-events: auto/);
  // 玩法說明: pinned close button and updated source notes.
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(css, /#helpPanel \.modal-head \{[^}]*position: sticky/);
  assert.match(css, /#helpPanel \.modal-head \{[^}]*top: 0/);
  assert.doesNotMatch(html, /標示「自訂牌型」者為本遊戲保留的變體/);
  assert.doesNotMatch(html, /範例牌型由規則引擎產生並經測試驗證/);
  assert.match(html, /標準牌型番數以香港麻雀協會《香港麻雀總例》為準；標示「自訂牌型」者為本遊戲增加的變體，皆為一此沒有收錄香港麻雀協會《香港麻雀總例》的特殊牌型。由房主設定使用與否。/);
  const rulesSrc = readFileSync('js/rules.js', 'utf8');
  assert.doesNotMatch(rulesSrc, /香港麻雀協會《香港麻雀總例》沒有此番種/);

  // Host-only 自訂牌型 toggle and engine threading.
  assert.match(html, /id="customPatternsToggle"/);
  const switchSlice = html.slice(
    html.indexOf('id="customPatternsToggle"') - 120,
    html.indexOf('id="customPatternsToggle"') + 160,
  );
  assert.match(switchSlice, /switch-field/);
  assert.match(switchSlice, /class="switch"/);
  assert.match(html, /id="roomStartingMoney"[^>]*value="188"/);
  assert.match(html, /id="roomStartingMoneyText"[^>]*value="188"/);
  assert.match(game, /const DEFAULT_STARTING_MONEY = 188;/);
  assert.match(game, /customPatternsToggle: el\('customPatternsToggle'\)/);
  const setup = game.slice(
    game.indexOf('function normalizeMatchSetup('),
    game.indexOf('function formatMoney('),
  );
  assert.match(setup, /customPatterns: source\.customPatterns === true/);
  const clone = game.slice(
    game.indexOf('function cloneMatch('),
    game.indexOf('function adoptMatch('),
  );
  assert.match(clone, /customPatterns: match\.customPatterns === true/);
  const helper = game.slice(
    game.indexOf('function customPatternsEnabled('),
    game.indexOf('function seatWinContext('),
  );
  assert.match(helper, /game\.match\?\.customPatterns \?\? game\.matchSetup\?\.customPatterns \?\? false/);
  const seatCtx = game.slice(
    game.indexOf('function seatWinContext('),
    game.indexOf('function kongStateFor('),
  );
  assert.match(seatCtx, /customPatterns: customPatternsEnabled\(\)/);
  const winCtx = game.slice(
    game.indexOf('function winContext('),
    game.indexOf('function openingWinContext('),
  );
  assert.match(winCtx, /customPatterns: customPatternsEnabled\(\)/);
  const current = game.slice(
    game.indexOf('function currentRoomMatchSetup('),
    game.indexOf('function updateRoomSettings('),
  );
  assert.match(current, /customPatterns: ui\.customPatternsToggle\?\.checked \?\? false/);
  assert.match(game, /ui\.customPatternsToggle\.checked = Boolean\(setup\.customPatterns\)/);
  assert.match(game, /ui\.customPatternsToggle\.disabled = !isHost/);
  assert.match(game, /ui\.customPatternsToggle\?\.addEventListener\('change', updateRoomSettings\)/);
  const aiWin = game.slice(
    game.indexOf('function commitAiWin('),
    game.indexOf('function commitWin('),
  );
  assert.match(aiWin, /game\.claimPriorities\.clear\(\)/);
  assert.match(aiWin, /game\.pendingKongs\.clear\(\)/);
  const table = game.slice(
    game.indexOf('function buildPatternTable('),
    game.indexOf('const PATTERN_ROWS'),
  );
  assert.match(table, /sortPatternRows\(\[\.\.\.PATTERN_ROWS, \.\.\.FLOWER_PATTERN_TABLE\]\)/);
  assert.doesNotMatch(table, /category !== '自訂牌型'/);

  // 1.4.113: no grace-block without a real 十三么 candidate, round line,
  // refocused HUD and 本局信息 panel.
  const priority = game.slice(
    game.indexOf('function priorityPending('),
    game.indexOf('function releaseClaimPriority('),
  );
  assert.match(priority, /state\.graceUntil > Date\.now\(\) && state\.candidates\.size > 0/);
  const round = game.slice(
    game.indexOf('function roundInfoText('),
    game.indexOf('function seatZeroWind('),
  );
  assert.match(round, /門風 \$\{/);
  assert.doesNotMatch(round, /圈/);
  assert.doesNotMatch(html, /id="seatWind"/);
  assert.doesNotMatch(html, /id="minFanCount"/);
  assert.match(html, /id="scoreBtn"[^>]*>本局信息<\/button>/);
  assert.match(html, /各家\(副露\)/);
  assert.match(html, /id="scoreMatchInfo"/);
  for (const label of ['圈子數', '起糊', '上限番數', '自訂牌型', '金額倍數', '每局時間']) {
    assert.match(html, new RegExp(label));
  }
  assert.match(game, /scoreMatchInfo: el\('scoreMatchInfo'\)/);

  // 1.4.114: kong rob window only when an opponent can actually rob, and the
  // 本局信息 panel keeps only the info row + a plain 計分 heading.
  assert.match(game, /function canRobKong\(/);
  const kong = game.slice(
    game.indexOf('function beginKongOpportunity('),
    game.indexOf('function finishKongOpportunity('),
  );
  assert.match(kong, /if \(!robPossible\) return;/);
  const kongBroadcast = game.slice(
    game.indexOf('function declareKong('),
    game.indexOf('function makeKongMeld('),
  );
  assert.match(kongBroadcast, /robPossible:/);
  const meldHandler = game.slice(
    game.indexOf("net.on('meld'"),
    game.indexOf("net.on('win'"),
  );
  assert.match(meldHandler, /robPossible: msg\.robPossible/);
  const scoreInfo = game.slice(
    game.indexOf('if (ui.scoreRoundInfo) {'),
    game.indexOf('renderStandings(ui.scoreStandings)'),
  );
  assert.doesNotMatch(scoreInfo, /roundInfoText\(\)/);
  assert.doesNotMatch(scoreInfo, /金額倍數/);
  assert.doesNotMatch(scoreInfo, /起糊/);
  assert.match(html, /id="roomHelpBtn"[^>]*>玩法說明<\/button>/);
  const roomBtnCss = readFileSync('css/style.css', 'utf8');
  assert.match(roomBtnCss, /#roomEmojiBtn, #roomHelpBtn \{/);
  assert.match(game, /roomHelpBtn: el\('roomHelpBtn'\)/);
  assert.match(game, /ui\.roomHelpBtn\?\.addEventListener\('click'/);
  assert.match(game, /switchHelpTab\('rules'\); renderHelpCharacters\(\); renderHelpItems\(\); openModal\('helpPanel'\)/);
  assert.match(readFileSync('css/style.css', 'utf8'), /\.score-round-info \{[^}]*color: #555/);
  assert.match(html, /<h3>計分<\/h3>/);
  const css114 = readFileSync('css/style.css', 'utf8');
  assert.match(css114, /\.score-match-info \{[^}]*color: #000/);

  // 1.4.117: AI-generated lucky cat as favicon and menu mascot, no incense.
  assert.match(html, /rel="icon" href="assets\/icons\/cat-fishing-boat\.png"/);
  assert.match(html, /class="lucky-cat"/);
  assert.match(html, /src="assets\/icons\/cat-fishing-boat\.png"/);
  assert.doesNotMatch(html, /id="incense"/);
  const css117 = readFileSync('css/style.css', 'utf8');
  assert.match(css117, /@keyframes lucky-cat-wave/);
  assert.match(css117, /\.lucky-cat img/);
  assert.match(css117, /#8c1d1d/);

  // 1.4.118: clearer lucky cat asset and cat on the LEFT of the menu title.
  const titleRow = html.slice(
    html.indexOf('class="menu-title-row"'),
    html.indexOf('</div>', html.indexOf('class="menu-title-row"')),
  );
  assert.ok(titleRow.indexOf('class="lucky-cat"') < titleRow.indexOf('class="menu-title"'));

  // 1.4.119: one cat-on-boat + rod image prototype; boat drift affects hook base.
  assert.match(html, /id="helpBtn"/);
  const boatCode = game.slice(
    game.indexOf('function boatOffset('),
    game.indexOf('function hookPositionFor('),
  );
  assert.match(boatCode, /motionPhase\(\)/);
  assert.match(boatCode, /Math\.sin/);
  const hook = game.slice(
    game.indexOf('function hookPositionFor('),
    game.indexOf('function hookPosition('),
  );
  assert.match(hook, /hookStartFor\(angle, seat\)/);
  assert.match(hook, /Math\.max\(WATER_TOP,/);
  assert.match(game, /catBoatImage/);
  assert.match(game, /rodImage/);
  assert.match(game, /assets\/icons\/cat-on-boat\.png/);
  assert.match(game, /assets\/icons\/fishing-rod\.png/);
  assert.doesNotMatch(html, /id="incense"/);

  // 1.4.120: faster full-width boat drift resting on the waterline.
  const boatFn = game.slice(
    game.indexOf('function boatOffset('),
    game.indexOf('function hookPositionFor('),
  );
  assert.match(boatFn, /motionPhase\(\) \/ 2/);
  assert.match(boatFn, /view\.width \* 0\.42/);
  // 1.4.139: opponents are full transparent cat-on-boats, not small background icons.
  const ghostFn139 = game.slice(
    game.indexOf('function drawGhostRod('),
    game.indexOf('function renderGhostRods('),
  );
  assert.match(ghostFn139, /ghostCharacter = characterFor\(/);
  assert.match(ghostFn139, /rodImage/);
  assert.match(ghostFn139, /globalAlpha = 0\.3/);
  assert.match(ghostFn139, /boatOffset\(seat\)/);
  const drawFn139 = game.slice(
    game.indexOf('function draw(dt)'),
    game.indexOf('function gameLoop('),
  );
  assert.doesNotMatch(drawFn139, /drawPlayerAvatars\(\)/);

  // 1.4.121: rod handle anchored at the cat on the waterline, not sky-top.
  const rodDraw = game.slice(game.indexOf('function drawRod('), game.indexOf('function draw('));
  assert.match(rodDraw, /WATER_TOP/);
  assert.match(rodDraw, /visTipX/);
  assert.match(rodDraw, /Math\.PI \+ 0\.62/);

  // 1.4.122: fishing line attaches to the actual rendered rod tip.
  // 1.4.128: while waiting to cast, the line/hook preview swings with the rod.
  const rodDraw128 = game.slice(
    game.indexOf('function drawRod('),
    game.indexOf('function draw(dt)'),
  );
  // 1.4.242: the aim preview length was replaced by a constant string length.
  assert.doesNotMatch(game, /aimPreviewLen|AIM_PREVIEW_LEN/);
  assert.doesNotMatch(rodDraw128, /previewLen/);
  // 1.4.138: ease the aim-preview length so the hook never teleports from the tip.
  assert.match(game, /hookAim: 0/);
  // 1.4.133: line attaches to the rod tip; hook swings with the rod to aim.
  // 1.4.134: string+hook pendulum on their own clock, attached to the rod tip.
  assert.match(game, /motionSpeedFactor\(\)/);
  assert.match(game, /function motionPhase\(\)/);
  assert.match(game, /MOTION_RAMP_SECONDS = 60/);
  assert.match(game, /const theta = \(game\.aimClock \?\? 0\) \/ AIM_SWING_PERIOD_DIV;/);
  assert.doesNotMatch(game, /seconds \/ 1\.2 \* motionSpeedFactor/);
  // 1.4.238: the aim preview uses the same hookPositionFor() geometry as the cast.
  // 1.4.242: drawRod draws the hook exactly where gameplay puts it.
  assert.match(rodDraw128, /const hookX = gameHookX;/);
  // 1.4.196: the string and the hook are ONE object. drawRod hands the visible
  // rod tip and the live hook point to a single path helper instead of stroking
  // a line and pasting a separate 🪝 glyph on the end.
  assert.match(rodDraw128, /drawLineAndHook\(visTipX, visTipY, hookX, hookY\)/);
  assert.doesNotMatch(rodDraw128, /🪝/);

  // 1.4.145: rod handle shifted toward the bottom-right of the character.
  assert.match(game, /ROD_GRIP_DX = /);
  assert.match(game, /ROD_GRIP_DY = /);
  assert.match(rodDraw128, /gripX = baseX \+ ROD_GRIP_DX/);
  assert.match(rodDraw128, /gripY = handleY \+ ROD_GRIP_DY/);
  assert.match(rodDraw128, /ctx\.translate\(gripX, gripY\)/);
  const ghostFn145 = game.slice(
    game.indexOf('function drawGhostRod('),
    game.indexOf('function renderGhostRods('),
  );
  assert.match(ghostFn145, /gripX = baseX \+ ROD_GRIP_DX/);
  assert.match(ghostFn145, /ctx\.translate\(gripX, gripY\)/);

  // 1.4.136: rod held still on the right; only line+hook swing from its tip.
  const rodDraw136 = game.slice(
    game.indexOf('function drawRod('),
    game.indexOf('function draw(dt)'),
  );
  assert.match(game, /ROD_HOLD_ANGLE = /);
  assert.match(rodDraw136, /ROD_HOLD_ANGLE/);
  // 1.4.137: rod held higher; cast launches along the visible aim direction.
  assert.match(game, /ROD_HOLD_ANGLE = \(60 \* Math\.PI\) \/ 180/);
  assert.match(game, /function aimPendulum\(/);
  assert.doesNotMatch(rodDraw136, /game\.rodAngle/);
  const castFn137 = game.slice(
    game.indexOf('function startCast('),
    game.indexOf('function startCast(') + 1200,
  );
  assert.match(castFn137, /game\.rodAngle = aimPendulum\(\);/);
  // 1.4.131 → 1.4.196: the hook is no longer a rotated glyph; the shared
  // line+hook path aligns itself with the line direction (Math.atan2(dy, dx))
  // so the hook can never sit at a different angle from the string.
  const lineHookFn = game.slice(
    game.indexOf('function drawLineAndHook('),
    game.indexOf('function drawGhostRod('),
  );
  assert.match(lineHookFn, /Math\.atan2\(dy, dx\)/);
  assert.match(lineHookFn, /ctx\.translate\(hookX, hookY\)/);
  assert.match(lineHookFn, /ctx\.rotate\(angle - Math\.PI \/ 2\)/);
  assert.match(lineHookFn, /ctx\.moveTo\(0, Math\.min\(-len, HOOK_EYE_Y\)\)/);
  assert.match(lineHookFn, /ctx\.arc\(/);
  // 1.4.197: the hook is dressed like real tackle — brass eyelet ring, red
  // snell wrap, steel sheen + rim light, barbed point — so it stops reading as
  // a plain curl of the string. The line still ends at that same eye.
  const hookBodyFn = game.slice(
    game.indexOf('function hookBodyPath('),
    game.indexOf('function drawLineAndHook('),
  );
  assert.match(hookBodyFn, /ctx\.arc\(HOOK_BEND_R, HOOK_BEND_Y/);
  assert.match(hookBodyFn, /quadraticCurveTo\(/);
  assert.match(game, /const HOOK_EYE_R = /);
  assert.match(lineHookFn, /ctx\.arc\(0, HOOK_EYE_Y, HOOK_EYE_R, 0, Math\.PI \* 2\)/);
  assert.match(lineHookFn, /#e8c06a/);   // brass eyelet
  assert.match(lineHookFn, /#c0392b/);   // red snell wrap
  assert.match(lineHookFn, /createLinearGradient\(/); // steel sheen
  assert.match(lineHookFn, /ctx\.rect\(-4\.8, wrapTop, 9\.6, 6\.4\)/);
  assert.match(lineHookFn, /HOOK_POINT_X - 6\.5, HOOK_POINT_Y \+ 5\.5/); // barb
  assert.doesNotMatch(lineHookFn, /fillText/);
  // 1.4.142: all characters share one waterline level; room UI simplified.
  assert.doesNotMatch(game, /WATER_TOP \* 0\.55/);
  assert.doesNotMatch(html, /id="roomAvatars"/);
  assert.doesNotMatch(game, /roomAvatars: el\(/);
  assert.doesNotMatch(html, /id="roomHookSpeed"/);
  assert.match(game, /HOOK_SPEED_FIXED = 1/);
  const roomFn142 = game.slice(
    game.indexOf('function renderRoom('),
    game.indexOf('function copyRoomLink('),
  );
  assert.match(roomFn142, /button\.style\.background = AVATAR_COLORS\[/);
  assert.match(roomFn142, /Empty seats have no character icon/);
  const boatFn142 = game.slice(
    game.indexOf('function boatOffset('),
    game.indexOf('function hookPositionFor('),
  );
  assert.match(boatFn142, /motionPhase\(\)/);
  const rules142 = readFileSync('js/rules.js', 'utf8');
  assert.match(rules142, /萬眾一心/);
  assert.doesNotMatch(rules142, /一心一意/);

  // 1.4.140: twelve selectable characters; flyers live above the waterline.
  assert.match(game, /const CHARACTERS = \[/);
  assert.match(game, /assets\/characters\/\$\{def\.id\}\.png/);
  for (const id of ['bee', 'cat-boat', 'dragon', 'giraffe-boat', 'monkey-boat',
    'panda-raft', 'penguin-iceberg', 'phoenix', 'pig-boat', 'sparrow', 'squid', 'turtle']) {
    assert.ok(game.includes(`id: '${id}'`), `missing character ${id}`);
  }
  assert.match(game, /kind: 'fly'/);
  // 1.4.166: character art has its own cachebust, so replacing a PNG actually
  // reaches players whose browser still holds the old file (pin asserted with
  // the 1.4.171 turtle check above).
  assert.doesNotMatch(game, /assets\/characters\/[^\n]*\?v=1\.4\.140/);
  // 1.4.141: no ambient sky animals, and multiplayer start carries characters.
  assert.doesNotMatch(game, /function drawSkyFlyers\(/);
  assert.doesNotMatch(game, /drawSkyFlyers\(\);/);
  assert.match(game, /character: player\.character/);
  assert.match(game, /kind: 'boat'/);
  assert.match(game, /function characterFor\(/);
  assert.match(game, /function setPlayerCharacter\(/);
  assert.match(html, /id="roomCharacters"/);
  assert.match(game, /roomCharacters: el\('roomCharacters'\)/);
  const roomFn140 = game.slice(
    game.indexOf('function renderRoom('),
    game.indexOf('function copyRoomLink('),
  );
  assert.match(roomFn140, /room-player-character/);
  assert.match(roomFn140, /characterDef\(/);
  assert.match(ghostFn139, /ghostCharacter = characterFor\(/);



  const rodDraw122 = game.slice(
    game.indexOf('function drawRod('),
    game.indexOf('function draw(dt)'),
  );
  assert.match(rodDraw122, /lx = \(1180 - 323\) \* s/);
  assert.match(rodDraw122, /ly = \(54 - 727\) \* s/);
  assert.match(rodDraw122, /Math\.cos\(theta\) - ly \* Math\.sin\(theta\)/);

  // 1.4.123: visual line is ~80% of rod length and nearly perpendicular.
  const rodDraw123 = game.slice(
    game.indexOf('function drawRod('),
    game.indexOf('function draw(dt)'),
  );
  // 1.4.126 → 1.4.196: one hook — the drawn line and the catch point are the
  // same, and both live in the single line+hook path.
  assert.match(rodDraw123, /drawLineAndHook\(visTipX, visTipY, hookX, hookY\)/);
  assert.doesNotMatch(rodDraw123, /fillText\('🪝', 0, 0\)/);
  assert.doesNotMatch(rodDraw123, /visHookX/);
  assert.doesNotMatch(rodDraw123, /hitVisualEdge/);

  // 1.4.125: hook reverses at the sea floor / side edge instead of going off-screen.
  const maxLenFn = game.slice(
    game.indexOf('function maxHookLength('),
    game.indexOf('function swingLimit('),
  );
  assert.match(maxLenFn, /hookStartFor\(angle, seat\)/);
  const loopCast = game.slice(
    game.indexOf('function gameLoop('),
    game.indexOf('function broadcastSeaSnapshot('),
  );
  assert.match(loopCast, /hook\.hookY >= WORLD_H - TILE_H \/ 2/);
  assert.doesNotMatch(loopCast, /hitVisualEdge/);
  // 1.4.127: the hook can travel closer to the left/right screen edges.
  const hookFn = game.slice(
    game.indexOf('function hookPositionFor('),
    game.indexOf('function hookPosition()'),
  );
  assert.match(maxLenFn, /HOOK_EDGE_MARGIN/);
  assert.match(hookFn, /HOOK_EDGE_MARGIN/);
  assert.match(loopCast, /hook\.hookX <= HOOK_EDGE_MARGIN/);
  assert.doesNotMatch(hookFn, /Math\.max\(TILE_W \/ 2,/);


  // 1.4.143: slower motion, character PNG icons in score/副露, one-row menu tiles.
  assert.match(game, /return 1 \+ ramp \* 0\.5;/);
  assert.match(game, /meld-row-icon-img/);
  // 1.4.174: meld-row art now uses the shared character cachebust (was 1.4.145).
  assert.match(game, /assets\/characters\/\$\{meldCharacter\.id\}\.png\?v=\$\{CHARACTER_ASSET_VERSION\}/);
  assert.match(game, /score-seat-icon/);
  const css143 = readFileSync('css/style.css', 'utf8');
  assert.match(css143, /\.menu-tiles \{[^}]*flex-wrap: nowrap/);

  const restyle = readFileSync('scripts/restyle_tiles.py', 'utf8');
  assert.doesNotMatch(restyle, /add_shadow/);
  assert.doesNotMatch(restyle, /RECOLOUR_TOLERANCE/);
  assert.doesNotMatch(restyle, /FACE_TARGET/);
  const process = readFileSync('scripts/process_assets.py', 'utf8');
  assert.match(process, /120×181/);
});

test('1.4.180 座位與載入畫面', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const payout = readFileSync('js/payout.js', 'utf8');
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(game, /function orderedMeldTiles\(type, tiles, kings = \[\]\)/);
  assert.match(game, /function activeSeatIndices\(\)/);
  assert.match(game, /function removeGuestSeat\(player\)/);
  assert.match(game, /game\.match\?\.active \|\| game\.pendingMultiStart/);
  assert.match(game, /conn\.send\(\{ t: 'started' \}\)/);
  assert.match(game, /net\.on\('started'/);
  assert.match(game, /activeSeats: activeSeatIndices\(\)/);
  assert.match(payout, /function nextActiveDealer\(dealerSeat, seats\)/);
  assert.match(payout, /activeSeats = null/);
  assert.match(css, /#loading \{ background: #06384a; z-index: 100; \}/);
});

test('1.4.181~195 準備、按鈕與打牌聲', () => {
  const html = readFileSync('index.html', 'utf8');
  const game = readFileSync('js/game.js', 'utf8');
  const css = readFileSync('css/style.css', 'utf8');
  const audio = readFileSync('js/audio.js', 'utf8');
  const credits = readFileSync('CREDITS.md', 'utf8');
  assert.match(html, /roomReady/);
  assert.match(game, /readySeats: \[\]/);
  assert.match(game, /function toggleReady\(\)/);
  assert.match(game, /function allGuestsReady\(\)/);
  assert.match(game, /function roomReadinessText\(/);
  assert.match(game, /net\.on\('ready'/);
  assert.match(game, /t: 'readyState'/);
  assert.match(game, /仍有好友未準備/);
  assert.match(game, /ui\.roomStart\.disabled = !isHost \|\| \(isMultiHost && !allGuestsReady\(\)\)/);
  assert.match(css, /\.menu-actions button \{[^}]*background: #fff;/);
  assert.match(css, /\.menu-actions button:hover:not\(:disabled\),/);
  assert.match(css, /\.menu-actions button:focus-visible:not\(:disabled\) \{/);
  assert.match(css, /\.room-ready-badge/);
  assert.match(css, /\.emoji-grid/);
  assert.match(css, /\.emoji-chat-input/);
  assert.match(game, /function sendChat\(/);
  assert.match(game, /net\.on\('chat'/);
  assert.ok(html.indexOf('roomReady') < html.indexOf('roomHostControls'));
  assert.match(audio, /tile-slap\.wav\?v=1\.4\.253/);
  const slap = readFileSync('assets/audio/tile-slap.wav');
  assert.equal(slap.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.match(game, /function replaceGuestWithBot\(player\)/);
  assert.match(game, /function handleGuestLeave\(player\)/);
  assert.match(game, /player\.seat === game\.match\.dealerSeat/);
    assert.ok(game.indexOf('已複製 ✓') >= 0, 'copy link button cue');
  assert.ok(html.indexOf('以下由房主設定') >= 0, 'guest info text updated');
  const wav = readFileSync('assets/audio/tile-slap.wav');
  assert.equal(wav.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(wav.subarray(8, 12).toString('ascii'), 'WAVE');
});

test('1.4.235 未使用素材已移除、王牌徽章重做', () => {
  const tracked = execFileSync('git', ['ls-files', 'assets'], { encoding: 'utf8' }).split('\n');
  for (const gone of ['assets/audio/faster_mahjong_playing.m4a', 'assets/audio/mahjong_playing.m4a',
    'assets/audio/mahjong-tile-strike.mp3', 'assets/audio/mahjong-tile-thud.wav',
    'assets/icons/king-dragon.png', 'assets/icons/maneki-neko-gemini.png']) {
    assert.ok(!tracked.includes(gone), `${gone} should be removed`);
  }
  assert.ok(tracked.includes('assets/tiles/raw/king-badge.png'));
  assert.ok(readFileSync('scripts/make_king_badge.py', 'utf8').includes('HEAD_BOX'));
});

test('1.4.203 海底道具與選擇器接線', () => {
  const html = readFileSync('index.html', 'utf8');
  const game = readFileSync('js/game.js', 'utf8');
  const items = readFileSync('js/items.js', 'utf8');
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(items, /ITEM_SPAWN_CHANCE = FLOWER_CHANCE \/ 2/);
  assert.match(items, /'knot'.*'jade'.*'lai-see'.*'pocket'.*'compass'.*'ink'/s);
  assert.match(game, /const itemId = Math\.random\(\) < ITEM_DROP_CHANCE \? randomItemId\(\) : null/);
  assert.match(game, /function applyItemPickup\(/);
  assert.match(game, /function applyItemNotice\(/);
  assert.match(game, /function chooseCompassWind\(/);
  assert.match(game, /function chooseInkTile\(/);
  assert.match(game, /itemEarn: heldItems\.knot/);
  assert.match(game, /itemReduce: heldItems\.jade/);
  assert.match(game, /net\.on\('item'/);
  // 1.4.205 regression: artwork belongs in the draw path only. A canvas call
  // inside applyItemPickup() throws and kills gameLoop()'s rAF chain.
  const pickupStart = game.indexOf('function applyItemPickup(');
  const pickupEnd = game.indexOf('\nfunction closeItemPicker()', pickupStart);
  const pickupBody = game.slice(pickupStart, pickupEnd);
  assert.ok(pickupStart > 0 && pickupEnd > pickupStart, 'pickup handler located');
  assert.doesNotMatch(pickupBody, /context\.|drawImage\(|globalAlpha|translate\(|rotate\(/);
  assert.match(game, /item artwork is drawn only by drawItemToken\(\)/);
  // 1.4.214 regression: AI 羅盤／墨筆 must use the AI state (rod, hand), not
  // abilityStateFor() — state.rod / state.hand were undefined and froze the game.
  assert.doesNotMatch(pickupBody, /state\.rod|state\.hand|state\.caught/);
  assert.match(pickupBody, /ai\.rod\.phase = 'reeling'/);
  assert.match(pickupBody, /ai\.hand/);
  // 1.4.214: gameLoop() always re-arms rAF even if a frame throws.
  const loopGuard = game.slice(game.indexOf('function gameLoop('), game.indexOf('function gameStep('));
  assert.match(loopGuard, /try \{\s*gameStep\(timestamp\);/);
  assert.match(loopGuard, /\}\s*requestAnimationFrame\(gameLoop\);/);
  assert.match(html, /id="itemPicker"/);
  assert.match(html, /id="itemsHeld"/);
  assert.match(css, /\.item-picker-options\.item-picker-hand/);
  assert.equal((items.match(/image: 'assets\/items\/[^']+\.png'/g) || []).length, 6);
  for (const file of ['chinese-knot.png', 'jade.png', 'lai-see.png', 'hole-pocket.png', 'compass.png', 'ink-brush.png']) {
    assert.match(items, new RegExp('assets/items/' + file));
    assert.ok(statSync('assets/items/' + file).isFile(), file + ' exists');
  }
  assert.match(game, /loadItemImages/);
  assert.match(game, /itemImages/);
  const drawToken = game.slice(game.indexOf('function drawItemToken('), game.indexOf('function drawItemToken(') + 2500);
  assert.match(drawToken, /itemImages/);
});

test('1.4.206 道具顯示、企鵝冰凍、墨筆王牌與 HUD 展開', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const items = readFileSync('js/items.js', 'utf8');
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(game, /function heldItemIdsForSeat\(/);
  assert.match(game, /function createHeldItemChip\(/);
  assert.match(game, /meld-row-held/);
  assert.match(game, /const heldItems = heldItemIdsForSeat\(seat\)/);
  assert.match(game, /function convertInkTile\(/);
  assert.match(game, /const king = rollKingTile\(\)/);
  assert.match(game, /notice\.toKing = king/);
  assert.match(css, /height: auto;[\s\S]*?max-height: none;[\s\S]*?overflow: visible;/);
  assert.match(css, /\.meld-row-held/);
  assert.match(items, /export function laiSeeGain/);
  const gainStart = items.indexOf('export function laiSeeGain');
  const gainEnd = items.indexOf('\n}\n', gainStart) + 3;
  const gainBody = items.slice(gainStart, gainEnd);
  assert.ok(gainStart > 0 && gainEnd > gainStart, 'laiSeeGain body located');
  assert.doesNotMatch(gainBody, /-=|donor|shares|collected/);
});

test('1.4.207 招財貓連勝不疊加與道具效果分頁', () => {
  const html = readFileSync('index.html', 'utf8');
  const game = readFileSync('js/game.js', 'utf8');
  const abilities = readFileSync('js/abilities.js', 'utf8');
  const css = readFileSync('css/style.css', 'utf8');
  assert.match(html, /data-help-tab="items"/);
  assert.match(html, /id="helpTabItems"/);
  assert.match(html, /id="helpItemList"/);
  assert.match(game, /function renderHelpItems\(/);
  assert.match(game, /ITEM_IDS\.forEach\(\(id\) => \{/);
  assert.match(game, /renderHelpItems\(\);/);
  assert.match(css, /\.help-item-list/);
  assert.match(css, /\.help-item-img/);
  assert.match(abilities, /streak replaces the base/);
  assert.match(abilities, /const streakActive = Boolean\(catStreak\?\.\[seat\]\)/);
  assert.match(abilities, /catExtra = streakActive \? 0 : extra/);
  assert.match(abilities, /catStreakExtra = streakActive \? extra : 0/);
  assert.match(game, /let extraPaymentLines = 0/);
  assert.match(game, /對手再多付/);
});

test('1.4.230 莊家永遠是東，完局畫面莊字跟隨顯示的門風', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const zero = game.slice(game.indexOf('function seatZeroWind('), game.indexOf('/** Apply a host-chosen setup'));
  assert.doesNotMatch(zero, /windIndexFor/);
  // seatZeroWind body evaluated for every dealer seat: dealer's wind must be 東.
  const WINDS = ['E', 'S', 'W', 'N'];
  const body = zero.slice(zero.indexOf('{') + 1, zero.lastIndexOf('}'));
  const fn = new Function('match', 'WINDS', body);
  for (let d = 0; d < 4; d += 1) {
    const z = fn({ dealerSeat: d, handNumber: 5 }, WINDS);
    assert.equal(WINDS[(WINDS.indexOf(z) + d) % 4], 'E');
  }
  assert.match(game, /const dealer = seat === game\.match\?\.dealerSeat;/);
  const standings = game.slice(game.indexOf('function renderStandings('), game.indexOf('function renderStandings(') + 2500);
  assert.match(standings, /seatWindOf\(seat\) === 'E'/);
  assert.match(standings, /seat === dealerMarkSeat/);
});


test('1.4.236 資料來源只用中文、不提舊素材；選單 hover 不會白字白底', () => {
  const credits = readFileSync('CREDITS.md', 'utf8');
  assert.doesNotMatch(credits, /已移除|以往|FluffyStuff|Freesound|1\.4\.\d+ 起/);
  assert.match(credits, /AI 模型生成/);
  assert.match(credits, /## 規則來源[\s\S]*天胡的定義[\s\S]*## 牌面圖片/);
  assert.doesNotMatch(credits, /## 次要規則參考/);
  const html = readFileSync('index.html', 'utf8');
  const panel = html.slice(html.indexOf('id="creditsPanel"'), html.indexOf('</section>', html.indexOf('id="creditsPanel"')));
  // 1.4.238: drop the opening tag's own attributes (the slice starts inside it).
  const text = panel.slice(panel.indexOf('>') + 1).replace(/<[^>]+>/g, '').replace(/GitHub|CREDITS\.md|Noto Sans TC|SIL Open Font License 1\.1/g, '');
  assert.doesNotMatch(text, /[A-Za-z]{3,}/);
  const theme = readFileSync('css/theme.css', 'utf8');
  assert.match(theme, /#menuSettings:focus-visible:not\(:disabled\) \{[^}]*background: var\(--jade-btn\)/);
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /點擊一張牌\/道具來冰凍/);
  assert.match(game, /myId === 'penguin' && game\.freezeSelection/);
});

test('1.4.238 魚鈎收回後在停低位置繼續擺動，不會先停左邊再彈去右邊', () => {
  const game = readFileSync('js/game.js', 'utf8');
  // One origin for gameplay hook, aim preview and drawing: the visible rod tip.
  assert.match(game, /function rodTipFor\(seat = game\.seat\)/);
  const tipFn = game.slice(game.indexOf('function rodTipFor('), game.indexOf('function rodTipFor(') + 1200);
  assert.match(tipFn, /gripX = baseX \+ ROD_GRIP_DX/);
  assert.match(tipFn, /\(1180 - 323\) \* s/);
  assert.match(tipFn, /\(54 - 727\) \* s/);
  const hook = game.slice(game.indexOf('function hookPositionFor('), game.indexOf('function hookPosition()'));
  assert.match(hook, /hookStartFor\(angle, seat\)/);
  assert.doesNotMatch(hook, /Math\.sin\(angle\) \* ROD_LENGTH/);
  const maxLen = game.slice(game.indexOf('function maxHookLength('), game.indexOf('function swingLimit('));
  assert.doesNotMatch(maxLen, /ROD_BASE_Y/);
  const rodDraw = game.slice(game.indexOf('function drawRod('), game.indexOf('function draw(dt)'));
  assert.match(rodDraw, /const hookX = gameHookX;/);
  const cast = game.slice(game.indexOf('function startCast('), game.indexOf('function fishAuthority('));
  assert.match(cast, /game\.hookLen = 0;/);
});

test('1.4.239 瞄準由中間隨機方向開始、盡頭少停留、擺幅 ±85°', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const fn = game.slice(game.indexOf('function aimPendulum('), game.indexOf('function resetAimSwing('));
  assert.match(fn, /Math\.asin\(AIM_SWING_SHARPNESS \* Math\.sin\(theta\)\)/);
  assert.doesNotMatch(fn, /\* 1\.4;/);
  assert.match(game, /const AIM_SWING_AMPLITUDE = \(88 \* Math\.PI\) \/ 180;/);
  // 1.4.242: resumes from the current hook angle (≈ middle after a wait), random direction.
  assert.match(game, /game\.aimClock = \(Math\.random\(\) < 0\.5 \? phase : Math\.PI - phase\) \* AIM_SWING_PERIOD_DIV;/);
  const setStateFn = game.slice(game.indexOf('function setState('), game.indexOf('function setStatus('));
  assert.match(setStateFn, /next === S\.AWAIT_CAST && game\.state !== S\.AWAIT_CAST\) resetAimSwing\(\)/);
});

test('1.4.240 瞄準魚鈎喺兩邊盡頭唔停、長頸鹿測試用完整 AI state', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /const AIM_SWING_SHARPNESS = 0\.99;/);
  const hook = game.slice(game.indexOf('function hookPositionFor('), game.indexOf('function hookPosition()'));
  // 1.4.241 replaced the free-swing/sink blend; 1.4.242 hangs it from the tip.
  assert.match(hook, /startY \+ Math\.cos\(angle\) \* hookLen/);
  const peek = readFileSync('tests/browser-giraffe-peek.test.html', 'utf8');
  assert.doesNotMatch(peek, /aiStates\[1\] = \{ hand:/);
  assert.match(peek, /Object\.assign\(mf\.createAiState\(1\)/);
});

test('1.4.241 魚鈎以竿頭正下方水面為擺動中心，永不高過水面', () => {
  const game = readFileSync('js/game.js', 'utf8');
  // 1.4.242 replaced rodPivotFor with hookStartFor (constant string length).
  assert.doesNotMatch(game, /function rodPivotFor\(/);
  const hook = game.slice(game.indexOf('function hookPositionFor('), game.indexOf('function hookStartFor('));
  assert.match(hook, /Math\.max\(WATER_TOP, Math\.min\(/);
  assert.doesNotMatch(hook, /HOOK_SINK_LEN|rawY/);
  const maxLen = game.slice(game.indexOf('function maxHookLength('), game.indexOf('function swingLimit('));
  assert.match(maxLen, /WORLD_H - startY/);
});

test('1.4.242 魚絲擺動時長度固定，唔會中間長兩邊短', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /const AIM_STRING_LEN = 86;/);
  assert.match(game, /const HOOK_WATER_MARGIN = 0;/);
  const start = game.slice(game.indexOf('function hookStartFor('), game.indexOf('function hookPosition()'));
  assert.match(start, /tip\.tipX \+ Math\.sin\(swing\) \* AIM_STRING_LEN/);
  assert.match(start, /tip\.tipY \+ Math\.cos\(swing\) \* AIM_STRING_LEN/);
  assert.match(start, /WATER_TOP \+ HOOK_WATER_MARGIN - tip\.tipY/);
  assert.match(game, /hookPositionFor\(game\.hookAim \?\? game\.rodAngle, game\.hookLen, game\.seat\)/);
  assert.match(game, /game\.hookAim = \(game\.hookAim \?\? 0\) \* Math\.exp\(-HOOK_SETTLE_RATE \* dt\)/);
  const reset = game.slice(game.indexOf('function resetAimSwing('), game.indexOf('const MAX_FISH'));
  assert.match(reset, /game\.hookAim/);
  assert.doesNotMatch(reset, /aimPreviewLen/);
});

test('1.4.243 魚絲縮短到 80px', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.doesNotMatch(game, /const AIM_STRING_LEN = 135;/);
});

test('1.4.244 魚絲擺得闊啲、道具收回先生效', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /const AIM_STRING_LEN = 86;/);
  assert.match(game, /const HOOK_WATER_MARGIN = 0;/);
  const catchFn = game.slice(game.indexOf('function handleCatchRequest('), game.indexOf('function applyFishCaught('));
  assert.doesNotMatch(catchFn, /applyItemPickup\(/);
  assert.match(catchFn, /game\.reelingItems\.set\(msg\.seat, fish\.itemId\)/);
  const reel = game.slice(game.indexOf('function finishReel('), game.indexOf('function finishReel(') + 1500);
  assert.match(reel, /if \(fishAuthority\(\)\) applyItemPickup\(\{ seat: game\.seat, itemId \}\);/);
  assert.match(reel, /net\.sendToHost\(\{ t: 'itemReeled', seat: game\.seat, itemId \}\)/);
  const aiReel = game.slice(game.indexOf('function finishAiReel('), game.indexOf('function finishAiReel(') + 1200);
  assert.match(aiReel, /applyItemPickup\(\{ seat, itemId: caughtItem \}\)/);
  assert.match(game, /net\.on\('itemReeled'/);
});

test('1.4.245 擺動角度加大到 ±88°', () => {
  const game = readFileSync('js/game.js', 'utf8');
  assert.match(game, /const MAX_SWING_ANGLE = \(88 \* Math\.PI\) \/ 180;/);
  assert.match(game, /const AIM_SWING_AMPLITUDE = \(88 \* Math\.PI\) \/ 180;/);
  assert.doesNotMatch(game, /\(85 \* Math\.PI\) \/ 180/);
});

test('1.4.246 修正道具選擇／墨筆排序／魚鈎出界，魚絲 86px，偷看卡新設計', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const theme = readFileSync('css/theme.css', 'utf8');
  assert.match(game, /const AIM_STRING_LEN = 86;/);
  const step = game.slice(game.indexOf('function gameStep('), game.indexOf('function gameStep(') + 2600);
  assert.match(step, /game\.pendingItemPick && game\.state === S\.AWAIT_CAST && !modalOpen\(\)/);
  const ink = game.slice(game.indexOf('function chooseInkTile('), game.indexOf('function broadcastOrSend('));
  assert.match(ink, /sortHand\(\);/);
  const start = game.slice(game.indexOf('function hookStartFor('), game.indexOf('function hookPosition()'));
  assert.match(start, /view\.width - HOOK_EDGE_MARGIN - tip\.tipX/);
  assert.match(start, /swing = Math\.max\(-widest, Math\.min\(widest, swing\)\)/);
  const peek = game.slice(game.indexOf('function renderPeekPanel('), game.indexOf('function hidePeekPanel('));
  for (const cls of ['peek-avatar', 'peek-name', 'peek-wind', 'peek-progress', 'peek-hand', 'peek-melds']) {
    assert.match(peek, new RegExp(cls));
  }
  assert.match(peek, /data-peek-bar|peekBar/);
  assert.match(theme, /#peekPanel\.peek-panel \{/);
  assert.match(theme, /#giraffeTargetOptions \.skill-target-wind \{/);
});

test('1.4.247 昂坪360 纜車由昂坪站開出，唔再喺半空斷開', () => {
  const scenery = readFileSync('js/scenery.js', 'utf8');
  assert.match(scenery, /昂坪站/);
  assert.match(scenery, /const st = \{ x: bx \+ 40, w: 18, top: pl - 14, base: pl \+ 3 \};/);
  assert.match(scenery, /out\.cable = \[st\.x \+ st\.w, pl - 10, W \+ 20, top - 24\];/);
  assert.match(scenery, /extrude\(c, st\.x, st\.top, st\.w, st\.base/);
});

test('1.4.248 偷看卡可以收起，四個主動技能有發動動畫', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const theme = readFileSync('css/theme.css', 'utf8');
  const html = readFileSync('index.html', 'utf8');
  const peek = game.slice(game.indexOf('function renderPeekPanel('), game.indexOf('function hidePeekPanel('));
  assert.match(peek, /peek-toggle/);
  assert.match(peek, /peek-body/);
  assert.match(peek, /game\.peekCollapsedKey === peekFoldKey\(peek\)/);
  assert.match(game, /function togglePeekCollapsed\(/);
  assert.match(theme, /#peekPanel \.peek-toggle \{/);
  assert.match(theme, /#peekPanel \.peek-body\[hidden\] \{ display: none; \}/);
  assert.match(html, /id="castFx" class="cast-fx-layer" aria-hidden="true"/);
  assert.match(game, /function playCastFx\(seat, id, info = \{\}\)/);
  const resolve = game.slice(game.indexOf('function resolveAbility('), game.indexOf('function applyAbilityResult('));
  assert.match(resolve, /playCastFx\(seat, canonical,/);
  const apply = game.slice(game.indexOf('function applyAbilityResult('), game.indexOf('function applyAbilityResult(') + 400);
  assert.match(apply, /playCastFx\(msg\.seat, id,/);
  for (const id of ['squid', 'giraffe', 'monkey', 'penguin']) assert.match(theme, new RegExp(`\\.cast-${id} \\{`));
  assert.match(theme, /\.cast-fx-layer \{[^}]*pointer-events: none/);
});

test('1.4.249 每個角色有胡牌動畫，播完先顯示結算畫面', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const theme = readFileSync('css/theme.css', 'utf8');
  const html = readFileSync('index.html', 'utf8');
  assert.match(html, /id="winFx" class="win-fx-layer" aria-hidden="true"/);
  assert.match(game, /const WIN_FX_THEMES = \{/);
  for (const id of ['cat-boat', 'bee', 'dragon', 'giraffe-boat', 'monkey-boat', 'panda-raft',
    'penguin-iceberg', 'phoenix', 'pig-boat', 'sparrow', 'squid', 'turtle']) {
    assert.match(game, new RegExp(`'?${id}'?: \\{ slogan: `));
    assert.match(theme, new RegExp(`\\.win-${id} \\{ --c1: `));
  }
  const end = game.slice(game.indexOf('function showWinEnd('), game.indexOf('function commitWin('));
  assert.match(end, /holdOverlayForWinFx\(seat, result, log(, announce)?\)/);
  assert.ok(end.indexOf('showHandEndOverlay(') < end.indexOf('holdOverlayForWinFx('));
  assert.match(theme, /#overlay\.win-fx-hold \{ visibility: hidden; opacity: 0; \}/);
  assert.match(theme, /\.win-fx-layer\.active \{ pointer-events: auto;/);
});

test('1.4.250 胡牌動畫用新四字口號，每個角色按口號演出', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const theme = readFileSync('css/theme.css', 'utf8');
  const slogans = {
    'cat-boat': '招財進寶', bee: '蜂芒畢露', dragon: '龍顏大悅', 'giraffe-boat': '鹿路亨通',
    'monkey-boat': '齊天大勝', 'panda-raft': '熊霸天下', 'penguin-iceberg': '企定定贏', phoenix: '涅槃重生',
    'pig-boat': '豬事順利', sparrow: '雀躍萬分', squid: '粉墨登場', turtle: '財玄滾滾',
  };
  for (const [id, slogan] of Object.entries(slogans)) {
    assert.match(game, new RegExp(`'?${id}'?: \\{ slogan: '${slogan}'`));
  }
  assert.match(game, /squid: \{ slogan: '粉墨登場', bit: 'splat', motion: 'burst'/);
  assert.match(game, /turtle: \{ slogan: '財玄滾滾', bit: 'coin', motion: 'roll'/);
  assert.match(game, /set\('--yy', /);
  for (const kf of ['win-slash', 'win-firework', 'win-road', 'win-band', 'win-crown', 'win-podium',
    'win-rebirth', 'win-rainbow', 'win-hop', 'win-curtain-l', 'win-curtain-r', 'win-roll', 'win-roll-back']) {
    assert.match(theme, new RegExp(`@keyframes ${kf} \\{`));
  }
  assert.match(theme, /\.win-bit-splat::before \{/);
  assert.match(theme, /\.win-move-roll \{ animation-name: win-roll;/);
});

test('1.4.251 每個角色有即時合成嘅專屬胡牌音效', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const audio = readFileSync('js/audio.js', 'utf8');
  const sfx = readFileSync('js/win-sfx.js', 'utf8');
  assert.match(audio, /import \{ scheduleWinSfx, WIN_SFX_SECONDS \} from '\.\/win-sfx\.js\?v=1\.4\.253'/);
  assert.match(audio, /function winFanfare\(id, options = \{\}\) \{\n    stopWin\(\);\n    if \(!effectsEnabled \|\| masterVolume <= 0\) return false;/);
  for (const id of ['cat-boat', 'bee', 'dragon', 'giraffe-boat', 'monkey-boat', 'panda-raft',
    'penguin-iceberg', 'phoenix', 'pig-boat', 'sparrow', 'squid', 'turtle']) {
    assert.match(sfx, new RegExp(`\\n  '?${id}'?\\(k\\) \\{`));
  }
  assert.doesNotMatch(sfx, /new Audio\(|\.wav|\.mp3/);
  const fx = game.slice(game.indexOf('function playWinFx('), game.indexOf('function holdOverlayForWinFx('));
  assert.match(fx, /music\.winFanfare\?\.\(theme\.id, \{ selfDraw \}\)/);
  assert.match(fx, /music\.stopWin\?\.\(\)/);
});

test('1.4.252 廣東話胡牌語音等結算畫面出現先讀', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const end = game.slice(game.indexOf('function showWinEnd('), game.indexOf('function commitWin('));
  assert.match(end, /holdOverlayForWinFx\(seat, result, log, announce\)/);
  assert.ok(end.indexOf('holdOverlayForWinFx(seat, result, log, announce)') < end.lastIndexOf('announce();'));
  assert.doesNotMatch(end.replace(/const announce = \(\) => \{[\s\S]*?\n  \};/, ''), /speakWin\(/);
  const hold = game.slice(game.indexOf('function holdOverlayForWinFx('), game.indexOf('function holdOverlayForWinFx(') + 600);
  assert.match(hold, /if \(!ui\.overlay \|\| !ui\.winFx\) \{ onReveal\(\); return; \}/);
  assert.match(hold, /ui\.overlay\.classList\.add\('win-fx-reveal'\);\n    onReveal\(\);/);
});

test('1.4.253 胡牌語音唔再讀「胡牌」兩個字', () => {
  const game = readFileSync('js/game.js', 'utf8');
  const fn = game.slice(game.indexOf('function speakWin('), game.indexOf('function speakDraw('));
  assert.match(fn, /const text = `\$\{name\}，\$\{names\.join\('、'\) \|\| '雞糊'\}，共 /);
  assert.doesNotMatch(fn, /`胡牌，/);
});

console.log(`結果：${passed} 通過，${failed} 失敗`);
process.exitCode = failed ? 1 : 0;
