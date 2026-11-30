# Changelog

All notable changes to this site are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [unreleased] - 2026-11-30

- Replace the placeholder copy with real background, roles, skills and certifications
- Update page titles, meta and Open Graph descriptions
- Swap the fake email for GitHub as the contact route
- List all four licenses and certifications

## [1.0.0] - 2026-11-30

### Added

- `index.html`: hero with name, tagline and contact links; about, featured
  projects, skills, timeline and contact sections; Open Graph and Twitter
  metadata; an inline SVG favicon; skip-to-content link.
- `projects.html`: filterable project index driven by `assets/js/projects.js`,
  with tag chips, free-text search, a live result count and URL state
  (`?tag=` / `?q=`).
- `assets/css/main.css`: design tokens as custom properties, light and dark
  themes (`prefers-color-scheme` plus a manual override), fluid type scale,
  responsive card and skill grids, visible focus styles, print styles.
- `assets/js/main.js`: theme toggle persisted in `localStorage`, mobile
  navigation with `aria-expanded`, `IntersectionObserver` reveal animations,
  active navigation highlighting, footer year.
- `assets/js/projects.js`: eleven project entries plus render and filter logic.
- `assets/img/logo.svg`: hand-drawn placeholder monogram.
- `scripts/check_links.py`: standard-library crawler that verifies every
  internal `href`/`src` and fragment anchor, prints a summary and exits 1 on
  broken links.

### Accessibility

- Skip link, single `<h1>` per page, landmark elements and `aria-live` result
  counts.
- All motion disabled under `prefers-reduced-motion`; content never depends on
  JavaScript to be readable.

[1.0.0]: https://github.com/ShonjoyAZ/portfolio-site/releases/tag/v1.0.0
