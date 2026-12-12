# Stray to Stay

Three browser rescue-and-care games for kids: cat, dog and rabbit. Each one is built on three.js, with no build step. Each game is an `index.html` with its code split into `css/` and `js/` files. The player rescues a stray, raises its babies, and cares for a growing household.

## Where things are

- `games/cat/`, `games/dog/`, `games/rabbit/`: one game each. **Before touching a game, read its own `CLAUDE.md`.** It has the code map, save format, every feature with its rules, how to verify each one, and the user's decisions.
- `shared/`: code shared by the games. `helpers.js` holds small helpers that are word-for-word identical in every game (`$`, `clamp`, `rnd`, `chance`, `esc`, `shade`). A game loads it by relative path (`../../shared/helpers.js`), with no build and no CDN. Today the cat, the dog and the rabbit all load it.
- `index.html`: the home page that links to the three games.
- `README.md`: how to run and host the games, for people.
- `.ai/`: private progress notes (ignored by git).
- `games/<animal>/tests/` and `tests/`: browser tests (Playwright). `playwright.config.js` and `package.json` set them up; the games themselves still need no build or install.
- `factory/` and `.claude/`: the software factory (see below).

| Game | three.js |
|---|---|
| Cat | r128, bundled as `games/cat/three.min.js`, CDN fallback |
| Dog | r128 from cdnjs, jsdelivr fallback |
| Rabbit | 0.170.0 ES module from jsdelivr |

The live site is GitHub Pages: https://shakeelshahzad.github.io/stray-to-stay/. It deploys from `main` each time the user merges a pull request.

## How to work

1. **Scope.** Work in one game folder. A change that should apply to all three games goes to each game separately, adapted to that animal, and each game stays self-contained. The one exception is `shared/`: code that is identical across games may go there, and everything game-specific stays in the game's folder. A change to `shared/` affects every game that loads it (today the cat, the dog and the rabbit), and the checks then run every game's tests.
2. **Branch.** Start each piece of work on a new branch from the latest `origin/main`, named `<animal>/<short-task>` (for example `cat/kitten-tap-area`), or `shared/<short-task>` for repo-wide files. `main` is protected: changes reach it only through a pull request that the user merges. A session in its own worktree is already on its own branch.
3. **Saves.** Keep old saves loading. Add new state fields with defaults in the game's migration function, and never rename or remove existing fields. Test with an old save every time.
4. **Test** in your own browser pane against a local server. Start it from the repo root with `python3 -m http.server 8770 --bind 127.0.0.1` (or the `stray-to-stay` entry in `.claude/launch.json`), then open `http://127.0.0.1:8770/games/<animal>/`. Check desktop and a 375x812 window, and finish with zero console errors. Run the verification steps in the game's `CLAUDE.md` for every feature you touched, and for anything that shares code with it. Then run the browser tests: `npm ci` once in a fresh checkout, then `npx playwright test games/<animal>/` (or `npx playwright test` for all). They run headless and start their own server; `PORT=<n>` picks its port (default 8780). Add a test for each new feature.
5. **Live site.** On the GitHub Pages site, only check that a page loads. Never start, play or reset a game there: it shares saves with the user's own browser, and playing there overwrites their progress.
6. **Commit** after testing. Stage only your own game folder (`git add games/<animal>/`) and write a short message that starts with the game name, for example `Cat: fix kitten tap area`. Remove test hooks and one-off test files before committing. The tests in `tests/` folders stay. If git reports a locked index, wait and retry.
7. **Pull request.** Push your branch and open a pull request into `main` with `gh pr create`. Keep one pull request per task, and keep games in separate pull requests. Never push to `main` and never merge: the user reviews and merges, and the merge deploys the site.
8. **Report.** End with what changed, the pull request link, how you tested, and what you could not test.

Git history is the backup. Make no copies of old versions (`backup/` folders, `index.vN.html` files).

## Assets

- Use only CC0, or CC-BY with a credit line. Avoid non-commercial, share-alike (SA) and no-derivatives licenses.
- Store files inside the game, for example `games/<animal>/assets/models/` and `games/<animal>/assets/sounds/`. Never hotlink.
- Record every asset in `games/<animal>/assets/CREDITS.md`: file, source URL, author, license, and the credit text for CC-BY.
- Sounds: mono OGG, trimmed, ideally under 100 KB each. Models: GLB, checked with three.js GLTFLoader at the game's three.js version.
- Keep the code-made sounds and shapes as a fallback when a file fails to load.

## The user

- The user is not a game developer. Explain in plain words, and describe changes as what the player will see.
- The games are for children: keep events gentle, and avoid injury or scary content.
- Ask before adding a new dependency or a big refactor, and before any change that affects all three games in a way the user did not ask for.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through intake → spec → build → gate → review → approve, one PR per issue, one job at a time (`concurrency` in `factory/config.json`). Only issues opened by someone in `factory/config.json` `allowed_users` run. State is in `factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks: browser tests are turned off, so `factory/checks.sh` passes without running them; `CHECKS_RUN=1` runs the Playwright tests for the games a branch changed (all of them when files outside `games/` changed). Dashboard: `cd factory && python3 -m http.server`, then open http://localhost:8000/dashboard.html.

- The user chose to let the factory merge. `factory/config.json` `auto_merge` decides which approved PRs it merges itself: `all` (the user's choice), `low-risk` or `off`. It merges only through `factory/bin/job merge`, after syncing with `main` and rerunning the tests, using the user's admin bypass (`gh pr merge --admin`). Escalated PRs wait for the user, labeled `factory:needs-human`.
- `.claude/settings.json` denies typing merge, review-approval and push-to-main commands, so only the factory script merges. Outside the factory, rule 7 still holds: never merge by hand.
- A factory job uses a `factory/<job-id>` branch instead of `<animal>/<task>`, and follows every other rule in this file.
- Fresh checkout setup: `npm ci`. Dev server for a job: `python3 -m http.server <port> --bind 127.0.0.1` from the checkout root, then `http://127.0.0.1:<port>/games/<animal>/`.

Each job works in its own git worktree, a full checkout of the repo at `.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
