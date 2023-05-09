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

## Preview

```bash
cd portfolio-site
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Any static server works; opening
`index.html` directly from the filesystem mostly works too, but the URL state in
`projects.html` needs a server to behave.

Check the links, including fragments such as `index.html#about`:

```bash
python3 scripts/check_links.py
```

```
files scanned:    2
links found:      37
internal checked: 26
external skipped: 11
broken:           0

result: OK — no broken internal links
```

Add `--verbose` for a per-file breakdown, or `--root DIR` to check a different
copy of the site. A broken link looks like this and exits with status 1:

```
broken: index.html:44 <a href="missing-page.html"> -> missing file: missing-page.html
broken: index.html:45 <a href="#no-such-anchor"> -> missing anchor #no-such-anchor in index.html

result: FAIL
```

JavaScript syntax can be checked without a browser:

```bash
node --check assets/js/main.js
node --check assets/js/projects.js
```

## Editing the project list

Everything on `projects.html` comes from the `PROJECTS` array at the top of
`assets/js/projects.js`. Add an object and the grid, the tag chips and the
counts update themselves:

```js
{
  title: "taskapi",
  description: "Tail-and-forward log shipper with bounded memory.",
  tags: ["python", "streaming", "cli"],
  repo: "https://github.com/ShonjoyAZ/taskapi",
  demo: "",              // or a live URL
  year: 2025
}
```

Rules the file relies on:

- `tags` are lowercase; the chips are generated from the union of all tags.
- `repo` is required, `demo` may be an empty string.
- `year` is a number and is used to sort newest first.
- Descriptions are plain text, not HTML — they are inserted with `textContent`.

The three featured cards on `index.html` are written in HTML on purpose: the
landing page should render its most important content without executing
JavaScript.

## Accessibility notes

- A skip link is the first focusable element on both pages.
- Colour tokens are defined once and switched by `prefers-color-scheme` or the
  toggle; text/background pairs stay above a 4.5:1 contrast ratio in both themes.
- Focus rings are never removed: `:focus-visible` gets a 2px accent outline with
  a 2px offset.
- The mobile menu button exposes `aria-expanded` and closes on `Escape`, on link
  navigation and when the viewport widens.
- Filter results are announced through a `role="status"` element with
  `aria-live="polite"`.
- Animations and smooth scrolling are disabled under `prefers-reduced-motion`,
  and `.reveal` elements are only hidden when JavaScript is present (`.js` class
  on `<html>`), so no content can be lost without JS.
- Icons and decorative images use empty `alt` text or `aria-hidden`.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Shonjoy.
