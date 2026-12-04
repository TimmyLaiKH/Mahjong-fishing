/*
 * Pure helpers for the twelve character abilities.
 *
 * Node-runnable, side-effect free: imports only rules.js and tiles.js, never
 * touches DOM, audio, timers or localStorage. The browser game orchestration
 * lives in game.js; this module only holds deterministic calculations so the
 * same inputs give the same output on every device.
 */

import { findWaits } from './rules.js';
import { TILE_IDS } from './tiles.js';

/** Wildcard tile id (a NEW runtime asset; not one of TILE_IDS). */
export const WILDCARD_ID = 'WILD';

/** id -> ability definition. CD values in seconds (host-authoritative). */
export const ABILITY_DEFS = Object.freeze({
  'cat-boat': { id: 'cat-boat', kind: 'passive', desc: '胡牌收益 +10~50%，連勝 2 場以上收益 +20~100%' },
  squid: { id: 'squid', kind: 'active', cdSeconds: 40, desc: '潑墨遮擋所有對手視野 5 秒' },
  giraffe: { id: 'giraffe', kind: 'active', cdSeconds: 20, desc: '偷看指定對手手牌' },
  sparrow: { id: 'sparrow', kind: 'passive', desc: '開局多一張百搭牌' },
  bee: { id: 'bee', kind: 'passive', desc: '每 2 張花 +1 番' },
  monkey: { id: 'monkey', kind: 'active', cdSeconds: 120, desc: '偷一個隨機對手 1/20 資金' },
  phoenix: { id: 'phoenix', kind: 'passive', desc: '破產時以$1 復活，之後下一次胡牌收益 ×2' },
  dragon: { id: 'dragon', kind: 'passive', desc: '每張出現的牌 1/20 機率成為王牌，青龍持有時 +1 番' },
  turtle: { id: 'turtle', kind: 'passive', desc: '開局資金 +20%，輸錢 -10~50%' },
  'panda-raft': { id: 'panda-raft', kind: 'passive', desc: '每 3 張索子 +1 番' },
  penguin: { id: 'penguin', kind: 'active', cdSeconds: 20, desc: '冰凍一張牌 8 秒，只有施術企鵝能鉤' },
  pig: { id: 'pig', kind: 'passive', desc: '每局結算後資金 +10% 利息' },
});

export function characterAbility(id) {
  return ABILITY_DEFS[id] ?? null;
}

/** Extra fan from Bee (flowers) / Panda (sou) — added to bonusFan before 起糊. */
export function bonusFanFor(characterId, { flowerCount = 0, souCount = 0 } = {}) {
  if (characterId === 'bee') return Math.floor(flowerCount / 2);
  if (characterId === 'panda-raft') return Math.floor(souCount / 3);
  return 0;
}

export function cooldownReady(cooldowns, id, now) {
  return (cooldowns?.[id] ?? 0) <= now;
}

/** Returns a NEW cooldown object (never mutates the argument). */
export function startCooldown(cooldowns, id, now) {
  const def = ABILITY_DEFS[id];
  const seconds = def?.cdSeconds ?? 0;
  // `now` and cooldowns are in SECONDS (game clock), not milliseconds.
  return { ...(cooldowns ?? {}), [id]: now + seconds };
}

/**
 * Apply money-modifying passives to a settled round. Pure.
 * Percentages (earnPct / losePct) are host-rolled 0..0.5 and passed in; this
 * function never generates randomness, so repeated calls with identical input
 * are identical — a hard requirement for multiplayer settlement idempotency.
 * `doublePending[seat]` is the 朱雀 flag for "next win payout ×2" after a revive.
 * `catStreak[seat]` is true when this win is 招財貓's 2nd+ consecutive win, and
 * `catStreakPct[seat]` is the host-rolled 0.20..1.00 bonus for that streak.
 */
export function applyAbilityMoney({
  before, settledMoney, characters, revived, doublePending, catStreak, catStreakPct, earnPct, losePct,
}) {
  const money = [];
  const changes = [];
  const nextRevived = [...(revived ?? [])];
  const nextDoublePending = [...(doublePending ?? [])];
  for (let seat = 0; seat < settledMoney.length; seat += 1) {
    const prior = before[seat];
    let delta = settledMoney[seat] - prior;
    const id = characters?.[seat];
    if (delta > 0 && id === 'cat-boat') {
      delta = Math.round(delta * (1 + (earnPct?.[seat] ?? 0)));
      // 連勝 from the second win onwards adds a random 20~100% bonus.
      if (catStreak?.[seat]) delta = Math.round(delta * (1 + (catStreakPct?.[seat] ?? 0)));
    }
    // 朱雀 spend the revive reward on the first winning round only.
    if (delta > 0 && id === 'phoenix' && nextDoublePending[seat]) {
      delta = Math.round(delta * 2);
      nextDoublePending[seat] = false;
    }
    if (delta < 0 && id === 'turtle') {
      delta = -Math.round(-delta * (1 - (losePct?.[seat] ?? 0)));
    }
    if (id === 'pig') {
      // Interest is credited after this round's win/loss, from the settled purse.
      delta += Math.round(settledMoney[seat] * 0.10);
    }
    if (id === 'phoenix' && prior + delta <= 0) {
      delta = 1 - prior;
      nextRevived[seat] = true;
      nextDoublePending[seat] = true;
    }
    const value = Math.floor(prior + delta);
    money.push(value);
    changes.push({ seat, delta: value - prior, character: id });
  }
  return { money, changes, revived: nextRevived, doublePending: nextDoublePending };
}

/**
 * Replace a wildcard in `concealed` with each of the 34 regular tiles and
 * return every substitute that leaves the hand 聽牌 (findWaits non-empty).
 * Runs ALL substitutes — never stops at the first, never reduces to one.
 */
export function wildcardWaitTiles(concealed, melds = [], context = {}) {
  const idx = concealed.indexOf(WILDCARD_ID);
  if (idx < 0) return [];
  const result = [];
  for (const tile of TILE_IDS) {
    const substituted = [...concealed];
    substituted[idx] = tile;
    if (findWaits(substituted, melds, context).length > 0 && !result.includes(tile)) {
      result.push(tile);
    }
  }
  return result;
}
