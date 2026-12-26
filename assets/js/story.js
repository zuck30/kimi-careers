/* The seven-scene scroll journey used on /, /land-on and /about-us. */
(function () {
  "use strict";

  const storyEl = document.getElementById("story");
  if (!storyEl) return;

  const body = document.body;
  const DESKTOP_QUERY = window.matchMedia("(min-width: 1024px)");
  const ALL_SCENES = ["hero", "eclipse", "landon", "about", "exploration", "application", "join"];
  const URL_BY_SCENE = {
    hero: "/",
    eclipse: "/",
    landon: "/land-on/",
    about: "/about-us/",
    exploration: "/about-us/",
    application: "/about-us/",
    join: "/about-us/"
  };
  const NAV_ALIASES = {
    aboutUs: "about",
    about: "about",
    exploration: "exploration",
    applicationProcess: "application",
    application: "application",
    joinUs: "join",
    join: "join",
    hero: "hero",
    eclipse: "eclipse",
    landon: "landon"
  };
  const PIXEL_SCENE_INDEX_DESKTOP = { about: 3, exploration: 4, application: 5, join: 6 };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const smoothstep = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  function sceneList() {
    return ALL_SCENES.filter((name) => name !== "exploration" || DESKTOP_QUERY.matches);
  }
  function desktopIndexOf(name) {
    return PIXEL_SCENE_INDEX_DESKTOP[name] ?? ALL_SCENES.indexOf(name);
  }

  const sceneEls = {};
  storyEl.querySelectorAll(".story-scene").forEach((el) => {
    sceneEls[el.dataset.scene] = el;
  });

  let list = sceneList();
  let currentName = "hero";
  let transitioning = false;
  let overlayTarget = null;
  let lastSettleAt = 0;

  function desiredUrl(name) {
    return URL_BY_SCENE[name] || "/";
  }
  function normalizePath(p) {
    return p.replace(/\/+$/, "") || "/";
  }
  function isSamePath(url) {
    const current = normalizePath(location.pathname);
    const target = normalizePath(url.split("#")[0]);
    return current === target;
  }

  /* ------------------------------------------------------------------ */
  /* Generic CSS variable / WAAPI tween helpers                         */
  /* ------------------------------------------------------------------ */
  const varRafs = new WeakMap();
  function animateVar(el, prop, from, to, duration, ease = smoothstep, onDone) {
    let map = varRafs.get(el);
    if (!map) {
      map = new Map();
      varRafs.set(el, map);
    }
    const previous = map.get(prop);
    if (previous) cancelAnimationFrame(previous);
    const start = performance.now();
    el.style.setProperty(prop, String(from));
    const tick = (now) => {
      const p = clamp((now - start) / duration, 0, 1);
      const v = from + (to - from) * ease(p);
      el.style.setProperty(prop, String(v));
      if (p < 1) {
        map.set(prop, requestAnimationFrame(tick));
      } else {
        map.delete(prop);
        if (onDone) onDone();
      }
    };
    map.set(prop, requestAnimationFrame(tick));
  }
  function setVar(el, prop, value) {
    el.style.setProperty(prop, String(value));
  }

  /* ------------------------------------------------------------------ */
  /* Hero reveal / entrance                                              */
  /* ------------------------------------------------------------------ */
  function restartReveal(scene) {
    if (!scene) return;
    const items = scene.querySelectorAll(".replay-reveal");
    items.forEach((item) => item.classList.add("reveal-paused"));
    void scene.offsetWidth;
    requestAnimationFrame(() => {
      items.forEach((item) => item.classList.remove("reveal-paused"));
    });
  }
  function pauseReveal(scene) {
    if (!scene) return;
    scene.querySelectorAll(".replay-reveal").forEach((item) => item.classList.add("reveal-paused"));
  }

  let heroHasEntered = false;
  function startHeroEntrance() {
    setVar(storyEl, "--hero-enter-progress", 0);
    setVar(storyEl, "--hero-camera-progress", 0);
    setVar(storyEl, "--hero-copy-dismiss-progress", 0);
    animateVar(storyEl, "--hero-enter-progress", 0, 1, 1150, smoothstep);
    restartReveal(sceneEls.hero);
    heroHasEntered = true;
  }
  function prepareHeroBackward() {
    restartReveal(sceneEls.hero);
    const cam = Number(storyEl.style.getPropertyValue("--hero-camera-progress")) || 0;
    const dis = Number(storyEl.style.getPropertyValue("--hero-copy-dismiss-progress")) || 0;
    setVar(storyEl, "--hero-enter-progress", 1);
    setVar(storyEl, "--hero-camera-progress", cam);
    setVar(storyEl, "--hero-copy-dismiss-progress", dis);
    animateVar(storyEl, "--hero-camera-progress", cam, 0, 700, smoothstep);
    animateVar(storyEl, "--hero-copy-dismiss-progress", dis, 0, 500, smoothstep);
    heroHasEntered = true;
  }
  function heroCameraLeave() {
    const cam = Number(storyEl.style.getPropertyValue("--hero-camera-progress")) || 0;
    const dis = Number(storyEl.style.getPropertyValue("--hero-copy-dismiss-progress")) || 0;
    animateVar(storyEl, "--hero-camera-progress", cam, 1, 760, smoothstep);
    animateVar(storyEl, "--hero-copy-dismiss-progress", dis, 1, 520, smoothstep);
  }

  /* ------------------------------------------------------------------ */
  /* Mission scene: curved typewriter text                               */
  /* ------------------------------------------------------------------ */
  const ARC_TEXT = "Seeking the optimal path from energy to intelligence";
  let arcLetters = [];
  let arcTypingRun = 0;

  function buildMissionArc() {
    const g = document.getElementById("mission-arc-letters");
    if (!g) return;
    const chars = Array.from(ARC_TEXT);
    const isWide = (ch) => /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/u.test(ch);
    const charWidth = (ch) => (isWide(ch) ? 18 : 9);
    const advances = chars.map(() => 0);
    for (let i = 1; i < chars.length; i++) {
      advances[i] = advances[i - 1] + (charWidth(chars[i - 1]) + charWidth(chars[i])) / 2 + 1.8;
    }
    const total = advances[advances.length - 1] || 0;
    const spanDeg = Math.max(110, (total / 180) * (180 / Math.PI));
    const startDeg = -94 + (110 - spanDeg) / 2;
    g.innerHTML = "";
    arcLetters = chars.map((ch, i) => {
      const t = startDeg + (total > 0 ? (spanDeg * advances[i]) / total : 0);
      const rad = (t * Math.PI) / 180;
      const x = 720 + 180 * Math.cos(rad);
      const y = 405 + 180 * Math.sin(rad);
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", x.toFixed(3));
      text.setAttribute("y", y.toFixed(3));
      text.setAttribute("transform", `rotate(${t + 90} ${x.toFixed(3)} ${y.toFixed(3)})`);
      text.textContent = ch;
      text.setAttribute("xml:space", "preserve");
      g.appendChild(text);
      return text;
    });
  }

  function typeMissionArc() {
    const run = ++arcTypingRun;
    arcLetters.forEach((el) => el.classList.remove("is-visible"));
    const startDelay = 160;
    arcLetters.forEach((el, i) => {
      setTimeout(() => {
        if (run !== arcTypingRun) return;
        el.classList.add("is-visible");
      }, startDelay + i * 42);
    });
  }

  function prepareMissionEnter() {
    setVar(sceneEls.eclipse, "--scene-enter-progress", 0);
    animateVar(sceneEls.eclipse, "--scene-enter-progress", 0, 1, 760, smoothstep);
    typeMissionArc();
  }

  /* ------------------------------------------------------------------ */
  /* Landing scene: hover rays + buttons                                  */
  /* ------------------------------------------------------------------ */
  const landingScene = sceneEls.landon;
  const landingInterface = landingScene.querySelector("[data-landing-interface]");
  const landingRays = landingScene.querySelector("[data-landing-rays]");
  const landingButtons = landingScene.querySelectorAll(".landing-btn");
  let landingHover = null;
  let landingTwinkle = null;

  function initLandingTwinkle() {
    const c = landingScene.querySelector("[data-landing-twinkle]");
    if (!c || !window.KimiCommon || !window.KimiCommon.createTwinkle) return;
    landingTwinkle = window.KimiCommon.createTwinkle(c, {
      count: 78,
      avoid: (nx, ny) => (nx < 0.6 && ny > 0.44) || (nx > 0.24 && nx < 0.8 && ny > 0.36 && ny < 0.58)
    });
    landingTwinkle.start();
  }

  function buildLandingRays(type) {
    landingRays.innerHTML = "";
    const w = window.innerWidth;
    const h = window.innerHeight;
    landingRays.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const ns = "http://www.w3.org/2000/svg";
    const addLine = (group, x1, y1, x2, y2, delay) => {
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("class", "ray-line");
      if (delay) line.style.animationDelay = `${delay}ms`;
      group.appendChild(line);
    };
    const addEndpoint = (group, x, y, delay) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "ray-end");
      g.style.transformBox = "fill-box";
      g.style.transformOrigin = `${x}px ${y}px`;
      if (delay) g.style.animationDelay = `${delay}ms`;
      const outer = document.createElementNS(ns, "circle");
      outer.setAttribute("cx", x);
      outer.setAttribute("cy", y);
      outer.setAttribute("r", 6);
      const inner = document.createElementNS(ns, "circle");
      inner.setAttribute("cx", x);
      inner.setAttribute("cy", y);
      inner.setAttribute("r", 1.7);
      inner.setAttribute("fill", "#fff");
      g.appendChild(outer);
      g.appendChild(inner);
      group.appendChild(g);
    };

    if (type === "campus") {
      const r = landingScene.querySelector(".landing-btn-campus").getBoundingClientRect();
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "ray-campus");
      const x = r.left + r.width / 2 - 4;
      const y1 = r.bottom - 2;
      const y2 = y1 + (window.innerWidth < 768 ? 86 : 148);
      addLine(g, x, y1, x, y2, 0);
      addEndpoint(g, x, y2, 80);
      landingRays.appendChild(g);
    } else if (type === "social") {
      const r = landingScene.querySelector(".landing-btn-social").getBoundingClientRect();
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "ray-social");
      const compact = window.innerWidth < 768;
      const rays = compact
        ? [
            [r.left + r.width * 0.3, r.top + 2, r.left + r.width * 0.38, r.top - 42],
            [r.left + r.width * 0.52, r.top + 2, r.left + r.width * 0.68, r.top - 86],
            [r.left + r.width * 0.72, r.top + 2, r.left + r.width * 0.9, r.top - 58]
          ]
        : [
            [r.left + r.width * 0.3, r.top + 2, r.left + r.width * 0.76, r.top - 128],
            [r.left + r.width * 0.42, r.top + 2, r.left + r.width * 1.45, r.top - 170],
            [r.left + r.width * 0.56, r.top + 2, r.left + r.width * 2.2, r.top - 96],
            [r.left + r.width * 0.76, r.top + 2, r.left + r.width * 3.0, r.top - 300]
          ];
      rays.forEach(([x1, y1, x2, y2], i) => {
        addLine(g, x1, y1, x2, y2, i * 40);
        addEndpoint(g, x2, y2, 140 + i * 60);
      });
      landingRays.appendChild(g);
    }
  }

  function setLandingHover(type) {
    if (landingHover === type) return;
    landingHover = type;
    if (!type) {
      landingRays.removeAttribute("data-hover");
      return;
    }
    if (type === "campus" || type === "social") {
      buildLandingRays(type);
      landingRays.setAttribute("data-hover", type);
    } else {
      landingRays.removeAttribute("data-hover");
    }
  }

  function setLandingInteractive(on) {
    landingInterface.classList.toggle("is-interactive", !!on && !overlayTarget && !transitioning);
    landingInterface.classList.toggle("is-dismissed", !on || !!overlayTarget);
  }

  landingButtons.forEach((btn) => {
    const type = btn.dataset.landing;
    btn.addEventListener("pointerenter", () => setLandingHover(type));
    btn.addEventListener("focus", () => setLandingHover(type));
    btn.addEventListener("pointerleave", () => setLandingHover(null));
    btn.addEventListener("blur", () => setLandingHover(null));
    btn.addEventListener("click", (e) => {
      if (transitioning) {
        e.preventDefault();
        return;
      }
      if (type === "about") {
        e.preventDefault();
        setLandingHover(null);
        jumpByName("aboutUs", false);
        return;
      }
      if (overlayTarget) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      setLandingHover(null);
      openJobsOverlay(type);
    });
  });

  function prepareLandingEnter() {
    landingHover = null;
    landingRays.removeAttribute("data-hover");
    setVar(sceneEls.landon, "--landing-ui-progress", 0.55);
    setLandingInteractive(false);
    animateVar(sceneEls.landon, "--landing-ui-progress", 0.55, 0, 620, smoothstep, () => {
      if (currentName === "landon" && !overlayTarget) setLandingInteractive(true);
    });
  }

  function landingSetUiHidden(hidden, duration = 420) {
    const cur = Number(sceneEls.landon.style.getPropertyValue("--landing-ui-progress")) || 0;
    const target = hidden ? 1 : 0;
    if (hidden) setLandingInteractive(false);
    animateVar(sceneEls.landon, "--landing-ui-progress", cur, target, duration, smoothstep, () => {
      if (!hidden && currentName === "landon" && !overlayTarget) setLandingInteractive(true);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Jobs overlay hosted inside the story                                */
  /* ------------------------------------------------------------------ */
  const jobsOverlayEl = document.getElementById("jobs-overlay");

  function openJobsOverlay(target) {
    if (!window.KimiJobs || !jobsOverlayEl) {
      window.location.href = `/${target}/`;
      return;
    }
    overlayTarget = target;
    setLandingInteractive(false);
    landingSetUiHidden(true);
    history.pushState({ jobsOverlay: target, fromStory: true }, "", `/${target}/`);
    jobsOverlayEl.classList.remove("hidden");
    jobsOverlayEl.hidden = false;
    jobsOverlayEl.setAttribute("aria-hidden", "false");
    window.KimiJobs.open(target, {
      container: jobsOverlayEl,
      overlay: true,
      onBack: () => {
        if (history.state && history.state.jobsOverlay) {
          history.back();
        } else {
          closeJobsOverlay();
        }
      }
    });
  }

  function closeJobsOverlay() {
    if (!overlayTarget) return;
    overlayTarget = null;
    if (window.KimiJobs) window.KimiJobs.close();
    if (jobsOverlayEl) {
      jobsOverlayEl.classList.add("hidden");
      jobsOverlayEl.hidden = true;
      jobsOverlayEl.setAttribute("aria-hidden", "true");
      jobsOverlayEl.innerHTML = "";
    }
    if (currentName === "landon") {
      landingSetUiHidden(false, 520);
    }
  }

  window.addEventListener("popstate", () => {
    if (overlayTarget) {
      closeJobsOverlay();
    }
  });

  /* ------------------------------------------------------------------ */
  /* About scene: dithered pixel-flow video                              */
  /* ------------------------------------------------------------------ */
  const flowVideo = document.getElementById("pixel-flow-video");
  const flowCanvas = document.getElementById("pixel-flow-canvas");
  let flowCtx = null;
  let flowRaf = 0;
  let flowStarted = false;
  const FLOW_W = 360;
  const FLOW_H = 203;
  const FLOW_PALETTE = [0, 74, 147, 229];
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function initPixelFlow() {
    if (!flowCanvas || !flowVideo) return;
    flowCanvas.width = FLOW_W;
    flowCanvas.height = FLOW_H;
    flowCtx = flowCanvas.getContext("2d", { alpha: false, willReadFrequently: true });
    flowVideo.muted = true;
    flowVideo.playsInline = true;
    flowVideo.loop = true;
    flowVideo.addEventListener("canplay", () => {
      if (currentName === "about" && !flowRaf) startPixelFlow();
    });
  }

  function drawPixelFlow() {
    if (!flowCtx || !flowVideo || flowVideo.readyState < 2) return;
    flowCtx.imageSmoothingEnabled = false;
    flowCtx.drawImage(flowVideo, 0, 0, FLOW_W, FLOW_H);
    let img;
    try {
      img = flowCtx.getImageData(0, 0, FLOW_W, FLOW_H);
    } catch (e) {
      return;
    }
    const data = img.data;
    for (let y = 0; y < FLOW_H; y++) {
      const brow = BAYER[y & 3];
      for (let x = 0; x < FLOW_W; x++) {
        const i = (y * FLOW_W + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        lum = Math.pow(clamp((lum - 0.04) * 1.55, 0, 1), 0.95);
        const threshold = (brow[x & 3] + 0.5) / 16 - 0.5;
        const scale = (FLOW_PALETTE.length - 1) * lum + threshold * 0.5;
        const idx = clamp(Math.round(scale), 0, FLOW_PALETTE.length - 1);
        const v = FLOW_PALETTE[idx];
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
    }
    flowCtx.putImageData(img, 0, 0);
    flowCanvas.classList.add("is-ready");
  }

  function flowLoop() {
    if (!flowCtx) return;
    drawPixelFlow();
    flowRaf = requestAnimationFrame(flowLoop);
  }

  function startPixelFlow() {
    if (!flowVideo || !flowCanvas) return;
    const play = () => {
      if (currentName !== "about") return;
      flowVideo.play().catch(() => {});
      if (!flowRaf) flowLoop();
      flowStarted = true;
    };
    if (flowVideo.readyState >= 2) play();
    else flowVideo.addEventListener("canplay", play, { once: true });
  }

  function stopPixelFlow() {
    if (flowVideo && !flowVideo.paused) flowVideo.pause();
    if (flowRaf) {
      cancelAnimationFrame(flowRaf);
      flowRaf = 0;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Exploration scene                                                   */
  /* ------------------------------------------------------------------ */
  const EXPLORE_COLUMNS = [
    {
      countTo: 300,
      suffix: "",
      image: "/assets/scenes/about-us/process/explore-1.webp",
      title: "Solve complex problems",
      body: "Support 300 sub-agents in parallel, complete 4,000 collaborative steps, and run autonomously for 5 consecutive days. The system is not just executing tasks; it is advancing goals."
    },
    {
      countTo: 200,
      suffix: "",
      image: "/assets/scenes/about-us/process/explore-2.webp",
      title: "Global from day one",
      body: "Users span 200 countries. We are not “going overseas”, we start at the center of the world by default"
    },
    {
      countTo: 1,
      suffix: "%",
      image: "/assets/scenes/about-us/process/explore-3.webp",
      title: "1% of resources, beyond 100% of results",
      body: "With less than 1% of the resources of major tech companies, and under tight compute and staffing constraints, we build models that outperform them."
    },
    {
      countTo: 17,
      suffix: "",
      image: "/assets/scenes/about-us/process/explore-4.webp",
      title: "Young voices, equal weight",
      body: "Our youngest teammate is 17, and the average age is 29. We do not assign voice by seniority, only by judgment and results."
    },
    {
      countTo: 5,
      suffix: "",
      image: "/assets/scenes/about-us/process/explore-5.webp",
      title: "Offices in 5 global cities",
      body: "Our team spans Beijing, Shanghai, Shenzhen, Singapore, and Silicon Valley, supporting global R&D and product delivery."
    }
  ];

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function createPixelCard(card) {
    const canvas = card.querySelector(".pc-mask");
    const ctx = canvas.getContext("2d");
    const activeLayer = card.querySelector(".pc-active");
    const defaultLayer = card.querySelector(".pc-default");
    const GRID = 40;
    const CELLS = GRID * GRID;
    canvas.width = GRID;
    canvas.height = GRID;
    ctx.imageSmoothingEnabled = false;
    let active = false;
    let animRaf = 0;
    let order = shuffleArray(Array.from({ length: CELLS }, (_, i) => i));

    function applyState(isActive) {
      activeLayer.style.opacity = isActive ? "1" : "0";
      defaultLayer.style.opacity = isActive ? "0" : "1";
    }
    function failSafe() {
      ctx.clearRect(0, 0, GRID, GRID);
      applyState(active);
    }
    function setActive(next) {
      if (next === active) return;
      active = next;
      if (animRaf) cancelAnimationFrame(animRaf);
      order = shuffleArray(order.slice());
      const COVER = 200;
      const REVEAL = 200;
      const start = performance.now();
      let swapped = false;
      const frame = (now) => {
        const t = now - start;
        ctx.clearRect(0, 0, GRID, GRID);
        ctx.fillStyle = "#000";
        if (t < COVER) {
          const p = clamp(t / COVER, 0, 1);
          const count = Math.ceil(p * CELLS);
          for (let k = 0; k < count; k++) {
            const cell = order[k];
            ctx.fillRect(cell % GRID, Math.floor(cell / GRID), 1, 1);
          }
          animRaf = requestAnimationFrame(frame);
          return;
        }
        if (!swapped) {
          swapped = true;
          applyState(active);
        }
        if (t < COVER + REVEAL) {
          const p = clamp((t - COVER) / REVEAL, 0, 1);
          const count = Math.ceil(p * CELLS);
          for (let k = count; k < CELLS; k++) {
            const cell = order[k];
            ctx.fillRect(cell % GRID, Math.floor(cell / GRID), 1, 1);
          }
          animRaf = requestAnimationFrame(frame);
          return;
        }
        animRaf = 0;
        failSafe();
      };
      animRaf = requestAnimationFrame(frame);
    }
    card.addEventListener("mouseenter", () => setActive(true));
    card.addEventListener("mouseleave", () => setActive(false));
    card.addEventListener("focus", () => setActive(true));
    card.addEventListener("blur", () => setActive(false));
    card.addEventListener("click", (e) => {
      if (window.matchMedia("(pointer: coarse)").matches) {
        e.preventDefault();
        setActive(!active);
      }
    });
    return { setActive };
  }

  function buildExploration() {
    const grid = document.getElementById("explore-grid");
    if (!grid) return;
    grid.innerHTML = EXPLORE_COLUMNS.map(
      (col, i) => `
      <article class="flex min-w-0 flex-col px-1" data-explore-col="${i}">
        <div class="pixel-card" tabindex="0" role="img" aria-label="${col.title}">
          <div class="pc-layer pc-default">
            <div class="flex size-full items-end justify-start px-1">
              <span class="kpi-value"><span data-count="${col.countTo}" data-suffix="${col.suffix}">0${col.suffix}</span></span>
            </div>
          </div>
          <div class="pc-layer pc-active"><img src="${col.image}" alt="" draggable="false"></div>
          <canvas class="pc-mask" aria-hidden="true"></canvas>
        </div>
        <div class="my-8 h-px w-full bg-[#4f4f4f]"></div>
        <h2 class="mb-4 text-[18px] font-normal leading-[24px] tracking-[0.72px] text-white">${col.title}</h2>
        <p class="text-[14px] font-normal leading-[20px] tracking-[0.56px] text-[#7a7a7a]">${col.body}</p>
      </article>`
    ).join("");
    grid.querySelectorAll(".pixel-card").forEach(createPixelCard);
  }

  let countRaf = 0;
  function resetCounts() {
    if (countRaf) cancelAnimationFrame(countRaf);
    document.querySelectorAll("#explore-grid [data-count]").forEach((el) => {
      el.textContent = "0" + (el.dataset.suffix || "");
    });
  }
  function startCounts() {
    const els = Array.from(document.querySelectorAll("#explore-grid [data-count]"));
    if (!els.length) return;
    if (countRaf) cancelAnimationFrame(countRaf);
    const start = performance.now() + 380;
    const DUR = 1100;
    const tick = (now) => {
      const p = clamp((now - start) / DUR, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      els.forEach((el) => {
        const to = Number(el.dataset.count || 0);
        el.textContent = Math.round(to * eased) + (el.dataset.suffix || "");
      });
      if (p < 1) countRaf = requestAnimationFrame(tick);
      else countRaf = 0;
    };
    countRaf = requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ */
  /* Application process scene: orbiting step images                     */
  /* ------------------------------------------------------------------ */
  const PROCESS_ITEMS = [
    {
      title: "Submit your resume",
      lines: ["Browse the role list and find the right fit", "Submit your resume and portfolio"],
      image: "/assets/scenes/about-us/process/step1.webp",
      number: "01"
    },
    {
      title: "Resume review",
      lines: ["HR will review applications within 3 business days", "Qualified candidates will move to the next round"],
      image: "/assets/scenes/about-us/process/step2.webp",
      number: "02"
    },
    {
      title: "Interviews",
      lines: ["Includes role-specific and team interviews", "Get to know each other and explore what's possible together"],
      image: "/assets/scenes/about-us/process/step3.webp",
      number: "03"
    },
    {
      title: "Offer",
      lines: ["Welcome to Moonshot AI", "Start your journey to the moon"],
      image: "/assets/scenes/about-us/process/step4.webp",
      number: "04"
    }
  ];

  const processOrbit = document.getElementById("process-orbit");
  const processMobileCard = document.getElementById("process-mobile-card");
  let processWraps = [];
  let processState = {
    phase: (50 * Math.PI) / 180,
    paused: false,
    hoverIndex: null,
    focusIndex: null,
    focusTween: null,
    frontIndex: 0,
    raf: 0,
    running: false,
    lastTime: 0,
    resumeTimer: 0,
    geom: null,
    compact: false
  };

  function buildProcess() {
    if (!processOrbit) return;
    PROCESS_ITEMS.forEach((item, i) => {
      const wrap = document.createElement("div");
      wrap.className = `process-item-wrap ${i < 2 ? "tip-right" : "tip-left"}`;
      wrap.dataset.i = String(i);
      wrap.innerHTML = `
        <button class="process-item" type="button" aria-label="${item.title}">
          <img src="${item.image}" alt="${item.title}" draggable="false">
        </button>
        <div class="process-tooltip" role="tooltip">
          <div class="process-tooltip-head">
            <h3 class="process-tooltip-title">${item.title}</h3>
            <span class="process-tooltip-num">${item.number}</span>
          </div>
          <div class="process-tooltip-desc">${item.lines.map((l) => `<p>${l}</p>`).join("")}</div>
        </div>`;
      const btn = wrap.querySelector(".process-item");
      const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

      btn.addEventListener("pointerenter", () => {
        if (!canHover() || !processState.running) return;
        processState.hoverIndex = i;
        processState.paused = true;
        processOrbit.classList.add("has-hover");
        processWraps.forEach((w, k) => w.classList.toggle("is-hovered", k === i));
      });
      btn.addEventListener("pointerleave", () => {
        if (!canHover()) return;
        if (processState.hoverIndex === i) {
          processState.hoverIndex = null;
          processState.paused = false;
          processOrbit.classList.remove("has-hover");
          wrap.classList.remove("is-hovered");
        }
      });
      btn.addEventListener("focus", () => {
        if (!canHover()) return;
        processState.hoverIndex = i;
        processState.paused = true;
        processOrbit.classList.add("has-hover");
        processWraps.forEach((w, k) => w.classList.toggle("is-hovered", k === i));
      });
      btn.addEventListener("blur", () => {
        if (!canHover()) return;
        processState.hoverIndex = null;
        processState.paused = false;
        processOrbit.classList.remove("has-hover");
        wrap.classList.remove("is-hovered");
      });
      btn.addEventListener("click", () => {
        if (canHover() || !processState.running) return;
        focusProcessItem(i);
      });
      processOrbit.appendChild(wrap);
      processWraps.push(wrap);
    });
  }

  function measureProcess() {
    if (!processOrbit) return;
    const rect = processOrbit.getBoundingClientRect();
    const compact = !DESKTOP_QUERY.matches;
    const cx = rect.width / 2;
    const centerY = compact ? rect.height * 0.47 : rect.height * 0.53;
    const rx = compact ? Math.min(rect.width * 0.255, 99) : Math.min(rect.width * 0.205, 205);
    const ry = compact ? Math.min(rect.height * 0.108, 41) : Math.min(rect.height * 0.19, 112);
    const ring = processOrbit.querySelector(".process-ring");
    if (ring) {
      ring.style.left = `${cx}px`;
      ring.style.top = `${centerY + (compact ? 4 : 0)}px`;
      ring.style.width = compact ? `${Math.min(250, Math.max(190, rect.width * 0.62))}px` : "600px";
    }
    processState.geom = { cx, centerY, rx, ry, compact, width: rect.width, height: rect.height };
    processState.compact = compact;
    processOrbit.classList.toggle("is-compact", compact);
  }

  function frontParamAngle(rx, ry) {
    // Parameter angle with the lowest on-screen position for an ellipse rotated by -8deg.
    const rot = (-8 * Math.PI) / 180;
    return Math.atan2(ry * Math.cos(rot), -rx * Math.sin(rot));
  }

  function positionProcessItems() {
    const g = processState.geom;
    if (!g) return;
    const rot = (-8 * Math.PI) / 180;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    let maxY = -Infinity;
    let front = 0;
    const coords = [];
    for (let i = 0; i < processWraps.length; i++) {
      const a = processState.phase + (i * Math.PI) / 2;
      const x0 = g.rx * Math.cos(a);
      const y0 = g.ry * Math.sin(a);
      const x = g.cx + x0 * cosR - y0 * sinR;
      const y = g.centerY + x0 * sinR + y0 * cosR;
      coords.push([x, y]);
      if (y > maxY) {
        maxY = y;
        front = i;
      }
    }
    processWraps.forEach((wrap, i) => {
      wrap.style.transform = `translate3d(${coords[i][0].toFixed(2)}px, ${coords[i][1].toFixed(2)}px, 0)`;
    });
    if (processState.focusTween && processState.focusIndex !== null) front = processState.focusIndex;
    setProcessFront(front);
  }

  function renderProcessMobilePanel(item) {
    if (!processMobileCard) return;
    processMobileCard.innerHTML = `
      <h3 class="process-mobile-head"><span class="process-mobile-num">${item.number}</span><span>${item.title}</span></h3>
      <div class="process-mobile-desc">${item.lines.map((l) => `<p>${l}</p>`).join("")}</div>`;
  }

  function setProcessFront(index) {
    if (index === processState.frontIndex && processMobileCard.childElementCount) return;
    processState.frontIndex = index;
    processWraps.forEach((w, i) => w.classList.toggle("is-active", i === index));
    renderProcessMobilePanel(PROCESS_ITEMS[index]);
  }

  function processLoop(now) {
    if (!processState.running) return;
    const dt = Math.min(50, now - (processState.lastTime || now));
    processState.lastTime = now;
    if (processState.focusTween) {
      const tw = processState.focusTween;
      const p = clamp((now - tw.start) / tw.duration, 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      processState.phase = tw.from + (tw.to - tw.from) * e;
      if (p >= 1) {
        processState.focusTween = null;
        processState.paused = true;
        if (processState.resumeTimer) clearTimeout(processState.resumeTimer);
        processState.resumeTimer = setTimeout(() => {
          processState.focusIndex = null;
          processWraps.forEach((w) => w.classList.remove("is-focused"));
          processState.paused = false;
        }, 3000);
      }
      positionProcessItems();
    } else if (!processState.paused) {
      processState.phase += (dt / 80000) * Math.PI * 2;
      positionProcessItems();
    }
    processState.raf = requestAnimationFrame(processLoop);
  }

  function startProcess() {
    if (!processOrbit) return;
    measureProcess();
    const compact = processState.compact;
    if (compact && processState.geom) {
      const frontA = frontParamAngle(processState.geom.rx, processState.geom.ry);
      processState.phase = frontA;
    } else {
      processState.phase = (50 * Math.PI) / 180;
    }
    processState.paused = false;
    processState.focusTween = null;
    processState.hoverIndex = null;
    processState.frontIndex = -1;
    processWraps.forEach((w) => w.classList.remove("is-hovered", "is-focused", "is-active"));
    processOrbit.classList.remove("has-hover");
    positionProcessItems();
    if (!processState.running) {
      processState.running = true;
      processState.lastTime = 0;
      processState.raf = requestAnimationFrame(processLoop);
    }
  }

  function stopProcess() {
    processState.running = false;
    if (processState.raf) cancelAnimationFrame(processState.raf);
    processState.raf = 0;
    if (processState.resumeTimer) clearTimeout(processState.resumeTimer);
    processState.focusTween = null;
    processState.hoverIndex = null;
    processOrbit && processOrbit.classList.remove("has-hover");
    processWraps.forEach((w) => w.classList.remove("is-hovered", "is-focused"));
  }

  function focusProcessItem(index) {
    if (!processState.geom) return;
    const g = processState.geom;
    const frontA = frontParamAngle(g.rx, g.ry);
    const itemOffset = (index * Math.PI) / 2;
    // Solve for the nearest phase so item `index` lands at the front parameter angle.
    const base = frontA - itemOffset;
    let delta = (base - processState.phase) % (Math.PI * 2);
    if (delta < 0) delta += Math.PI * 2;
    const target = processState.phase + delta;
    if (processState.resumeTimer) clearTimeout(processState.resumeTimer);
    processState.focusIndex = index;
    processState.focusTween = { from: processState.phase, to: target, start: performance.now(), duration: 1100 };
    processWraps.forEach((w, i) => w.classList.toggle("is-focused", i === index));
    setProcessFront(index);
  }

  /* ------------------------------------------------------------------ */
  /* Digital-rain pixel transition overlay                               */
  /* ------------------------------------------------------------------ */
  const rainCanvas = document.getElementById("pixel-transition");
  const rainCtx = rainCanvas.getContext("2d");
  const RAIN_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*";
  const RAIN_COLORS = ["rgb(255,255,255)", "rgb(150,150,150)", "rgb(80,80,80)"];
  let rainCells = null;
  let rainDims = { cols: 0, rows: 0, dpr: 1 };

  function resizeRain() {
    const dpr = window.devicePixelRatio || 1;
    rainCanvas.width = Math.floor(window.innerWidth * dpr);
    rainCanvas.height = Math.floor(window.innerHeight * dpr);
    const cols = Math.ceil(window.innerWidth / 12);
    const rows = Math.ceil(window.innerHeight / 12);
    if (cols !== rainDims.cols || rows !== rainDims.rows || dpr !== rainDims.dpr) {
      rainDims = { cols, rows, dpr };
      rainCells = new Array(cols * rows);
      for (let i = 0; i < rainCells.length; i++) {
        rainCells[i] = {
          char: RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)],
          color: RAIN_COLORS[Math.floor(Math.random() * RAIN_COLORS.length)],
          threshold: Math.random(),
          edgeOffset: 2 * Math.random() - 1
        };
      }
    }
  }

  function drawRain(progress, forward, activeIndex, frame) {
    const { cols, rows, dpr } = rainDims;
    if (!rainCells) return;
    const cw = 12;
    const sw = window.innerWidth;
    const sh = window.innerHeight;
    rainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rainCtx.clearRect(0, 0, sw, sh);
    rainCtx.font = "12px 'Fusion Pixel 12px Mono zh_hans', monospace";
    rainCtx.textBaseline = "top";
    const m = forward ? progress : 1 - progress;
    const tri = smoothstep(Math.min(progress / 0.3, (1 - progress) / 0.3));
    if (tri <= 0) return;
    const waveY = smoothstep(m) * sh;
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const cell = rainCells[ty * cols + tx];
        const cx = (tx + 0.5) * cw;
        const cy = (ty + 0.5) * cw;
        const flat = Math.abs(cy - waveY) <= 72;
        const g = waveY + 38 * Math.sin(0.013 * cx + 0.9 * activeIndex) * 0.6 + 38 * Math.sin(0.041 * cx + 1.7 * activeIndex) * 0.4;
        const yy = sh - g;
        const b = Math.max(0, 130 - g);
        const c = Math.max(0, 130 - yy);
        const dy = cy - g;
        const k = dy < 0 ? 130 + c : 130 + b;
        const jitter = 0.22 * Math.sin(0.07 * frame + 7.3 * cell.edgeOffset);
        const A = Math.abs(dy) - (0.55 * cell.edgeOffset + jitter) * 130;
        let a;
        if (flat) a = tri;
        else {
          if (A > k) continue;
          a = 0.94 * Math.pow(1 - smoothstep(A / k), 1.7) * tri;
        }
        const N = 0.5 + 0.5 * Math.sin(0.18 * frame + 10.7 * cell.threshold + (0.31 * tx + 0.17 * ty));
        if (N > a) continue;
        if (N > 0.85 && (frame + tx + ty) % 7 === 0) {
          cell.char = RAIN_CHARS[Math.floor(Math.random() * RAIN_CHARS.length)];
          cell.color = RAIN_COLORS[Math.floor(Math.random() * RAIN_COLORS.length)];
        }
        rainCtx.fillStyle = "#000";
        rainCtx.fillRect(tx * cw, ty * cw, cw, cw);
        rainCtx.fillStyle = cell.color;
        rainCtx.fillText(cell.char, tx * cw, ty * cw);
      }
    }
  }

  function runRainOverlay(forward, duration, activeIndex) {
    resizeRain();
    return new Promise((resolve) => {
      const start = performance.now();
      let frame = 0;
      rainCanvas.style.opacity = "1";
      const tick = (now) => {
        const p = clamp((now - start) / duration, 0, 1);
        drawRain(p, forward, activeIndex, (frame += 1));
        if (p < 1) requestAnimationFrame(tick);
        else {
          rainCtx.setTransform(1, 0, 0, 1, 0, 0);
          rainCtx.clearRect(0, 0, rainCanvas.width, rainCanvas.height);
          rainCanvas.style.opacity = "0";
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scene lifecycle                                                     */
  /* ------------------------------------------------------------------ */
  function onSceneEnter(name, opts = {}) {
    if (name === "hero") {
      if (opts.initial) {
        startHeroEntrance();
      } else {
        prepareHeroBackward();
      }
    } else if (!opts.initial && heroHasEntered && currentName !== "hero") {
      // If the route started away from hero, make sure hero is unfolded when it is hidden.
      setVar(storyEl, "--hero-camera-progress", 1);
      setVar(storyEl, "--hero-copy-dismiss-progress", 1);
      setVar(storyEl, "--hero-enter-progress", 1);
    }

    if (name === "eclipse") {
      if (!opts.initial) prepareMissionEnter();
      else {
        setVar(sceneEls.eclipse, "--scene-enter-progress", 1);
        typeMissionArc();
      }
    }
    if (name === "landon") {
      if (opts.initial) {
        setVar(sceneEls.landon, "--landing-ui-progress", 0);
        setLandingInteractive(true);
      } else {
        prepareLandingEnter();
      }
    }
    if (name === "about") {
      if (opts.initial) startPixelFlow();
    }
    if (name === "exploration") {
      resetCounts();
    }
    if (name === "application") {
      stopProcess();
    }
    if (name !== "hero" && currentName === "hero" && !opts.initial) {
      // leaving hero forward
    }
  }

  function onSceneSettled(name) {
    if (name === "hero") {
      setVar(storyEl, "--hero-enter-progress", 1);
      setVar(storyEl, "--hero-camera-progress", 0);
      setVar(storyEl, "--hero-copy-dismiss-progress", 0);
    }
    if (name === "landon") {
      if (!overlayTarget) setLandingInteractive(true);
    }
    if (name === "about") startPixelFlow();
    if (name === "exploration") startCounts();
    if (name === "application") startProcess();
    if (name === "join") {
      /* Footer and launch link are static; nothing to initialise. */
    }
  }

  function onSceneLeave(name) {
    if (name === "landon") {
      setLandingHover(null);
      setLandingInteractive(false);
    }
    if (name === "about") stopPixelFlow();
    if (name === "application") stopProcess();
    if (name === "hero" && !transitioning) heroCameraLeave();
  }

  /* ------------------------------------------------------------------ */
  /* Scene switching                                                     */
  /* ------------------------------------------------------------------ */
  function setSceneClasses(targetName, mode) {
    Object.entries(sceneEls).forEach(([name, el]) => {
      el.classList.remove("is-leaving", "is-entering", "is-under");
      if (mode === "initial") {
        el.classList.toggle("is-active", name === targetName);
      }
    });
  }

  function showOnlyActive(name) {
    Object.entries(sceneEls).forEach(([key, el]) => {
      el.classList.remove("is-leaving", "is-entering", "is-under");
      el.classList.toggle("is-active", key === name);
    });
  }

  function updateUrlOnSettle(targetName, options = {}) {
    const desired = desiredUrl(targetName);
    if (options.replaceUrl) {
      history.replaceState({ scene: targetName }, "", desired);
      return;
    }
    if (!isSamePath(desired)) {
      history.pushState({ scene: targetName }, "", desired);
    }
  }

  function activeIndexFor(name) {
    return list.indexOf(name);
  }

  async function transitionTo(targetName, options = {}) {
    if (transitioning) return;
    if (!sceneEls[targetName]) return;
    if (targetName === currentName) {
      if (options.immediate) updateUrlOnSettle(targetName, { replaceUrl: true });
      return;
    }
    const from = currentName;
    const fromIdx = desktopIndexOf(from);
    const toIdx = desktopIndexOf(targetName);
    const forward = toIdx >= fromIdx;

    if (options.immediate) {
      onSceneLeave(from);
      setVar(storyEl, "--hero-enter-progress", 1);
      if (targetName !== "hero") {
        setVar(storyEl, "--hero-camera-progress", 1);
        setVar(storyEl, "--hero-copy-dismiss-progress", 1);
      }
      currentName = targetName;
      showOnlyActive(targetName);
      onSceneEnter(targetName, { initial: false });
      onSceneSettled(targetName);
      if (options.pushUrl !== false) updateUrlOnSettle(targetName);
      return;
    }

    transitioning = true;
    const prevName = currentName;
    if (overlayTarget) closeJobsOverlay();
    if (window.KimiCommon) window.KimiCommon.closeMenu();

    // Leaving scene cleanup
    if (prevName === "hero") heroCameraLeave();
    onSceneLeave(prevName);

    const incoming = sceneEls[targetName];
    const outgoing = sceneEls[prevName];
    const usePixel = Math.max(fromIdx, toIdx) >= 3;
    const DURATION = usePixel ? 900 : 1120;

    incoming.classList.remove("is-leaving", "is-entering", "is-under");
    incoming.classList.add("is-entering");
    outgoing.classList.add("is-leaving");
    currentName = targetName;
    onSceneEnter(targetName, { initial: false });
    updateUrlOnSettle(targetName);

    if (usePixel) {
      incoming.style.zIndex = "4";
      outgoing.style.zIndex = "2";
      incoming.style.opacity = "0";
      incoming.style.clipPath = "";
      const rainActiveIndex = Math.min(6, Math.max(fromIdx, toIdx));
      const start = performance.now();
      const fadeIn = (now) => {
        const p = clamp((now - start) / (DURATION * 0.92), 0, 1);
        incoming.style.opacity = String(smoothstep(p));
        if (p < 1) requestAnimationFrame(fadeIn);
      };
      requestAnimationFrame(fadeIn);
      runRainOverlay(forward, DURATION, rainActiveIndex);
      await wait(DURATION);
    } else {
      incoming.style.zIndex = "4";
      outgoing.style.zIndex = "2";
      incoming.style.opacity = "1";
      await new Promise((resolve) => {
        const start = performance.now();
        const tick = (now) => {
          const p = clamp((now - start) / DURATION, 0, 1);
          const e = smoothstep(p);
          let clip;
          if (forward) {
            const edge = 100 - 114 * e;
            clip = `polygon(${edge}% 0%, 100% 0%, 100% 100%, ${edge - 14}% 100%)`;
          } else {
            const edge = -14 + 114 * e;
            clip = `polygon(0% 0%, ${edge}% 0%, ${edge + 14}% 100%, 0% 100%)`;
          }
          incoming.style.clipPath = clip;
          if (p < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    }

    incoming.style.opacity = "";
    incoming.style.clipPath = "";
    incoming.style.zIndex = "";
    outgoing.style.opacity = "";
    outgoing.style.clipPath = "";
    outgoing.style.zIndex = "";
    incoming.classList.remove("is-entering");
    outgoing.classList.remove("is-leaving");
    Object.entries(sceneEls).forEach(([key, el]) => {
      el.classList.toggle("is-active", key === targetName);
    });
    transitioning = false;
    lastSettleAt = performance.now();
    onSceneSettled(targetName);
  }

  function stepScene(dir, opts = {}) {
    if (transitioning) return false;
    list = sceneList();
    const idx = list.indexOf(currentName);
    if (idx < 0) return false;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= list.length) return false;
    transitionTo(list[nextIdx], opts);
    return true;
  }

  function jumpByName(name, immediate = false) {
    const target = NAV_ALIASES[name] || name;
    if (!sceneEls[target]) return;
    const mapped = target === "exploration" && !list.includes("exploration") ? "application" : target;
    if (overlayTarget) {
      overlayTarget = null;
      if (window.KimiJobs) window.KimiJobs.close();
      if (jobsOverlayEl) {
        jobsOverlayEl.classList.add("hidden");
        jobsOverlayEl.hidden = true;
        jobsOverlayEl.setAttribute("aria-hidden", "true");
        jobsOverlayEl.innerHTML = "";
      }
    }
    if (mapped === currentName) {
      if (immediate) {
        showOnlyActive(mapped);
      }
      return;
    }
    // Remember landing state when jumping over it from the overlay (header navigation).
    if (mapped === "landon") {
      landingSetUiHidden(false, 400);
    }
    transitionTo(mapped, { immediate: !!immediate, pushUrl: true });
  }

  function goHome() {
    if (overlayTarget) {
      overlayTarget = null;
      if (window.KimiJobs) window.KimiJobs.close();
      if (jobsOverlayEl) {
        jobsOverlayEl.classList.add("hidden");
        jobsOverlayEl.hidden = true;
        jobsOverlayEl.setAttribute("aria-hidden", "true");
        jobsOverlayEl.innerHTML = "";
      }
    }
    if (currentName === "hero") {
      if (window.KimiCommon) window.KimiCommon.closeMenu();
      return;
    }
    if (window.KimiCommon) window.KimiCommon.closeMenu();
    // Landing UI must be reset when it becomes visible again later.
    if (currentName === "landon") landingSetUiHidden(false, 1);
    transitionTo("hero", { immediate: true, pushUrl: true });
  }

  /* ------------------------------------------------------------------ */
  /* Input: wheel, keyboard, touch                                       */
  /* ------------------------------------------------------------------ */
  let wheelAccum = 0;
  let wheelReset = 0;

  window.addEventListener(
    "wheel",
    (e) => {
      if (overlayTarget || transitioning) return;
      if (document.body.dataset.menuOpen === "1") return;
      if (e.ctrlKey) return;
      if (performance.now() - lastSettleAt < 160) return;
      if (e.target && e.target.closest && e.target.closest("#jobs-overlay")) return;
      e.preventDefault();
      clearTimeout(wheelReset);
      wheelReset = setTimeout(() => (wheelAccum = 0), 180);
      wheelAccum += e.deltaY;
      if (Math.abs(wheelAccum) < 6) return;
      const dir = wheelAccum > 0 ? 1 : -1;
      if (stepScene(dir)) wheelAccum = 0;
    },
    { passive: false }
  );

  window.addEventListener("keydown", (e) => {
    if (overlayTarget || transitioning) return;
    if (document.body.dataset.menuOpen === "1") return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const down = e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ";
    const up = e.key === "ArrowUp" || e.key === "PageUp";
    if (!down && !up) return;
    e.preventDefault();
    stepScene(down ? 1 : -1);
  });

  // Touch swipes (vertical)
  let touchStartY = null;
  let touchStartX = null;
  let touchLastY = null;
  let touchMoved = false;
  storyEl.addEventListener(
    "touchstart",
    (e) => {
      if (overlayTarget || transitioning || e.touches.length !== 1) return;
      if (document.body.dataset.menuOpen === "1") return;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      touchLastY = touchStartY;
      touchMoved = false;
    },
    { passive: true }
  );
  storyEl.addEventListener(
    "touchmove",
    (e) => {
      if (touchStartY === null || overlayTarget) return;
      const y = e.touches[0].clientY;
      const x = e.touches[0].clientX;
      if (Math.abs(y - touchStartY) > 10 && Math.abs(y - touchStartY) > Math.abs(x - touchStartX)) {
        touchMoved = true;
        e.preventDefault();
      }
      touchLastY = y;
    },
    { passive: false }
  );
  storyEl.addEventListener("touchend", () => {
    if (touchStartY === null) return;
    const dy = touchStartY - touchLastY;
    touchStartY = null;
    if (!touchMoved || overlayTarget || transitioning) return;
    if (Math.abs(dy) >= 48) stepScene(dy > 0 ? 1 : -1);
  });

  /* ------------------------------------------------------------------ */
  /* Initialise                                                          */
  /* ------------------------------------------------------------------ */
  function detectInitialScene() {
    let initial = "hero";
    const start = Number(body.dataset.start || 0);
    if (location.pathname.indexOf("/about-us") === 0) initial = "about";
    else if (location.pathname.indexOf("/land-on") === 0 || start === 2) initial = "landon";
    else if (start === 3) initial = "about";
    const hash = location.hash.replace(/^#/, "");
    if (hash === "applicationProcess") initial = "application";
    else if (hash === "aboutUs") initial = "about";
    return initial;
  }

  function init() {
    list = sceneList();
    buildMissionArc();
    buildExploration();
    buildProcess();
    initLandingTwinkle();
    initPixelFlow();

    const initial = detectInitialScene();
    currentName = initial;
    setVar(storyEl, "--landing-ui-progress", initial === "landon" ? 0 : 1);
    if (initial !== "hero") {
      setVar(storyEl, "--hero-enter-progress", 1);
      setVar(storyEl, "--hero-camera-progress", 1);
      setVar(storyEl, "--hero-copy-dismiss-progress", 1);
      pauseReveal(sceneEls.hero);
    }
    if (initial !== "hero") pauseReveal(sceneEls.hero);
    showOnlyActive(initial);
    setVar(sceneEls.eclipse, "--scene-enter-progress", 1);
    if (initial !== "landon") {
      landingInterface.classList.remove("is-interactive");
    }
    history.replaceState({ scene: initial }, "", location.pathname + location.search);

    onSceneEnter(initial, { initial: true });
    onSceneSettled(initial);

    // Keep auxiliary layouts in sync when resizing or rotating.
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (currentName === "application") measureProcess();
        if (landingHover) buildLandingRays(landingHover);
        // If the breakpoint changed, make sure current scene stays valid.
        const nextList = sceneList();
        if (!nextList.includes(currentName)) {
          currentName = nextList[nextList.length - 1];
          showOnlyActive(currentName);
        }
        list = nextList;
      }, 120);
    });
  }

  window.kimiStory = {
    jumpByName,
    goHome,
    get currentScene() {
      return currentName;
    },
    isStoryPage: () => true,
    scenes: () => sceneList()
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
