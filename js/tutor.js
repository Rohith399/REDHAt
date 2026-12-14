// Rex the tutor: offline, rule-based helper (no network, no API keys).
// Works in the browser and in Node (for tests). Needs engine.js loaded first.
(function (root) {
  "use strict";

  var R = (root.RHELQ = root.RHELQ || { worlds: [] });

  function tokens(s) { return R.normalize(s).split(" "); }

  // Edit distance, used to spot typos.
  function lev(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  // Explain WHY a typed command is wrong, without printing the answer.
  function diagnose(level, input) {
    var text = R.normalize(input);
    if (!text) return "Type a command first, then press Enter.";
    var exp = tokens(level.cmd), got = tokens(text);
    if (text.toLowerCase() === level.cmd.toLowerCase()) {
      return "Linux is case sensitive. Check the capital and small letters.";
    }
    var e0 = exp[0], g0 = got[0];
    if (g0 !== e0) {
      if (g0 === "sudo" && got[1] === e0) return "You do not need sudo here. Run the command by itself.";
      if (lev(g0.toLowerCase(), e0.toLowerCase()) <= 2) {
        return "Typo? The command name is almost right. Check its spelling: it has " + e0.length + " letters.";
      }
      return "'" + g0 + "' is not the tool this mission needs. Re-read the Learn box and think about which tool fits.";
    }
    var missing = exp.filter(function (t) { return got.indexOf(t) < 0; });
    var extra = got.filter(function (t) { return exp.indexOf(t) < 0; });
    if (!missing.length && !extra.length) {
      return got.length === exp.length
        ? "You have all the right pieces, but in the wrong order. In Linux the order matters."
        : "Check for a word that is repeated or missing.";
    }
    if (missing.length && !extra.length) {
      var kind = missing[0].charAt(0) === "-" ? "an option (a word starting with -)" : "an argument (like a file, folder or name)";
      return "Good start, the command is right. But " + kind + " is missing. Ask me for a hint.";
    }
    if (extra.length && !missing.length) {
      return "Good start, but there is too much. Try removing '" + extra[0] + "'.";
    }
    if (lev(extra[0].toLowerCase(), missing[0].toLowerCase()) <= 2) {
      return "Good start. '" + extra[0] + "' looks like a typo of a part you need. Check the spelling.";
    }
    return "Good start, the command is right. But '" + extra[0] + "' is not what is needed here.";
  }

  // Hints get more helpful each time. n is 1, 2, 3, ...
  function hint(level, n) {
    var t = tokens(level.cmd);
    if (n <= 1) return "The command starts with '" + t[0] + "'.";
    if (n === 2) {
      var p = level.why && level.why.parts && level.why.parts[0];
      return "It has " + t.length + " word" + (t.length > 1 ? "s" : "") + " in total." + (p ? " The first one means: " + p[1] + "." : "");
    }
    if (n === 3) {
      return t.map(function (w, i) {
        return i === 0 ? w : w.charAt(0) + w.slice(1).replace(/[A-Za-z0-9]/g, "_");
      }).join(" ");
    }
    return "Still stuck? That is fine. Press Show answer, then type it yourself so it sticks.";
  }

  var CONCEPTS = [
    [/\broot\b/i, "root is the all-powerful administrator account. It can change anything, so be careful. Prompt ends with # for root and $ for a normal user."],
    [/\bsudo\b/i, "sudo runs one command with root power, after you prove who you are. It is safer than staying logged in as root, and every use is logged."],
    [/\bpipe\b|\|/i, "A pipe (|) sends the output of one command into the next, like a conveyor belt. Example: ls | grep ssh lists files, then keeps only lines with ssh."],
    [/redirect|>>?/i, "> sends output into a file (replacing it), >> adds to the end of a file. 2> sends error messages."],
    [/\bdirector(y|ies)\b|\bfolder/i, "A directory is a folder. / is the top (root) of everything, and your home is /home/yourname (shortcut: ~)."],
    [/absolute|relative|\bpath\b/i, "An absolute path starts with / and works from anywhere. A relative path starts from where you are now. .. means the folder above."],
    [/\bkernel\b/i, "The kernel is the core of Linux. It talks to the hardware and runs everything else."],
    [/\bshell\b|\bbash\b/i, "The shell is the program that reads your typed commands and runs them. On RHEL it is bash."],
    [/\brpm\b/i, "RPM is the package file format of RHEL. dnf uses it and also finds dependencies for you."],
    [/\bdnf\b|\bpackage/i, "A package is software bundled to install easily. dnf downloads packages and everything they need from repositories."],
    [/\bservice\b|\bdaemon\b|\bsystemd\b|\bsystemctl\b/i, "A service (daemon) is a program that runs in the background, like a web server. systemd starts it and systemctl controls it."],
    [/permission|\brwx\b|chmod/i, "Permissions say who can read (4), write (2) and execute (1). There are three groups: owner, group, others. 755 means owner 7, others 5."],
    [/selinux/i, "SELinux is an extra security guard. Even if a file permission allows access, SELinux can still block a program that should not touch it."],
    [/firewall/i, "A firewall decides which network traffic may reach your server. On RHEL it is firewalld, controlled with firewall-cmd."],
    [/\blvm\b|logical volume/i, "LVM lets you pool disks and cut flexible volumes from the pool. Unlike plain partitions, you can grow them later."],
    [/partition/i, "A partition is a slice of a disk. Each slice can have its own filesystem."],
    [/\bmount\b|filesystem/i, "A filesystem organises data on a disk. Mounting attaches it to a folder, so you can use it."],
    [/\bdns\b/i, "DNS turns names like redhat.com into IP addresses, like a phone book for the internet."],
    [/\bip\b|ip address|gateway/i, "An IP address identifies a machine on a network. The gateway is the router that leads to other networks."],
    [/hidden/i, "Files whose names start with a dot, like .bashrc, are hidden. ls -a shows them."],
    [/\bgit\b|github/i, "Git saves versions of your files. GitHub hosts them online so you can share your project."],
  ];

  var glossCache = null;
  // Builds a map of options and command names learned across all levels.
  function glossary() {
    if (glossCache) return glossCache;
    var g = {};
    R.buildLevels().forEach(function (l) {
      if (!l.why) return;
      var first = l.cmd.split(" ")[0];
      l.why.parts.forEach(function (p) {
        var key = p[0];
        var isOption = /^--?[A-Za-z][\w-]*$/.test(key);
        if (!isOption && key !== first) return;
        (g[key] = g[key] || []);
        if (g[key].indexOf(p[1]) < 0 && g[key].length < 3) g[key].push(p[1]);
      });
    });
    glossCache = g;
    return g;
  }

  function lookup(question) {
    var g = glossary();
    var seen = {}, out = [];
    question.split(/\s+/).forEach(function (w) {
      var tok = w.replace(/[?,;!"'`]/g, "");
      if (g[tok] && !seen[tok]) {
        seen[tok] = true;
        var d = g[tok];
        out.push("'" + tok + "': " + d[0] + (d[1] ? " (in other levels: " + d.slice(1).join("; ") + ")" : ""));
      }
    });
    return out.slice(0, 3);
  }

  function pickRandom(arr, n) {
    var a = arr.slice(), res = [];
    while (res.length < n && a.length) res.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]);
    return res;
  }

  // Multiple-choice question about one part of the level's command.
  function makeQuiz(level) {
    if (!level.why || !level.why.parts.length) return null;
    var part = pickRandom(level.why.parts, 1)[0];
    var pool = [];
    R.buildLevels().forEach(function (l) {
      if (l.why) l.why.parts.forEach(function (p) { if (p[1] !== part[1] && pool.indexOf(p[1]) < 0) pool.push(p[1]); });
    });
    var options = pickRandom(pool, 2).concat(part[1]);
    options = pickRandom(options, options.length);
    return { question: "In '" + level.cmd + "', what does '" + part[0] + "' do?", options: options, answerIndex: options.indexOf(part[1]) };
  }

  // ctx: { level, solved }. Returns { text, action } where action may be "hint" or "quiz".
  function ask(question, ctx) {
    var q = String(question || "").trim().slice(0, 300);
    var level = ctx.level, solved = !!ctx.solved;
    if (!q) return { text: "Ask me anything about this level, for example: what does -l mean?" };
    if (/^(hi|hello|hey|yo)\b/i.test(q)) return { text: "Hi! I am Rex. Ask me for a hint, what a word means, or say quiz me." };
    if (/thank|thx|great|awesome/i.test(q)) return { text: "You are doing great. Keep typing the commands yourself, that is how it sticks." };
    if (/quiz|test me|question me/i.test(q)) {
      return solved ? { text: "Quiz time!", action: "quiz" } : { text: "Solve this level first, then I will quiz you on it." };
    }
    if (/\bhint|\bstuck\b|\bclue\b|\bhelp me\b|\bgive up\b/i.test(q)) return { text: "Here is a nudge.", action: "hint" };
    if (/\banswer\b|solution|tell me the command/i.test(q)) {
      return solved
        ? { text: "The command was: " + level.cmd }
        : { text: "Try the Hint first. If you are still stuck, press Show answer, then type it yourself." };
    }
    var found = lookup(q);
    if (found.length) return { text: found.join("\n") };
    for (var i = 0; i < CONCEPTS.length; i++) {
      if (CONCEPTS[i][0].test(q)) return { text: CONCEPTS[i][1] };
    }
    if (/\bwhy\b|best way|\bexplain\b|reason|simply|easy/i.test(q)) {
      return solved && level.why
        ? { text: level.why.text }
        : { text: "The idea: " + level.learn + " Finish the mission and I will explain why this is the best way." };
    }
    if (/part|each|break|mean/i.test(q)) {
      return solved && level.why
        ? { text: level.why.parts.map(function (p) { return p[0] + " = " + p[1]; }).join("\n") }
        : { text: "Finish the mission to unlock the full breakdown. Or ask about one option, like: what does -l mean?" };
    }
    return { text: "I did not get that. Try: hint, what does -l mean, what is a pipe, why this command, or quiz me." };
  }

  R.tutor = { diagnose: diagnose, hint: hint, ask: ask, makeQuiz: makeQuiz, lookup: lookup };

  if (typeof module !== "undefined" && module.exports) module.exports = R.tutor;
})(typeof globalThis !== "undefined" ? globalThis : this);
