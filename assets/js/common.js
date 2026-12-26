/* Shared chrome for every page: header, mobile menu, shuffle text and retro navigation. */
(function () {
  "use strict";

  const JOIN_US_URL =
    "https://app.mokahr.com/apply/moonshot/148506#/jobs?zhineng%5B0%5D=190965&zhineng%5B1%5D=195114&page=1&anchorName=jobsList";
  const KIMI_BLOG_URL = "https://www.kimi.ai/blog/kimi-k3-1-pro";

  const NAV = [
    { type: "a", key: "joinUs", label: "Join us", href: JOIN_US_URL, external: true },
    { type: "button", key: "aboutUs", label: "About us" },
    { type: "button", key: "applicationProcess", label: "Hiring process" },
    { type: "a", key: "kimiK3", label: "Kimi K3.1 Pro", href: KIMI_BLOG_URL, external: true }
  ];

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------ */
  /* Shuffle text                                                        */
  /* ------------------------------------------------------------------ */
  function buildShuffle(el) {
    const text = el.getAttribute("data-shuffle") || "";
    el.setAttribute("aria-label", text);
    el.innerHTML = "";
    text.split(" ").forEach((word, wi) => {
      if (wi > 0) {
        const gap = document.createElement("span");
        gap.className = "sh-gap";
        gap.setAttribute("aria-hidden", "true");
        el.appendChild(gap);
      }
      const wordEl = document.createElement("span");
      wordEl.className = "sh-word";
      wordEl.setAttribute("aria-hidden", "true");
      Array.from(word).forEach((ch) => {
        const c = document.createElement("span");
        c.className = "sh-char";
        const inner = document.createElement("span");
        const a = document.createElement("i");
        a.textContent = ch;
        const b = document.createElement("i");
        b.textContent = ch;
        b.setAttribute("aria-hidden", "true");
        inner.appendChild(a);
        inner.appendChild(b);
        c.appendChild(inner);
        wordEl.appendChild(c);
      });
      el.appendChild(wordEl);
    });
  }

  function playShuffle(el) {
    if (!el || el._shuffling) return;
    const inners = Array.from(el.querySelectorAll(".sh-char > span"));
    if (!inners.length) return;
    el._shuffling = true;
    const odd = inners.filter((_, i) => i % 2 === 1);
    const even = inners.filter((_, i) => i % 2 === 0);
    const step = 22;
    let delay = 0;
    const run = (list, offset) => {
      list.forEach((inner, i) => {
        const d = offset + i * step;
        setTimeout(() => {
          inner.style.transition = "transform 250ms cubic-bezier(0.16, 1, 0.3, 1)";
          inner.style.transform = "translateY(-16px)";
        }, d);
      });
    };
    run(odd, 0);
    const evenStart = odd.length ? Math.max(0, odd.length - 1) * step * 0.72 + 30 : 0;
    run(even, evenStart);
    const total = evenStart + Math.max(0, even.length - 1) * step + 380;
    setTimeout(() => {
      inners.forEach((inner) => {
        inner.style.transition = "none";
        inner.style.transform = "translateY(0)";
      });
      // force style flush before re-enabling transitions
      void el.offsetWidth;
      el._shuffling = false;
    }, total);
  }

  function initShuffle(root) {
    root.querySelectorAll("[data-shuffle]").forEach((el) => {
      buildShuffle(el);
      const host = el.closest("a,button") || el;
      host.addEventListener("mouseenter", () => playShuffle(el));
      host.addEventListener("focus", () => playShuffle(el));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Header markup                                                       */
  /* ------------------------------------------------------------------ */
  function desktopNavItem(item) {
    const cls =
      "px-1 py-[2px] whitespace-nowrap transition-colors duration-200 text-white hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black";
    const inner = `<span class="shuffle" data-shuffle="${esc(item.label)}"></span>`;
    if (item.type === "a") {
      return `<a class="${cls}" href="${item.href}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
    }
    return `<button class="${cls}" type="button" data-nav="${item.key}">${inner}</button>`;
  }

  function mobileNavItem(item, index) {
    const wrapCls =
      "menu-item flex items-center px-5 py-5 border-t border-white/15 transition-[opacity,transform] duration-300 ease-out";
    const inner =
      '<span class="px-1 py-[2px] whitespace-nowrap transition-colors duration-200 text-white hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black">' +
      esc(item.label) +
      "</span>";
    if (item.type === "a") {
      return `<a href="${item.href}" target="_blank" rel="noopener noreferrer" class="${wrapCls}" data-menu-index="${index}">${inner}</a>`;
    }
    return `<button type="button" class="${wrapCls} text-left" data-nav="${item.key}" data-menu-index="${index}">${inner}</button>`;
  }

  function injectHeader() {
    const mount = document.getElementById("site-header");
    if (!mount) return null;
    mount.innerHTML = `
<header class="pointer-events-none fixed inset-x-0 top-0 z-[80]" id="site-header-inner">
  <div class="relative flex pointer-events-auto items-center justify-between gap-4 bg-transparent px-6 py-4 text-xs text-white transition-colors duration-200 md:bg-transparent md:px-10" data-header-row>
    <a href="/" class="flex items-center min-w-0" data-logo aria-label="Moonshot AI Careers home">
      <img alt="Moonshot AI" width="170" height="28" class="h-7 w-auto" src="/assets/icons/localized/en-US/join-us-logo.svg" draggable="false">
    </a>
    <nav class="hidden gap-20 items-center font-medium text-[16px] leading-6 text-white md:flex" aria-label="Primary">
      ${NAV.map(desktopNavItem).join("\n      ")}
    </nav>
    <button type="button" aria-label="Open menu" aria-expanded="false" class="inline-flex justify-center items-center -mr-1 w-8 h-8 text-white md:hidden" data-menu-toggle>
      <img alt="" aria-hidden="true" width="24" height="24" src="/assets/icons/hamburg.svg" data-menu-icon draggable="false">
    </button>
  </div>
  <div class="menu-panel fixed left-0 right-0 top-[60px] z-[79] w-full origin-top overflow-hidden bg-black md:hidden" data-menu-panel aria-hidden="true" style="height: calc(100dvh - 60px)">
    <nav class="flex overflow-y-auto flex-col items-stretch w-full h-full font-medium text-[16px] leading-6 text-white" aria-label="Mobile">
      ${NAV.map(mobileNavItem).join("\n      ")}
    </nav>
  </div>
</header>`;
    return mount;
  }

  /* ------------------------------------------------------------------ */
  /* Navigation behaviour                                                */
  /* ------------------------------------------------------------------ */
  let menuOpen = false;

  function setMenu(open) {
    const toggle = document.querySelector("[data-menu-toggle]");
    const panel = document.querySelector("[data-menu-panel]");
    const row = document.querySelector("[data-header-row]");
    if (!toggle || !panel) return;
    menuOpen = !!open;
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    toggle.setAttribute("aria-expanded", String(!!open));
    const icon = toggle.querySelector("[data-menu-icon]");
    if (icon) icon.src = open ? "/assets/icons/cancel.svg" : "/assets/icons/hamburg.svg";
    panel.classList.toggle("is-open", !!open);
    panel.setAttribute("aria-hidden", String(!open));
    if (row) {
      row.classList.toggle("bg-black", !!open);
      row.classList.toggle("bg-transparent", !open);
      row.classList.toggle("md:bg-transparent", true);
    }
    panel.querySelectorAll(".menu-item").forEach((item, idx) => {
      item.style.transitionDelay = open ? `${120 + 60 * idx}ms` : `${(3 - idx) * 60}ms`;
    });
    document.body.dataset.menuOpen = open ? "1" : "0";
    window.dispatchEvent(new CustomEvent("kimi:menu-toggle", { detail: { open: !!open } }));
  }

  function closeMenu() {
    if (menuOpen) setMenu(false);
  }

  function goToSection(name) {
    closeMenu();
    if (window.kimiStory && typeof window.kimiStory.jumpByName === "function") {
      window.kimiStory.jumpByName(name);
      return;
    }
    const fallback = {
      aboutUs: "/about-us/#aboutUs",
      applicationProcess: "/about-us/#applicationProcess"
    };
    window.location.href = fallback[name] || "/";
  }

  function goHome(e) {
    if (e) e.preventDefault();
    closeMenu();
    if (window.kimiStory && typeof window.kimiStory.goHome === "function") {
      window.kimiStory.goHome();
      return;
    }
    window.location.href = "/";
  }

  function initHeader() {
    const mount = injectHeader();
    if (!mount) return;
    initShuffle(mount);

    const toggle = mount.querySelector("[data-menu-toggle]");
    if (toggle) {
      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        setMenu(!menuOpen);
      });
    }

    mount.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        goToSection(btn.getAttribute("data-nav"));
      });
    });

    const logo = mount.querySelector("[data-logo]");
    if (logo) logo.addEventListener("click", goHome);

    // Close the mobile drawer when a mobile link is tapped.
    mount.querySelectorAll("[data-menu-panel] a").forEach((a) => {
      a.addEventListener("click", () => closeMenu());
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuOpen) closeMenu();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Tiny pixel star twinkle overlay (landing / social backdrop)          */
  /* ------------------------------------------------------------------ */
  function createTwinkle(canvas, options) {
    if (!canvas) return { start() {}, stop() {} };
    const opts = Object.assign({ count: 84, avoid: null, scale: 1 }, options || {});
    const W = 480;
    const H = 300;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Deterministic little PRNG so every visit gets the same star map.
    let seed = 0x9e3779b9;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
      return ((seed >>> 0) % 100000) / 100000;
    };
    const stars = [];
    let guard = 0;
    while (stars.length < opts.count && guard < opts.count * 30) {
      guard += 1;
      const nx = rnd();
      const ny = rnd();
      if (opts.avoid && opts.avoid(nx, ny)) continue;
      const big = rnd() > 0.86;
      stars.push({
        x: Math.floor(nx * W),
        y: Math.floor(ny * H),
        big,
        size: big ? 2 : 1,
        base: 0.08 + rnd() * 0.26,
        amp: 0.18 + rnd() * 0.48,
        speed: 0.5 + rnd() * 1.9,
        phase: rnd() * Math.PI * 2
      });
    }
    let raf = 0;
    let startTime = 0;
    const draw = (now) => {
      if (!startTime) startTime = now;
      const t = (now - startTime) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        let a = s.base + s.amp * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        if (a < 0.04) continue;
        a = Math.min(1, a);
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.fillRect(s.x, s.y, s.size, s.size);
        if (s.big && a > 0.55) {
          ctx.fillStyle = `rgba(255,255,255,${(a * 0.5).toFixed(3)})`;
          ctx.fillRect(s.x - 1, s.y, 1, 1);
          ctx.fillRect(s.x + 2, s.y, 1, 1);
          ctx.fillRect(s.x, s.y - 1, 1, 1);
          ctx.fillRect(s.x, s.y + 2, 1, 1);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    return {
      start() {
        if (reduce || raf) return;
        raf = requestAnimationFrame(draw);
      },
      stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        startTime = 0;
        ctx.clearRect(0, 0, W, H);
      }
    };
  }

  window.KimiCommon = {
    setMenu,
    closeMenu,
    isMenuOpen: () => menuOpen,
    initShuffle,
    playShuffle,
    createTwinkle,
    JOIN_US_URL,
    KIMI_BLOG_URL
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader);
  } else {
    initHeader();
  }
})();
