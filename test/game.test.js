"use strict";

const assert = require("node:assert");
const { SCENARIOS, publicScenario, pickScenarios, gradeAnswers } = require("../game.js");

assert.ok(SCENARIOS.length >= 24);
assert.ok(SCENARIOS.some((s) => s.isScam));
assert.ok(SCENARIOS.some((s) => !s.isScam));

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
assert.ok(picked.some((s) => s.isScam));
assert.ok(picked.some((s) => !s.isScam));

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
