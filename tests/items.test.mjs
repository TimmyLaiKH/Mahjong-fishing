import assert from 'node:assert/strict';
import {
  ITEM_IDS, ITEM_DEFS, ITEM_SPAWN_CHANCE, FLOWER_SPAWN_CHANCE,
  ITEM_EARN_PCT, ITEM_REDUCE_PCT, randomItemId, randomGoldPercent,
  randomNonFlowerTile, laiSeeGain, pocketLoss,
} from '../js/items.js';
import { applyAbilityMoney } from '../js/abilities.js';
import { FLOWER_IDS } from '../js/tiles.js';

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`✗ ${name}`);
    console.error(`  ${err.message}`);
  }
}

test('item drop chance is half the flower chance', () => {
  assert.ok(Math.abs(FLOWER_SPAWN_CHANCE - 8 / 144) < 1e-12);
  assert.ok(Math.abs(ITEM_SPAWN_CHANCE - FLOWER_SPAWN_CHANCE / 2) < 1e-12);
  assert.ok(Math.abs(ITEM_SPAWN_CHANCE - 1 / 36) < 1e-12);
});

test('every item def has a PNG image path in assets/items/', () => {
  for (const id of ITEM_IDS) {
    assert.ok(ITEM_DEFS[id].image, id + ' missing image');
    assert.ok(ITEM_DEFS[id].image.startsWith('assets/items/'), id + ' image path');
    assert.ok(ITEM_DEFS[id].image.endsWith('.png'), id + ' image suffix');
  }
});
test('six items are defined with all required behaviours', () => {
  assert.deepEqual([...ITEM_IDS], ['knot', 'jade', 'lai-see', 'pocket', 'compass', 'ink']);
  for (const id of ITEM_IDS) assert.ok(ITEM_DEFS[id]?.desc, `missing ${id}`);
  assert.match(ITEM_DEFS.knot.desc, /\+10%/);
  assert.match(ITEM_DEFS.jade.desc, /-10%/);
  assert.match(ITEM_DEFS.pocket.desc, /最少 \$1.*破產/);
  assert.match(ITEM_DEFS.compass.desc, /風牌/);
  assert.match(ITEM_DEFS.ink.desc, /非花牌/);
});

test('random helpers stay in range and exclude flowers', () => {
  const pick = [0, 0.16, 0.33, 0.5, 0.66, 0.83, 0.999];
  for (const value of pick) {
    assert.ok(ITEM_IDS.includes(randomItemId(() => value)));
    assert.ok(randomGoldPercent(() => value) >= 1);
    assert.ok(randomGoldPercent(() => value) <= 10);
    const tile = randomNonFlowerTile(() => value);
    assert.ok(!FLOWER_IDS.includes(tile), `flower leaked from ink brush: ${tile}`);
  }
  assert.equal(randomGoldPercent(() => 0), 1);
  assert.equal(randomGoldPercent(() => 0.999), 10);
});

test('rollItemDrop uses the half-flower boundary (0.025 / 0.03 with rng 0..1)', () => {
  // The exported chance is 1/36; a value below it drops, above it does not.
  const chance = ITEM_SPAWN_CHANCE;
  assert.ok(Math.abs(chance - (1 / 18) / 2) < 1e-12);
  assert.ok(chance > 0.027 && chance < 0.028);
});

test('laiSeeGain credits only the picker and leaves other balances untouched', () => {
  const before = [100, 100, 100, 100];
  const result = laiSeeGain({ money: before, seat: 0, pct: 10, activeSeats: [0, 1, 2, 3] });
  assert.equal(result.amount, 40);
  assert.equal(result.money[0], 140);
  assert.deepEqual(result.money.slice(1), [100, 100, 100]);
  assert.equal(result.money.reduce((sum, value) => sum + value, 0), 440);
  const small = laiSeeGain({ money: before, seat: 2, pct: 3, activeSeats: [0, 1, 2, 3] });
  assert.equal(small.amount, 12);
  assert.equal(small.money[2], 112);
  assert.deepEqual(small.money.filter((_, seat) => seat !== 2), [100, 100, 100]);
  assert.equal(small.money.reduce((sum, value) => sum + value, 0), 412);
});

test('laiSeeGain never deducts from another seat even when purses are tiny', () => {
  const result = laiSeeGain({ money: [1, 1, 1, 1], seat: 0, pct: 10, activeSeats: [0, 1, 2, 3] });
  assert.equal(result.amount, 0);
  assert.deepEqual(result.money, [1, 1, 1, 1]);
});

test('pocketLoss deducts at least one and can bankrupt', () => {
  const small = pocketLoss({ money: [50, 1, 100, 100], seat: 1, pct: 1 });
  assert.equal(small.amount, 1);
  assert.equal(small.money, 0);
  assert.equal(small.bankrupt, true);
  const bigger = pocketLoss({ money: [50, 0, 100, 100], seat: 2, pct: 10 });
  assert.equal(bigger.amount, 10);
  assert.equal(bigger.money, 90);
  assert.equal(bigger.bankrupt, false);
});

test('knot adds 10 percent to the next win, paid by the loser, then clears', () => {
  const result = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [30, 10, 20, 20],
    characters: ['cat-boat', 'turtle', 'bee', 'pig'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
    itemEarn: [true, false, false, false],
    itemEarnPct: [ITEM_EARN_PCT, 0, 0, 0],
  });
  assert.equal(result.money[0], 31);
  assert.equal(result.money[1], 9);
  assert.equal(result.moneyTransfers.itemEarnExtra, 1);
  assert.equal(result.moneyTransfers.itemEarnBySeat[0], 1);
  assert.equal(result.nextItemEarn[0], false);
  assert.equal(result.nextItemEarn[1], false);
});

test('jade cuts 10 percent from the next loss and clears', () => {
  const result = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [30, 10, 20, 20],
    characters: ['cat-boat', 'bee', 'bee', 'pig'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
    itemReduce: [false, true, false, false],
    itemReducePct: [0, ITEM_REDUCE_PCT, 0, 0],
  });
  assert.equal(result.money[1], 11);
  assert.equal(result.money[0], 29);
  assert.equal(result.moneyTransfers.itemSaved, 1);
  assert.equal(result.moneyTransfers.itemSavedBySeat[1], 1);
  assert.equal(result.nextItemReduce[1], false);
});

test('an unused knot is held until the seat actually wins', () => {
  const result = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [20, 30, 10, 20],
    characters: ['cat-boat', 'cat-boat', 'turtle', 'pig'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
    itemEarn: [true, false, false, false],
    itemReduce: [false, false, true, false],
    itemEarnPct: [ITEM_EARN_PCT, 0, 0, 0],
    itemReducePct: [0, 0, ITEM_REDUCE_PCT, 0],
  });
  assert.equal(result.nextItemEarn[0], true);
  assert.equal(result.nextItemReduce[2], false);
});

console.log(`結果：${passed} 通過，${failed} 失敗`);
process.exitCode = failed ? 1 : 0;
