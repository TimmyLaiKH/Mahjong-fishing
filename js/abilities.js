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
  'cat-boat': { id: 'cat-boat', kind: 'passive', desc: '胡牌收益 +10~50%；連勝 2 場以上改計 +20~100%' },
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

/** Split a positive integer across positive weights so the shares add up exactly. */
function distributeInteger(amount, weights) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (!amount || !total) return weights.map(() => 0);
  const raw = weights.map((weight) => (amount * weight) / total);
  const shares = raw.map((value) => Math.floor(value));
  let left = amount - shares.reduce((sum, share) => sum + share, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction);
  for (let i = 0; left > 0 && order.length; i += 1, left -= 1) {
    shares[order[i % order.length].index] += 1;
  }
  return shares;
}

/**
 * Apply money-modifying passives to a settled round. Pure.
 *
 * 招財貓, its 連勝 bonus, and 朱雀's revive reward enlarge the winner's gain by
 * taking the extra from the actual payers; 玄武's減免 gives money back to the
 * loser by reducing what the winner receives. Both are zero-sum: no passive
 * mints or deletes a player's money. 小豬 interest and 朱雀 revival are house
 * credits and deliberately remain outside that conservation.
 *
 * Percentages are host-rolled and passed in; this function never generates
 * randomness, so repeated calls with identical input are identical — a hard
 * requirement for multiplayer settlement idempotency. `doublePending[seat]` is
 * the 朱雀 flag for "next win payout ×2" after a revive. `catStreak[seat]` is
 * true when this win is 招財貓's 2nd+ consecutive win, and `catStreakPct[seat]`
 * is the host-rolled 0.20..1.00 bonus for that streak. A streak replaces the
 * base `earnPct` bonus; the two never stack. The sea-item flags
 * `itemEarn`/`itemReduce` work the same way as cat/turtle: 中國結 adds +10% to
 * that seat's next win, 玉珮 cuts 10% from that seat's next loss, and both are
 * consumed by `nextItemEarn`/`nextItemReduce`.
 */
