# Stray to Stay

Three browser rescue-and-care games for kids: cat, dog and rabbit. Each one is a single `index.html` built on three.js, with no build step. The player rescues a stray, raises its babies, and cares for a growing household.

## Where things are

- `games/cat/`, `games/dog/`, `games/rabbit/`: one game each. **Before touching a game, read its own `CLAUDE.md`.** It has the code map, save format, every feature with its rules, how to verify each one, and the user's decisions.
- `index.html`: the home page that links to the three games.
- `README.md`: how to run and host the games, for people.
- `.ai/`: private progress notes (ignored by git).

| Game | Live artifact | three.js |
|---|---|---|
| Cat | https://claude.ai/artifact/Hrxta7zraGho7ZVq56qYYJ | r128, bundled as `games/cat/three.min.js`, CDN fallback |
| Dog | https://claude.ai/artifact/8fi5fkwiu4KnxgXwSVAF62 | r128 from cdnjs, jsdelivr fallback |
| Rabbit | https://claude.ai/artifact/7hkbYUzvwVttVAMbbkJ8kr | 0.170.0 ES module from jsdelivr |

The artifacts are shared with the user's organization, so a publish is visible to others right away.

## How to work

1. **Scope.** Work in one game folder. A change that should apply to all three games goes to each game separately, adapted to that animal, and each game stays self-contained.
2. **Branch.** Work on `main`. Use a worktree branch only when another session is editing the same game at the same time, then merge.
3. **Saves.** Keep old saves loading. Add new state fields with defaults in the game's migration function, and never rename or remove existing fields. Test with an old save every time.
4. **Test** in your own browser pane against a local server. Start it from the repo root with `python3 -m http.server 8770 --bind 127.0.0.1` (or the `stray-to-stay` entry in `.claude/launch.json`), then open `http://127.0.0.1:8770/games/<animal>/`. Check desktop and a 375x812 window, and finish with zero console errors. Run the verification steps in the game's `CLAUDE.md` for every feature you touched, and for anything that shares code with it.
5. **Live links.** On a live artifact link, only check that the page loads. Never start, play or reset a game there: the live link shares saves with the user's own browser, and playing there overwrites their progress.
6. **Commit** after testing. Stage only your own game folder (`git add games/<animal>/`) and write a short message that starts with the game name, for example `Cat: fix kitten tap area`. Remove test hooks and test files before committing. If git reports a locked index, wait and retry. Do not push: the user decides when to push.
7. **Publish.** Republish the game's artifact from the committed `games/<animal>/` files (include `three.min.js` for cat), then confirm the artifact's new version is live.
8. **Report.** End with what changed, the commit hash, the artifact version, how you tested, and what you could not test.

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
