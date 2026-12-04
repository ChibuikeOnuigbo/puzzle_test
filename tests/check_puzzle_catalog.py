#!/usr/bin/env python3
"""Check chapter-batched blueprints. This checks the catalog, not gameplay."""
import argparse
import re
from pathlib import Path

HEADER = re.compile(r"^## ([CB])(\d{3}) · (.+)$", re.M)
FILE = re.compile(r"^(core|bonus)-(\d{3})-(\d{3})\.md$")
FIELDS = ("Location", "Setup / description", "Clues needed", "Step-by-step solution", "Reward")
EXPECTED = {"C": 300, "B": 100}


def audit(root):
    seen, names, errors = set(), set(), []
    for path in sorted(root.glob("*.md")):
        match = FILE.fullmatch(path.name)
        if not match:
            continue
        kind, first, last = match.groups()
        prefix = {"core": "C", "bonus": "B"}[kind]
        low, high = int(first), int(last)
        contents = path.read_text(encoding="utf-8")
        entries = list(HEADER.finditer(contents))
        actual = [(m[1], int(m[2])) for m in entries]
        expected = [(prefix, i) for i in range(low, high + 1)]
        if low < 1 or high > EXPECTED[prefix] or low % 25 != 1 or high - low != 24 or actual != expected:
            errors.append(f"{path.name}: wrong batch boundaries or missing/out-of-order IDs")
        for pos, m in enumerate(entries):
            label = m[1] + m[2]
            if label in seen:
                errors.append(f"{label}: repeated ID")
            seen.add(label)
            name = " ".join(m[3].casefold().split())
            if name in names:
                errors.append(f"{label}: repeated title {m[3]!r}")
            names.add(name)
            chunk = contents[m.end(): entries[pos + 1].start() if pos + 1 < len(entries) else len(contents)]
            for field in FIELDS:
                value = re.search(r"^- \*\*" + re.escape(field) + r":\*\*([^\n]*)", chunk, re.M)
                if not value or (field != "Step-by-step solution" and not value[1].strip()):
                    errors.append(f"{label}: missing {field}")
            solution = chunk.partition("**Step-by-step solution:**")[2].partition("**Reward:**")[0]
            steps = re.findall(r"^\s*(\d+)\. (\S.*)$", solution, re.M)
            if not 3 <= len(steps) <= 4 or [int(n) for n, _ in steps] != list(range(1, len(steps) + 1)):
                errors.append(f"{label}: expected three or four numbered solution steps")
            if len({s.casefold().strip() for _, s in steps}) != len(steps):
                errors.append(f"{label}: duplicate solution steps")
    counts = {p: sum(i.startswith(p) for i in seen) for p in EXPECTED}
    if not seen:
        errors.append(f"No batches found in {root}")
    return counts, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1] / "docs" / "puzzles")
    parser.add_argument("--allow-incomplete", action="store_true")
    args = parser.parse_args()
    counts, errors = audit(args.root)
    print(f"Blueprints checked: {counts['C']}/300 core; {counts['B']}/100 bonus.")
    for error in errors:
        print(error)
    complete = counts == EXPECTED
    print("Checks cover IDs, required fields and step counts, not gameplay logic or measured duration.")
    return int(bool(errors) or (not args.allow_incomplete and not complete))


if __name__ == "__main__":
    raise SystemExit(main())
