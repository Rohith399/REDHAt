# RHEL Quest

**Learn Red Hat Enterprise Linux (RHEL 9) by playing.** 200 levels take a complete beginner from the first install to advanced system administration. A friendly AI tutor named Rex helps on every level.

> Play online: **https://rohith399.github.io/REDHATBOB/** (live after you publish, see [Publish on GitHub](#publish-on-github))

You type real Linux commands into a simulated terminal. Nothing runs on your computer, so it is completely safe to experiment.

## Why it is good for beginners

Every level has three simple steps:

| Step | What you do |
|------|-------------|
| **1. Learn** | Read a short, plain-English lesson. |
| **2. Try it** | Type the command into the practice terminal to finish the mission. |
| **3. Understand** | See **why** this command is the best way, with a part-by-part breakdown. |

You cannot skip ahead. The next level opens only after you type the correct command.

## The 10 worlds (200 levels)

| World | Levels | Topics |
|-------|--------|--------|
| 1. Install & First Boot | 1-20 | version, hardware, hostname, time, subscription, first update |
| 2. Shell Basics | 21-40 | ls, cd, man, history, variables, aliases |
| 3. Files & Directories | 41-60 | mkdir, cp, mv, rm, redirection, find |
| 4. Text, Pipes & Editing | 61-80 | grep, pipes, sort, cut, sed, awk, vi |
| 5. Users, Groups & Permissions | 81-100 | useradd, groups, sudo, chmod, chown |
| 6. Packages & Repositories | 101-120 | dnf, rpm, repos, modules |
| 7. Processes & Services | 121-140 | ps, kill, jobs, systemctl, targets |
| 8. Networking | 141-160 | ip, nmcli, ss, DNS, ssh, scp |
| 9. Storage & Filesystems | 161-180 | partitions, XFS, fstab, LVM, swap |
| 10. Security, Boot & Mastery | 181-200 | firewalld, SELinux, journalctl, cron, GRUB |

Each world has its own colour, and you earn XP and ranks from Newbie up to RHCSA/RHCE Ready.

## Rex, the AI tutor

Rex runs fully offline in the browser. There is no API key and no data is sent anywhere. Rex can:

- give **hints that get more specific** each time (first word, then word count, then a masked outline);
- explain **why a wrong command failed** (typo, wrong tool, missing option, wrong order, capital letters) without giving away the answer;
- **answer questions** such as "what does -l mean?", "what is a pipe?" or "why this command?";
- **quiz you** after each level with a multiple-choice question.

## Quick start

### Option A: just open it

Double-click `index.html`. It opens in your browser and needs nothing else.

### Option B: local server

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080. If you have Node.js 20 or newer, `npm start` does the same.

Your progress is saved in your browser (`localStorage`). The **Reset progress** button starts over.

## Publish on GitHub

1. Create an empty **public** repository at https://github.com/new (leave "Add a README" unticked).
2. Push the code (the repository name is optional and defaults to `rhel-quest`):

   ```bash
   ./publish.sh YOUR_USERNAME REPO_NAME
   ```

   When asked for a password, use a [personal access token](https://github.com/settings/tokens) with the `repo` and `workflow` permissions.
3. In the repository open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Wait about a minute. The workflow in `.github/workflows/pages.yml` publishes the game at `https://YOUR_USERNAME.github.io/REPO_NAME/`.

## Tests

Requires Node.js 20 or newer:

```bash
npm test
```

The tests check that:

- there are exactly 10 worlds and 200 levels;
- every level accepts its own official answer;
- every level has a "why" explanation that matches its command;
- Rex's hints, diagnosis, chat and quiz work and never leak the answer early.

## Add or change levels

Levels live in `js/levels/worldNN.js`. Each level is an array:

```js
[title, learn, task, command, output, optionalRegExp]
```

- `command` is the official answer (extra spaces are ignored).
- `optionalRegExp` accepts other valid forms, such as `-lah` or `-alh`.

Each level also needs a matching entry, in the same position, in `js/why/whyNN.js`:

```js
[command, "why this is the best way", [["part", "what it means"], ...]]
```

Keep each world at 20 levels, or update `tests/levels.test.js`.

## Project layout

```
index.html        the page
styles.css        colours and layout
js/engine.js      level loading and answer matching
js/app.js         screen, progress, XP and ranks
js/tutor.js       Rex the AI tutor (hints, diagnosis, chat, quiz)
js/levels/        the 200 levels (10 files)
js/why/           the 200 "why this command" explanations (10 files)
tests/            automated tests
server.js         local static server (127.0.0.1 only)
publish.sh        pushes the project to GitHub
.github/          CI tests and GitHub Pages deployment
```

## Disclaimer

RHEL Quest is an independent learning project. It is not affiliated with or endorsed by Red Hat, Inc. Red Hat and RHEL are trademarks of Red Hat, Inc.

## License

MIT, see [LICENSE](LICENSE).
