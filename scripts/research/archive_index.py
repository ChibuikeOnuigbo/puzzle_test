"""Find launch and license files inside saved game reference archives."""

from collections import defaultdict
from hashlib import sha256
import json
from pathlib import PurePosixPath
from stat import S_IXUSR
from zipfile import BadZipFile, ZipFile
from zlib import error as CompressionError


ENTRY_LABELS = {
    "browser": "Browser HTML",
    "godot": "Godot project",
    "windows": "Windows or DOS executable",
    "linux": "Linux executable",
    "mac": "macOS executable",
    "wad": "Doom-compatible WAD",
    "build": "Build or dependency file",
    "license": "License or notice",
}
BROWSER_FILES = {"index.html", "game.html", "play.html", "editor.html", "index.htm"}
BUILD_FILES = {"cmakelists.txt", "makefile", "gnumakefile", "configure.ac", "package.json", "cargo.toml"}
LICENSE_STEMS = {"copying", "license", "licence", "notice", "copyright"}
SKIP_DIRS = {"__macosx", "node_modules", "documentation", "test", "tests"}


def file_sha256(path):
    checksum = sha256()
    with path.open("rb") as stored:
        for block in iter(lambda: stored.read(256 * 1024), b""):
            checksum.update(block)
    return checksum.hexdigest()


def zip_entries(path):
    with ZipFile(path) as archive:
        members = []
        for info in archive.infolist():
            member = PurePosixPath(info.filename)
            if info.is_dir() or member.is_absolute() or ".." in member.parts:
                continue
            parent_dirs = set(part.lower() for part in member.parts[:-1])
            if not parent_dirs & SKIP_DIRS:
                members.append((member, info))
        members.sort(key=lambda item: (len(item[0].parts), item[0].as_posix().lower()))
        found = defaultdict(list)
        signatures_checked = 0
        for member, info in members:
            name = member.name.lower()
            stem = member.stem.lower()
            suffix = member.suffix.lower()
            kind = None
            if name in BROWSER_FILES:
                kind = "browser"
            elif name == "project.godot":
                kind = "godot"
            elif suffix == ".wad":
                kind = "wad"
            elif suffix == ".exe":
                kind = "windows"
            elif "Contents/MacOS" in member.parent.as_posix() and not name.startswith("."):
                kind = "mac"
            elif name in LICENSE_STEMS or (stem in LICENSE_STEMS and suffix in {".txt", ".md", ".rst"}):
                kind = "license"
            elif name in BUILD_FILES:
                kind = "build"
            elif signatures_checked < 12 and (
                suffix in {".x86_64", ".elf"}
                or (not suffix and info.create_system == 3 and (info.external_attr >> 16) & S_IXUSR)
            ):
                signatures_checked += 1
                with archive.open(info) as executable:
                    if executable.read(4) == b"\x7fELF":
                        kind = "linux"
            if kind:
                found[kind].append(member.as_posix())
        return {kind: found[kind] for kind in ENTRY_LABELS if kind in found}


def inventory(output, catalog):
    registered = {source["archive"]["file"]: source for section in ("curated", "discovered")
                  for source in catalog.get(section, []) if "archive" in source}
    paths = set(registered)
    for shelf in ("downloads", "publisher-demos"):
        paths.update(path.relative_to(output).as_posix() for path in (output / shelf).glob("*")
                     if path.is_file() and not path.name.endswith(".part"))
    root = output.resolve()
    items = []
    for relative in sorted(paths):
        source = registered.get(relative, {})
        record = source.get("archive", {})
        path = output / relative
        group = "Publisher demos" if relative.startswith("publisher-demos/") else "Collected files"
        item = {"name": source.get("name", path.name), "file": relative, "group": group, "entries": {}}
        for key in ("home", "play", "license"):
            if source.get(key):
                item[key] = source[key]
        try:
            if not path.resolve().is_relative_to(root):
                raise ValueError("The file path is outside the research folder.")
            item["bytes"] = path.stat().st_size
            item["sha256"] = file_sha256(path)
            if record.get("sha256") and record["sha256"] != item["sha256"]:
                raise ValueError("The file differs from its recorded SHA-256.")
            if path.suffix.lower() == ".zip":
                item["entries"] = zip_entries(path)
            elif path.suffix.lower() in {".html", ".htm"}:
                item["entries"] = {"browser": [path.name]}
            elif path.suffix.lower() == ".wad":
                item["entries"] = {"wad": [path.name]}
        except (BadZipFile, CompressionError, EOFError, OSError, RuntimeError, ValueError) as error:
            item["error"] = str(error)
        items.append(item)
    return items


def write_archive_index(output, catalog):
    items = inventory(output, catalog)
    browser_count = sum("browser" in item["entries"] for item in items)
    lines = ["# Local game reference files", "",
             f"{len(items)} files indexed. {browser_count} contain a browser entry candidate.", "",
             "ZIP listings show possible entry points. Publisher play links are the quickest way to try a browser game. File inspection reads paths and executable signatures."]
    for group in ("Collected files", "Publisher demos"):
        lines += ["", f"## {group}"]
        for item in (entry for entry in items if entry["group"] == group):
            lines += ["", f"### {item['name']}", ""]
            if item.get("error"):
                lines.append(f"File check failed. {item['error']}")
                continue
            links = [f"[Saved file](<{item['file']}>)"]
            if item.get("play"):
                links.append(f"[Publisher play]({item['play']})")
            if item.get("home"):
                links.append(f"[Project page]({item['home']})")
            details = [f"{item['bytes']:,} bytes", *links]
            if item.get("license"):
                details.insert(1, item["license"])
            lines.append(" · ".join(details))
            if item["entries"]:
                lines.append("")
                for kind, paths in item["entries"].items():
                    filenames = ", ".join(f"`{name}`" for name in paths[:5])
                    more = f" · {len(paths) - 5} more in the JSON index" if len(paths) > 5 else ""
                    lines.append(f"- {ENTRY_LABELS[kind]} · {filenames}{more}")
    output.mkdir(parents=True, exist_ok=True)
    (output / "archive-index.json").write_text(json.dumps(items, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (output / "archive-index.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return items
