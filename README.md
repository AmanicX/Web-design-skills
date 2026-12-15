# Web Craft Suite

Three portable agent skills for designing, building, repairing and checking websites. Start with **`web-craft`**. It chooses DOM, simulated depth, live 3D or a hybrid, then opens the relevant instructions for the platform and risk. WordPress is a first-class path. The same tools work with other stacks.

> Use web-craft to repair the mobile navigation in this WordPress theme. Keep the current brand and URLs. Show what you tested at the failing width and on either side.

For direct work: “Use **web-design-2d** to design a searchable reading archive” or “Use **web-design-3d** to make a scroll-controlled product viewer with a static alternative.” No external model service, framework or automatic installer is required by the skills.

## Interactive install: one agent or Global

From the downloaded or cloned suite folder, run:

```sh
python3 -B install.py
```

1. The installer checks `PATH`, known application and configuration locations, and extension folder names in VS Code and compatible editors. It lists matching coding agents and shows the reason and destination for each.
2. Enter the **number or ID of one agent**, or type **`global`** to install all three skills for **every detected supported agent**. Global is for your user account across projects, not other OS users.
3. Review the paths and answer `y`. Press Enter or choose `0` to cancel. Restart your agent and say **“Use web-craft to review this site.”**

`python3 -B install.py --scan` lists detections and exits. `python3 -B install.py --dry-run` lets you choose and preview without writing. Python 3.10+ only, no admin privileges. It does not launch detected agents, inspect credentials, crawl the disk or download packages. An executable or leftover settings folder is a hint, not proof of a working installation.

|Supported detection|Personal skill directory|
|---|---|
|OpenCode|`~/.config/opencode/skills`|
|Google Antigravity|`~/.gemini/config/skills`|
|Claude Code|`~/.claude/skills`|
|OpenAI Codex and Pi|`~/.agents/skills` (shared)|
|Gemini CLI|`~/.gemini/skills`|
|Cursor|`~/.cursor/skills`|
|GitHub Copilot|`~/.copilot/skills`|
|Cline / Roo Code / Kiro|`~/.cline/skills`, `~/.roo/skills`, `~/.kiro/skills` respectively|
|Devin Desktop|`~/.config/devin/skills`|

Selecting one agent writes only to its listed folder. Other agents can also read shared or compatible locations; selecting one is not an isolation boundary. Global deduplicates identical paths. The installer skips identical skills, checks all selected paths before writing, and stops on conflicting content or linked paths. On a filesystem error, earlier verified folders may remain; repair the issue and rerun. For custom profiles, an undetected client, or use in just one repository, use the manual/project method. [Path sources](RESEARCH.md) · [what was tested](VERIFICATION.md).

## Project-local install

Extract `web-craft-suite.zip` or clone this repository **outside** the receiving project. Commands below run from the suite root. Inspect the files, then:

```sh
python3 -B package.py validate
mkdir -p /path/to/project/.opencode/skills
python3 -B package.py install /path/to/project/.opencode/skills
```

Replace `/path/to/project` and choose **one** discovery directory. The installer checks the sealed distribution, refuses existing destinations and copies only the skills. For just the router append `--only web-craft`; it contains both procedures. Without Python, copy the three **whole directories inside** `skills/` by hand. The result must look like `.opencode/skills/web-craft/SKILL.md`, not `.opencode/skills/skills/web-craft/SKILL.md`. Start a new agent session in the receiving project and check discovery and permissions.

