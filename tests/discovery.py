"""Check project and personal OpenCode v2 discovery in disposable Linux homes."""
import json
import os
from pathlib import Path
import re
import secrets
import select
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import package


def check(scope):
    if not shutil.which("opencode"):
        sys.exit("BLOCKED: OpenCode absent")
    with tempfile.TemporaryDirectory() as tmp:
        project = Path(tmp) / "project"
        project.mkdir()
        env = {**os.environ, "HOME": tmp, "OPENCODE_DISABLE_AUTOUPDATE": "true",
               "OPENCODE_PASSWORD": secrets.token_hex(24)}
        for key in ("CONFIG", "DATA", "STATE", "CACHE"):
            env[f"XDG_{key}_HOME"] = tmp + "/" + key.lower()
        env["XDG_CONFIG_HOME"] = tmp + "/.config"
        for key in ("OPENCODE_CONFIG", "OPENCODE_CONFIG_DIR", "OPENCODE_CONFIG_CONTENT"):
            env.pop(key, None)
        if scope == "personal":
            destination = Path(tmp) / ".config/opencode/skills"
            subprocess.run([sys.executable, "-B", str(ROOT/"install.py")], env=env, cwd=project,
                           input="opencode\ny\n", text=True, check=True, timeout=20)
        else:
            destination = project / ".opencode/skills"
            destination.mkdir(parents=True)
            package.install(ROOT, destination, package.NAMES)
        proc = subprocess.Popen(["opencode", "serve", "--hostname", "127.0.0.1", "--port", "0"],
                                cwd=project, env=env, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True)
        try:
            if not select.select([proc.stdout], [], [], 12)[0]:
                sys.exit("BLOCKED: no loopback server")
            match = re.search(r"http://127\.0\.0\.1:[0-9]+", proc.stdout.readline())
            if not match:
                sys.exit("BLOCKED: unexpected server startup")

            def api(uri):
                return subprocess.check_output(["opencode", "api", "--server", match[0], "GET", uri],
                                               cwd=project, env=env, text=True, timeout=15)

            api("/api/location")
            # v2 populates project sources asynchronously after built-ins.
            deadline = time.monotonic() + 8
            while True:
                skills = {item["id"] for item in json.loads(api("/api/skill"))["data"]}
                if set(package.NAMES) <= skills or time.monotonic() >= deadline:
                    break
            for name in package.NAMES:
                if name not in skills:
                    sys.exit("NOT FOUND: " + name)
                text = api("/api/experimental/skill/" + name + "/file/SKILL.md")
                expected = (destination/name/"SKILL.md").read_text().split("---\n", 2)[2]
                if text.strip() != expected.strip():
                    sys.exit("MISMATCH: " + name)
                print("PASS", scope, "discovery and activation body", name)
        finally:
            proc.terminate()
            proc.wait(timeout=8)


if __name__ == "__main__":
    check("project")
    check("personal")
