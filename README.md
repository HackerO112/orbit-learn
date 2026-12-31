<img src=".github/readme-cover.svg" width="100%" alt="Orbit — Study in English and Hinglish." />

[Visual tour](#tour)　·　[**Open Orbit ↗**](https://hackero112.github.io/orbit-learn/)　·　[Run locally](#guide-1)　·　[Tests](#guide-2)　·　[Publishing](#guide-3)

# Orbit

Pick a Punjab diploma Maths I, Maths II or Python lesson. Try a graph or run code in the browser, then test recall with flashcards or a timed paper.

> **Try Code Lab**  
> Run `print(sum(range(1, 6)))` in the Python editor. The result should be `15`. Change the upper bound and predict the next result.

<sub>I built this project with substantial help from AI tools, from early design through code and revisions.</sub>

---

<a name="tour"></a>

## A lesson in three screens

<a href=".github/walkthrough.jpg"><img src=".github/walkthrough.jpg" width="100%" alt="Orbit home, a trigonometry lesson and the Python Code Lab." /></a>

<sub>Browser captures at a phone-sized viewport.</sub>

1. Tap **Start lesson** to open the current mission.
2. Study the worked example and the accompanying graph.
3. Switch to **Code Lab** to run a Python experiment.

<a name="guide-1"></a>

## Run locally

Run `python3 -m http.server 8000 --directory docs` from the repository root and open [localhost](http://localhost:8000/). No package installation or build step is required.

<a name="guide-2"></a>

## Tests

Use Node.js 22 or newer from the repository root.

```sh
node tests/course.mjs
node tests/exams.mjs
```

<a name="guide-3"></a>

## Publishing

The web app is served directly from `docs/`. For GitHub Pages use **Settings → Pages → Deploy from a branch → main → /docs**. The public project URL is [Orbit on GitHub Pages](https://hackero112.github.io/orbit-learn/) after Pages is enabled. GitHub then deploys changes pushed to this folder on main.

## Maintaining Orbit

- Edit lessons and Python challenges in `docs/course.js` and written mocks in `docs/exams.js`.
- The interface lives in `docs/index.html`, `docs/app.js` and `docs/style.css`.
- The MicroPython worker and interpreter live in `docs/python/`. Bundled assets and their licenses are included.
- Update the cache version in `docs/sw.js` when shipping changed web files. Keep URLs relative to the project directory.
- Study progress, drafts and notes are local to the current browser and origin. Use the profile menu to export a backup before switching devices or URLs, then import it at the destination.
