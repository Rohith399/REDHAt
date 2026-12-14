"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const R = require("../js/engine.js");
const dir = path.join(__dirname, "..", "js", "levels");
fs.readdirSync(dir).sort().forEach((f) => require(path.join(dir, f)));
fs.readdirSync(path.join(__dirname, "..", "js", "why")).sort().forEach((f) => require(path.join(__dirname, "..", "js", "why", f)));
const levels = R.buildLevels();

test("game has exactly 200 levels in 10 worlds", () => {
  assert.equal(R.worlds.length, 10);
  assert.equal(levels.length, 200);
});

test("every level is complete and ids are sequential", () => {
  levels.forEach((l, i) => {
    assert.equal(l.id, i + 1);
    ["title", "learn", "task", "cmd"].forEach((k) => {
      assert.ok(typeof l[k] === "string" && l[k].length > 0, `level ${l.id} missing ${k}`);
    });
    assert.equal(typeof l.output, "string", `level ${l.id} output must be a string`);
  });
});

test("every level accepts its own official answer", () => {
  levels.forEach((l) => assert.ok(R.matches(l, l.cmd), `level ${l.id} rejects its own answer: ${l.cmd}`));
});

test("every level has a 'why' explanation that matches its command", () => {
  levels.forEach((l) => {
    assert.ok(l.why, `level ${l.id} has no explanation`);
    assert.equal(l.why.cmd, l.cmd, `level ${l.id} explanation is for a different command`);
    assert.ok(l.why.text.length > 20, `level ${l.id} explanation too short`);
    assert.ok(l.why.parts.length > 0, `level ${l.id} has no command breakdown`);
  });
});

test("extra whitespace is tolerated, wrong commands are rejected", () => {
  const l = levels[0];
  assert.ok(R.matches(l, "  cat   /etc/redhat-release  "));
  assert.ok(!R.matches(l, "cat /etc/passwd"));
  assert.ok(!R.matches(l, ""));
});

test("world intros and prompts exist", () => {
  R.worlds.forEach((w) => {
    assert.ok(w.name && w.intro && w.prompt);
    assert.equal(w.levels.length, 20);
  });
});
