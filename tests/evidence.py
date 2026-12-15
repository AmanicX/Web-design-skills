"""Export compact public evidence only from this suite's synthetic fixture runs."""
import argparse
from collections import Counter
import json
from pathlib import Path
import shutil

TESTS = Path(__file__).resolve().parent
WANTED = {
    "good": ["26-1440x900-1-0-initial.png", "28-1440x900-1-1-half.png", "2-320x568-1-0-initial.png"],
    "viewer": ["4-1280x720-1-1-turn.png"],
    "bad": ["1-320x568-1-1-focus.png"],
    "motion": ["1-375x667-1-2-middle.png"],
    "lab": ["1-1280x800-1-1-middle.png"],
    "menu": [], "perf": [], "expected-404": []
}


def export(destination, paths):
    if len(paths) != len(WANTED):
        raise ValueError("supply each run folder in this order: " + ", ".join(WANTED))
    result = {}
    for (key, wanted), path in zip(WANTED.items(), paths):
        data = json.loads((path/"run.json").read_text())
        config = json.loads((TESTS/(key+".json")).read_text())
        if config != data["config"] or data["origin"] != "http://127.0.0.1:8173":
            raise ValueError("not a fixture run: " + key)
        expected = "FAIL" if key == "bad" else "PASS"
        if data["status"] != expected or len(data["runs"]) != len(config["routes"])*len(config["widths"])*config.get("repeat", 1):
            raise ValueError("unexpected outcome: " + key)
        states = [s for r in data["runs"] for s in r["states"]]
        rules = Counter(f["rule"] for state in states for f in state["findings"])
        if key == "bad":
            required = {"fade", "focus", "target", "page-overflow", "contrast", "token", "geometry", "image", "alt"}
            if required - rules.keys() or not any("link HEAD 404" in x for x in data["runs"][0]["failures"]):
                raise ValueError("negative fixture did not catch expected defects")
        result[key] = {name: data[name] for name in ["timestamp", "status", "engine", "version",
                                                    "runtime", "platform", "scanner", "configSHA256"]}
        result[key].update(expected=expected, runs=len(data["runs"]), states=len(states),
                           ruleCounts=dict(rules), images=wanted)
        if key == "perf":
            result[key].update(metrics=[s["metrics"] for s in states], profile=data["profile"], cache=data["cache"])
        if key == "bad":
            result[key].update(sample=states[0]["findings"], failures=data["runs"][0]["failures"][:20])
    destination.mkdir()
    for (key, wanted), path in zip(WANTED.items(), paths):
        for name in wanted:
            shutil.copyfile(path/name, destination/name)
    (destination/"observed.json").write_text(json.dumps(result, indent=2)+"\n")
    print("PASS: expected positive and negative outcomes,", sum(row["runs"] for row in result.values()), "runs")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("folders", type=Path, nargs="+", help="in order: " + ", ".join(WANTED))
    args = parser.parse_args()
    export(args.destination, args.folders)
