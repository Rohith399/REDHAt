"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const R = require("../js/engine.js");
const T = require("../js/tutor.js");
["levels", "why"].forEach((d) => {
  const dir = path.join(__dirname, "..", "js", d);
  fs.readdirSync(dir).sort().forEach((f) => require(path.join(dir, f)));
});
const levels = R.buildLevels();
const byCmd = (c) => levels.find((l) => l.cmd === c);

test("diagnose: never reveals the full answer for wrong input", () => {
  levels.forEach((l) => {
    const msg = T.diagnose(l, "zzzz qqqq");
    assert.ok(msg.length > 10);
    if (l.cmd.length > 12) assert.ok(!msg.includes(l.cmd), `level ${l.id} leaks answer`);
  });
});

test("diagnose: typo, sudo, case, missing option, wrong order", () => {
  const ls = byCmd("ls -l");
  assert.match(T.diagnose(ls, "sl -l"), /typo|spelling/i);
  assert.match(T.diagnose(ls, "sudo ls -l"), /sudo/);
  assert.match(T.diagnose(ls, "LS -L"), /case/i);
  assert.match(T.diagnose(ls, "ls"), /option/);
  const cp = byCmd("cp notes.txt backup.txt");
  assert.match(T.diagnose(cp, "cp backup.txt notes.txt"), /order/);
  assert.match(T.diagnose(ls, ""), /first/i);
});

test("hint gets more specific and ends with a nudge to show the answer", () => {
  const l = byCmd("chmod 755 script.sh");
  assert.match(T.hint(l, 1), /chmod/);
  assert.match(T.hint(l, 2), /3 words/);
  assert.equal(T.hint(l, 3), "chmod 7__ s_____.__");
  assert.match(T.hint(l, 4), /Show answer/);
});

test("ask: option lookup, concepts, hint/quiz actions, safe before solving", () => {
  const l = byCmd("ls -l");
  assert.match(T.ask("what does -l mean?", { level: l, solved: false }).text, /'-l'/);
  assert.match(T.ask("what is a pipe", { level: l, solved: false }).text, /output/i);
  assert.equal(T.ask("I am stuck", { level: l, solved: false }).action, "hint");
  assert.equal(T.ask("quiz me", { level: l, solved: true }).action, "quiz");
  assert.equal(T.ask("quiz me", { level: l, solved: false }).action, undefined);
  assert.ok(!T.ask("why", { level: l, solved: false }).text.includes(l.why.text));
  assert.equal(T.ask("why", { level: l, solved: true }).text, l.why.text);
  assert.ok(T.ask("asdf qwer", { level: l, solved: false }).text.length > 10);
  assert.ok(T.ask("x".repeat(5000), { level: l, solved: false }).text.length > 0);
});

test("makeQuiz: 3 unique options with a correct answer for every level", () => {
  levels.forEach((l) => {
    const q = T.makeQuiz(l);
    assert.ok(q, `level ${l.id} has no quiz`);
    assert.equal(q.options.length, 3);
    assert.equal(new Set(q.options).size, 3);
    assert.ok(q.answerIndex >= 0 && q.answerIndex < 3);
  });
});
