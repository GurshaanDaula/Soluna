/**
 * Soluna Foundation — scroll and motion layer.
 *
 * Smooth scrolling (Lenis) plus GSAP ScrollTrigger effects:
 *  - word-by-word reveals for headings and intro text (rise, fade, un-blur)
 *  - blur fade-ups for cards, list items and controls
 *  - left-to-right clip reveals for framed panels
 *  - staggered entrances for the sticky list
 *  - parallax on decorative elements
 *  - the pinned, scroll-scrubbed home hero (sun → moon) and a typing caret
 *
 * Runs only when GSAP and ScrollTrigger loaded and the visitor hasn't asked
 * for reduced motion. Otherwise main.js keeps its simpler fallbacks.
 */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;

  // Tell main.js to skip its fallback reveal / phase / rotator code.
  window.SOLUNA_MOTION = true;
  document.documentElement.classList.add("has-motion");

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scrolling ---------- */
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09, anchors: { offset: -90 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Pause smooth scrolling while the mobile menu is open.
    new MutationObserver(() => {
      if (document.body.classList.contains("menu-open")) lenis.stop();
      else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  const scrollToY = (y, duration = 1.6) => {
    if (lenis) lenis.scrollTo(y, { duration });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  /* ---------- Split text into words ---------- */
  function splitWords(el) {
    if (el.dataset.split) return [];
    el.dataset.split = "true";
    const words = [];

    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
              return;
            }
            const outer = document.createElement("span");
            outer.className = "w";
            const inner = document.createElement("span");
            inner.className = "w__i";
            inner.textContent = part;
            outer.appendChild(inner);
            frag.appendChild(outer);
            words.push(inner);
          });
          child.replaceWith(frag);
        } else if (
          child.nodeType === Node.ELEMENT_NODE &&
          !child.matches("[data-rotator], .visually-hidden, br, svg, img, footer")
        ) {
          walk(child);
        }
      });
    };

    walk(el);
    return words;
  }

  /* ---------- Word reveals ---------- */
  const textTargets = document.querySelectorAll(
    "h1, h2:not(.visually-hidden):not(.site-footer h2), .lead, .script, .quote, .footer-tagline, .phase-caption p"
  );

  textTargets.forEach((el) => {
    const words = splitWords(el);
    if (!words.length) return;
    const isProse = el.matches("p, blockquote") && !el.matches(".footer-tagline, .script");
    const inHero = Boolean(el.closest(".hero, .page-hero"));

    gsap.set(words, { yPercent: 110, opacity: 0, filter: "blur(8px)" });

    const play = () =>
      gsap.to(words, {
        yPercent: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: isProse ? 0.6 : 0.9,
        ease: "power3.out",
        stagger: isProse ? 0.012 : 0.055,
        delay: inHero ? 0.15 : 0,
        onComplete: () => gsap.set(words, { clearProps: "filter" }),
      });

    // The hidden night caption reveals along with the visible one.
    ScrollTrigger.create({ trigger: el, start: "top 86%", once: true, onEnter: play });
  });

  /* ---------- Blur fade-ups ---------- */
  const fadeSelector = [
    ".eyebrow", ".breadcrumb", ".btn-row", ".section-head > .btn", ".sticky-list__head > .btn",
    ".card", ".duality li", ".steps li", ".values li", ".faq details", ".contact-list li",
    ".tag-cloud li", ".filter-btn", ".stat", ".form", ".help-banner", ".card__link",
    ".footer-grid > *", ".footer-bottom", ".orb-label", ".split > .btn", ".reveal > .btn",
    ".name-eq__op",
  ].join(", ");

  const fadeEls = [...document.querySelectorAll(fadeSelector)].filter(
    (el) => !el.closest(".sticky-list__item")
  );

  gsap.set(fadeEls, { opacity: 0, y: 24, filter: "blur(6px)" });
  ScrollTrigger.batch(fadeEls, {
    start: "top 88%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.6,
        ease: "power2.out",
        stagger: 0.06,
        overwrite: true,
        onComplete: () => gsap.set(batch, { clearProps: "filter,transform" }),
      }),
  });

  // Programs revealed later by the filter need to show at once.
  const filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    filterBar.addEventListener("click", () => {
      // Run after main.js has applied the filter (its listener fires after this one).
      setTimeout(() => {
        gsap.to(".program:not([hidden])", {
          opacity: 1, y: 0, filter: "blur(0px)", duration: 0.45, stagger: 0.03, ease: "power2.out", overwrite: true,
        });
        ScrollTrigger.refresh();
      }, 0);
    });
  }

  /* ---------- Clip reveals for framed panels ---------- */
  document.querySelectorAll(".duality, .stats, .cta-band, .donate-box, .name-eq__tile").forEach((el) => {
    gsap.set(el, { clipPath: "inset(0 100% 0 0 round 20px)" });
    ScrollTrigger.create({
      trigger: el,
      start: "top 84%",
      once: true,
      onEnter: () =>
        gsap.to(el, {
          clipPath: "inset(0 0% 0 0 round 20px)",
          duration: 1.1,
          ease: "expo.inOut",
          onComplete: () => gsap.set(el, { clearProps: "clipPath" }),
        }),
    });
  });

  /* ---------- Sticky list entrances ---------- */
  document.querySelectorAll(".sticky-list__item").forEach((item) => {
    const tl = gsap.timeline({ paused: true });
    tl.from(item.querySelector("h3"), { yPercent: 30, opacity: 0, duration: 0.9, ease: "power3.out" })
      .from(item.querySelector("p"), { y: 24, opacity: 0, duration: 0.72, ease: "power2.out" }, "<0.1")
      .from(item.querySelectorAll(".chips li"), { y: 14, opacity: 0, duration: 0.45, stagger: 0.035, ease: "power2.out" }, "<0.15");
    ScrollTrigger.create({ trigger: item, start: "top 86%", once: true, onEnter: () => tl.play() });
  });

  /* ---------- Parallax ---------- */
  // The sun on inner-page headers rises as you scroll.
  document.querySelectorAll(".page-hero").forEach((el) => {
    gsap.fromTo(el, { "--py": "0%" }, {
      "--py": "-38%",
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
    });
  });

  gsap.utils.toArray(".duality__glyph").forEach((el) => {
    gsap.to(el, {
      rotate: 180,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 },
    });
  });

  gsap.utils.toArray(".step__phase").forEach((el, i) => {
    gsap.fromTo(el, { y: 18 + i * 4 }, {
      y: -10,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
    });
  });

  const tagline = document.querySelector(".footer-tagline");
  if (tagline) {
    gsap.fromTo(tagline, { yPercent: 25 }, {
      yPercent: 0,
      ease: "none",
      scrollTrigger: { trigger: ".site-footer", start: "top bottom", end: "top 30%", scrub: 0.6 },
    });
  }

  /* ---------- Home hero: pinned, scroll-scrubbed sun → moon ---------- */
  const hero = document.querySelector(".hero[data-phase]");
  if (hero) {
    const toggle = hero.querySelector("[data-phase-toggle]");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    const setPhase = (phase) => {
      if (hero.dataset.phase === phase) return;
      hero.dataset.phase = phase;
      if (toggle) toggle.setAttribute("aria-pressed", String(phase === "night"));
      if (themeColor) themeColor.content = phase === "night" ? "#111418" : "#FAF9F6";
      document.dispatchEvent(new CustomEvent("soluna:phase", { detail: phase }));
    };

    const report = (progress) => {
      document.dispatchEvent(new CustomEvent("soluna:hero-progress", { detail: progress }));
      setPhase(progress > 0.45 ? "night" : "day");
    };

    let heroTrigger = null;
    ScrollTrigger.matchMedia({
      // Desktop: pin the hero and scrub the change across a full screen of scrolling.
      "(min-width: 960px)": () => {
        heroTrigger = ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: "+=110%",
          pin: true,
          onUpdate: (self) => report(self.progress),
        });
        const orbScale = gsap.fromTo(".orb-wrap", { scale: 1 }, {
          scale: 1.08,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "+=110%", scrub: 1.2 },
        });
        return () => orbScale.kill();
      },
      // Phones and tablets: no pin; the change plays over the first stretch of scrolling.
      "(max-width: 959px)": () => {
        heroTrigger = ScrollTrigger.create({
          trigger: hero,
          start: "top top",
          end: "+=260",
          onUpdate: (self) => report(self.progress),
        });
      },
    });

    if (toggle) {
      toggle.addEventListener("click", () => {
        if (!heroTrigger) return;
        const toNight = hero.dataset.phase !== "night";
        scrollToY(toNight ? heroTrigger.end : heroTrigger.start, 1.8);
      });
    }

    /* Typing caret for the rotating word */
    const rotator = hero.querySelector("[data-rotator]");
    if (rotator) {
      const words = [...rotator.querySelectorAll(".rotator__word")].map((w) => w.textContent.trim());
      rotator.setAttribute("aria-hidden", "true");
      const sr = document.createElement("span");
      sr.className = "visually-hidden";
      sr.textContent = words[0];
      rotator.after(sr);

      rotator.classList.add("is-typing");
      rotator.innerHTML = '<span class="type__text"></span><span class="type__caret"></span>';
      const out = rotator.querySelector(".type__text");
      out.textContent = words[0];

      let w = 0;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      (async function loop() {
        await wait(2400);
        for (;;) {
          const word = words[w];
          for (let i = word.length; i >= 0; i--) {
            out.textContent = word.slice(0, i);
            await wait(45);
          }
          w = (w + 1) % words.length;
          const next = words[w];
          await wait(220);
          for (let i = 1; i <= next.length; i++) {
            out.textContent = next.slice(0, i);
            await wait(90);
          }
          await wait(2200);
        }
      })();
    }
  }

  /* Re-measure once fonts and the 3D canvas have settled */
  window.addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
