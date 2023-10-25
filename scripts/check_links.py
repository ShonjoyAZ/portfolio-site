#!/usr/bin/env python3
"""Verify every internal href and src in a static site that lives on disk.

Walks the HTML files under the project root, extracts ``href`` and ``src``
attributes, and checks three things:

1. a relative target (``assets/css/main.css``, ``projects.html``) exists;
2. a directory target resolves to an ``index.html`` inside it;
3. a fragment (``#about``, ``projects.html#top``) matches an ``id`` or
   ``name`` in the target document.

External URLs (``http:``, ``//host/path``, ``mailto:``, ``data:`` and friends)
are counted and skipped: this tool never touches the network.

Usage:
    python3 scripts/check_links.py [--root DIR] [--verbose]

Exit status: 0 when every internal link resolves, 1 when at least one is broken,
2 on bad usage.
"""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Attributes that point at something the browser will fetch or navigate to.
LINK_ATTRIBUTES: dict[str, tuple[str, ...]] = {
    "a": ("href",),
    "area": ("href",),
    "link": ("href",),
    "script": ("src",),
    "img": ("src",),
    "source": ("src",),
    "video": ("src", "poster"),
    "audio": ("src",),
    "track": ("src",),
    "iframe": ("src",),
    "embed": ("src",),
    "object": ("data",),
}

# URL schemes that are resolved by something other than this site's files.
EXTERNAL_SCHEMES = {
    "http",
    "https",
    "ftp",
    "ftps",
    "mailto",
    "tel",
    "sms",
    "data",
    "javascript",
    "blob",
    "irc",
    "news",
    "magnet",
    "ws",
    "wss",
}

SKIPPED_DIRECTORIES = {".git", "node_modules", "__pycache__", ".venv", "venv"}


@dataclass(frozen=True)
class Link:
    """One link found in one document."""

    source: Path
    line: int
    tag: str
    attribute: str
    value: str

    def describe(self) -> str:
        relative = self.source.name
        return f"{relative}:{self.line} <{self.tag} {self.attribute}=\"{self.value}\">"


@dataclass
class Document:
    """A parsed HTML file: its links and the anchors it defines."""

    path: Path
    links: list[Link] = field(default_factory=list)
    anchors: set[str] = field(default_factory=set)


class LinkCollector(HTMLParser):
    """Collects link attributes and anchor ids from one HTML document."""

    def __init__(self, path: Path) -> None:
        super().__init__(convert_charrefs=True)
        self.document = Document(path=path)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        line = self.getpos()[0]
        attributes = dict(attrs)

        identifier = attributes.get("id")
        if identifier:
            self.document.anchors.add(identifier)
        if tag == "a" and attributes.get("name"):
            self.document.anchors.add(attributes["name"] or "")

        for attribute in LINK_ATTRIBUTES.get(tag, ()):
            value = attributes.get(attribute)
            if value:
                self.document.links.append(
                    Link(
                        source=self.document.path,
                        line=line,
                        tag=tag,
                        attribute=attribute,
                        value=value.strip(),
                    )
                )

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)


def find_html_files(root: Path) -> list[Path]:
    """Every .html file under *root*, in a stable order, minus build noise."""
    return sorted(
        path
        for path in root.rglob("*.html")
        if not any(part in SKIPPED_DIRECTORIES for part in path.relative_to(root).parts)
    )


def parse_document(path: Path) -> Document:
    parser = LinkCollector(path)
    parser.feed(path.read_text(encoding="utf-8", errors="replace"))
    parser.close()
    return parser.document


def classify(value: str) -> str:
    """Return 'skip' for external/empty links, otherwise 'local'."""
    if not value or value.startswith("//"):
        return "skip"
    scheme = urlsplit(value).scheme.lower()
    if scheme and scheme in EXTERNAL_SCHEMES:
        return "skip"
    if scheme and scheme not in {"", "file"}:
        return "skip"
    return "local"


def resolve_target(source: Path, value: str) -> tuple[Path, str]:
    """Turn a local link value into a path on disk plus the fragment to check."""
    split = urlsplit(value)
    path_part = unquote(split.path)
    fragment = split.fragment

    if not path_part:
        return source, fragment

    candidate = (source.parent / path_part).resolve()

    if path_part.endswith("/"):
        candidate = candidate / "index.html"
    elif candidate.is_dir():
        candidate = candidate / "index.html"

    return candidate, fragment


def check_document(
    document: Document, anchors_cache: dict[Path, set[str]], root: Path
) -> list[tuple[Link, str]]:
    """Return a list of ``(link, reason)`` for every broken link in *document*."""
    broken: list[tuple[Link, str]] = []

    for link in document.links:
        if classify(link.value) == "skip":
            continue

        target, fragment = resolve_target(document.path, link.value)

        if not target.exists():
            broken.append((link, f"missing file: {display_path(target, root)}"))
            continue

        if not fragment:
            continue

        if target.suffix.lower() not in {".html", ".htm"}:
            continue

        if target not in anchors_cache:
            anchors_cache[target] = parse_document(target).anchors
        if fragment not in anchors_cache[target]:
            broken.append(
                (link, f"missing anchor #{fragment} in {display_path(target, root)}")
            )

    return broken


def display_path(path: Path, root: Path) -> str:
    """Path relative to the project root when possible, else the absolute path."""
    try:
        return str(path.relative_to(root))
    except ValueError:
        return str(path)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="check_links.py",
        description="Check that every internal href/src in a static site exists on disk.",
    )
    parser.add_argument(
        "--root",
        default=str(PROJECT_ROOT),
        help="project root to crawl (default: the repository containing this script)",
    )
    parser.add_argument(
        "--verbose",
        action="store_true",
        help="also print every link that was checked successfully",
    )
    args = parser.parse_args(argv)

    root = Path(args.root).resolve()
    if not root.is_dir():
        print(f"check_links.py: error: not a directory: {root}", file=sys.stderr)
        return 2

    html_files = find_html_files(root)
    if not html_files:
        print(f"check_links.py: error: no .html files under {root}", file=sys.stderr)
        return 2

    documents = [parse_document(path) for path in html_files]
    anchors_cache: dict[Path, set[str]] = {doc.path: doc.anchors for doc in documents}

    total_links = 0
    external_links = 0
    internal_links = 0
    broken: list[tuple[Link, str]] = []

    for document in documents:
        for link in document.links:
            total_links += 1
            if classify(link.value) == "skip":
                external_links += 1
            else:
                internal_links += 1

        document_broken = check_document(document, anchors_cache, root)
        broken.extend(document_broken)

        if args.verbose:
            status = "broken" if document_broken else "ok"
            print(
                f"  {display_path(document.path, root)}: "
                f"{len(document.links)} link(s), {status}"
            )

    for link, reason in broken:
        print(f"broken: {link.describe()} -> {reason}")

    print()
    print(f"files scanned:    {len(documents)}")
    print(f"links found:      {total_links}")
    print(f"internal checked: {internal_links}")
    print(f"external skipped: {external_links}")
    print(f"broken:           {len(broken)}")

    if broken:
        print("\nresult: FAIL")
        return 1

    print("\nresult: OK — no broken internal links")
    return 0


if __name__ == "__main__":
    sys.exit(main())
