# Orbit

A mobile-first study app for Punjab diploma Maths I, Maths II and Python. It includes short English and Hinglish lessons, interactive graphs, timed mock papers, flashcards and a browser-based MicroPython editor.

## Run locally

Run `python3 -m http.server 8000 --directory docs` from the repository root and open [localhost](http://localhost:8000/). No package installation or build step is required.

## Tests

Use Node.js 22 or newer from the repository root.

```sh
node tests/course.mjs
node tests/exams.mjs
```

## Publishing

The web app is served directly from `docs/`. For GitHub Pages use **Settings → Pages → Deploy from a branch → main → /docs**. The public project URL is [Orbit on GitHub Pages](https://hackero112.github.io/orbit-learn/) after Pages is enabled. GitHub then deploys changes pushed to this folder on main.

## Maintaining Orbit

- Edit lessons and Python challenges in `docs/course.js` and written mocks in `docs/exams.js`.
- The interface lives in `docs/index.html`, `docs/app.js` and `docs/style.css`.
- The MicroPython worker and interpreter live in `docs/python/`. Bundled assets and their licenses are included.
- Update the cache version in `docs/sw.js` when shipping changed web files. Keep URLs relative to the project directory.
- Study progress, drafts and notes are local to the current browser and origin. Use the profile menu to export a backup before switching devices or URLs, then import it at the destination.
