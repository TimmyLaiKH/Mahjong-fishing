/*
 * Random sea items for Mahjong-fishing.
 *
 * Node-runnable and side-effect free: this module owns the drop odds and the
 * deterministic math for the two money items. Random draws are injected as
 * callbacks so the browser can roll them on the host and tests can pin them.
 * All player-facing copy stays in Traditional Chinese.
 */
import { TILE_IDS, FLOWER_IDS } from './tiles.js';

export const ITEM_IDS = Object.freeze([
  'knot', 'jade', 'lai-see', 'pocket', 'compass', 'ink',
]);

// 1.4.204 item artwork lives in assets/items/; glyph/colour remain as fallback if an image fails to load.
export const ITEM_DEFS = Object.freeze({
  knot: {
    id: 'knot', name: '中國結', glyph: '結', colour: '#d9443f', image: 'assets/items/chinese-knot.png',
    desc: '本場下一次胡牌收益 +10%（只可持有 1 個）',
    descShort: '中國結 +10%',
  },
  jade: {
    id: 'jade', name: '玉珮', glyph: '玉', colour: '#42b8a4', image: 'assets/items/jade.png',
    desc: '本場下一次輸錢 -10%（只可持有 1 個）',
    descShort: '玉珮 -10%',
  },
  'lai-see': {
    id: 'lai-see', name: '利是', glyph: '利', colour: '#e0342c', image: 'assets/items/lai-see.png',
    desc: '即時獲得全場資金 1～10%',
    descShort: '利是 +1～10%',
  },
  pocket: {
    id: 'pocket', name: '破洞錢包', glyph: '窿', colour: '#6d5a9c', image: 'assets/items/hole-pocket.png',
    desc: '即時失去自己資金 1～10%（最少 $1，可破產）',
    descShort: '破洞錢包 -1～10%',
  },
  compass: {
    id: 'compass', name: '羅盤', glyph: '風', colour: '#c98b2d', image: 'assets/items/compass.png',
    desc: '選擇一張風牌，當作本次釣到的牌',
    descShort: '羅盤・選風牌',
  },
  ink: {
    id: 'ink', name: '墨筆', glyph: '墨', colour: '#354d8c', image: 'assets/items/ink-brush.png',
    desc: '選擇一張手牌，變成隨機非花牌',
    descShort: '墨筆・換牌',
  },
});

/** 中國結／玉珮 are fixed 10% effects; 利是／破洞錢包 roll 1–10%. */
export const ITEM_EARN_PCT = 0.10;
export const ITEM_REDUCE_PCT = 0.10;

/** Weighted tile pool: each of 34 tile kinds has weight 4 and each of 8 flowers weight 1. */
const FLOWER_CHANCE = FLOWER_IDS.length / (TILE_IDS.length * 4 + FLOWER_IDS.length);
/** Items are deliberately about half as likely as a flower: 1/36 instead of 1/18. */
export const ITEM_SPAWN_CHANCE = FLOWER_CHANCE / 2;
export const FLOWER_SPAWN_CHANCE = FLOWER_CHANCE;

export function randomItemId(rng = Math.random) {
  return ITEM_IDS[Math.floor(rng() * ITEM_IDS.length)];
}

/** Returns an item id at roughly half the flower spawn rate, otherwise null. */
export function rollItemDrop(rng = Math.random) {
  return rng() < ITEM_SPAWN_CHANCE ? randomItemId(rng) : null;
}

/** Integer percent in 1..10, used by 利是 and 破洞錢包. */
export function randomGoldPercent(rng = Math.random) {
  return 1 + Math.floor(rng() * 10);
}

/** A random ordinary tile. Flowers (and the runtime WILD token) are excluded. */
export function randomNonFlowerTile(rng = Math.random) {
  return TILE_IDS[Math.floor(rng() * TILE_IDS.length)];
}

const clampPercent = (pct) => Math.max(1, Math.min(10, Math.round(Number(pct) || 1)));

/**
 * 利是: the collector gains `pct` of the whole lobby's purse as a house credit.
 * Only the collector's balance changes. Other seats are never charged, reduced
 * or otherwise modified during pickup.
 */
export function laiSeeGain({ money, seat, pct, activeSeats = null }) {
  const source = Array.isArray(money) ? money.map((value) => Math.max(0, Math.floor(Number(value) || 0))) : [];
  const seats = Array.isArray(activeSeats) && activeSeats.length
    ? activeSeats.filter((value) => Number.isInteger(value) && value >= 0 && value < source.length)
    : source.map((_, index) => index);
  const active = seats.filter((value) => source[value] > 0);
  const total = active.reduce((sum, value) => sum + source[value], 0);
  const amount = Math.round((total * clampPercent(pct)) / 100);
  const next = [...source];
  if (seat >= 0 && seat < next.length) next[seat] += amount;
  return {
    money: next,
    amount,
    pct: clampPercent(pct),
    requested: amount,
    houseCredit: true,
  };
}

/**
 * 破洞錢包: lose `pct` of the collector's own purse, at least $1. Reaching
 * zero is allowed and the caller ends the match, just like a steal bankruptcy.
 */
export function pocketLoss({ money, seat, pct }) {
  const current = Math.max(0, Math.floor(Number(money?.[seat]) || 0));
  const percent = clampPercent(pct);
  const wanted = Math.max(1, Math.round((current * percent) / 100));
  const loss = Math.min(current, wanted);
  return {
    money: Math.max(0, current - loss),
    amount: loss,
    pct: percent,
    bankrupt: current - loss <= 0,
  };
}
