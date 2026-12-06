# Stray to Stay

Three browser rescue-and-care games: cat, dog and rabbit.

```
index.html          home page that links to the three games
games/cat/          cat game
games/dog/          dog game
games/rabbit/       rabbit game
```

Each game is plain HTML, CSS and JavaScript. There is no build step.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Host it

Any static host works. For GitHub Pages: push to GitHub, then go to
Settings → Pages → Deploy from branch → `main` / root.

## Saves

Each game saves in the browser (localStorage). Saves do not move between
sites on their own. To carry progress over, use the game's save-to-file
button, then load that file on the new site.