export function applyAbilityMoney({
  before, settledMoney, characters, revived, doublePending, catStreak, catStreakPct, earnPct, losePct,
  itemEarn, itemEarnPct, itemReduce, itemReducePct,
}) {
  const money = [];
  const changes = [];
  const nextRevived = [...(revived ?? [])];
  const nextDoublePending = [...(doublePending ?? [])];
  const seats = settledMoney.map((_, seat) => seat);
  const baseDeltas = seats.map((seat) => settledMoney[seat] - before[seat]);
  // A 朱雀 revival is a house rescue, not a payout: keep it out of transfers.
  const willRevive = seats.map((seat) => characters?.[seat] === 'phoenix'
    && before[seat] + baseDeltas[seat] <= 0);
  const payers = seats.filter((seat) => !willRevive[seat] && baseDeltas[seat] < 0);
  const receivers = seats.filter((seat) => !willRevive[seat] && baseDeltas[seat] > 0);
  const workDeltas = [...baseDeltas];
  const payerExtraBySeat = seats.map(() => 0);
  const turtleSavedBySeat = seats.map(() => 0);
  const winnerReductionBySeat = seats.map(() => 0);
  const itemEarnBySeat = seats.map(() => 0);
  const itemSavedBySeat = seats.map(() => 0);
  const moneyTransfers = {
    catExtra: 0, catStreakExtra: 0, phoenixDoubleExtra: 0,
    payerExtra: 0, turtleSaved: 0, winnerReduction: 0,
    itemEarnExtra: 0, itemSaved: 0,
    payerExtraBySeat, turtleSavedBySeat, winnerReductionBySeat,
    itemEarnBySeat, itemSavedBySeat,
  };

  // Winner-side amplification: the extra gain is collected from the payers.
  for (const seat of receivers) {
    const id = characters?.[seat];
    if (id === 'cat-boat' && baseDeltas[seat] > 0) {
      // 1.4.207: a streak replaces the base 10–50% earnings bonus. The 2nd+
      // consecutive win uses only the rolled 20–100% streak percentage, so the
      // two Cat bonuses never stack on the same win.
      const streakActive = Boolean(catStreak?.[seat]);
      const pct = Math.max(0, (streakActive ? catStreakPct?.[seat] : earnPct?.[seat]) ?? 0);
      const targetGain = Math.round(baseDeltas[seat] * (1 + pct));
      const extra = targetGain - baseDeltas[seat];
      if (extra > 0 && payers.length) {
        const shares = distributeInteger(extra, payers.map((payer) => -baseDeltas[payer]));
        payers.forEach((payer, index) => {
          workDeltas[payer] -= shares[index];
          payerExtraBySeat[payer] += shares[index];
        });
        moneyTransfers.catExtra = streakActive ? 0 : extra;
        moneyTransfers.catStreakExtra = streakActive ? extra : 0;
        moneyTransfers.payerExtra += extra;
        workDeltas[seat] = targetGain;
      } else {
        moneyTransfers.catExtra = 0;
        moneyTransfers.catStreakExtra = 0;
      }
    } else if (id === 'phoenix' && nextDoublePending[seat] && baseDeltas[seat] > 0) {
      const targetGain = Math.round(baseDeltas[seat] * 2);
      const extra = targetGain - baseDeltas[seat];
      if (extra > 0 && payers.length) {
        const shares = distributeInteger(extra, payers.map((payer) => -baseDeltas[payer]));
        payers.forEach((payer, index) => {
          workDeltas[payer] -= shares[index];
          payerExtraBySeat[payer] += shares[index];
        });
        moneyTransfers.phoenixDoubleExtra = extra;
        moneyTransfers.payerExtra += extra;
        workDeltas[seat] = targetGain;
        nextDoublePending[seat] = false;
      }
    }
    // 中國結: +10% on this seat's next win, collected from the actual payers.
    if (itemEarn?.[seat] && baseDeltas[seat] > 0) {
      const earn = Math.max(0, itemEarnPct?.[seat] ?? 0);
      if (earn > 0) {
        const currentGain = workDeltas[seat];
        const targetGain = Math.round(currentGain * (1 + earn));
        const extra = targetGain - currentGain;
        if (extra > 0 && payers.length) {
          const shares = distributeInteger(extra, payers.map((payer) => -baseDeltas[payer]));
          payers.forEach((payer, index) => {
            workDeltas[payer] -= shares[index];
            payerExtraBySeat[payer] += shares[index];
          });
          moneyTransfers.itemEarnExtra += extra;
          moneyTransfers.itemEarnBySeat[seat] += extra;
          moneyTransfers.payerExtra += extra;
          workDeltas[seat] = targetGain;
        }
      }
    }
  }

  // Payer-side relief: a 玄武 pays less, so the winner receives less.
  for (const seat of payers) {
    if (characters?.[seat] !== 'turtle') continue;
    const lose = Math.min(1, Math.max(0, losePct?.[seat] ?? 0));
    if (lose <= 0) continue;
    const currentLoss = -workDeltas[seat];
    if (currentLoss <= 0) continue;
    const targetLoss = Math.round(currentLoss * (1 - lose));
    const saved = currentLoss - targetLoss;
    if (saved <= 0 || !receivers.length) continue;
    const weights = receivers.map((receiver) => Math.max(0, workDeltas[receiver]));
    if (weights.every((weight) => weight === 0)) continue;
    const shares = distributeInteger(saved, weights);
    receivers.forEach((receiver, index) => {
      workDeltas[receiver] -= shares[index];
      winnerReductionBySeat[receiver] += shares[index];
    });
    workDeltas[seat] = -targetLoss;
    turtleSavedBySeat[seat] += saved;
    moneyTransfers.turtleSaved += saved;
    moneyTransfers.winnerReduction += saved;
  }

  // 玉珮: -10% on this seat's next loss, taken back from the winner's gain.
  for (const seat of payers) {
    if (!itemReduce?.[seat]) continue;
    const reduce = Math.min(1, Math.max(0, itemReducePct?.[seat] ?? 0));
    if (reduce <= 0) continue;
    const currentLoss = -workDeltas[seat];
    if (currentLoss <= 0) continue;
    const targetLoss = Math.round(currentLoss * (1 - reduce));
    const saved = currentLoss - targetLoss;
    if (saved <= 0 || !receivers.length) continue;
    const weights = receivers.map((receiver) => Math.max(0, workDeltas[receiver]));
    if (weights.every((weight) => weight === 0)) continue;
    const shares = distributeInteger(saved, weights);
    receivers.forEach((receiver, index) => {
      workDeltas[receiver] -= shares[index];
      winnerReductionBySeat[receiver] += shares[index];
    });
    workDeltas[seat] = -targetLoss;
    itemSavedBySeat[seat] += saved;
    moneyTransfers.itemSaved += saved;
    moneyTransfers.winnerReduction += saved;
  }

  for (const seat of seats) {
    const id = characters?.[seat];
    let delta = workDeltas[seat];
    if (willRevive[seat]) {
      delta = 1 - before[seat];
      nextRevived[seat] = true;
      nextDoublePending[seat] = true;
    } else if (id === 'pig') {
      // Interest is credited after this round's win/loss, from the settled purse.
      delta += Math.round(settledMoney[seat] * 0.10);
    }
    const value = Math.floor(before[seat] + delta);
    money.push(value);
    changes.push({ seat, delta: value - before[seat], character: id });
  }
  return {
    money, changes, revived: nextRevived, doublePending: nextDoublePending, moneyTransfers,
    nextItemEarn: seats.map((seat) => Boolean(itemEarn?.[seat]) && !receivers.includes(seat)),
    nextItemReduce: seats.map((seat) => Boolean(itemReduce?.[seat]) && !payers.includes(seat)),
  };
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
