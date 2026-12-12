import assert from 'node:assert/strict';
import {
  ABILITY_DEFS, characterAbility, bonusFanFor,
  cooldownReady, startCooldown, applyAbilityMoney, wildcardWaitTiles,
} from '../js/abilities.js';
import { evaluateHand as evaluateHandForTest } from '../js/rules.js';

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

test('ABILITY_DEFS has all 12 characters with correct kinds', () => {
  const ids = ['cat-boat', 'squid', 'giraffe', 'sparrow', 'bee', 'monkey',
    'phoenix', 'dragon', 'turtle', 'panda-raft', 'penguin', 'pig'];
  for (const id of ids) assert.ok(ABILITY_DEFS[id], `missing ${id}`);
  assert.equal(ABILITY_DEFS.monkey.cdSeconds, 120);
  assert.equal(ABILITY_DEFS.squid.cdSeconds, 40);
  assert.equal(ABILITY_DEFS.penguin.cdSeconds, 20);
  assert.equal(ABILITY_DEFS.giraffe.cdSeconds, 20);
  assert.equal(ABILITY_DEFS.monkey.desc, '偷一個隨機對手 1/20 資金');
  assert.equal(ABILITY_DEFS.phoenix.desc, '破產時以$1 復活，之後下一次胡牌收益 ×2');
  assert.equal(ABILITY_DEFS.squid.desc, '潑墨遮擋所有對手視野 5 秒');
  assert.match(ABILITY_DEFS.penguin.desc, /只有施術企鵝能鉤/);
  assert.match(ABILITY_DEFS.turtle.desc, /開局資金 \+20%.*輸錢 -10~50%/);
  assert.match(ABILITY_DEFS['cat-boat'].desc, /連勝 2 場以上改計 \+20~100%/);
});

test('characterAbility returns def', () => {
  assert.equal(characterAbility('cat-boat').kind, 'passive');
  assert.equal(characterAbility('squid').kind, 'active');
});

test('bonusFanFor bee = floor(flowers/2)', () => {
  assert.equal(bonusFanFor('bee', { flowerCount: 5 }), 2);
  assert.equal(bonusFanFor('bee', { flowerCount: 4 }), 2);
  assert.equal(bonusFanFor('bee', { flowerCount: 3 }), 1);
});

test('bonusFanFor panda = floor(sou/3)', () => {
  assert.equal(bonusFanFor('panda-raft', { souCount: 7 }), 2);
  assert.equal(bonusFanFor('panda-raft', { souCount: 9 }), 3);
});

test('bonusFanFor other characters is 0', () => {
  assert.equal(bonusFanFor('cat-boat', { flowerCount: 8, souCount: 9 }), 0);
});

test('applyAbilityMoney cat positive delta makes the payer pay the extra', () => {
  const r = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [30, 10, 20, 20],
    characters: ['cat-boat', 'turtle', 'phoenix', 'pig'],
    revived: [false, false, false, false],
    earnPct: [0.3, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(r.money[0], 33); // 20 + round(10 * 1.3)
  assert.equal(r.money[1], 7); // the discarder really pays the extra $3
  assert.equal(r.moneyTransfers.catExtra, 3);
  assert.equal(r.moneyTransfers.payerExtra, 3);
  assert.equal(r.moneyTransfers.payerExtraBySeat[1], 3);
});

test('applyAbilityMoney cat streak replaces the base earnings bonus', () => {
  const base = {
    before: [20, 20, 20, 20], settledMoney: [30, 10, 20, 20],
    characters: ['cat-boat', 'turtle', 'turtle', 'turtle'],
    revived: [false, false, false, false],
    earnPct: [0.5, 0, 0, 0], losePct: [0, 0, 0, 0],
  };
  const first = applyAbilityMoney({
    ...base, catStreak: [false, false, false, false], catStreakPct: [0.2, 0, 0, 0],
  });
  assert.equal(first.money[0], 35); // 20 + round(10 * 1.5)
  assert.equal(first.money[1], 5);
  assert.equal(first.moneyTransfers.catExtra, 5);
  const low = applyAbilityMoney({
    ...base, catStreak: [true, false, false, false], catStreakPct: [0.2, 0, 0, 0],
  });
  assert.equal(low.money[0], 32); // 20 + round(10 * 1.2), no base 50% on top
  assert.equal(low.money[1], 8);
  assert.equal(low.moneyTransfers.catExtra, 0);
  assert.equal(low.moneyTransfers.catStreakExtra, 2);
  const high = applyAbilityMoney({
    ...base, catStreak: [true, false, false, false], catStreakPct: [1, 0, 0, 0],
  });
  assert.equal(high.money[0], 40); // 20 + round(10 * 2), no base 50% on top
  assert.equal(high.money[1], 0);
  assert.equal(high.moneyTransfers.catExtra, 0);
  assert.equal(high.moneyTransfers.catStreakExtra, 10);
});

test('applyAbilityMoney turtle loss reduction makes the winner receive less', () => {
  const r = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [10, 30, 20, 20],
    characters: ['turtle', 'dragon', 'turtle', 'turtle'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0.2, 0, 0, 0],
  });
  assert.equal(r.money[0], 12); // 20 - round(10 * 0.8)
  assert.equal(r.money[1], 28); // the winner really receives $2 less
  assert.equal(r.moneyTransfers.turtleSaved, 2);
  assert.equal(r.moneyTransfers.winnerReduction, 2);
});

