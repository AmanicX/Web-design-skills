# Verification record · 1.0.0

This record concerns the suite and its synthetic exercises, not a claim about other sites. [Recorded browser observations](evidence/observed.json) include timestamps, config digests, selected findings and links by filename to representative screenshots. No private project data or credentials were used.

## Reproduce from the suite root

```sh
python3 -B package.py validate
python3 -B tests/test_suite.py
python3 -B tests/test_installer.py
python3 -B install.py --scan
python3 -B install.py --dry-run
python3 -B tests/discovery.py
python3 -B skills/web-craft/scripts/check.py assets examples/assets.json
python3 -B skills/web-craft/scripts/check.py assets tests/invalid-assets.json
python3 -B skills/web-craft/scripts/check.py report skills/web-craft/assets/report.json
python3 -B tests/policy_probe.py broken
python3 -B tests/policy_probe.py fixed
```

The malformed inventory, untouched release ledger and broken policy must return nonzero. The test suite checks both branches, including mutated temporary skill packages, stale copies, missing evidence, a simultaneous update, unauthorized objects, tenants and roles. The public route examples are [26 task records](tests/cases.json), with full expected behavior and failure criteria for later agent evaluation. Automated assertions cover intent, mode, read-only flag, required/excluded local modules and reference existence. No external LLM evaluations were run.

### Browser lab

Prerequisites used: Linux, Python 3.14.10 (PSF), Deno 2.9.8 (MIT), cached Playwright 1.66.0-alpha-2026-11-18 (Apache-2.0), matching headless Chromium 159.0.8154.6 (Chromium and third-party terms). Playwright package and browser already existed; no automatic downloads. Optional Node 20+ path and non-Chromium engines untested. Read [tool constraints](skills/web-craft/references/tools.md) before using `-A`; this grants Deno full local permissions. Serve only the bundled site in a separate terminal:

```sh
python3 -m http.server 8173 --bind 127.0.0.1 --directory examples/site
```

Use an unused output location. In Bash:

```sh
S=skills/web-craft/scripts
OUT=$(mktemp -d)
qa() {
  deno run --cached-only -A --config "$S/deno.json" "$S/browser.mjs" http://127.0.0.1:8173 "tests/$1.json" "$OUT/$1"
}
qa good
qa viewer
qa menu
qa motion
qa lab
qa perf
qa expected-404
qa bad
deno run --cached-only -A --config "$S/deno.json" tests/regression.mjs
python3 -B tests/evidence.py "$OUT/summary" "$OUT"/{good,viewer,bad,motion,lab,menu,perf,expected-404}
```

`qa bad` is an intentional exit 1. Stop the server with Ctrl+C. For a separate AST check, set `ACORN` to the reviewed **local** Acorn 8.15.0 ESM file. This parser is MIT licensed and is not bundled.

```sh
deno run --cached-only --no-lock --allow-read "$S/syntax.mjs" "$ACORN" examples/site/{ui,scene,story,media}.js
deno run --cached-only --no-lock --allow-read "$S/syntax.mjs" "$ACORN" examples/site/broken.js
```

The shipped clip was generated once from original geometry by `python3 -B examples/make_clip.py examples/site/turn.webm` using Pillow 13.0.0 (HPND) and local FFmpeg n9.1 with libvpx (FFmpeg license depends on build). The generator refuses overwrite; use a new path for comparison. These authoring tools aren't required for playback.

## Observations

