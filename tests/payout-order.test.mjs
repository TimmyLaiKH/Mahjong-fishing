import assert from 'node:assert/strict';
import { applyAbilityMoney } from '../js/abilities.js';
import { ITEM_EARN_PCT, ITEM_REDUCE_PCT } from '../js/items.js';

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

// The contractual order for one settled hand:
// 1) winner's 招財貓／朱雀, 2) winner's 中國結,
// 3) each payer's 玄武, 4) that same payer's 玉珮.
const base = {
  before: [100, 100, 100, 100],
  revived: [false, false, false, false],
  doublePending: [false, false, false, false],
  catStreak: [false, false, false, false],
  catStreakPct: [0, 0, 0, 0],
  earnPct: [0.5, 0, 0, 0],
  losePct: [0, 0.2, 0, 0],
  itemEarnPct: [ITEM_EARN_PCT, 0, 0, 0],
  itemReducePct: [0, ITEM_REDUCE_PCT, 0, 0],
};

test('出銃：招財貓 → 中國結 → 玄武 → 玉珮 順序計得 $14', () => {
  const r = applyAbilityMoney({
    ...base,
    settledMoney: [110, 90, 100, 100],
    characters: ['cat-boat', 'turtle', 'dragon', 'dragon'],
    itemEarn: [true, false, false, false],
    itemReduce: [false, true, false, false],
  });
  // 10 → +50% = 15 → +10% = 17 → -20% = 14 → -10% = 13 (rounded per step).
  assert.deepEqual(r.money, [113, 87, 100, 100]);
  assert.equal(r.moneyTransfers.catExtra, 5);
  assert.equal(r.moneyTransfers.itemEarnExtra, 2);
  assert.equal(r.moneyTransfers.turtleSaved, 3);
  assert.equal(r.moneyTransfers.itemSaved, 1);
  assert.equal(r.moneyTransfers.payerExtra, 7);
  assert.equal(r.moneyTransfers.winnerReduction, 4);
});

test('自摸：三位輸家各自依玄武 → 玉珮順序計算', () => {
  const r = applyAbilityMoney({
    ...base,
    settledMoney: [124, 92, 92, 92],
    characters: ['cat-boat', 'turtle', 'dragon', 'dragon'],
    itemEarn: [true, false, false, false],
    itemReduce: [false, false, true, false],
    itemReducePct: [0, 0, ITEM_REDUCE_PCT, 0],
  });
  // 24 → +50% = 36 → +10% = 40; payer 1 玄武 -20% saves 3,
  // payer 2 玉珮 -10% saves 1, so the winner finally receives 36.
  assert.deepEqual(r.money, [136, 89, 88, 87]);
  assert.equal(r.moneyTransfers.catExtra, 12);
  assert.equal(r.moneyTransfers.itemEarnExtra, 4);
  assert.equal(r.moneyTransfers.turtleSaved, 3);
  assert.equal(r.moneyTransfers.itemSaved, 1);
});

test('兩條減少支付仍保持零和', () => {
  const r = applyAbilityMoney({
    ...base,
    settledMoney: [110, 90, 100, 100],
    characters: ['dragon', 'turtle', 'dragon', 'dragon'],
    itemReduce: [false, true, false, false],
  });
  // 10 → -20% = 8 → -10% = 7; no money is minted or deleted.
  assert.deepEqual(r.money, [107, 93, 100, 100]);
  assert.equal(r.moneyTransfers.winnerReduction, 3);
  assert.equal(r.moneyTransfers.turtleSaved, 2);
  assert.equal(r.moneyTransfers.itemSaved, 1);
});

console.log(`結果：${passed} 通過，${failed} 失敗`);
process.exitCode = failed ? 1 : 0;
