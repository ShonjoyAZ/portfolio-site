# portfolio-site

A fast, dependency-free personal site: hand-written HTML, one CSS file and two small scripts — no framework, no build step, no network calls.

[![no dependencies](https://img.shields.io/badge/dependencies-0-success)](https://github.com/ShonjoyAZ/portfolio-site)
[![build step](https://img.shields.io/badge/build_step-none-blue)](https://github.com/ShonjoyAZ/portfolio-site)
[![a11y](https://img.shields.io/badge/a11y-skip_link%20%2B%20focus%20states-6a5acd)](https://github.com/ShonjoyAZ/portfolio-site)
[![link check](https://img.shields.io/badge/link_check-0%20broken-brightgreen)](https://github.com/ShonjoyAZ/portfolio-site)

## What it is

Two pages, 26 internal links, zero runtime dependencies. `index.html` is the
portfolio itself (hero, about, featured projects, skills, timeline, contact) and
`projects.html` renders a filterable list from a plain JavaScript array. The
whole site is under 60 KB including the stylesheet, so it loads instantly from
any static host, a USB stick or `python3 -m http.server`.

Everything degrades: with JavaScript off the pages still read correctly, and
`scripts/check_links.py` verifies every internal `href` and `src` against the
filesystem, so a rename cannot silently break the site.

## Features

- **Semantic HTML** — one `<h1>` per page, landmark elements, `<time>` for dates, skip-to-content link.
- **Dark mode** — follows `prefers-color-scheme` and can be overridden by a toggle that persists in `localStorage`.
- **Filterable project index** — tag chips plus free-text search, state mirrored into the URL (`?tag=python&q=queue`).
- **Reveal animations** — `IntersectionObserver` only, disabled entirely under `prefers-reduced-motion`.
- **Visible focus** — 2px `:focus-visible` outline on every interactive element, 68ch measure for prose.
- **Link checker** — Python standard library crawler; exits non-zero when something is missing.
- **No build, no watcher, no `node_modules`** — edit a file, refresh the browser.

## Structure

```
portfolio-site/
├── index.html              # hero, about, featured work, skills, timeline, contact
├── projects.html           # filterable project index
├── assets/
│   ├── css/
│   │   └── main.css        # tokens, dark mode, responsive grid, typography
│   ├── js/
│   │   ├── main.js         # theme, mobile nav, reveal, active nav
│   │   └── projects.js     # the project array + render/filter logic
│   └── img/
│       └── logo.svg        # placeholder monogram, drawn by hand
├── scripts/
│   └── check_links.py      # internal link and anchor checker
├── CHANGELOG.md
├── LICENSE
└── README.md
```

