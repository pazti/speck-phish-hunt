"use strict";

const assert = require("node:assert");
const { SCENARIOS, publicScenario, pickScenarios, gradeAnswers } = require("../game.js");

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
