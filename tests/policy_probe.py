"""Intentionally isolated faulty fixture vs repaired state model. No HTTP."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "examples"))
from policy import Actor, Notes


def probe(bad=False):
    fake = json.loads(Path(__file__).with_name("unsafe-policy.json").read_text()) if bad else {}
    owner = Actor("ava", "north", "writer")
    findings = []
    if "SYNTHETIC_MARKER_ONLY" in fake.get("publicConfig", ""):
        findings.append("public-marker")
    for name, actor, text in [
        ("owner", Actor("bea", "north", "writer"), "other"),
        ("tenant", Actor("ava", "south", "writer"), "other"),
        ("role", Actor("ava", "north", "reader"), "other"),
        ("validation", owner, "")
    ]:
        if bad:
            accepted = (actor.role in fake["allowedRoles"] and (not fake["requireOwner"] or actor == owner)
                        and (not fake["validate"] or bool(text)))
        else:
            accepted = Notes().update(actor, 1, {"note": text, "version": 1}, True) == 200
        if accepted:
            findings.append(name)
    return findings


if __name__ == "__main__":
    if sys.argv[1:] not in (["broken"], ["fixed"]):
        sys.exit("choose broken or fixed")
    result = probe(sys.argv[1] == "broken")
    print(json.dumps({"findings": result, "status": "FAIL" if result else "PASS"}))
    sys.exit(int(bool(result)))
