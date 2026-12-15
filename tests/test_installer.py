"""Drive installer choices with disposable home directories and mock PATH."""
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import install
import package


class Setup(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        (self.home/".gemini/antigravity-cli").mkdir(parents=True)
        self.commands = {"opencode", "claude", "codex", "pi"}

    def drive(self, *answers, **options):
        it = iter(answers)
        output = StringIO()
        with redirect_stdout(output):
            install.run(self.home, which=self.commands.__contains__, ask=lambda _: next(it), **options)
        return output.getvalue()

    def test_scan_preview_cancel(self):
        result = self.drive(scan=True)
        self.assertIn("all 5 detected", result)
        self.assertNotIn("Gemini CLI", result)
        self.drive("global", dry_run=True)
        self.drive("1", "no")
        self.drive("")
        self.assertIn("Choose a displayed number", self.drive("missing", "q"))
        self.assertFalse(list(self.home.rglob("SKILL.md")))

    def test_extension_only(self):
        for directory in ("GitHub.copilot-chat-1.2.3", "github.copilot-other-1",
                          "saoudrizwan.claude-dev-3.2.1", "rooveterinaryinc.roo-cline-fake"):
            (self.home/".vscode/extensions"/directory).mkdir(parents=True)
        result = self.drive("cline", "yes")
        self.assertIn("GitHub Copilot", result)
        self.assertNotIn("Roo Code", result)
        package.skill(self.home/".cline/skills/web-craft")
        self.assertFalse((self.home/".copilot").exists())

    def test_single(self):
        self.drive("2", "y")
        self.assertEqual(len(list(self.home.rglob("SKILL.md"))), 3)
        package.skill(self.home/".gemini/config/skills/web-craft")
        self.assertFalse((self.home/".config/opencode").exists())

    def test_all_and_repeat(self):
        self.commands = {cmd for a in install.AGENTS for cmd in a.commands}
        (self.home/".roo").mkdir()
        self.drive("global", "yes")
        for agent in install.AGENTS:
            for name in package.NAMES:
                package.skill(self.home/agent.directory/name)
        self.assertEqual(len(list(self.home.rglob("SKILL.md"))), 33)
        self.assertIn("Nothing to do", self.drive("g"))

    def test_collision_before_any_write(self):
        folder = self.home/".claude/skills/web-craft"
        folder.mkdir(parents=True)
        (folder/"note").write_text("keep")
        with self.assertRaisesRegex(ValueError, "differs"):
            self.drive("global", "yes")
        self.assertEqual((folder/"note").read_text(), "keep")
        self.assertFalse(list(self.home.rglob("SKILL.md")))

    def test_linked_path(self):
        (self.home/".config").symlink_to(self.home/".gemini", target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "ordinary directory"):
            self.drive("opencode", "y")
        self.assertFalse(list(self.home.rglob("SKILL.md")))

    def test_changed_during_confirmation(self):
        def swap(prompt):
            if "Choose" in prompt:
                return "opencode"
            (self.home/".config").symlink_to(self.home/".gemini", target_is_directory=True)
            return "yes"
        with self.assertRaisesRegex(ValueError, "ordinary directory"), redirect_stdout(StringIO()):
            install.run(self.home, which=self.commands.__contains__, ask=swap)
        self.assertFalse((self.home/".gemini/opencode").exists())

    def test_none(self):
        with tempfile.TemporaryDirectory() as empty:
            self.home = Path(empty)
            self.commands.clear()
            self.assertIn("No supported agents", self.drive())
            self.assertFalse(list(self.home.iterdir()))


if __name__ == "__main__":
    unittest.main(verbosity=2)
