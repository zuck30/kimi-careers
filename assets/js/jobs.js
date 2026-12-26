/* Job orbit, job cards and detail views for /campus, /social and the landing overlay. */
(function () {
  "use strict";

  const CARD_RATIO = 1219 / 845;
  const CARD_BASE_WIDTH = 281.481;
  const ORBIT_CARD_WIDTH = 51;
  const ORBIT_CARD_RADIUS = 286.3;
  const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
  const BACK_SRC = "/assets/scenes/land-on/jobs/job-card-back.png";
  const APPLY_NOW_SRC = "/assets/scenes/land-on/buttons/en-US/apply-now.svg";
  const AVATAR_COUNT = 16;

  const JOIN_US_URL =
    "https://app.mokahr.com/apply/moonshot/148506#/jobs?zhineng%5B0%5D=190965&zhineng%5B1%5D=195114&page=1&anchorName=jobsList";

  const CATEGORIES = {
    engineering: "Engineering",
    productOperation: "Product & Operations",
    design: "Design",
    market: "Marketing & Business",
    function: "Functions & Other"
  };

  const CATEGORY_RING = [
    { key: "engineering", arc: 8, centerAngle: -90, radius: 205 },
    { key: "productOperation", arc: 22, centerAngle: -33.75, radius: 199 },
    { key: "design", arc: 8, centerAngle: 22.5, radius: 201 },
    { key: "market", arc: 8, centerAngle: 90, radius: 203 },
    { key: "function", arc: 22, centerAngle: 180, radius: 207 }
  ];

  const APPLY_GROUPS = {
    algorithm: "195114",
    engineering: "190965",
    productResearch: "190966",
    operation: "190968",
    design: "190967",
    market: "190969",
    function: "190970"
  };

  const APPLY_BASE = {
    campus:
      "https://app.mokahr.com/campus-recruitment/moonshot/148507?sourceToken=36ae0fe79b871e0600f2b2cfe0a81ebb&sourceToken=7bec6769f2bfa471e5c9ce21b6b1096b&sourceToken=36ae0fe79b871e0600f2b2cfe0a81ebb#/jobs/?page=1&anchorName=jobsList&zhineng%5B0%5D=",
    social:
      "https://app.mokahr.com/apply/moonshot/148506?sourceToken=36ae0fe79b871e0600f2b2cfe0a81ebb&sourceToken=7bec6769f2bfa471e5c9ce21b6b1096b&sourceToken=36ae0fe79b871e0600f2b2cfe0a81ebb&sourceToken=7bec6769f2bfa471e5c9ce21b6b1096b#/jobs/?page=1&anchorName=jobsList&zhineng%5B0%5D="
  };

  const JOBS = [
    {
      key: "algorithmResearcher",
      applyGroup: "algorithm",
      categoryKey: "engineering",
      employee: "YE",
      title: "Algorithm Researcher",
      description: "Every gradient descent\nmoves closer to the truth of the world"
    },
    {
      key: "engineering",
      applyGroup: "engineering",
      categoryKey: "engineering",
      employee: "ZY",
      title: "Engineering",
      description: "Show me your talk and code"
    },
    {
      key: "productManager",
      applyGroup: "productResearch",
      categoryKey: "productOperation",
      employee: "SGZJ",
      title: "Product Manager",
      description: "Grow new order from chaos, turning “I can’t believe it” into reality in the hands of millions"
    },
    {
      key: "userOperation",
      applyGroup: "operation",
      categoryKey: "productOperation",
      employee: "ZPY",
      title: "User Operations",
      description: "Bring great models to the world\nTell their stories with warmth"
    },
    {
      key: "userResearch",
      applyGroup: "productResearch",
      categoryKey: "productOperation",
      employee: "Mike",
      title: "User Research",
      description: "In the turbulence of billions of interactions\nAnchor the coordinates of human nature"
    },
    {
      key: "experienceDesign",
      applyGroup: "design",
      categoryKey: "design",
      employee: "Jiva",
      title: "Experience Design",
      description: "Design is about beauty\nand everything you experience"
    },
    {
      key: "brandVisual",
      applyGroup: "design",
      categoryKey: "design",
      employee: "Charlie",
      title: "Brand Visual Design",
      description: "Taste is a skill.\nBring your perspective"
    },
    {
      key: "businessManager",
      applyGroup: "market",
      categoryKey: "market",
      employee: "Rachel",
      title: "Business Manager",
      description: "while not deal.signed:\nfind_another_way()"
    },
    {
      key: "businessAnalysis",
      applyGroup: "market",
      categoryKey: "market",
      employee: "GZH",
      title: "Business Analysis",
      description: "Trace the orbits of data\nTurn every insight into light for the product"
    },
    {
      key: "publicRelations",
      applyGroup: "market",
      categoryKey: "market",
      employee: "SHJ",
      title: "Public Relations",
      description: "Make every public message clear in logic and elegant in form"
    },
    {
      key: "marketing",
      applyGroup: "market",
      categoryKey: "market",
      employee: "ZHU",
      title: "Marketing",
      description: "Make “try Kimi” feel like the default choice"
    },
    {
      key: "humanResources",
      applyGroup: "function",
      categoryKey: "function",
      employee: "Fresa",
      title: "Human Resources",
      description: "Be the organization's infra\nSo nothing holds you back on the journey to the moon"
    },
    {
      key: "legal",
      applyGroup: "function",
      categoryKey: "function",
      employee: "Jelly",
      title: "Legal",
      description: "Stay rational and measured\nSet clear boundaries and rules"
    },
    {
      key: "finance",
      applyGroup: "function",
      categoryKey: "function",
      employee: "Elle",
      title: "Finance Management",
      description: "Within the order of numbers\nReserve a pass for every good idea"
    },
    {
      key: "administration",
      applyGroup: "function",
      categoryKey: "function",
      employee: "WEY",
      title: "Administration",
      description: "A gentle light that keeps the galaxy in motion"
    },
    {
      key: "strategyAnalysis",
      applyGroup: "function",
      categoryKey: "function",
      employee: "Kate",
      title: "Strategy Analysis",
      description: "Chart the inevitable path to the moon"
    }
  ].map((job) => ({
    ...job,
    category: CATEGORIES[job.categoryKey],
    frontSrc: `/assets/scenes/land-on/jobs/generated/${job.key}.webp`,
    backSrc: BACK_SRC
  }));

  const RING_PATH =
    "M371.997 395.347C332.567 429.402 281.189 450 225 450C170.653 450 120.807 430.732 81.9199 398.654L82.625 397.939C121.329 429.84 170.927 449 225 449C280.907 449 332.03 428.517 371.275 394.647L371.997 395.347ZM120.092 27.0352C49.2467 64.6565 1 139.194 1 225C1 280.237 20.9941 330.803 54.1387 369.858L53.4336 370.574C20.1062 331.335 0 280.516 0 225C0 138.779 48.4983 63.8851 119.703 26.1094L120.092 27.0352ZM449.335 242.409C445.746 289.304 427.782 332.176 399.84 366.628L399.119 365.93C426.887 331.665 444.745 289.042 448.331 242.421L449.335 242.409ZM325.135 23.4551C392.756 57.1168 441.042 123.809 448.878 202.411L447.875 202.423C440.05 124.239 392.023 57.9038 324.77 24.3916L325.135 23.4551ZM225 0C246.823 0 267.921 3.10754 287.875 8.90332L287.51 9.83887C267.67 4.08484 246.695 1 225 1C201.278 1 178.417 4.68752 156.96 11.5205L156.571 10.5947C178.149 3.71389 201.141 0 225 0Z";

  const SLOT_OFFSETS = [-2, -1, 1, 2];

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smoothstep = (t) => {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const radToDeg = (r) => (r * 180) / Math.PI;
  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* ------------------------------------------------------------------ */
  /* Geometry (ported from the original orbit / detail layout formulas)  */
  /* ------------------------------------------------------------------ */
  function getStageLayout(w, h) {
    return {
      width: w,
      height: h,
      viewportWidth: w,
      viewportHeight: h,
      scale: 1,
      isCompactViewport: w < 1024 || w < h
    };
  }
  function getOrbitScale(layout) {
    const mid = layout.viewportHeight / 2;
    const r = ORBIT_CARD_RADIUS + (ORBIT_CARD_WIDTH * CARD_RATIO) / 2;
    return Math.min(
      1.18,
      Math.max(
        0.34,
        Math.max(
          0,
          Math.min(r, 0.46 * layout.viewportWidth, Math.min(mid - 72, layout.viewportHeight - 28 - mid))
        ) /
          (r * (layout.scale || 1))
      )
    );
  }
  function getDetailLayout(height, compact) {
    const cardTop = Math.max((height * 225) / 810, (compact ? 119 : 99) + 48 + 22);
    const applyTop = Math.min(
      Math.max(height - 79 - 46, cardTop + CARD_BASE_WIDTH * CARD_RATIO + 20),
      height - 24 - 46
    );
    const cardScale = Math.min(1, Math.max(1, applyTop - 20 - cardTop) / (CARD_BASE_WIDTH * CARD_RATIO));
    return {
      applyTop,
      cardScale,
      cardTop,
      cardWidth: CARD_BASE_WIDTH * cardScale,
      sideCardWidth: 170 * cardScale
    };
  }
  function getDetailSideLayout(w, h, compact) {
    const l = getDetailLayout(h, compact);
    const centerX = w / 2;
    const sideW = l.sideCardWidth;
    const sideH = sideW * CARD_RATIO;
    const cardW = l.cardWidth;
    const U = 1.1 * Math.min(w, h);
    const p = l.cardTop + (cardW * CARD_RATIO) / 2 + U;
    const half = sideW / 2;
    const outer = cardW / 2 + 92 * l.cardScale + half;
    const farthest = outer + half + 92 * l.cardScale + half;
    const slot = (offset) => {
      const abs = Math.abs(offset);
      const theta = ((abs === 1 ? outer : farthest) / U) * Math.sign(offset);
      const angle = radToDeg(theta);
      return {
        left: centerX + Math.sin(theta) * U - sideW / 2,
        top: p - Math.cos(theta) * U - sideH / 2,
        rotation: 0.86 * angle,
        offset
      };
    };
    return SLOT_OFFSETS.map(slot);
  }
  function getOrbitCardLayout(index, total, cardW, radius, w, h) {
    const angle = -101.25 + (360 / total) * index;
    const rad = (angle * Math.PI) / 180;
    const x = w / 2 + Math.cos(rad) * radius;
    const y = h / 2 + Math.sin(rad) * radius;
    return {
      angle,
      x,
      y,
      rotation: angle + 90,
      left: x - cardW / 2,
      top: y - (cardW * CARD_RATIO) / 2
    };
  }
  function signedDelta(a, b, n) {
    const r = (((a - b) % n) + n) % n;
    const o = r - n;
    return Math.abs(r) <= Math.abs(o) ? r : o;
  }
  function applyUrl(target, applyGroup) {
    return (APPLY_BASE[target] || APPLY_BASE.campus) + (APPLY_GROUPS[applyGroup] || "");
  }

  /* ------------------------------------------------------------------ */
  /* Session state                                                       */
  /* ------------------------------------------------------------------ */
  let session = null;

  function close() {
    if (!session) return;
    const s = session;
    session = null;
    s.cleanup();
  }

  function open(target, opts = {}) {
    close();
    const container = opts.container;
    if (!container) return;
    target = target === "social" ? "social" : "campus";
    const overlay = !!opts.overlay;
    const onBack =
      opts.onBack ||
      (() => {
        window.location.href = "/land-on/";
      });

    const timers = new Set();
    const cleanups = [];
    function later(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    }
    function clearTimer(id) {
      if (id) {
        clearTimeout(id);
        timers.delete(id);
      }
    }
    function listen(el, type, fn, options) {
      el.addEventListener(type, fn, options);
      cleanups.push(() => el.removeEventListener(type, fn, options));
    }

    const backImg = "/assets/scenes/land-on/back-btn/en-US/btn_back.svg";
    const backHoverImg = "/assets/scenes/land-on/back-btn/en-US/btn_back_hover.svg";
    const prevImg = "/assets/scenes/land-on/detail-nav/btn_prev.svg";
    const prevHoverImg = "/assets/scenes/land-on/detail-nav/btn_prev_hover.svg";
    const nextImg = "/assets/scenes/land-on/detail-nav/btn_next.svg";
    const nextHoverImg = "/assets/scenes/land-on/detail-nav/btn_next_hover.svg";

    container.innerHTML = `
      <div class="jobs-layer" data-jobs-layer>
        <div class="jobs-backdrop" data-jobs-backdrop>
          <picture>
            <source media="(max-width: 767px)" data-bg-source>
            <img data-bg-img alt="" aria-hidden="true" draggable="false">
          </picture>
          <canvas class="twinkle-canvas" data-jobs-twinkle aria-hidden="true"></canvas>
        </div>
        <div class="jobs-stage" data-jobs-stage>
          <button class="jobs-back-btn" type="button" aria-label="Back" data-jobs-back>
            <img class="default-img" src="${backImg}" width="108" height="38" alt="" draggable="false">
            <img class="hover-img" src="${backHoverImg}" width="108" height="38" alt="" aria-hidden="true" draggable="false">
          </button>
          <div class="jobs-orbit-wrap" data-orbit-wrap>
            <div data-orbit-ring></div>
            <div data-orbit-labels></div>
            <div class="jobs-orbit-center" data-orbit-center>
              <p data-orbit-title style="margin:0;line-height:32px;letter-spacing:0.8px;"></p>
              <p data-orbit-sub style="margin:0;line-height:24px;letter-spacing:0.8px;"></p>
            </div>
            <div data-orbit-cards></div>
          </div>
          <div class="jobs-detail-wrap" data-detail-wrap aria-hidden="true">
            <div class="jobs-detail-header" data-detail-header role="group">
              <button class="jobs-detail-nav-btn" type="button" aria-label="View previous role" data-detail-prev>
                <img class="default-img" src="${prevImg}" width="16" height="48" alt="" draggable="false">
                <img class="hover-img" src="${prevHoverImg}" width="16" height="48" alt="" aria-hidden="true" draggable="false">
              </button>
              <p data-detail-title></p>
              <button class="jobs-detail-nav-btn" type="button" aria-label="View next role" data-detail-next>
                <img class="default-img" src="${nextImg}" width="16" height="48" alt="" draggable="false">
                <img class="hover-img" src="${nextHoverImg}" width="16" height="48" alt="" aria-hidden="true" draggable="false">
              </button>
            </div>
            <div data-detail-sides></div>
            <div class="jobs-detail-center" data-detail-center>
              <img alt="" data-detail-center-img draggable="false">
            </div>
            <a class="jobs-detail-apply" target="_blank" rel="noreferrer" data-detail-apply aria-label="Apply now">
              <img src="${APPLY_NOW_SRC}" width="115" height="46" alt="" draggable="false">
            </a>
          </div>
        </div>
      </div>`;

    const layer = container.querySelector("[data-jobs-layer]");
    const bgSource = container.querySelector("[data-bg-source]");
    const bgImg = container.querySelector("[data-bg-img]");
    const twinkleCanvas = container.querySelector("[data-jobs-twinkle]");
    const stage = container.querySelector("[data-jobs-stage]");
    const backBtn = container.querySelector("[data-jobs-back]");
    const orbitWrap = container.querySelector("[data-orbit-wrap]");
    const orbitRing = container.querySelector("[data-orbit-ring]");
    const orbitLabels = container.querySelector("[data-orbit-labels]");
    const orbitCenter = container.querySelector("[data-orbit-center]");
    let orbitTitle = container.querySelector("[data-orbit-title]");
    const orbitSub = container.querySelector("[data-orbit-sub]");
    const orbitCardsEl = container.querySelector("[data-orbit-cards]");
    const detailWrap = container.querySelector("[data-detail-wrap]");
    const detailHeader = container.querySelector("[data-detail-header]");
    const detailTitle = container.querySelector("[data-detail-title]");
    const detailPrev = container.querySelector("[data-detail-prev]");
    const detailNext = container.querySelector("[data-detail-next]");
    const detailSidesEl = container.querySelector("[data-detail-sides]");
    const detailCenter = container.querySelector("[data-detail-center]");
    const detailCenterImg = container.querySelector("[data-detail-center-img]");
    const detailApply = container.querySelector("[data-detail-apply]");

    // State
    const state = {
      target,
      overlay,
      width: window.innerWidth,
      height: window.innerHeight,
      compact: false,
      orbitScale: 1,
      detailLayout: null,
      detailSidesLayout: null,
      cards: [],
      labels: [],
      labelSpans: [],
      detailOpen: false,
      selectedIndex: 0,
      hoverIndex: null,
      lastNav: 0,
      swapping: false,
      swapTimer: 0,
      orbitWheelAccum: 0,
      detailWheelAccum: 0,
      detailWheelDecay: 0,
      introCycleTimer: 0,
      bgMode: "",
      viewBuilt: false
    };

    // Orbit label DOM (characters are positioned in layoutOrbit)
    function buildLabels() {
      orbitLabels.innerHTML = "";
      state.labelSpans = [];
      CATEGORY_RING.forEach((cfg) => {
        const label = CATEGORIES[cfg.key];
        const chars = Array.from(label);
        chars.forEach((ch, i) => {
          const span = document.createElement("span");
          span.className = "jobs-orbit-label";
          span.setAttribute("aria-hidden", "true");
          span.dataset.category = cfg.key;
          span.textContent = ch;
          orbitLabels.appendChild(span);
          state.labelSpans.push({
            el: span,
            category: cfg.key,
            char: ch,
            index: i,
            count: chars.length,
            cfg
          });
        });
      });
    }

    function buildOrbitCards() {
      orbitCardsEl.innerHTML = "";
      state.cards = JOBS.map((job, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "jobs-orbit-card";
        btn.setAttribute("aria-label", `View details for ${job.title}`);
        btn.dataset.index = String(i);
        btn.innerHTML = `
          <span class="jobs-card-mover">
            <span class="jobs-card-flipper">
              <img class="jobs-card-face back" src="${job.backSrc}" alt="" draggable="false">
              <span class="jobs-card-face front" style="background-image:url('${job.frontSrc}')"></span>
            </span>
          </span>`;
        btn.addEventListener("pointerenter", () => {
          if (state.detailOpen || state.compact) return;
          setOrbitHover(i);
        });
        btn.addEventListener("pointerleave", () => {
          if (state.hoverIndex === i) setOrbitHover(null);
        });
        btn.addEventListener("focus", () => {
          if (state.detailOpen || state.compact) return;
          setOrbitHover(i);
        });
        btn.addEventListener("blur", () => {
          if (state.hoverIndex === i) setOrbitHover(null);
        });
        btn.addEventListener("click", () => {
          if (state.compact) return;
          if (state.detailOpen) return;
          openDetail(i);
        });
        orbitCardsEl.appendChild(btn);
        return btn;
      });
    }

    function buildDetailSides() {
      detailSidesEl.innerHTML = "";
      state.sideEls = SLOT_OFFSETS.map((offset) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "jobs-detail-side";
        el.dataset.offset = String(offset);
        el.innerHTML = `<img alt="" draggable="false">`;
        el.addEventListener("click", () => {
          const idx = Number(el.dataset.index);
          if (!Number.isFinite(idx)) return;
          stepDetailTo(idx);
        });
        detailSidesEl.appendChild(el);
        return el;
      });
    }

    /* ---------------- layout ---------------- */
    function measure() {
      const rect = container.getBoundingClientRect();
      state.width = Math.round(rect.width) || window.innerWidth;
      state.height = Math.round(rect.height) || window.innerHeight;
      const layout = getStageLayout(state.width, state.height);
      state.compact = layout.isCompactViewport;
      state.orbitScale = getOrbitScale(layout);
      state.detailLayout = getDetailLayout(state.height, state.compact);
      state.detailSidesLayout = getDetailSideLayout(state.width, state.height, state.compact);
    }

    function layoutOrbit() {
      const { width: w, height: h, orbitScale: s } = state;
      const cardW = ORBIT_CARD_WIDTH * s;
      const cardH = cardW * CARD_RATIO;
      const radius = ORBIT_CARD_RADIUS * s;

      // ring
      const ringSize = 450 * s;
      orbitRing.innerHTML = `<svg class="jobs-orbit-ring" aria-hidden="true" width="${ringSize}" height="${ringSize}" viewBox="0 0 450 450" fill="none" style="left:${w / 2 - ringSize / 2}px;top:${h / 2 - ringSize / 2}px;width:${ringSize}px;height:${ringSize}px"><path d="${RING_PATH}" fill="#5E5E5E"/></svg>`;

      // category labels around the ring
      state.labelSpans.forEach((item) => {
        const cfg = item.cfg;
        const step = item.count > 1 ? cfg.arc / (item.count - 1) : 0;
        const angle = cfg.centerAngle - cfg.arc / 2 + step * item.index;
        const rad = (angle * Math.PI) / 180;
        const x = w / 2 + Math.cos(rad) * cfg.radius * s;
        const y = h / 2 + Math.sin(rad) * cfg.radius * s;
        item.el.style.left = `${x}px`;
        item.el.style.top = `${y}px`;
        item.el.style.transform = `translate(-50%, -50%) rotate(${angle + 90}deg)`;
      });

      // center copy
      orbitCenter.style.top = `${h / 2}px`;
      orbitCenter.style.gap = `${8 * s}px`;
      orbitTitle.style.fontSize = `${20 * s}px`;
      orbitSub.style.fontSize = `${16 * s}px`;

      // cards
      if (!state.cards.length) buildOrbitCards();
      const hitW = 1.7 * cardW;
      const hitH = cardH * 1.55;
      state.cards.forEach((btn, i) => {
        const pos = getOrbitCardLayout(i, JOBS.length, cardW, radius, w, h);
        btn.style.left = `${pos.x - hitW / 2}px`;
        btn.style.top = `${pos.y - hitH / 2}px`;
        btn.style.width = `${hitW}px`;
        btn.style.height = `${hitH}px`;
        btn.style.transform = `rotate(${pos.rotation}deg)`;
        btn.style.setProperty("--push-x", "0px");
        btn.style.setProperty("--push-y", "0px");
        btn.style.setProperty("--hover-scale", "1");
        const mover = btn.querySelector(".jobs-card-mover");
        mover.style.setProperty("--cw", `${cardW}px`);
        mover.style.setProperty("--ch", `${cardH}px`);
        // z-index so the bottom of the ring is drawn in front
        btn.style.zIndex = String(100 + Math.round(pos.y));
      });
    }

    function layoutDetail() {
      const { width: w, detailLayout: l, detailSidesLayout: sides, compact } = state;
      const cardH = l.cardWidth * CARD_RATIO;
      const sideW = l.sideCardWidth;
      const sideH = sideW * CARD_RATIO;
      detailHeader.style.top = `${compact ? 119 : 99}px`;
      detailCenter.style.left = `${w / 2 - l.cardWidth / 2}px`;
      detailCenter.style.top = `${l.cardTop}px`;
      detailCenter.style.width = `${l.cardWidth}px`;
      detailCenter.style.height = `${cardH}px`;
      detailApply.style.top = `${l.applyTop}px`;
      (state.sideEls || []).forEach((el, k) => {
        const slot = sides[k];
        el.style.left = `${slot.left}px`;
        el.style.top = `${slot.top}px`;
        el.style.width = `${sideW}px`;
        el.style.height = `${sideH}px`;
        el.style.transform = `rotate(${slot.rotation}deg)`;
        el.style.zIndex = String(Math.abs(slot.offset) === 1 ? 12 : 8);
      });
    }

    /* ---------------- backdrop ---------------- */
    function setBackdrop(mode) {
      const key = `${state.target}-${mode}`;
      const prefix = state.target === "social" ? "social-" : "jobs-";
      const desktop = `/assets/backgrounds/${prefix}${mode}-desktop.png`;
      const mobile = `/assets/backgrounds/${prefix}${mode}-mobile.png`;
      if (state.bgMode === `${key}-${state.compact ? "m" : "d"}`) return;
      state.bgMode = `${key}-${state.compact ? "m" : "d"}`;
      state.bgMode = `${key}-${state.compact ? "m" : "d"}`;
      bgSource.srcset = mobile;
      bgImg.classList.remove("is-shown");
      const done = () => bgImg.classList.add("is-shown");
      bgImg.onload = done;
      bgImg.src = desktop;
      if (bgImg.complete && bgImg.naturalWidth) done();
    }

    /* ---------------- orbit hover / copy ---------------- */
    function setOrbitCopy() {
      const s = state.orbitScale;
      let title = "Build Your Own Job";
      let activeCategory = null;
      if (state.hoverIndex !== null && !state.detailOpen) {
        const job = JOBS[state.hoverIndex];
        title = job.title;
        activeCategory = job.categoryKey;
      }
      orbitTitle.textContent = title;
      orbitSub.textContent = state.target === "campus" ? "Campus recruiting" : "Experienced hiring";
      orbitTitle.style.opacity = "1";
      orbitSub.style.opacity = state.hoverIndex !== null ? "0.86" : "0.76";
      state.labelSpans.forEach((item) => {
        if (activeCategory !== null) item.el.style.opacity = item.category === activeCategory ? "1" : "0.3";
        else item.el.style.opacity = "0.88";
      });
      if (state.quickIntro) {
        state.quickIntro = false;
      }
      void s;
    }
    // K's second copy (subtitle) is slightly dimmer; title stays white.

    function setOrbitHover(index) {
      if (state.detailOpen) index = null;
      if (state.hoverIndex === index) return;
      state.hoverIndex = index;
      const s = state.orbitScale;
      orbitWrap.classList.toggle("has-hover", index !== null);
      state.cards.forEach((btn, i) => {
        let tx = 0;
        let ty = 0;
        let scale = 1;
        let cls = "";
        if (index !== null) {
          if (i === index) {
            ty = -(30 * s);
            scale = 1.14;
            cls = "is-hovered";
          } else {
            const d = signedDelta(i, index, JOBS.length);
            if (Math.abs(d) === 1) {
              tx = Math.sign(d) * 8 * s;
              ty = -(7 * s);
              scale = 0.98;
              cls = "is-neighbor";
            }
          }
        }
        btn.style.setProperty("--push-x", `${tx.toFixed(2)}px`);
        btn.style.setProperty("--push-y", `${ty.toFixed(2)}px`);
        btn.style.setProperty("--hover-scale", String(scale));
        btn.classList.toggle("is-hovered", cls === "is-hovered");
        btn.classList.toggle("is-neighbor", cls === "is-neighbor");
      });
      setOrbitCopy();
    }

    function clearQuickCycle() {
      if (state.introCycleTimer) clearTimer(state.introCycleTimer);
      state.introCycleTimer = 0;
    }

    function runTitleIntroCycle() {
      // The original briefly cycles job titles here. We keep the resting state
      // crisp and deterministic; hovering any card still swaps the title.
      if (state.compact || state.detailOpen) return;
      clearQuickCycle();
      orbitTitle.textContent = "Build Your Own Job";
    }

    /* ---------------- detail view ---------------- */
    function applyDetailContent(animate) {
      const job = JOBS[state.selectedIndex];
      if (state.compact) detailTitle.textContent = job.category;
      else detailTitle.textContent = job.title;
      detailHeader.setAttribute("aria-label", `${job.title} role details`);
      detailCenterImg.src = job.frontSrc;
      detailCenterImg.alt = "";
      detailApply.href = applyUrl(state.target, job.applyGroup);
      detailApply.setAttribute("aria-label", `Apply for ${job.title}`);
      detailApply.style.opacity = animate ? "0" : "1";
      (state.sideEls || []).forEach((el, k) => {
        const idx = (state.selectedIndex + SLOT_OFFSETS[k] + JOBS.length) % JOBS.length;
        const sideJob = JOBS[idx];
        el.dataset.index = String(idx);
        el.setAttribute("aria-label", `View details for ${sideJob.title}`);
        const img = el.querySelector("img");
        img.src = sideJob.frontSrc;
        img.alt = "";
        if (animate) el.style.opacity = "0";
      });
    }

    function revealDetailContent() {
      detailApply.style.opacity = "";
      (state.sideEls || []).forEach((el) => {
        el.style.opacity = "";
      });
    }

    function openDetail(index, options = {}) {
      if (state.detailOpen && !options.force) return;
      state.detailOpen = true;
      state.selectedIndex = ((index % JOBS.length) + JOBS.length) % JOBS.length;
      clearQuickCycle();
      setOrbitHover(null);
      orbitWrap.classList.add("is-dimmed");
      orbitWrap.setAttribute("aria-hidden", "true");
      orbitWrap.style.pointerEvents = "none";
      state.cards.forEach((btn) => (btn.style.pointerEvents = "none"));
      applyDetailContent(false);
      layoutDetail();
      detailWrap.classList.add("is-active");
      detailWrap.classList.remove("is-exiting");
      detailWrap.setAttribute("aria-hidden", "false");
      setBackdrop("detail");
    }

    function closeDetail() {
      if (!state.detailOpen || state.compact) return;
      state.detailOpen = false;
      clearQuickCycle();
      detailWrap.classList.remove("is-active");
      detailWrap.setAttribute("aria-hidden", "true");
      orbitWrap.classList.remove("is-dimmed");
      orbitWrap.removeAttribute("aria-hidden");
      orbitWrap.style.pointerEvents = "";
      state.cards.forEach((btn) => (btn.style.pointerEvents = ""));
      state.hoverIndex = null;
      setBackdrop("orbit");
      // Re-trigger intro stagger only lightly: cards remain in place.
      setOrbitCopy();
    }

    function stepDetailTo(newIndex) {
      newIndex = ((newIndex % JOBS.length) + JOBS.length) % JOBS.length;
      if (state.swapping || newIndex === state.selectedIndex) return;
      state.swapping = true;
      state.selectedIndex = newIndex;
      detailWrap.classList.add("is-swapping");
      clearTimer(state.swapTimer);
      state.swapTimer = later(() => {
        applyDetailContent(true);
        detailWrap.classList.remove("is-swapping");
        // next frame: let the content fade back in
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            revealDetailContent();
            state.swapping = false;
          });
        });
      }, 180);
    }
    function stepDetail(dir) {
      const now = performance.now();
      if (now - state.lastNav < 360) return;
      state.lastNav = now;
      stepDetailTo(state.selectedIndex + dir);
    }

    detailPrev.addEventListener("click", () => stepDetail(-1));
    detailNext.addEventListener("click", () => stepDetail(1));

    /* ---------------- mode switching ---------------- */
    function enterOrbitMode(initial) {
      state.detailOpen = false;
      detailWrap.classList.remove("is-active", "is-exiting", "is-swapping");
      detailWrap.setAttribute("aria-hidden", "true");
      orbitWrap.classList.remove("is-dimmed");
      orbitWrap.removeAttribute("aria-hidden");
      orbitWrap.style.pointerEvents = "";
      state.cards.forEach((btn) => {
        btn.style.pointerEvents = "";
        btn.classList.remove("is-in", "is-hovered", "is-neighbor");
      });
      setBackdrop("orbit");
      setOrbitHover(null);
      // Stagger cards flying into the ring.
      state.cards.forEach((btn, i) => {
        later(() => btn.classList.add("is-in"), 30 + i * 18);
      });
      runTitleIntroCycle();
    }

    function enterCompactDetail() {
      state.detailOpen = true;
      orbitWrap.classList.add("is-dimmed");
      orbitWrap.setAttribute("aria-hidden", "true");
      orbitWrap.style.pointerEvents = "none";
      state.cards.forEach((btn) => (btn.style.pointerEvents = "none"));
      applyDetailContent(false);
      layoutDetail();
      detailWrap.classList.add("is-active");
      detailWrap.setAttribute("aria-hidden", "false");
      setBackdrop("detail");
    }

    /* ---------------- wheel, keys, touch ---------------- */
    function onWheel(e) {
      if (!session) return;
      if (detailWrap.classList.contains("is-exiting")) return;
      if (!state.detailOpen) {
        if (state.compact) return;
        if (e.deltaY <= 0) {
          state.orbitWheelAccum = 0;
          return;
        }
        e.preventDefault();
        state.orbitWheelAccum += e.deltaY;
        if (state.orbitWheelAccum >= 80) {
          state.orbitWheelAccum = 0;
          openDetail(0);
        }
        return;
      }
      e.preventDefault();
      state.detailWheelAccum += e.deltaY;
      clearTimeout(state.detailWheelDecay);
      const total = state.detailWheelAccum;
      if (Math.abs(total) >= 120) {
        state.detailWheelAccum = 0;
        stepDetail(total > 0 ? 1 : -1);
      } else {
        state.detailWheelDecay = setTimeout(() => {
          state.detailWheelAccum = 0;
        }, 220);
      }
    }

    function onKeyDown(e) {
      if (!session) return;
      if (e.key === "Escape") {
        triggerBack();
        return;
      }
      if (!state.detailOpen) {
        if ((e.key === "ArrowDown" || e.key === "Enter") && document.activeElement && document.activeElement.classList.contains("jobs-orbit-card")) {
          // handled by native click
        }
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepDetail(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepDetail(-1);
      }
    }

    let pointerState = null;
    function onPointerDown(e) {
      if (e.pointerType === "mouse") return;
      pointerState = { id: e.pointerId, x: e.clientX, y: e.clientY, handled: false };
      try {
        layer.setPointerCapture(e.pointerId);
      } catch (err) {
        /* noop */
      }
    }
    function onPointerMove(e) {
      if (!pointerState || pointerState.id !== e.pointerId || pointerState.handled) return;
      const dx = pointerState.x - e.clientX;
      const dy = pointerState.y - e.clientY;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      if (!state.detailOpen) {
        if (dy < 48 || ay <= ax + 8) return;
        pointerState.handled = true;
        if (!state.compact) openDetail(0);
        return;
      }
      if (Math.max(ax, ay) < 48 || Math.abs(ax - ay) < 8) return;
      pointerState.handled = true;
      if (ay > ax) stepDetail(dy > 0 ? 1 : -1);
      else stepDetail(dx > 0 ? 1 : -1);
    }
    function onPointerUp(e) {
      if (pointerState && pointerState.id === e.pointerId) pointerState = null;
    }

    function triggerBack() {
      if (state.detailOpen && !state.compact) {
        closeDetail();
        return;
      }
      if (state.compact) {
        onBack();
        return;
      }
      onBack();
    }
    backBtn.addEventListener("click", triggerBack);

    listen(window, "wheel", onWheel, { passive: false });
    listen(window, "keydown", onKeyDown);
    listen(layer, "pointerdown", onPointerDown);
    listen(layer, "pointermove", onPointerMove);
    listen(layer, "pointerup", onPointerUp);
    listen(layer, "pointercancel", onPointerUp);

    /* ---------------- resize ---------------- */
    let resizeTimer = 0;
    function relayout() {
      const wasCompact = state.compact;
      measure();
      layoutOrbit();
      layoutDetail();
      if (wasCompact !== state.compact) {
        state.bgMode = "";
        if (state.compact) enterCompactDetail();
        else {
          enterOrbitMode(true);
        }
      } else {
        setBackdrop(state.detailOpen ? "detail" : "orbit");
      }
      if (!state.detailOpen) setOrbitCopy();
    }
    listen(window, "resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        timers.delete(resizeTimer);
        if (session) relayout();
      }, 120);
      timers.add(resizeTimer);
    });

    /* ---------------- initialise ---------------- */
    buildLabels();
    buildOrbitCards();
    buildDetailSides();
    measure();
    layoutOrbit();
    layoutDetail();
    orbitTitle.textContent = "Build Your Own Job";
    orbitSub.textContent = state.target === "campus" ? "Campus recruiting" : "Experienced hiring";

    if (state.compact) {
      enterCompactDetail();
    } else {
      enterOrbitMode(true);
    }

    let twinkle = null;
    if (target === "social" && window.KimiCommon && window.KimiCommon.createTwinkle) {
      twinkle = window.KimiCommon.createTwinkle(twinkleCanvas, { count: 92 });
      twinkle.start();
    }

    // Make the overlay/page layer visible and animate in.
    requestAnimationFrame(() => {
      if (session === current) layer.classList.add("is-ready");
    });

    const current = {
      cleanup() {
        if (twinkle) twinkle.stop();
        timers.forEach((id) => clearTimeout(id));
        timers.clear();
        clearTimeout(resizeTimer);
        clearTimeout(state.detailWheelDecay);
        cleanups.forEach((fn) => {
          try {
            fn();
          } catch (err) {
            /* noop */
          }
        });
        container.innerHTML = "";
      }
    };
    session = current;
  }

  /* ------------------------------------------------------------------ */
  /* Bootstrap / public API                                              */
  /* ------------------------------------------------------------------ */
  window.KimiJobs = { open, close };

  function boot() {
    if (document.body.dataset.page !== "jobs") return;
    const root = document.getElementById("jobs-root");
    if (!root) return;
    const target = document.body.dataset.jobsTarget === "social" ? "social" : "campus";
    open(target, {
      container: root,
      overlay: false,
      onBack: () => {
        window.location.href = "/land-on/";
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
