// UI layer. Uses textContent only (no innerHTML) so level text can never inject markup.
(function () {
  "use strict";

  var R = window.RHELQ;
  var levels = R.buildLevels();
  var TOTAL = levels.length;
  var KEY = "rhelquest.v1";
  var XP_PER_LEVEL = 10;
  var WORLD_COLORS = ["#ff4d6d", "#fb923c", "#facc15", "#4ade80", "#2dd4bf", "#38bdf8", "#818cf8", "#c084fc", "#f472b6", "#f87171"];
  var RANKS = [
    [1, "Newbie"], [21, "Shell Cadet"], [41, "File Wrangler"], [61, "User Manager"],
    [81, "Package Pilot"], [101, "Service Keeper"], [121, "Network Navigator"],
    [141, "Storage Builder"], [161, "Security Guard"], [181, "RHEL Master"], [201, "RHCSA/RHCE Ready"],
  ];

  var state = load();
  var cur = Math.min(state.max, TOTAL);
  var hinted = false;
  var hintCount = 0;
  var solved = false;
  var T = R.tutor;

  var $ = function (id) { return document.getElementById(id); };
  var out = $("term-out"), input = $("term-in");

  function load() {
    var def = { max: 1, xp: 0 };
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && Number.isInteger(s.max) && Number.isInteger(s.xp) && s.max >= 1 && s.max <= TOTAL + 1 && s.xp >= 0) {
        return { max: s.max, xp: s.xp };
      }
    } catch (e) { /* corrupted or unavailable storage: start fresh */ }
    return def;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }

  function rank() {
    var r = RANKS[0][1];
    RANKS.forEach(function (x) { if (state.max >= x[0]) r = x[1]; });
    return r;
  }

  function line(text, cls) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    d.textContent = text;
    out.appendChild(d);
    $("terminal").scrollTop = $("terminal").scrollHeight;
  }

  function say(text) { $("friend-say").textContent = text; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  function chatMsg(text, who) {
    var chat = $("chat");
    var d = document.createElement("div");
    d.className = "msg " + who;
    d.textContent = text;
    chat.appendChild(d);
    while (chat.children.length > 40) chat.removeChild(chat.firstChild);
    chat.scrollTop = chat.scrollHeight;
  }

  function showQuiz(lv) {
    var q = T.makeQuiz(lv);
    var box = $("quiz-box");
    if (!q) { box.hidden = true; return; }
    $("quiz-q").textContent = q.question;
    var opts = $("quiz-opts");
    opts.textContent = "";
    q.options.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = o;
      b.addEventListener("click", function () {
        var right = i === q.answerIndex;
        b.className = right ? "right" : "wrong";
        if (right) {
          Array.prototype.forEach.call(opts.children, function (x) { x.disabled = true; });
          chatMsg("Correct! You really understand this command.", "rex");
        } else {
          b.disabled = true;
          chatMsg("Not that one. Look at the Part by part list and try again.", "rex");
        }
      });
      opts.appendChild(b);
    });
    box.hidden = false;
  }

  function giveHint() {
    hinted = true;
    hintCount += 1;
    var msg = T.hint(levels[cur - 1], hintCount);
    line("Hint " + hintCount + ": " + msg, "line-info");
    chatMsg(msg, "rex");
  }

  function askRex(text) {
    var q = text.trim();
    if (!q) return;
    chatMsg(q, "me");
    var lv = levels[cur - 1];
    var r = T.ask(q, { level: lv, solved: solved });
    chatMsg(r.text, "rex");
    if (r.action === "hint") giveHint();
    if (r.action === "quiz") showQuiz(lv);
  }

  function setStep(n) {
    [1, 2, 3].forEach(function (i) {
      var el = $("dot-" + i);
      el.className = "step" + (i < n ? " done" : i === n ? " active" : "");
    });
  }

  function renderWorlds() {
    var list = $("world-list");
    list.textContent = "";
    var start = 1;
    R.worlds.forEach(function (w, i) {
      var count = w.levels.length, first = start, last = start + count - 1;
      start += count;
      var done = Math.max(0, Math.min(state.max - first, count));
      var li = document.createElement("li");
      li.style.setProperty("--wc", WORLD_COLORS[i % WORLD_COLORS.length]);
      var b = document.createElement("button");
      b.type = "button";
      b.className = "world-btn" + (cur >= first && cur <= last ? " current" : "");
      b.textContent = (i + 1) + ". " + w.name + " (" + first + "-" + last + ")";
      b.disabled = first > state.max;
      b.addEventListener("click", function () { goTo(Math.min(first + done, last, state.max)); });
      var bar = document.createElement("div");
      bar.className = "bar";
      var fill = document.createElement("i");
      fill.style.width = Math.round((done / count) * 100) + "%";
      bar.appendChild(fill);
      li.appendChild(b);
      li.appendChild(bar);
      list.appendChild(li);
    });
  }

  function renderStats() {
    $("stat-level").textContent = "Level " + cur + " / " + TOTAL;
    $("stat-xp").textContent = "XP " + state.xp;
    $("stat-rank").textContent = rank();
    $("total-bar").style.width = Math.round(((state.max - 1) / TOTAL) * 100) + "%";
  }

  function renderWhy(lv) {
    var why = lv.why;
    $("why-cmd").textContent = lv.cmd;
    $("why-text").textContent = why ? why.text : "";
    var ul = $("why-parts");
    ul.textContent = "";
    ((why && why.parts) || []).forEach(function (p) {
      var li = document.createElement("li");
      var c = document.createElement("code");
      c.textContent = p[0];
      var s = document.createElement("span");
      s.textContent = p[1];
      li.appendChild(c);
      li.appendChild(s);
      ul.appendChild(li);
    });
  }

  function goTo(n) {
    cur = n;
    solved = false;
    hinted = false;
    hintCount = 0;
    $("quiz-box").hidden = true;
    chatMsg("Level " + n + ": " + levels[n - 1].title + ". Ask me anything, or say hint.", "rex");
    var lv = levels[cur - 1];
    var w = R.worlds[lv.world];
    var firstInWorld = lv === levels.find(function (l) { return l.world === lv.world; });
    document.documentElement.style.setProperty("--w", WORLD_COLORS[lv.world % WORLD_COLORS.length]);
    $("level-meta").textContent = "World " + (lv.world + 1) + ": " + w.name + "  |  Level " + lv.id;
    $("level-title").textContent = lv.title;
    $("level-learn").textContent = lv.learn;
    $("level-task").textContent = lv.task;
    $("prompt").textContent = w.prompt || "[student@rhel9 ~]$";
    $("why-box").hidden = true;
    $("btn-next").textContent = cur === TOTAL ? "Finish" : "Next level";
    $("btn-prev").disabled = cur === 1;
    $("btn-skip").disabled = cur === TOTAL;
    out.textContent = "";
    setStep(2);
    say(firstInWorld ? w.intro : pick(["Read the Learn box, then try the command in the terminal.", "Take your time. Typing it yourself is how it sticks.", "Stuck? Press Hint. No shame in that."]));
    renderWorlds();
    renderStats();
    input.value = "";
    input.focus();
  }

  function onSolved(lv) {
    solved = true;
    var gained = cur === state.max;
    if (gained) {
      state.max = Math.min(state.max + 1, TOTAL + 1);
      state.xp += XP_PER_LEVEL;
      save();
    }
    line(lv.output, "line-ok");
    line("Level complete! +" + (gained ? XP_PER_LEVEL : 0) + " XP", "line-info");
    renderWhy(lv);
    chatMsg("Well done! Want to test yourself? Press the Quiz me button below.", "rex");
    $("why-box").hidden = false;
    setStep(3);
    say(cur === TOTAL
      ? "You finished all 200 levels! Time to try the real RHEL 9 Developer subscription and build your own lab."
      : pick(["Nice one! Now read why this command is the best way.", "Exactly right. Check the explanation below.", "That is how admins do it. Read the why, then move on."]));
    $("why-box").scrollIntoView({ behavior: "smooth", block: "nearest" });
    renderWorlds();
    renderStats();
  }

  function submit(raw) {
    var w = R.worlds[levels[cur - 1].world];
    line((w.prompt || "[student@rhel9 ~]$") + " " + raw, "line-cmd");
    var text = R.normalize(raw);
    if (!text) return;
    if (text === "clear") { out.textContent = ""; return; }
    if (text === "help") {
      line("Type the command that completes the mission. Hint shows the first word, Show answer prints the command.", "line-info");
      return;
    }
    var lv = levels[cur - 1];
    if (solved) { line("Level already complete. Read the explanation and press Next level.", "line-info"); return; }
    if (R.matches(lv, text)) { onSolved(lv); return; }
    var why = T.diagnose(lv, text);
    line("Not quite. " + why, "line-err");
    chatMsg(why, "rex");
    say(hinted ? "Check spaces, options and spelling carefully." : "Close? Press Hint if you want a nudge.");
  }

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      var v = input.value;
      input.value = "";
      submit(v);
    }
  });
  $("btn-hint").addEventListener("click", function () {
    giveHint();
    input.focus();
  });
  $("chat-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var box = $("chat-in");
    var v = box.value;
    box.value = "";
    askRex(v);
  });
  Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
    c.addEventListener("click", function () { askRex(c.getAttribute("data-q")); });
  });
  $("btn-skip").addEventListener("click", function () {
    if (cur >= TOTAL) return;
    var skipped = cur;
    if (!solved && cur === state.max) {
      state.max = Math.min(state.max + 1, TOTAL + 1);
      save();
    }
    goTo(cur + 1);
    chatMsg("Skipped level " + skipped + " (no XP). Press Previous level any time to go back and practise it.", "rex");
  });
  $("btn-prev").addEventListener("click", function () {
    if (cur > 1) goTo(cur - 1);
  });
  $("btn-answer").addEventListener("click", function () {
    line("Answer: " + levels[cur - 1].cmd, "line-info");
    say("Now type it yourself. Reading is not the same as doing.");
    input.focus();
  });
  $("btn-next").addEventListener("click", function () {
    if (cur < TOTAL) { goTo(cur + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else say("You are at the end. Reset progress to play again.");
  });
  $("btn-reset").addEventListener("click", function () {
    if (window.confirm("Reset all progress?")) {
      state = { max: 1, xp: 0 };
      save();
      goTo(1);
    }
  });

  goTo(cur);
})();
