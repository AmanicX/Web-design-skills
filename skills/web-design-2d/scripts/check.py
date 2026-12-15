"""Local, read-only evidence and asset checks; no external requests."""
import argparse
import collections
import datetime
import hashlib
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit

BASE = Path(__file__).resolve().parent.parent


def local(root, name):
    if not isinstance(name, str) or not name or "\\" in name or ":" in name or Path(name).is_absolute():
        raise ValueError(f"expected relative file: {name!r}")
    target = (root / name).resolve()
    if not target.is_relative_to(root.resolve()) or not target.is_file():
        raise ValueError(f"missing or unsafe file: {name}")
    return target


def real(value):
    return isinstance(value, str) and value.strip().lower() not in {
        "", "todo", "pending", "unknown", "placeholder", "tbd", "replace before use"
    }


def provenance(data, root):
    issues, notes, seen = [], [], set()
    sizes = collections.defaultdict(list)
    entries = data["assets"]
    if not isinstance(entries, list) or not entries:
        raise ValueError("empty asset inventory")
    banned = {urlsplit(url).hostname for url in data["forbiddenOrigins"]}
    for idx, row in enumerate(entries):
        key = str(row.get("path", idx))
        for field in "path origin creator license licenseUrl attribution changes slot format".split():
            if not real(row.get(field)):
                issues.append(f"{key}: missing {field}")
        for field in ["origin", "licenseUrl"]:
            value = row.get(field, "")
            url = urlsplit(value)
            if not (url.scheme == "local" and url.path or url.scheme == "https" and url.hostname and not url.username):
                issues.append(f"{key}: invalid {field}")
            host = (url.hostname or "").rstrip(".")
            if field == "origin" and any(b and (host == b or host.endswith("." + b)) for b in banned):
                issues.append(f"{key}: forbidden reference origin")
        if row.get("approved") is not True or row.get("placeholder") or "placeholder" in key.lower():
            issues.append(f"{key}: approval/placeholder")
        if key in seen:
            issues.append(f"{key}: duplicate record")
        seen.add(key)
        if row.get("format") != Path(key).suffix[1:].lower():
            issues.append(f"{key}: extension mismatch")
        try:
            file = local(root, key)
            size = file.stat().st_size
            if not size or row.get("bytes") != size:
                issues.append(f"{key}: expected bytes {row.get('bytes')}, actual {size}")
            sizes[size].append(key)
            if "sha256" in row and hashlib.sha256(file.read_bytes()).hexdigest() != row["sha256"]:
                issues.append(f"{key}: digest mismatch")
        except ValueError as exc:
            issues.append(str(exc))
        if row.get("format") in ("glb", "gltf", "blend", "obj") or "model" in row:
            model = row.get("model", {})
            for k in ["originalBytes", "triangles", "materials"]:
                if type(model.get(k)) is not int or model[k] <= 0:
                    issues.append(f"{key}: missing model {k}")
            if not isinstance(model.get("textures"), list):
                issues.append(f"{key}: missing model textures")
        for child in row.get("variants", []) + row.get("model", {}).get("textures", []):
            if not any(other.get("path") == child for other in entries):
                issues.append(f"{key}: unlisted responsive media/texture {child}")
    for size, names in sizes.items():
        if len(names) > 1:
            notes.append(f"review equal size {size}: {', '.join(names)}")
    return dict(count=len(entries), issues=issues, candidates=notes)


def report(data, root):
    issues = []
    expected = json.loads((BASE / "assets/report.json").read_text())["gates"]
    for field in ("scope", "versions", "baseline"):
        if not real(data.get(field)):
            issues.append("missing " + field)
    for field in ("fixes", "exceptions"):
        if not isinstance(data.get(field), list):
            issues.append("missing " + field)
    if data.get("fixes"):
        issues.append("outstanding fixes need resolution")
    if set(data["gates"]) != set(expected):
        issues.append("incomplete or unknown gate set")
    for gate, entry in data["gates"].items():
        status = entry.get("status")
        if status == "N/A" and gate not in ("security", "scope", "operations") and real(entry.get("reason")):
            continue
        if (status != "PASS" or not real(entry.get("observation")) or
                not isinstance(entry.get("evidence"), list) or not entry["evidence"]):
            issues.append(f"{gate}: {status}, requires applicable PASS with observation and evidence")
            continue
        for file in entry["evidence"]:
            try:
                if not local(root, file).stat().st_size:
                    issues.append(f"{gate}: empty evidence {file}")
            except ValueError as exc:
                issues.append(f"{gate}: {exc}")
    return dict(ledger=data, issues=issues)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("kind", choices=["assets", "report"])
    parser.add_argument("file", type=Path)
    args = parser.parse_args()
    try:
        data = json.loads(args.file.read_text(encoding="utf-8"))
        result = (provenance if args.kind == "assets" else report)(data, args.file.resolve().parent)
        result["timestamp"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        result["status"] = "FAIL" if result["issues"] else "PASS"
        print(json.dumps(result, indent=2))
        return int(bool(result["issues"]))
    except (OSError, TypeError, ValueError, AttributeError, KeyError) as exc:
        print(json.dumps(dict(status="BLOCKED", error=str(exc))))
        return 2


if __name__ == "__main__":
    sys.exit(main())
