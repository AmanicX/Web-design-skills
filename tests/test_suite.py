import json
import shutil
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CORE = ROOT / "skills/web-craft"
sys.path[:0] = [str(ROOT), str(CORE / "scripts"), str(ROOT / "examples")]
import package
from check import report, provenance
from policy import Notes, Actor
from policy_probe import probe
from route import route


def read(file):
    return json.loads(file.read_text(encoding="utf-8"))


class Contracts(unittest.TestCase):
    def setUp(self):
        sandbox = tempfile.TemporaryDirectory()
        self.addCleanup(sandbox.cleanup)
        self.tmp = Path(sandbox.name)

    def test_routes(self):
        cases = read(ROOT / "tests/cases.json")
        self.assertGreaterEqual(len(cases), 17)
        for case in cases:
            with self.subTest(task=case["task"]):
                res = route(case["task"], case.get("platform", ""), case.get("exhibit"))
                for k in ["mode", "intent"]:
                    self.assertEqual(res[k], case[k])
                self.assertEqual(res["readOnly"], case["intent"] in ("qa", "security-audit"))
                self.assertTrue(set(case["include"]) <= set(res["modules"]), res)
                self.assertFalse(set(case["exclude"]) & set(res["modules"]), res)
                for name in res["modules"]:
                    self.assertTrue((CORE / "references" / (name + ".md")).is_file(), name)
                self.assertTrue(all(case[k] for k in ("expect", "evidence", "fail")))
        with self.assertRaises(ValueError):
            route("  ")

    def test_seal_and_install(self):
        package.validate(ROOT)
        package.install(ROOT, self.tmp, package.NAMES)
        for name in package.NAMES:
            package.skill(self.tmp/name)
        with self.assertRaises(ValueError):
            package.install(ROOT, self.tmp, package.NAMES)

    def test_stale_library(self):
        copy = self.tmp / "suite"
        shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns(".git", "__pycache__", "node_modules"))
        (copy/"skills/web-design-2d/references/glass.md").write_text("changed")
        with self.assertRaisesRegex(ValueError, "stale copy"):
            package.validate(copy, False)

    def test_bad_packages(self):
        here = self.tmp / "web-craft"
        shutil.copytree(CORE, here)
        entry = here / "SKILL.md"
        source = entry.read_text()
        for bad in [source.replace("name: web-craft", "name: web--craft"),
                    source.replace("description: ", "description: !unsafe "),
                    source.replace("description: ", "description: " + "a"*1025),
                    source.replace("references/core.md", "references/absent.md"),
                    source.replace("references/core.md", "../../other.md"),
                    source.replace("Use web-craft ", "Use unknown ")]:
            entry.write_text(bad)
            with self.assertRaises((ValueError, KeyError)):
                package.skill(here)

    def test_assets(self):
        good = read(ROOT/"examples/assets.json")
        self.assertFalse(provenance(good, ROOT/"examples")["issues"])
        bad = read(ROOT/"tests/invalid-assets.json")
        errors = " ".join(provenance(bad, ROOT/"tests")["issues"])
        for part in ("missing license", "forbidden reference", "placeholder", "model triangles", "orphan.webp", "unsafe file"):
            self.assertIn(part, errors)
        good["assets"][0]["path"] = "../README.md"
        self.assertIn("unsafe file", str(provenance(good, ROOT/"examples")))
        with self.assertRaises(ValueError):
            provenance({"assets": []}, self.tmp)

    def test_report_requires_evidence(self):
        record = read(CORE/"assets/report.json")
        self.assertTrue(report(record, self.tmp)["issues"])
        record.update(scope="local fixture", versions="fixture 1", baseline="initial build")
        (self.tmp/"observations.txt").write_text("Synthetic ledger acceptance test")
        for k in record["gates"]:
            record["gates"][k] = dict(status="PASS", evidence=["observations.txt"], observation="test only")
        record["gates"]["scene"] = dict(status="N/A", reason="No canvas")
        self.assertFalse(report(record, self.tmp)["issues"])
        record["gates"]["layout"]["evidence"] = {"observations.txt": False}
        self.assertTrue(report(record, self.tmp)["issues"])
        record["gates"]["layout"]["evidence"] = ["observations.txt"]
        for status in ("FAIL", "BLOCKED", "NOT RUN", "N/A", "MADE UP"):
            record["gates"]["security"]["status"] = status
            self.assertTrue(report(record, self.tmp)["issues"])
        del record["gates"]["security"]
        self.assertTrue(report(record, self.tmp)["issues"])

    def test_permissions(self):
        self.assertEqual(set(probe(True)), {"public-marker", "owner", "tenant", "role", "validation"})
        self.assertEqual(probe(False), [])
        notes = Notes()
        actor = Actor("ava", "north", "writer")
        body = {"note": "ridge", "version": 1}
        original = notes.rows.copy()
        self.assertEqual(notes.update(None, 1, body, True), 401)
        self.assertEqual(notes.update(actor, 1, body, False), 403)
        self.assertEqual(notes.update(actor, 1, {**body, "role": "admin"}, True), 400)
        self.assertEqual(notes.update(actor, 1, {**body, "version": True}, True), 422)
        self.assertEqual(notes.update(actor, 1, {**body, "note": "x"*501}, True), 422)
        self.assertEqual(notes.rows, original)
        with ThreadPoolExecutor(2) as ex:
            outcomes = list(ex.map(lambda _: notes.update(actor, 1, body, True), range(2)))
        self.assertEqual(sorted(outcomes), [200, 409])
        self.assertEqual(notes.rows[1][2:], (2, "ridge"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