|Check|Observed result|
|---|---|
|Python|Seven test groups passed, including all 26 deterministic route records. Package validation checked the three activation files and 31 canonical references per skill. Invalid metadata, missing links, stale copies and a second install over an existing destination were rejected.|
|Interactive installer|Eight tests passed on Linux with disposable home folders. Selection by number or ID, CLI, settings and editor extension hints, retry, cancel, empty detection, preview, conflicting content, linked targets, destination changes and repeat installs covered. Global with simulated detections for 12 agents verified 33 skill copies in 11 distinct destinations. The real local scan and Global dry run found OpenCode and Antigravity. No changes to live personal directories. Detection and copy checks do not prove activation in each client.|
|OpenCode v2.4.4|`tests/discovery.py` tested project-local installation and the interactive installer’s OpenCode selection separately, each using a private loopback server with temporary home/config. All three registered IDs and fetched `SKILL.md` bodies matched the files in both cases. PASS. Early one-shot listings were empty during asynchronous registration; the test waits for the project registry. A separate attempt at nested reference retrieval through the experimental skill-file endpoint returned 404. Use ordinary local file reads for references, validated by the package checks. No end-to-end model task was submitted.|
|Browser runner|45 positive runs passed, including one intentionally expected navigation 404. One negative run failed as intended. 78 captured states overall; seven representative images retained.|
|Layout|30 runs: five fixtures at 320, 390, 767, 768, 769 and 1440 CSS px widths. Initial target candidates were fixed by enlarging standalone links and checkbox. Separate regression: 105 geometry checks (five pages at 17 matrix sizes plus four boundary/intermediate/landscape sizes).|
|Interaction|Keyboard skip, Escape restoration, short-height panel fit, 13 toggles, outside dismissal, long tab label switching, form validation and calculation passed. Touch emulation, DPR 2, history, reduced-motion and no-JS checks passed. Menu screenshots at controlled start, half and end, plus live interruption.|
|Real-time|Six viewer runs across two sizes: live rotation, simulated loader failure/retry, delayed initialization. Separate regression exercised actual WebGL hover/scroll angle changes, denied context, `WEBGL_lose_context` and restoration, intercepted 404 and retry. No claim about physical GPU frame budget.|
|Media and reference|Three lab routes passed. The server originally exposed no seekable range. Added a bounded local blob fallback for this small clip, verified decoded mid and end position. Study and sizing routes rendered. No automatic structural fidelity verdict.|
|Negative fixture|Page overflow, offscreen bounds, target size, missing focus cue, name and alt, contrast, token and geometry outliers, broken resource/link, budget failure, broad/alpha transitions and runtime alpha changes surfaced. CSSOM detects authored rules; Acorn returned zero candidates on four positive JS files and two on the negative file.|
|Optional scanner adapter|Separate menu check with synthetic scanner responses: the three states preserved target selectors and incomplete rule IDs, a supplied violation failed (exit 1), and no conclusive results blocked the run (exit 2). This checks report wiring only; actual axe-core was unavailable.|
|Lab costs|Three cold, unthrottled 1280×720 local samples. Initial encoded bodies 12,284 bytes each (JS 3,782; CSS 4,682; image 1,041); observed max long tasks 112, 0, 0 ms. Zero means no entry in the sample. Local timing varies. No baseline production site, field data or p75 claims.|
|Provenance and defensive examples|Three original assets matched. Invalid asset fixture reported 15 issues. Synthetic faulty policy flagged marker, owner, tenant, role and validation; repaired model returned none. This is neither a general secret scanner nor an auth integration.|

Inspected representative [desktop](evidence/26-1440x900-1-0-initial.png), [mobile menu](evidence/1-375x667-1-2-middle.png), [glass](evidence/2-320x568-1-0-initial.png), [chapter](evidence/28-1440x900-1-1-half.png), [live model](evidence/4-1280x720-1-1-turn.png), [media](evidence/1-1280x800-1-1-middle.png) and [negative focus](evidence/1-320x568-1-1-focus.png) samples. The mobile disclosure sits below its trigger inside the shared gutter; the broken sample shows pale copy and no visible keyboard outline. These are selected observations, not a full manual accessibility assessment.

## Limits

PHP, WP-CLI, actual WP/editor/commerce and axe-core were unavailable. Shortcode and WP snippets received source inspection only. Scanner path is opt-in, not run. No physical mobile device, screen reader, Firefox/WebKit automation, production host, full field telemetry, external identity service, live payment or security audit was used. Claude Code and Codex discovery are documented, not verified. Missing tests must be rerun against the appropriate real project. Distribution validation doesn't clear any of its website release gates.
