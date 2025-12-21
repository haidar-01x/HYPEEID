/**
 * script.js — Global site behavior
 * Works for:
 * - Home page (sections, scroll spy, animations)
 * - Project pages (fixes hidden content by revealing .animate-on-scroll)
 * - Any page with .hero-section + header
 *
 * Assumptions (based on your CSS):
 * - Elements using .animate-on-scroll are hidden by default
 * - Adding .visible shows them (opacity/transform transition)
 * - Header uses: .scrolled-nav, .nav-shadow, .nav-hidden
 */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  // ----------------------------
  // Utilities
  // ----------------------------
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const onReady = (fn) => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn, { once: true });
    else fn();
  };

  // rAF throttle for scroll handlers (performance)
  const rafThrottle = (fn) => {
    let ticking = false;
    return (...args) => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        fn(...args);
      });
    };
  };

  // ----------------------------
  // Mobile menu
  // ----------------------------
  function initMobileMenu() {
    const btn = qs("#mobile-menu-btn");
    const menu = qs("#mobile-menu");
    if (!btn || !menu) return;

    const setOpen = (open) => {
      menu.classList.toggle("hidden", !open);
      btn.classList.toggle("active", open);

      // Animate hamburger lines to primary color (your existing behavior)
      const spans = qsa("span", btn);
      spans.forEach((s) => s.classList.toggle("bg-primary", open));
    };

    btn.addEventListener("click", () => {
      const isHidden = menu.classList.contains("hidden");
      setOpen(isHidden);
    });

    // Close when clicking a link inside the mobile menu
    qsa("a", menu).forEach((a) => {
      a.addEventListener("click", () => setOpen(false));
    });

    // Optional: close on ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  // ----------------------------
  // Header scroll behavior
  // ----------------------------
  function initHeaderScroll() {
    const header = qs("header");
    if (!header) return;

    const hero = qs(".hero-section");
    const heroHeight = hero?.offsetHeight || 500;

    let lastY = window.scrollY;

    const handle = rafThrottle(() => {
      const y = window.scrollY;

      const beyondHero = y > heroHeight - 80;
      const scrollingDown = y > lastY;

      header.classList.toggle("scrolled-nav", beyondHero);
      header.classList.toggle("nav-shadow", y > 60);
      header.classList.toggle("nav-hidden", scrollingDown && y > 180);

      lastY = y;
    });

    window.addEventListener("scroll", handle, { passive: true });
    handle();
  }

  // ----------------------------
  // Smooth scroll (same-page anchors only)
  // ----------------------------
  function initSmoothScroll() {
    qsa('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (!href || href === "#") return;

        const target = qs(href);
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  // ----------------------------
  // Scroll spy (only for #hash links present on the same page)
  // ----------------------------
  function initScrollSpy() {
    const sectionEls = qsa("section[id]");
    const navHashLinks = qsa('nav a[href^="#"]'); // only pure hash links

    if (!sectionEls.length || !navHashLinks.length) return;

    const handle = rafThrottle(() => {
      let currentId = "";

      for (const section of sectionEls) {
        const top = section.offsetTop - 150;
        if (window.pageYOffset >= top) currentId = section.id;
      }

      navHashLinks.forEach((link) => {
        link.classList.remove("text-primary", "font-semibold");
        if (link.getAttribute("href") === `#${currentId}`) {
          link.classList.add("text-primary", "font-semibold");
        }
      });
    });

    window.addEventListener("scroll", handle, { passive: true });
    handle();
  }

  // ----------------------------
  // Reveal animations (FIXES project pages)
  // ----------------------------
  function initRevealAnimations() {
    const animatable = qsa(".animate-on-scroll");
    if (!animatable.length) return;

    // If reduced motion or no IO support, show everything immediately.
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      animatable.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    animatable.forEach((el) => observer.observe(el));
  }

  // ----------------------------
  // Hero parallax (subtle)
  // ----------------------------
  function initHeroParallax() {
    if (prefersReducedMotion) return;

    const hero = qs(".hero-section");
    if (!hero) return;

    const handle = rafThrottle(() => {
      hero.style.backgroundPositionY = `${window.pageYOffset * 0.5}px`;
    });

    window.addEventListener("scroll", handle, { passive: true });
    handle();
  }

  // ----------------------------
  // Boot
  // ----------------------------
  onReady(() => {
    initMobileMenu();
    initHeaderScroll();
    initSmoothScroll();
    initScrollSpy();
    initRevealAnimations();
    initHeroParallax();
  });
})();
