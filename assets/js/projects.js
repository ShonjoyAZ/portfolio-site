/*
 * projects.js — the single source of truth for the project list.
 *
 * Add or edit an entry in PROJECTS and both the projects page and its tag
 * filters update themselves. Fields:
 *
 *   title       string   project name, also used as the link label
 *   description string   one or two sentences, plain text
 *   tags        string[] lowercase tags used by the filter chips
 *   repo        string   repository URL (required)
 *   demo        string   live demo URL, or "" when there is none
 *   year        number   first public year, used for sorting newest first
 */
const PROJECTS = [
  {
    title: "taskapi",
    description:
      "Zero-dependency REST API on the Node standard library: file-backed store, rate limiting, ETags and a real node:test suite. Ships with an OpenAPI 3.1 spec.",
    tags: ["javascript", "backend", "rest"],
    repo: "https://github.com/ShonjoyAZ/taskapi",
    demo: "",
    year: 2025
  },
  {
    title: "csv-insight",
    description:
      "Profiles any CSV from the terminal: inferred types, nulls, distinct counts, distributions, correlations and a per-column quality score. Markdown and JSON output.",
    tags: ["python", "data", "cli"],
    repo: "https://github.com/ShonjoyAZ/csv-insight",
    demo: "",
    year: 2024
  },
  {
    title: "ml-notes",
    description:
      "Machine learning written from scratch: linear and logistic regression, k-NN, trees, k-means and PCA, with notebooks and a tested implementation library.",
    tags: ["python", "machine-learning", "education"],
    repo: "https://github.com/ShonjoyAZ/ml-notes",
    demo: "",
    year: 2024
  },
  {
    title: "portfolio-site",
    description:
      "The site you are reading: hand-written HTML, CSS and vanilla JavaScript with no build step, plus a link checker that fails on a broken anchor.",
    tags: ["html", "css", "javascript"],
    repo: "https://github.com/ShonjoyAZ/portfolio-site",
    demo: "",
    year: 2023
  },
  {
    title: "notebox",
    description:
      "Local-first markdown notes in one SQLite file, with FTS5 ranking, snippet highlighting and a read-only viewer bound to localhost.",
    tags: ["python", "sqlite", "cli"],
    repo: "https://github.com/ShonjoyAZ/notebox",
    demo: "",
    year: 2022
  },
  {
    title: "dsa-journal",
    description:
      "120+ data structures and algorithms in Python, each with a complexity note, at least three test cases and a runner that executes all of them.",
    tags: ["python", "algorithms", "education"],
    repo: "https://github.com/ShonjoyAZ/dsa-journal",
    demo: "",
    year: 2021
  },
  {
    title: "dotfiles",
    description:
      "The Linux setup I actually use: bash, zsh, git, vim and tmux, installed by one idempotent script that backs up whatever it replaces.",
    tags: ["bash", "linux", "tooling"],
    repo: "https://github.com/ShonjoyAZ/dotfiles",
    demo: "",
    year: 2021
  },
  {
    title: "repo-stats",
    description:
      "Points at any local git repository and prints churn, per-author and per-month activity, streaks and sparklines, using nothing but git and the standard library.",
    tags: ["python", "git", "tooling"],
    repo: "https://github.com/ShonjoyAZ/repo-stats",
    demo: "",
    year: 2020
  },
  {
    title: "py-toolbox",
    description:
      "Dependency-free helpers for strings, dates, files and sequences, with a CLI for the common ones. Every function covered by a unit test.",
    tags: ["python", "utilities", "cli"],
    repo: "https://github.com/ShonjoyAZ/py-toolbox",
    demo: "",
    year: 2019
  }
];

/**
 * Render the project grid and wire up the tag and text filters.
 * Everything is optional: if the page has no grid, this does nothing.
 */
