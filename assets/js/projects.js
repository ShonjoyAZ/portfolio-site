/*
 * projects.js - the single source of truth for the project list.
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
    title: "rtk-log",
    description:
      "Audits an RTK correction stream: RTCM3 framing with CRC-24Q, message mix, gaps, constellation coverage, and alerts when the base station coordinates never arrive.",
    tags: ["python", "gnss", "analytics"],
    repo: "https://github.com/ShonjoyAZ/rtk-log",
    demo: "",
    year: 2026
  },
  {
    title: "fleet-health",
    description:
      "Health-checks a fleet of Linux and Windows field devices from an inventory plus telemetry snapshots: heartbeat staleness, clock drift, disk pressure, agent version skew.",
    tags: ["python", "linux", "iot"],
    repo: "https://github.com/ShonjoyAZ/fleet-health",
    demo: "",
    year: 2025
  },
  {
    title: "camwatch",
    description:
      "Reads machine-vision logs and reports camera stream health: measured frame rate against nominal, jitter, dropped frames, exposure clipping and reconnect churn.",
    tags: ["python", "machine-vision", "observability"],
    repo: "https://github.com/ShonjoyAZ/camwatch",
    demo: "",
    year: 2024
  },
  {
    title: "haul-cycle",
    description:
      "Turns haul-truck telemetry into cycle times, queue time and utilisation, with per-truck comparison and IQR outlier detection. Fleet reporting without the vendor platform.",
    tags: ["python", "mining", "analytics"],
    repo: "https://github.com/ShonjoyAZ/haul-cycle",
    demo: "",
    year: 2024
  },
  {
    title: "tagstream",
    description:
      "RFID reader data toolkit: decodes SGTIN-96, SGTIN-198 and SSCC-96 EPCs, de-duplicates flapping reads per antenna, and measures inventory accuracy against an expected list.",
    tags: ["python", "rfid", "data"],
    repo: "https://github.com/ShonjoyAZ/tagstream",
    demo: "",
    year: 2023
  },
  {
    title: "nmea-toolkit",
    description:
      "Audits a GNSS receiver log: NMEA 0183 parsing and checksums, DOP to accuracy estimates, fix quality scoring, satellite visibility and track analysis.",
    tags: ["python", "gnss", "cli"],
    repo: "https://github.com/ShonjoyAZ/nmea-toolkit",
    demo: "",
    year: 2023
  },
  {
    title: "taskapi",
    description:
      "Zero-dependency REST API on the Node standard library: file-backed store, rate limiting, ETags and a real node:test suite. Ships with an OpenAPI 3.1 spec.",
    tags: ["javascript", "api", "rest"],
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
function initProjectList() {
  const grid = document.querySelector("[data-project-grid]");
  if (!grid) {
    return;
  }

  const chipRow = document.querySelector("[data-filter-tags]");
  const queryInput = document.querySelector("[data-filter-query]");
  const countNode = document.querySelector("[data-result-count]");
  const form = document.querySelector("[data-filter-form]");

  const projects = PROJECTS
    .slice()
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));

  const allTags = Array.from(
    projects.reduce((set, project) => {
      project.tags.forEach((tag) => set.add(tag));
      return set;
    }, new Set())
  ).sort();

  const state = { tag: "all", query: "" };
  readStateFromUrl();

  const chips = buildChips();

  function buildChips() {
    if (!chipRow) {
      return new Map();
    }

    const map = new Map();
    const makeChip = (label, value) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.dataset.tag = value;
      button.setAttribute("aria-pressed", value === state.tag ? "true" : "false");
      button.textContent = label;
      button.addEventListener("click", () => {
        state.tag = value;
        chips.forEach((chip, key) => {
          chip.setAttribute("aria-pressed", key === value ? "true" : "false");
        });
        writeStateToUrl();
        render();
      });
      chipRow.appendChild(button);
      map.set(value, button);
      return button;
    };

    makeChip("All", "all");
    allTags.forEach((tag) => makeChip(tag, tag));
    return map;
  }

  function matches(project) {
    const tagOk = state.tag === "all" || project.tags.includes(state.tag);
    if (!tagOk) {
      return false;
    }
    if (!state.query) {
      return true;
    }
    const haystack = `${project.title} ${project.description} ${project.tags.join(" ")}`.toLowerCase();
    return state.query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((word) => haystack.includes(word));
  }

  function card(project) {
    const item = document.createElement("li");
    item.className = "card reveal";

    const heading = document.createElement("h3");
    heading.className = "card-title";
    const link = document.createElement("a");
    link.href = project.repo;
    link.rel = "noopener";
    link.textContent = project.title;
    heading.appendChild(link);

    const meta = document.createElement("p");
    meta.className = "card-meta";
    const year = document.createElement("span");
    year.className = "year";
    year.textContent = String(project.year);
    meta.append(year, " · ", project.tags[0] || "project");

    const text = document.createElement("p");
    text.className = "card-text";
    text.textContent = project.description;

    const tags = document.createElement("ul");
    tags.className = "tag-list";
    tags.setAttribute("role", "list");
    project.tags.forEach((tag) => {
      const tagItem = document.createElement("li");
      tagItem.textContent = tag;
      tags.appendChild(tagItem);
    });

    const links = document.createElement("p");
    links.className = "card-links";
    const repoLink = document.createElement("a");
    repoLink.href = project.repo;
    repoLink.rel = "noopener";
    repoLink.textContent = "Source";
    links.appendChild(repoLink);
    if (project.demo) {
      const demoLink = document.createElement("a");
      demoLink.href = project.demo;
      demoLink.rel = "noopener";
      demoLink.textContent = "Live demo";
      links.appendChild(demoLink);
    }

    item.append(heading, meta, text, tags, links);
    return item;
  }

  function render() {
    const visible = projects.filter(matches);
    grid.replaceChildren(...visible.map(card));

    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-state";
      empty.textContent = "No project matches that filter. Try clearing the search box.";
      grid.appendChild(empty);
    }

    if (countNode) {
      const label = visible.length === 1 ? "project" : "projects";
      const scope = state.tag === "all" ? "" : ` tagged “${state.tag}”`;
      countNode.textContent = `Showing ${visible.length} of ${projects.length} ${label}${scope}.`;
    }

    document.dispatchEvent(
      new CustomEvent("projects:rendered", { detail: { count: visible.length } })
    );
  }

  function readStateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const tag = params.get("tag");
    const query = params.get("q");
    if (tag && (tag === "all" || allTags.includes(tag))) {
      state.tag = tag;
    }
    if (query) {
      state.query = query;
      if (queryInput) {
        queryInput.value = query;
      }
    }
  }

  function writeStateToUrl() {
    const params = new URLSearchParams();
    if (state.tag !== "all") {
      params.set("tag", state.tag);
    }
    if (state.query) {
      params.set("q", state.query);
    }
    const search = params.toString();
    const url = `${window.location.pathname}${search ? `?${search}` : ""}`;
    window.history.replaceState(null, "", url);
  }

  if (queryInput) {
    queryInput.addEventListener("input", (event) => {
      state.query = event.target.value.trim();
      writeStateToUrl();
      render();
    });
  }

  if (form) {
    form.addEventListener("submit", (event) => event.preventDefault());
  }

  render();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initProjectList);
} else {
  initProjectList();
}