|Agent|Project directory|Invocation and verification|
|---|---|---|
|[OpenCode](https://opencode.ai/docs/skills/)|`.opencode/skills/`|Ask “Use web-craft to …”; the agent can load the ID with its skill tool. See [test record](VERIFICATION.md) for the local V2 API check.|
|[Claude Code](https://code.claude.com/docs/en/skills)|`.claude/skills/`|`/web-craft repair the header` or natural language. Documented convention; client not tested here.|
|[Codex](https://developers.openai.com/codex/skills/)|`.agents/skills/`|`$web-craft audit the search route` in a supported client. Documented convention; client not tested here.|
|Other agents / restricted discovery|A readable local copy of `skills/web-craft/`|Use the manual prompt below. No claims of automatic activation.|

**Manual prompt:** “Read `skills/web-craft/SKILL.md` from this suite, then `skills/web-craft/references/core.md` and `skills/web-craft/references/routing.md`. Read only the matching local procedures in `skills/web-craft/references/map.md`, including `build-2d.md` for this job. Apply them to my authorized project: fix one menu gap. Report missing files and unverified checks.” Substitute the absolute suite path if needed. The agent must have permission to read both locations.

**Update:** validate the new distribution separately; compare existing local edits, move the old skill folders outside discovery for rollback, then install fresh copies together. Don't overlay generated libraries. **Uninstall:** remove only the installed `web-craft`, `web-design-2d` and `web-design-3d` folders whose contents you recognize from the chosen destinations; restart the session. There are no hooks, service registrations or global settings to undo.

## What is inside

|Area|Start here|
|---|---|
|Routing and common policy|[Decision table](skills/web-craft/references/routing.md) · [work loop](skills/web-craft/references/core.md) · [complete reading map](skills/web-craft/references/map.md)|
|Design|[Foundation](skills/web-craft/references/foundation.md), layout, typography, color, page families, components, accessibility, reference adaptation, licensing, glass, motion, pointer effects and native scroll|
|Builders|[DOM and 2.5D](skills/web-craft/references/build-2d.md) · [3D](skills/web-craft/references/build-3d.md) with model, camera, lifecycle and recovery guides|
|WordPress|[Extension choice](skills/web-craft/references/wordpress.md), theme/editor parity, blocks, REST, plugin boundaries, WooCommerce, caching and deployment|
|Applications|[Real journeys](skills/web-craft/references/apps.md), authorization, privacy, encryption decisions and [defensive checks](skills/web-craft/references/defense.md)|
|Evidence|[Local tools](skills/web-craft/references/tools.md) · [performance](skills/web-craft/references/performance.md) · [visual review](skills/web-craft/references/review.md) · [release ledger](skills/web-craft/references/gates.md)|

Try: “Use web-craft to build five editable WordPress pages. Preserve the child theme and verify the logged-in toolbar.” For an app: “Use web-craft to add project search to the client portal. Test empty responses, stale requests and tenant isolation.” If you ask for an audit, the workflow reports issues without rewriting the project.

### Configure only when needed

[Defaults](skills/web-craft/assets/defaults.json) favor semantic 2D, a marketing pill header, related surface tones plus an action color, native smooth anchors with reduced-motion override, no fades and visual verification. To keep a specific brand, place an optional `.web-craft.json` at the target project root:

```json
{"aesthetic":{"marketingNav":"square in-flow header","alignment":"asymmetric opening, shared text axis"}}
```

This is an instruction-level contract read by the agent, not an executable config loader. Only aesthetic values override defaults. Record the reason in the [design contract](skills/web-craft/assets/DESIGN.md). Security, accessibility, no-fade and truthfulness requirements remain in force. Browser runs take their own explicit test config.

## Try the offline exercises

Python 3.10+ standard library:

```sh
python3 -B tests/test_suite.py
python3 -B skills/web-craft/scripts/route.py 'Make a product model rotate as I scroll'
python3 -B skills/web-craft/scripts/check.py assets examples/assets.json
python3 -m http.server 8173 --bind 127.0.0.1 --directory examples/site
```

Open `http://127.0.0.1:8173/index.html` on that machine. Stop the server with Ctrl+C. This is a teaching fixture, not a site starter. Use only synthetic content. [Examples and failure switches](examples/README.md) · [WordPress setup](examples/wp/README.md) · [browser commands, results and limitations](VERIFICATION.md). Use the optional browser checks only with a reviewed local Playwright installation and matching browser. No downloads by the installer.

![Mobile navigation during the non-fading open transition](evidence/1-375x667-1-2-middle.png)

## Maintenance

Read [architecture and release procedure](ARCHITECTURE.md) before editing generated copies. See [research and licenses](RESEARCH.md), [changelog](CHANGELOG.md) and [MIT license](LICENSE). The [26 evaluation briefs](tests/cases.json) pair task prompts with expected modules, exclusions, required evidence and failure conditions. Deterministic probe results measure the probe, not future model behavior.
