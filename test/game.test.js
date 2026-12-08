"use strict";

const assert = require("node:assert");
const { SCENARIOS, publicScenario, pickScenarios, pickForMode, scoreAnswer, gradeAnswers } = require("../game.js");

assert.ok(SCENARIOS.length >= 200);
assert.ok(SCENARIOS.some((s) => s.isScam));
assert.ok(SCENARIOS.some((s) => !s.isScam));
assert.strictEqual(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length, "scenario ids must be unique");
for (const scenario of SCENARIOS) {
  assert.ok(scenario.flags.length >= 3, scenario.id + " needs warning signs");
  assert.ok(scenario.lesson.length > 20, scenario.id + " needs a lesson");
  assert.ok(scenario.body.length > 40, scenario.id + " needs a real message");
}

const pub = publicScenario(SCENARIOS[0]);
assert.strictEqual(pub.isScam, undefined);
assert.strictEqual(pub.flags, undefined);
assert.strictEqual(pub.lesson, undefined);

let seed = 42;
const rand = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const picked = pickScenarios(SCENARIOS, 10, rand);
assert.strictEqual(picked.length, 10);
assert.strictEqual(picked.filter((s) => s.isScam).length, 5, "each game should balance scams and safe messages");
assert.strictEqual(
  new Set(picked.map((s) => s.family || s.id)).size, 10,
  "each game should avoid repeating one trick family"
);

const perfect = gradeAnswers(SCENARIOS, picked.map((s) => ({
  id: s.id,
  verdict: s.isScam ? "scam" : "safe",
  secondsLeft: 10
})));
assert.strictEqual(perfect.correct, 10);
assert.strictEqual(perfect.grade, "Scam Spotter");
assert.ok(perfect.score > 1000);

const wrong = gradeAnswers(SCENARIOS, picked.map((s) => ({
  id: s.id,
  verdict: s.isScam ? "safe" : "scam",
  secondsLeft: 10
})));
assert.strictEqual(wrong.correct, 0);
assert.strictEqual(wrong.score, 0);

console.log("GAME RULES TESTS PASSED");

assert.strictEqual(pickForMode(SCENARIOS, "deep").picked.length, 20);
assert.strictEqual(pickForMode(SCENARIOS, "boss").picked.length, 5);
assert.strictEqual(pickForMode(SCENARIOS, "boss").secondsPerRound, 30);
const dailyA = pickForMode(SCENARIOS, "daily", null, "2026-12-09").picked.map((s) => s.id);
const dailyB = pickForMode(SCENARIOS, "daily", null, "2026-12-09").picked.map((s) => s.id);
assert.deepStrictEqual(dailyA, dailyB, "daily challenge must be the same set all day");
const scam = SCENARIOS.find((s) => s.isScam);
const partial = scoreAnswer(scam, { verdict: "suspicious", secondsLeft: 10, action: "report" }, 0);
assert.strictEqual(partial.outcome, "partial");
assert.ok(partial.points > 0 && partial.actionBonus === 15);
console.log("MODE AND DECISION TESTS PASSED");
