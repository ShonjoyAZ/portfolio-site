/*
 * main.js - progressive enhancement for the static site.
 *
 * Everything here is optional: without JavaScript the pages still render,
 * every link still works, and the project list falls back to the noscript
 * notice on projects.html.
 *
 * Features: theme toggle (persisted), mobile navigation, reveal animations,
 * active navigation highlighting, and the footer year.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "shonjoy-theme";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("js");

  /* ---------------------------------------------------------------------
     Theme toggle
     --------------------------------------------------------------------- */
  function storedTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeTheme(value) {
    try {
      if (value === null) {
        window.localStorage.removeItem(THEME_KEY);
      } else {
        window.localStorage.setItem(THEME_KEY, value);
      }
    } catch (error) {
      /* storage can be blocked; the toggle still works for this page view */
    }
  }

  function systemPrefersDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function effectiveTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") {
      return explicit;
    }
    return systemPrefersDark() ? "dark" : "light";
  }

  function applyStoredTheme() {
    var saved = storedTheme();
    if (saved === "dark" || saved === "light") {
      root.setAttribute("data-theme", saved);
    }
  }

  function setupThemeToggle() {
    var button = document.querySelector("[data-theme-toggle]");
    if (!button) {
      return;
    }

    var sync = function () {
      var theme = effectiveTheme();
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      button.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute("content", theme === "dark" ? "#0b0d12" : "#fbfbfd");
      }
    };

    button.addEventListener("click", function () {
      var next = effectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      storeTheme(next);
      sync();
    });

    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () {
      if (!storedTheme()) {
        sync();
      }
    };
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
    } else if (typeof media.addListener === "function") {
      media.addListener(onChange);
    }

    sync();
  }

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  function setupNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) {
      return;
    }

    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 736) {
        setOpen(false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */
  function revealAll(nodes) {
    nodes.forEach(function (node) {
      node.classList.add("is-visible");
    });
  }

  function setupReveal() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (nodes.length === 0) {
      return;
    }

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      revealAll(nodes);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );

    var watch = function (list) {
      list.forEach(function (node) {
        if (!node.classList.contains("is-visible")) {
          observer.observe(node);
        }
      });
    };

    watch(nodes);

    // Cards rendered later by projects.js are picked up here.
    document.addEventListener("projects:rendered", function () {
      watch(Array.prototype.slice.call(document.querySelectorAll(".reveal:not(.is-visible)")));
    });

    if (typeof reduceMotion.addEventListener === "function") {
      reduceMotion.addEventListener("change", function (event) {
        if (event.matches) {
          observer.disconnect();
          revealAll(Array.prototype.slice.call(document.querySelectorAll(".reveal")));
        }
      });
    }
  }

  /* ---------------------------------------------------------------------
     Header shadow and active navigation
     --------------------------------------------------------------------- */
  function setupHeaderState() {
    var header = document.querySelector("[data-header]");
    if (!header) {
      return;
    }

    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function setupActiveNav() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll('.site-nav a[href*="#"]')
    );
    if (links.length === 0) {
      return;
    }

    var byId = new Map();
    links.forEach(function (link) {
      var hash = link.getAttribute("href").split("#")[1];
      if (hash) {
        byId.set(hash, link);
      }
    });

    var sections = Array.prototype.slice
      .call(document.querySelectorAll("main section[id]"))
      .filter(function (section) {
        return byId.has(section.id);
      });

    if (sections.length === 0) {
      return;
    }

    var clear = function () {
      byId.forEach(function (link) {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      });
    };

    var highlight = function () {
      var offset = window.innerHeight * 0.3;
      var current = null;

      sections.forEach(function (section) {
        var top = section.getBoundingClientRect().top;
        if (top - offset <= 0) {
          current = section.id;
        }
      });

      if (!current) {
        clear();
        return;
      }

      byId.forEach(function (link, id) {
        var active = id === current;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    var scheduled = false;
    var onScroll = function () {
      if (scheduled) {
        return;
      }
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        highlight();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    highlight();
  }

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */
  function setupYear() {
    var nodes = document.querySelectorAll("[data-year]");
    var year = String(new Date().getFullYear());
    nodes.forEach(function (node) {
      node.textContent = year;
    });
  }

  function init() {
    applyStoredTheme();
    setupThemeToggle();
    setupNav();
    setupReveal();
    setupHeaderState();
    setupActiveNav();
    setupYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
