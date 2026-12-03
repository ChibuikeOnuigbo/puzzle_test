#!/usr/bin/env python3
"""Find public game references and keep licensed research downloads offline."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from http.client import HTTPException
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, quote, urlencode, urlsplit
from urllib.request import Request, urlopen

from archive_index import file_sha256, write_archive_index


ROOT = Path(__file__).resolve().parents[2]
API = "https://api.github.com"
MIB = 1024 * 1024
MIN_REACH = 75
TYPES = {"game", "engine", "asset", "reference"}
REPOSITORY = re.compile(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")
SOURCE_LICENSES = {
    "0BSD", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "CC0-1.0",
    "GPL-2.0", "GPL-2.0-only", "GPL-2.0-or-later", "GPL-3.0", "GPL-3.0-only",
    "GPL-3.0-or-later", "ISC", "LGPL-2.1", "LGPL-2.1-only", "LGPL-2.1-or-later",
    "LGPL-3.0", "LGPL-3.0-only", "LGPL-3.0-or-later", "MIT", "MPL-2.0", "Unlicense", "Zlib",
}
FILE_LICENSES = SOURCE_LICENSES | {"CC-BY-3.0", "CC-BY-4.0", "CC-BY-SA-3.0", "CC-BY-SA-4.0"}
SUFFIXES = (".tar.gz", ".tgz", ".zip", ".html", ".wad", ".glb", ".gltf", ".png", ".jpg", ".webp", ".ogg")
QUERIES = (
    ("engine", ["raycasting", "web"], "topic:raycasting language:JavaScript stars:>=5"),
    ("engine", ["3d", "web"], "topic:game-engine topic:webgl stars:>=10"),
    ("game", ["3d", "horror", "godot"], "topic:horror-game topic:godot 3d in:name,description,readme stars:>=3"),
    ("game", ["horror", "web"], "topic:horror-game language:JavaScript stars:>=3"),
    ("game", ["puzzle", "web"], "topic:puzzle-game topic:html5 stars:>=5"),
    ("game", ["point-and-click"], '"point and click" topic:game in:description stars:>=3'),
)


def https_url(value):
    if not isinstance(value, str) or any(char.isspace() for char in value):
        return False
    parsed = urlsplit(value)
    return parsed.scheme == "https" and bool(parsed.hostname and "." in parsed.hostname) and parsed.username is None


def request(url, *, json_response=False):
    headers = {"User-Agent": "House17-reference-finder/1.0"}
    if json_response:
        headers["Accept"] = "application/vnd.github+json"
        headers["X-GitHub-Api-Version"] = "2022-11-28"
    return urlopen(Request(url, headers=headers), timeout=15)


def github(path):
    with request(f"{API}{path}", json_response=True) as response:
        return json.load(response)


def error_message(error):
    if isinstance(error, HTTPError):
        remaining = error.headers.get("X-RateLimit-Remaining")
        return f"HTTP {error.code}" + (" (rate limit)" if remaining == "0" else "")
    return str(error.reason) if isinstance(error, URLError) else str(error)


def load_sources(path):
    sources = json.loads(path.read_text(encoding="utf-8"))["sources"]
    if not isinstance(sources, list) or not sources:
        raise ValueError("The manifest needs a nonempty sources array.")
    ids = set()
    for source in sources:
        slug = source["id"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) or slug in ids:
            raise ValueError(f"Invalid or duplicate source ID {slug!r}")
        if not isinstance(source["name"], str) or not source["name"].strip():
            raise ValueError(f"{slug} needs a reference name.")
        if source["type"] not in TYPES or not https_url(source["home"]):
            raise ValueError(f"{slug} needs a supported type and public HTTPS home page.")
        if "play" in source and not https_url(source["play"]):
            raise ValueError(f"{slug} needs a public HTTPS play URL.")
        if "repository" in source and not REPOSITORY.fullmatch(source["repository"]):
            raise ValueError(f"{slug} needs a GitHub owner/repository value.")
        if "download" in source and (not https_url(source["download"]) or source.get("license") not in FILE_LICENSES):
            raise ValueError(f"{slug} needs an HTTPS file URL with a verified download license.")
        ids.add(slug)
    return sources


def probe(url):
    try:
        with request(url) as response:
            return {"url": response.geturl(), "status": response.status, "ok": 200 <= response.status < 300}
    except (HTTPException, OSError, ValueError) as error:
        return {"url": url, "ok": False, "error": error_message(error)}


def discover(per_query, repositories):
    found, searches = [], []
    for kind, tags, query in QUERIES:
        params = urlencode(dict(q=f"{query} fork:false archived:false", sort="stars", per_page=per_query))
        try:
            result = github(f"/search/repositories?{params}")
        except (HTTPException, OSError, ValueError) as error:
            searches.append({"query": query, "error": error_message(error)})
            continue
        searches.append({"query": query, "matches": result["total_count"]})
        for repo in result["items"]:
            name = repo["full_name"].lower()
            license_id = (repo.get("license") or {}).get("spdx_id")
            if name in repositories or license_id not in SOURCE_LICENSES:
                continue
            repositories.add(name)
            found.append({
                "id": f"github-{repo['id']}", "name": repo["full_name"], "type": kind, "tags": tags,
                "home": repo["html_url"], "license": license_id, "repository": repo["full_name"],
                "description": repo.get("description"), "homepage": repo.get("homepage"), "search": query,
            })
    return found, searches


def file_suffix(url):
    parsed = urlsplit(url)
    filenames = [parsed.path, *parse_qs(parsed.query).get("file", [])]
    for filename in filenames:
        for suffix in SUFFIXES:
            if filename.lower().endswith(suffix):
                return suffix
    raise ValueError("File URL needs a supported extension.")


def file_record(path, output, url):
    return {"file": path.relative_to(output).as_posix(), "url": url, "bytes": path.stat().st_size,
            "sha256": file_sha256(path)}


def download(url, name, suffix, output, limit):
    target = output / "downloads" / (name + suffix)
    target.parent.mkdir(parents=True, exist_ok=True)
    staged = None
    with request(url) as response:
        if response.headers.get_content_type() in {"text/html", "application/xhtml+xml"} and suffix != ".html":
            raise ValueError("The URL returned a web page instead of the file.")
        raw_length = response.headers.get("Content-Length")
        if raw_length and int(raw_length) > limit:
            raise ValueError("The file exceeds the download size limit.")
        try:
            count = 0
            with NamedTemporaryFile(dir=target.parent, suffix=".part", delete=False) as stored:
                staged = Path(stored.name)
                for block in iter(lambda: response.read(256 * 1024), b""):
                    count += len(block)
                    if count > limit:
                        raise ValueError("The file exceeds the download size limit.")
                    stored.write(block)
            if not count or (raw_length and int(raw_length) != count):
                raise ValueError("The response did not deliver a complete file.")
            signatures = {".zip": b"PK\x03\x04", ".tar.gz": b"\x1f\x8b", ".tgz": b"\x1f\x8b"}
            signature = signatures.get(suffix)
            if signature:
                with staged.open("rb") as stored:
                    if stored.read(len(signature)) != signature:
                        raise ValueError("The file header did not match its archive format.")
            staged.replace(target)
        finally:
            if staged:
                staged.unlink(missing_ok=True)
    return file_record(target, output, url)


def acquire(source, output, limit):
    if source.get("download"):
        url = source["download"]
        return download(url, source["id"], file_suffix(url), output, limit)
    if not source.get("repository"):
        return None
    repo = quote(source["repository"], safe="/")
    metadata = github(f"/repos/{repo}")
    license_id = (metadata.get("license") or {}).get("spdx_id")
    if metadata["private"] or license_id not in SOURCE_LICENSES:
        raise ValueError(f"No supported public repository license was confirmed ({license_id or 'unlisted'}).")
    source["license"] = license_id
    params = urlencode({"sha": metadata["default_branch"], "per_page": 1})
    revision = github(f"/repos/{repo}/commits?{params}")[0]["sha"]
    if not re.fullmatch(r"[a-f0-9]{40}", revision):
        raise ValueError("GitHub did not return a valid commit ID.")
    url = f"https://codeload.github.com/{repo}/zip/{revision}"
    name = f"{source['id']}-{revision[:12]}"
    cached = output / "downloads" / f"{name}.zip"
    if cached.is_file() and 0 < cached.stat().st_size <= limit:
        result = file_record(cached, output, url)
    else:
        result = download(url, name, ".zip", output, limit)
    return {**result, "commit": revision}


def write_report(output, catalog):
    output.mkdir(parents=True, exist_ok=True)
    (output / "catalog.json").write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    access = catalog["access"]
    lines = ["# Game research catalog", "", f"Generated {catalog['generated']}.", "",
             f"Reached **{access['reached']} of {access['total']}** distinct reference home pages ({access['percent']:.1f}%)."]
    if any("archive" in source for section in ("curated", "discovered") for source in catalog[section]):
        lines += ["", "[Local game files and launch candidates](archive-index.md)"]
    if access["stopped"]:
        lines += ["", f"The {MIN_REACH}% access requirement was missed. Discovery and downloads were paused."]
    for heading, items in (("Curated references", catalog["curated"]), ("GitHub discoveries", catalog["discovered"])):
        if items:
            lines += ["", f"## {heading}", ""]
        if heading == "GitHub discoveries" and items:
            lines += ["Search results need a gameplay review before use as design references.", ""]
        for source in items:
            links = [f"[Project page]({source['home']})"]
            if source.get("play"):
                links.append(f"[Official browser play]({source['play']})")
            if source.get("archive"):
                links.append(f"[Downloaded file]({source['archive']['file']})")
            detail = source.get("study") or source.get("description") or ""
            detail = " ".join(detail.split())
            notes = [check.get("error") or f"HTTP {check['status']}" for key in ("access", "play_access")
                     if (check := source.get(key)) and not check["ok"]]
            if source.get("download_error"):
                notes.append(source["download_error"])
            if source.get("license"):
                notes.insert(0, source["license"])
            comment = f" ({' · '.join(notes)})" if notes else ""
            lines.append(f"- **{source['name']}**{comment}. " + " ".join(part for part in (detail, " · ".join(links)) if part))
    if catalog["searches"]:
        lines += ["", "## GitHub searches", ""]
        for search in catalog["searches"]:
            lines.append(f"- `{search['query']}` · " + (search.get("error") or f"{search['matches']} matches"))
    (output / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, default=ROOT / "research/sources.json")
    parser.add_argument("--output", type=Path, default=ROOT / "artifacts/game-references")
    discovery = parser.add_mutually_exclusive_group()
    discovery.add_argument("--per-query", type=int, choices=range(1, 21), default=4, metavar="1–20")
    discovery.add_argument("--known-only", action="store_true", help="skip GitHub discovery")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--no-download", action="store_true", help="write an index of links without downloading files")
    mode.add_argument("--inspect-local", action="store_true", help="index existing downloads without accessing the internet")
    parser.add_argument("--max-file-mib", type=int, default=30)
    parser.add_argument("--max-total-mib", type=int, default=140)
    args = parser.parse_args()
    if args.inspect_local:
        catalog_file = args.output / "catalog.json"
        try:
            catalog = json.loads(catalog_file.read_text(encoding="utf-8")) if catalog_file.is_file() else {}
        except (OSError, ValueError) as error:
            parser.error(str(error))
        items = write_archive_index(args.output, catalog)
        errors = sum("error" in item for item in items)
        print(f"Indexed {len(items)} local files. File errors: {errors}.")
        print(args.output / "archive-index.md")
        return 1 if errors else 0
    if args.max_file_mib < 1 or args.max_total_mib < 1:
        parser.error("size limits must be positive")
    try:
        curated = load_sources(args.manifest)
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.error(str(error))
    homes = dict.fromkeys(source["home"] for source in curated)
    with ThreadPoolExecutor(max_workers=4) as workers:
        homes = dict(zip(homes, workers.map(probe, homes)))
        reached = sum(status["ok"] for status in homes.values())
        percent = 100 * reached / len(homes)
        stopped = percent < MIN_REACH
        play_urls = [] if stopped else list(dict.fromkeys(source["play"] for source in curated if "play" in source))
        unchecked = [url for url in play_urls if url not in homes]
        plays = {**homes, **dict(zip(unchecked, workers.map(probe, unchecked)))} if play_urls else {}
    for source in curated:
        source["access"] = homes[source["home"]]
        if source.get("play") in plays:
            source["play_access"] = plays[source["play"]]

    discovered, searches = [], []
    if not stopped and not args.known_only:
        repositories = {source["repository"].lower() for source in curated if "repository" in source}
        discovered, searches = discover(args.per_query, repositories)
    remaining = args.max_total_mib * MIB
    downloaded = 0
    if not stopped and not args.no_download:
        for source in curated + discovered:
            if not (source.get("download") or source.get("repository")):
                continue
            if remaining <= 0:
                source["download_error"] = "The run reached the total download limit."
                continue
            try:
                archive = acquire(source, args.output, min(args.max_file_mib * MIB, remaining))
            except (HTTPException, OSError, ValueError) as error:
                source["download_error"] = error_message(error)
                continue
            if archive:
                source["archive"] = archive
                remaining -= archive["bytes"]
                downloaded += 1

    access = {"total": len(homes), "reached": reached, "percent": percent, "stopped": stopped}
    catalog = {"generated": datetime.now(timezone.utc).isoformat(), "access": access,
               "curated": curated, "discovered": discovered, "searches": searches}
    write_report(args.output, catalog)
    if not stopped and not args.no_download:
        indexed = write_archive_index(args.output, catalog)
        errors = sum("error" in item for item in indexed)
        print(f"Indexed {len(indexed)} local files. File errors: {errors}.")
    print(f"Reached {reached}/{len(homes)} reference pages ({percent:.1f}%).")
    print(f"Indexed {len(curated)} curated references and {len(discovered)} discoveries. Saved {downloaded} files.")
    print(args.output / "report.md")
    return 2 if stopped else 0


if __name__ == "__main__":
    raise SystemExit(main())
