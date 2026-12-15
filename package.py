"""Build self-contained skills from a single library, check and archive offline."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent
NAMES = ("web-craft", "web-design-2d", "web-design-3d")
LIBRARY = ("references", "assets", "scripts")
SUMS = "SHA256SUMS.json"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def inventory(root):
    result = {}
    for p in sorted(root.rglob("*")):
        require(not p.is_symlink(), f"no symlinks: {p}")
        rel = p.relative_to(root)
        if any(s in {"__pycache__", ".git", "node_modules"} for s in rel.parts):
            continue
        require(rel.as_posix() in (".gitignore", ".gitattributes") or
                not any(x.startswith(".") or "\\" in x or ":" in x for x in rel.parts), f"unexpected path {rel}")
        if p.is_file():
            result[rel.as_posix()] = hashlib.sha256(p.read_bytes()).hexdigest()
    return result


def skill(path):
    # Deliberately strict, portable subset of YAML: three unquoted single-line strings.
    lines = (path / "SKILL.md").read_text(encoding="utf-8").splitlines()
    require(8 <= len(lines) < 500 and lines[0] == lines[4] == "---", f"{path}: invalid frontmatter or length")
    fields = {}
    for line in lines[1:4]:
        key, sep, value = line.partition(": ")
        require(sep and re.fullmatch(r"[a-zA-Z][a-zA-Z0-9 .,()/+-]*", value)
                and value.lower() not in {"yes", "no", "true", "false", "null", "on", "off"}, f"unsafe YAML scalar {line}")
        fields[key] = value
    name = fields["name"]
    require(name == path.name and re.fullmatch("[a-z0-9]+(?:-[a-z0-9]+)*", name)
            and len(name) <= 64, f"bad name {name}")
    require(fields["license"] == "MIT" and 1 <= len(fields["description"]) <= 1024
            and "Use when" in fields["description"], f"bad metadata {path}")
    require(f"Use {name} " in "\n".join(lines[5:]), f"missing sample invocation {path}")
    links(path, path)


def links(base, bound):
    for file in base.rglob("*.md"):
        for href in re.findall(r"\]\(([^)\n]+)\)", file.read_text(encoding="utf-8")):
            if href.startswith("https://"):
                continue
            target = (file.parent / href.split("#")[0]).resolve()
            require(target.is_relative_to(bound.resolve()) and target.is_file(), f"{file}: missing or unsafe {href}")


def sync(root):
    inventory(root)
    for name in NAMES:
        shutil.copyfile(root / "LICENSE", root / "skills" / name / "LICENSE")
    for name in NAMES[1:]:
        for folder in LIBRARY:
            src = root / "skills/web-craft" / folder
            dst = root / "skills" / name / folder
            require(not set(inventory(dst)) - set(inventory(src)), f"review unexpected files under {dst}")
            shutil.copytree(src, dst, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))


def validate(root, sealed=True):
    files = inventory(root)
    files.pop(SUMS, None)
    manifest = json.loads((root / "suite.json").read_text())
    require(tuple(manifest["skills"]) == NAMES and manifest["entry"] == NAMES[0], "manifest mismatch")
    require(sorted(p.parent.name for p in (root / "skills").rglob("SKILL.md")) == sorted(NAMES), "invalid discovery set")
    for key in manifest["required"]:
        require(key in files, "missing " + key)
    for name in NAMES:
        here = root / "skills" / name
        skill(here)
        require((here/"LICENSE").read_bytes() == (root/"LICENSE").read_bytes(), f"license mismatch: {name}")
        for folder in LIBRARY:
            source = inventory(root / "skills/web-craft" / folder)
            require(source and inventory(here / folder) == source, f"stale copy: {name}/{folder}")
    links(root, root)
    for rel in files:
        if rel.endswith(".json"):
            json.loads((root / rel).read_text(encoding="utf-8"))
    defaults = json.loads((root / "skills/web-craft/assets/defaults.json").read_text())
    require(defaults["mode"] == "2d" and defaults["required"]["fades"] is False
            and defaults["required"]["securityBaseline"] and defaults["required"]["visualQA"], "unsafe defaults")
    if sealed:
        require(json.loads((root / SUMS).read_text()) == files, "package differs from sealed inventory")
    return files


def install(root, destination, names):
    validate(root)
    require(destination.is_dir(), "create the project skills parent first")
    for name in names:
        require(name in NAMES and not (destination/name).exists(), f"refusing overwrite: {name}")
    with tempfile.TemporaryDirectory(dir=destination) as tmp:
        for name in names:
            stage = Path(tmp) / name
            shutil.copytree(root / "skills" / name, stage, ignore=shutil.ignore_patterns("__pycache__"))
            skill(stage)
            require(inventory(stage) == inventory(root / "skills" / name), "install copy failed")
        for name in names:
            (Path(tmp) / name).rename(destination / name)


def archive(root, path):
    files = validate(root)
    require(not path.resolve().is_relative_to(root.resolve()), "archive outside package only")
    with zipfile.ZipFile(path, "x", zipfile.ZIP_DEFLATED) as z:
        for rel in [*files, SUMS]:
            z.write(root / rel, "web-craft-suite/" + rel)
    with zipfile.ZipFile(path) as z, tempfile.TemporaryDirectory() as tmp:
        require(not z.testzip() and z.namelist() == ["web-craft-suite/"+r for r in [*files, SUMS]], "archive corrupt")
        z.extractall(tmp)
        fresh = Path(tmp) / "web-craft-suite"
        validate(fresh)
        dest = Path(tmp) / "project-skills"
        dest.mkdir()
        install(fresh, dest, NAMES)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["sync", "seal", "validate", "install", "zip"])
    parser.add_argument("target", nargs="?", type=Path)
    parser.add_argument("--only", choices=NAMES)
    args = parser.parse_args()
    try:
        if args.action == "sync":
            sync(ROOT)
        elif args.action == "seal":
            contents = validate(ROOT, False)
            (ROOT / SUMS).write_text(json.dumps(contents, indent=2) + "\n")
        elif args.action == "install":
            require(args.target, "specify existing destination")
            install(ROOT, args.target, [args.only] if args.only else NAMES)
        elif args.action == "zip":
            require(args.target, "specify new archive path")
            archive(ROOT, args.target)
        else:
            print(len(validate(ROOT)), "verified payload files")
        print("PASS", args.action)
    except (OSError, ValueError, KeyError, TypeError, zipfile.BadZipFile) as exc:
        sys.exit(f"FAIL {args.action}: {exc}")
