"""Interactive, offline skill installer for the current user's coding agents."""
import argparse
from dataclasses import dataclass
from pathlib import Path
import re
import shutil
import sys

import package


@dataclass(frozen=True)
class Agent:
    key: str
    label: str
    directory: str
    commands: tuple
    markers: tuple
    extensions: tuple = ()


# Positive hints only. In particular, .gemini alone may belong to Antigravity
# and .agents/skills is a shared destination, not proof of Codex or Pi.
AGENTS = (
    Agent("opencode", "OpenCode", ".config/opencode/skills", ("opencode",),
          (".config/opencode", ".local/share/opencode")),
    Agent("antigravity", "Google Antigravity", ".gemini/config/skills", ("antigravity", "agy"),
          (".gemini/antigravity", ".gemini/antigravity-cli", ".local/opt/antigravity-ide",
           ".config/Antigravity", "Applications/Antigravity.app", "AppData/Local/Programs/Antigravity")),
    Agent("claude", "Claude Code", ".claude/skills", ("claude",),
          (".claude/settings.json", ".claude/projects", ".claude/skills", ".claude/commands",
           ".claude/local", ".claude/plugins", ".claude.json"), ("anthropic.claude-code",)),
    Agent("codex", "OpenAI Codex", ".agents/skills", ("codex",),
          (".codex", "Applications/Codex.app", "AppData/Roaming/Codex"), ("openai.chatgpt",)),
    Agent("gemini", "Gemini CLI", ".gemini/skills", ("gemini",),
          (".gemini/settings.json", ".gemini/skills", ".gemini/extensions", ".gemini/commands")),
    Agent("cursor", "Cursor", ".cursor/skills", ("cursor", "cursor-agent"),
          (".cursor", ".config/Cursor", "Applications/Cursor.app", "AppData/Local/Programs/cursor")),
    Agent("copilot", "GitHub Copilot", ".copilot/skills", ("copilot",),
          (".copilot", ".config/github-copilot"), ("github.copilot", "github.copilot-chat")),
    Agent("cline", "Cline", ".cline/skills", ("cline",), (".cline",), ("saoudrizwan.claude-dev",)),
    Agent("roo", "Roo Code", ".roo/skills", (), (".roo",), ("rooveterinaryinc.roo-cline",)),
    Agent("kiro", "Kiro", ".kiro/skills", ("kiro-cli", "kiro"),
          (".kiro", ".config/Kiro", "Applications/Kiro.app", "AppData/Local/Programs/Kiro")),
    Agent("pi", "Pi", ".agents/skills", ("pi",), (".pi/agent",)),
    Agent("devin", "Devin Desktop", ".config/devin/skills", ("devin",), (".config/devin",)),
)


def editor_extensions(home):
    """Match installed extension directory names, never open their contents."""
    installed = set()
    for editor in (".vscode", ".vscode-insiders", ".vscode-oss", ".cursor", ".antigravity", ".windsurf"):
        try:
            for path in (home/editor/"extensions").iterdir():
                if path.is_dir():
                    installed.add(re.sub(r"-\d.*$", "", path.name.lower()))
        except OSError:
            continue
    return installed


def detect(home, which=shutil.which):
    found = {}
    installed = editor_extensions(home)
    check_apps = sys.platform == "darwin" and home == Path.home()
    for agent in AGENTS:
        command = next((name for name in agent.commands if which(name)), None)
        if command:
            found[agent] = f"PATH: {command}"
            continue
        for name in agent.markers:
            if (home/name).exists():
                found[agent] = f"~/{name}"
                break
            if check_apps and name.startswith("Applications/") and (Path("/")/name).is_dir():
                found[agent] = f"/{name}"
                break
        else:
            for ext in agent.extensions:
                if ext in installed:
                    found[agent] = f"extension: {ext}"
                    break
    return found


def choose(found, answer):
    agents = list(found)
    key = answer.strip().lower()
    if key in ("q", "quit", "", "0"):
        return []
    if key in ("g", "global", "all", str(len(agents)+1)) and agents:
        return agents
    for number, agent in enumerate(agents, 1):
        if key in (str(number), agent.key):
            return [agent]
    raise ValueError("Choose a displayed number, agent ID, global, or q.")


def plan(home, selected):
    """Preflight every target before creating the first directory."""
    home = home.resolve(strict=True)
    pending = {}
    for agent in selected:
        dest = home/agent.directory
        if dest in pending:
            continue
        current = home
        for part in Path(agent.directory).parts:
            current = current/part
            if current.is_symlink() or current.resolve() != current or (current.exists() and not current.is_dir()):
                raise ValueError(f"Not an ordinary directory: {current}. Inspect and install manually.")
        pending[dest] = []
        for name in package.NAMES:
            target = dest/name
            if target.is_symlink() or target.resolve() != target:
                raise ValueError(f"Refusing a linked destination: {target}")
            if not target.exists():
                pending[dest].append(name)
            elif not target.is_dir() or package.inventory(target) != package.inventory(package.ROOT/"skills"/name):
                raise ValueError(f"Existing content differs: {target}. Back it up outside discovery first.")
    return pending


def run(home, *, which=shutil.which, ask=input, scan=False, dry_run=False):
    package.validate(package.ROOT)
    found = detect(home, which)
    print("Web Craft - coding agents detected for this user")
    if not found:
        print("No supported agents detected. Nothing installed. See README.md for manual paths.")
        return 0
    for number, (agent, reason) in enumerate(found.items(), 1):
        print(f"  {number}. {agent.label} [{agent.key}] ({reason}) -> ~/{agent.directory}")
    print(f"  {len(found)+1}. Global - all {len(found)} detected, current user only")
    print("  0. Cancel")
    if scan:
        return 0
    while True:
        try:
            selected = choose(found, ask("Choose one agent or Global [0]: "))
            break
        except ValueError as exc:
            print(exc)
    if not selected:
        print("Cancelled. No changes.")
        return 0
    targets = plan(home, selected)
    print("Selected:", ", ".join(a.label for a in selected))
    print("Other compatible agents may also discover these personal skill folders.")
    for dest, names in targets.items():
        print(f"  {dest}: {', '.join(names) if names else 'already installed'}")
    if not any(targets.values()):
        print("All selected copies match. Nothing to do.")
        return 0
    if dry_run:
        print("Dry run. No changes.")
        return 0
    if ask("Install the listed skills? [y/N] ").strip().lower() not in ("y", "yes"):
        print("Cancelled. No changes.")
        return 0
    if plan(home, selected) != targets:
        raise ValueError("Destinations changed during confirmation. Review and rerun.")
    for dest, names in targets.items():
        if names:
            dest.mkdir(parents=True, exist_ok=True)
            package.install(package.ROOT, dest, names)
            print("Verified:", dest)
    print("Restart the selected agents, then ask: Use web-craft to review this site.")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--scan", action="store_true", help="show detected agents and exit")
    mode.add_argument("--dry-run", action="store_true", help="choose a target and preview without writing")
    opts = parser.parse_args()
    try:
        sys.exit(run(Path.home(), scan=opts.scan, dry_run=opts.dry_run))
    except (KeyboardInterrupt, EOFError):
        sys.exit("Cancelled.")
    except (OSError, ValueError, KeyError) as exc:
        sys.exit(f"Installation stopped: {exc}")
