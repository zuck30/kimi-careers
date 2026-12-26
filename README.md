# kimi careers rebuild

a static rebuild of [careers.kimi.ai](https://careers.kimi.ai/) using html, tailwind css and vanilla javascript. it reproduces the pixel-art look, the seven-scene scroll journey, the landing menu, the about story, the hiring process orbit, the jobs orbit and detail views, the footer, mobile navigation, custom retro cursors and the original animations and assets.

## run locally

```bash
npm install
npm start
```

open `http://127.0.0.1:3000`. the bundled `server.mjs` serves the clean routes `/`, `/land-on`, `/about-us`, `/campus` and `/social`. any static server that resolves folder `index.html` files works as well (for example `python3 -m http.server 8080`).

## build css

tailwind is compiled into `assets/site.css`:

```bash
npm run build:css
```

use `npm run watch:css` while editing `assets/tailwind.css` or any html / js template.

## pages and routes

| route | file | what it shows |
| --- | --- | --- |
| `/` | `index.html` | hero → mission → landing → about → exploration → application → join / footer |
| `/land-on` | `land-on/index.html` | the story starting at the lunar landing menu |
| `/about-us` | `about-us/index.html` | the story starting at "build your own job" (`#aboutUs`, `#applicationProcess` supported) |
| `/campus` | `campus/index.html` | campus recruiting orbit, job cards, detail carousel and apply links |
| `/social` | `social/index.html` | experienced hiring orbit, job cards, detail carousel and apply links |

## interactions

- mouse wheel, trackpad, `↑` / `↓`, `page up` / `page down`, `space`, and vertical touch swipes move through the story scenes.
- the hero zooms into the eclipse, the mission arc types itself out, and the landing menu draws hover rays toward the moon and nebula.
- the landing campus and featured role buttons open the jobs orbit as an overlay and update the url; back returns to the landing scene. direct visits to `/campus` and `/social` show the same views as pages.
- desktop job orbit: hover a card to flip it and change the center title and highlighted category; scroll down or click a card to open the detail carousel; `←` / `→`, wheel, previous / next arrows and side cards navigate roles; back returns to the orbit.
- compact viewports open the focused job detail directly, matching the original mobile flow.
- the exploration scene counts up when it settles; hovering or focusing a column runs the randomized pixel-dissolve reveal.
- the application scene orbits the four process illustrations; hovering pauses it and shows the bordered step card. on compact viewports tapping a step focuses it and updates the panel below.
- header links play the shuffle hover animation; mobile menu opens as a full-height drawer and locks scene navigation while open.

## structure

```text
index.html, about-us/, land-on/, campus/, social/   page shells
assets/tailwind.css                                 tailwind source + custom keyframes and pixel css
assets/site.css                                     compiled tailwind output
assets/js/common.js                                 header, mobile menu, shuffle text, star twinkle helper
assets/js/story.js                                  scroll story, land-on, pixel flow, explore, process
assets/js/jobs.js                                   job data, orbit, detail view and text-card textures
assets/fonts/                                       fusion pixel 12px mono
assets/cursors/                                     retrosmart cursor images
assets/icons/                                       pixel logo, arrows, ring, swipes and land-on buttons
assets/scenes/                                      original hero, land-on, about-us media
assets/backgrounds/                                 captured static frames of the original webgl backdrops
server.mjs                                          zero-dependency preview server
```

job card front images are pre-generated in `assets/scenes/land-on/jobs/generated/` from the original card template, avatars and pixel font. all copy, job data, apply links, category names and footer links match the live site.
