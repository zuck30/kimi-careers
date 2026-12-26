# kimi careers rebuild

a static rebuild of careers.kimi.ai using html, tailwind css and vanilla javascript. it reproduces the pixel-art look, the seven-scene scroll journey, the landing menu, the about story, the hiring process orbit, the jobs orbit and detail views, the footer, mobile navigation, custom retro cursors and the original animations and assets.

## run locally

```bash
npm install
npm start
```

open `http://127.0.0.1:3000`. the bundled `server.mjs` serves the clean routes `/`, `/land-on`, `/about-us`, `/campus` and `/social`. any static server that resolves folder `index.html` files works as well (for example `python3 -m http.server 8080`).

## build

```bash
npm run build
npm run preview
```

`npm run build` compiles tailwind into `assets/site.css` and copies the deployable site into `dist/`. `npm run preview` serves `dist/` at `http://127.0.0.1:3000` so the production output can be checked locally. use `npm run watch:css` while editing `assets/tailwind.css` or any html / js template.