test('applyAbilityMoney pig gains 10% interest after settlement', () => {
  const r = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [20, 20, 20, 20],
    characters: ['pig', 'turtle', 'turtle', 'turtle'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(r.money[0], 22); // 20 + round(20 * 0.10)
  const afterLoss = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [10, 30, 20, 20],
    characters: ['pig', 'dragon', 'turtle', 'turtle'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(afterLoss.money[0], 11); // settled 10 + 10% interest
});

test('applyAbilityMoney phoenix revives to $1', () => {
  const r = applyAbilityMoney({
    before: [5, 20, 20, 20], settledMoney: [0, 25, 20, 20],
    characters: ['phoenix', 'dragon', 'turtle', 'turtle'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(r.money[0], 1);
  assert.equal(r.revived[0], true);
  assert.equal(r.doublePending[0], true);
});

test('applyAbilityMoney phoenix doubles the next win and the payer pays double', () => {
  const revived = applyAbilityMoney({
    before: [10, 10, 10, 10], settledMoney: [20, 0, 10, 10],
    characters: ['phoenix', 'dragon', 'phoenix', 'turtle'],
    revived: [true, false, false, false],
    doublePending: [true, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(revived.money[0], 30); // 10 + round(10 * 2), flag consumed
  assert.equal(revived.money[1], -10); // the discarder really pays $20
  assert.equal(revived.doublePending[0], false);
  assert.equal(revived.money[2], 10); // revived, but flag already spent
  assert.equal(revived.moneyTransfers.phoenixDoubleExtra, 10);
  assert.equal(revived.moneyTransfers.payerExtra, 10);
  const after = applyAbilityMoney({
    before: [30, 20, 20, 20], settledMoney: [40, 20, 20, 20],
    characters: ['phoenix', 'turtle', 'turtle', 'turtle'],
    revived: [true, false, false, false],
    doublePending: revived.doublePending,
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(after.money[0], 40); // no lingering multiplier
});

test('applyAbilityMoney cat-boat does not amplify a loss', () => {
  const r = applyAbilityMoney({
    before: [20, 20, 20, 20], settledMoney: [10, 30, 20, 20],
    characters: ['cat-boat', 'dragon', 'turtle', 'turtle'],
    revived: [false, false, false, false],
    earnPct: [0.5, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(r.money[0], 10);
  assert.equal(r.moneyTransfers.payerExtra, 0);
});

test('applyAbilityMoney phoenix revives again from a bigger loss', () => {
  const r = applyAbilityMoney({
    before: [8, 20, 20, 20], settledMoney: [-12, 32, 20, 20],
    characters: ['phoenix', 'dragon', 'turtle', 'turtle'],
    revived: [true, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.equal(r.money[0], 1);
  assert.equal(r.revived[0], true);
});

test('applyAbilityMoney is deterministic for identical input', () => {
  const input = {
    before: [20, 20, 20, 20], settledMoney: [30, 10, 20, 20],
    characters: ['cat-boat', 'turtle', 'phoenix', 'pig'],
    revived: [false, false, true, false],
    doublePending: [false, false, true, false],
    catStreak: [false, false, false, false], catStreakPct: [0.2, 0, 0, 0],
    earnPct: [0.3, 0, 0, 0], losePct: [0, 0.2, 0, 0],
  };
  const a = applyAbilityMoney(input);
  const b = applyAbilityMoney(input);
  assert.deepEqual(a, b);
  assert.equal(a.money[0], 30); // +3 from Cat, then the Turtle payer saves $3
  assert.equal(a.money[1], 10);
});

test('money passives conserve the table total (apart from house credits)', () => {
  const cat = applyAbilityMoney({
    before: [100, 100, 100, 100], settledMoney: [110, 90, 100, 100],
    characters: ['cat-boat', 'dragon', 'dragon', 'dragon'],
    revived: [false, false, false, false],
    earnPct: [0.3, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.deepEqual(cat.money, [113, 87, 100, 100]);
  assert.equal(cat.money.reduce((a, b) => a + b, 0), 400);

  const turtle = applyAbilityMoney({
    before: [100, 100, 100, 100], settledMoney: [90, 110, 100, 100],
    characters: ['turtle', 'dragon', 'dragon', 'dragon'],
    revived: [false, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0.2, 0, 0, 0],
  });
  assert.deepEqual(turtle.money, [92, 108, 100, 100]);
  assert.equal(turtle.money.reduce((a, b) => a + b, 0), 400);

  const phoenix = applyAbilityMoney({
    before: [100, 100, 100, 100], settledMoney: [110, 90, 100, 100],
    characters: ['phoenix', 'dragon', 'dragon', 'dragon'],
    revived: [false, false, false, false],
    doublePending: [true, false, false, false],
    earnPct: [0, 0, 0, 0], losePct: [0, 0, 0, 0],
  });
  assert.deepEqual(phoenix.money, [120, 80, 100, 100]);
  assert.equal(phoenix.money.reduce((a, b) => a + b, 0), 400);
});

test('cat and turtle on opposite seats settle through each other', () => {
  const r = applyAbilityMoney({
    before: [100, 100, 100, 100], settledMoney: [110, 90, 100, 100],
    characters: ['cat-boat', 'turtle', 'dragon', 'dragon'],
    revived: [false, false, false, false],
    earnPct: [0.3, 0, 0, 0], losePct: [0, 0.2, 0, 0],
  });
  assert.deepEqual(r.money, [110, 90, 100, 100]);
  assert.equal(r.moneyTransfers.catExtra, 3);
  assert.equal(r.moneyTransfers.turtleSaved, 3);
  assert.equal(r.money.reduce((a, b) => a + b, 0), 400);
});

test('monkey cooldown is 120 seconds and does not mutate', () => {
  assert.equal(cooldownReady({}, 'monkey', 1000), true);
  const cd = startCooldown({}, 'monkey', 1000);
  assert.equal(cd.monkey, 1120);
  assert.equal(cooldownReady(cd, 'monkey', 1119), false);
  assert.equal(cooldownReady(cd, 'monkey', 1120), true);
});

test('sparrow ron: WILD substitutes on a 13-tile claim hand', () => {
  // 12 concrete tiles + WILD, claiming s1 off a discard. m123 m456 m789 p123
  // + WILD-as-s1 pair is a legal win; without substitution evaluateHand fails.
  const concealed = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'p1', 'p2', 'p3', 'WILD'];
  let best = null;
  for (const substitute of ['s1', 's2', 'm1']) {
    const replaced = concealed.map((id) => (id === 'WILD' ? substitute : id));
    const result = evaluateHandForTest({
      concealed: [...replaced, 's1'], melds: [], winningTile: 's1',
      context: { selfDraw: false },
    });
    if (result.isWin && (!best || result.totalFan > best.totalFan)) best = result;
  }
  assert.ok(best?.isWin, 'sparrow ron with WILD substitution should win');
});

test('wildcard win: 14-tile hand needs direct substitution, not wildcardWaitTiles', () => {
  // A completed 14-tile hand (drawn tile included). wildcardWaitTiles() is a
  // 13-tile tenpai helper and must NOT be used here — it adds a 15th tile and
  // returns [] for every substitute, which used to block every wildcard win.
  const fullHand = ['m1', 'm2', 'm3', 'WILD', 'm5', 'm6', 'm7', 'm8', 'm9', 'p1', 'p2', 'p3', 's1', 's1'];
  assert.equal(wildcardWaitTiles(fullHand, [], {}).length, 0,
    'wildcardWaitTiles is a 13-tile helper and sees no waits on a full hand');
  // Direct substitution of WILD -> m4 completes 123m 456m 789m 123p + pair s1.
  const replaced = fullHand.map((id) => (id === 'WILD' ? 'm4' : id));
  const result = evaluateHandForTest({
    concealed: replaced, melds: [], winningTile: 's1', context: { selfDraw: true },
  });
  assert.equal(result.isWin, true, 'substituting the wildcard completes the hand');
  assert.ok(result.totalFan >= 1, `expected a qualifying fan, got ${result.totalFan}`);
});

test('wildcardWaitTiles runs all 34 substitutes and returns multiple', () => {
  const concealed = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'p1', 'p2', 'p3', 's1', 's2', 's3', 'WILD'];
  const waits = wildcardWaitTiles(concealed, [], {});
  // 4 melds + any substitute tile T is tenpai waiting on T -> all 34 kinds.
  assert.ok(waits.length > 1, `expected multiple waits, got ${waits.length}`);
  assert.equal(waits.length, 34);
  assert.ok(waits.includes('m9'));
  assert.ok(waits.includes('B'));
});

console.log(`結果：${passed} 通過，${failed} 失敗`);
process.exitCode = failed ? 1 : 0;
