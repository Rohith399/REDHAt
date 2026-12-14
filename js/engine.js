// Game engine: level data access + answer matching. Works in browser and Node (for tests).
(function (root) {
  "use strict";

  var RHELQ = (root.RHELQ = root.RHELQ || { worlds: [] });

  // Collapse whitespace so "ls   -l " equals "ls -l".
  function normalize(input) {
    return String(input).trim().replace(/\s+/g, " ");
  }

  // A level is [title, learn, task, command, output, optionalRegExp].
  function toLevel(raw, id, worldIndex, why) {
    return {
      why: why ? { cmd: why[0], text: why[1], parts: why[2] } : null,
      id: id,
      world: worldIndex,
      title: raw[0],
      learn: raw[1],
      task: raw[2],
      cmd: raw[3],
      output: raw[4],
      re: raw[5] || null,
    };
  }

  // Flatten all worlds into a single ordered level list (1..N).
  function buildLevels() {
    var levels = [];
    var whyFlat = [];
    (RHELQ.why || []).forEach(function (group) {
      group.forEach(function (entry) { whyFlat.push(entry); });
    });
    RHELQ.worlds.forEach(function (w, wi) {
      w.levels.forEach(function (raw) {
        levels.push(toLevel(raw, levels.length + 1, wi, whyFlat[levels.length]));
      });
    });
    return levels;
  }

  function matches(level, input) {
    var text = normalize(input);
    if (level.re) return level.re.test(text);
    return text === level.cmd;
  }

  RHELQ.normalize = normalize;
  RHELQ.buildLevels = buildLevels;
  RHELQ.matches = matches;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = RHELQ;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
