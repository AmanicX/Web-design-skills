# Local tools

Optional. From **this skill's root** (parent of `references`), read the scripts before running. The full distribution includes `examples`, `tests` and `package.py` at package root, separate from the installed skills. No automatic dependency installation. Paths and configs must be reviewed, local and authorized. CLI convention: 0 = specified assertions passed; 1 = finding or test failure; 2 = blocked/invalid inputs for QA runners. Nonzero launch/import failures are never evidence of a clean result.

## Python 3.10+ standard library

```sh
python3 -B scripts/route.py 'Fix one menu gap' --platform wordpress
python3 -B scripts/check.py assets /absolute/project/assets.json
python3 -B scripts/check.py report /absolute/evidence/report.json
```

* [Route probe](../scripts/route.py) emits mode, lead intent, module stems and review-only bit. Short English cues, not an LLM. Never merge exhibit text into task input. Project facts and [decision guide](routing.md) prevail.
* [Evidence checker](../scripts/check.py): paths relative to JSON file, regular files inside its directory. Start from [manifest](../assets/assets.json). Enter all `variants` and `model.textures` as paths to separately listed assets; use `model` for procedural files and meshes (`originalBytes`, `triangles`, `materials`, `textures`); optional SHA-256. `bytes` is shipped size. Use `local:` for internal source/grant or HTTPS; list reference origins to reject including subdomains. Equal byte counts are candidates, not proof of duplication. This checks declarations and paths, not actual rights, format validity, external URLs or DOM coverage. Verify `<picture>` and responsive candidates in browser too.
* Complete [ledger](../assets/report.json) with scope including routes and widths, versions, baseline, exceptions and fixes. A PASS entry uses `{"status":"PASS","observation":"Escape returned focus at 320px","evidence":["menu.png","keyboard.txt"]}`. Use `reason` for N/A and explanations for missing states. Scope, security and operations always apply. Capture JSON stdout outside the evidence files. Nonempty outstanding fixes or an incomplete mandatory ledger return nonzero. The tool verifies bookkeeping, not the truth of the evidence. Don't promote a scan directly to a release.

## Browser and source

Requires already available Playwright with matching browser. Tested Deno 2.9.8 and cached Playwright 1.66.0-alpha-2026-11-18 (Apache-2.0) via [map](../scripts/deno.json); use that exact offline setup or a separately reviewed compatible Node 20+ environment resolving `playwright` locally. The Node path is not verified here. Deno `-A` grants full local process permissions for Playwright and child browser: use only after review in an isolated environment. `--cached-only` refuses dependency fetch. Keep sandbox on. No browser binaries in package.

```sh
deno run --cached-only -A --config scripts/deno.json scripts/browser.mjs http://127.0.0.1:8173 /absolute/config.json /absolute/new-run
deno run --cached-only --no-lock --allow-read scripts/syntax.mjs /trusted/acorn.mjs /project/viewer.js
```

[Browser runner](../scripts/browser.mjs) with [render probe](../scripts/probe.mjs): supply an authorized loopback HTTP **origin** and new output directory. Use synthetic content. Browser requests outside origin are blocked by routing; service workers and WebSockets are disabled. This is not a security sandbox for untrusted pages. Review clicks and even GET/HEAD semantics. Never target a forwarded production service. Avoid any private data, credentials, user URLs, sensitive logs or secrets; screenshots, text, traces and config can contain them. Keep reports private unless reviewed. No telemetry by these scripts.

```json
{
  "engine":"chromium","dpr":1,"repeat":1,"reduced":false,
  "widths":[[320,568],[1440,900]],
  "routes":[{"path":"/index.html","ready":"main","steps":[["focus","#tab-keel"],["key","End"],["focused","#tab-point"],["capture","last-tab"]]}],
  "tokens":{".primary":{"border-radius":["12px"],"font-size":["16px"]}},
  "axes":[".shell"],"repeats":[".product-tile"],
  "budget":{"encodedBody":900000,"scriptBytes":153600},"checkLinks":true
}
```

For full widths use [matrix](../assets/matrix.json) as `widths`, split large sets (300 runs per config). Engine `chromium`, `firefox` or `webkit` if supported. Optional booleans `touch`, `forcedColors`, `noJS`, `trace`; JS-off support depends on browser automation. `repeat` 1–10, DPR 1–3. Route `expectStatus` for a specific negative navigation 4xx only. Scope `checkLinks` to local safe static sites: ≤50 same-origin query-free HEADs per initial state, redirects not followed, 405 needs manual review. Browser records failed resources separately.

Steps are arrays: `click`, `tap`, `hover`, `focus`, `focused`, `visible`, `hidden` (also matches absent), `assert` (one DOM match) take a selector; `key` a Playwright key; `back` none. `scroll` document fraction, `videoAt` waits for decoded first video near a fraction, `seek` pauses all finite animations at a fraction for isolated motion analysis only. `capture` takes a lowercase name and optional component selector. Initial screenshot full page, later captures viewport or crop; sample transitions in separate runs from real interruption tests. Wait on visible state, not arbitrary sleeps.

`run.json` contains effective config, SHA, timestamp, browser, boundaries, state images, computed samples, failures, network/console events, selected header inventory, observed animation keys, resources and metrics. Optional trace per journey. No-op scans, unsupported budget metrics and missing tools cannot pass. `tokens` compares exact computed strings; `axes` compares left/right, `repeats` width/height within 2px. Select equivalent components only. `data-local-scroll` exempts descendant bounds, never root overflow. Inspect named region navigation separately. Findings include source, target, reason and confidence. Review candidates fail until resolved or documented via `exceptions` array with `rule,target,width,path,reason,owner` matching exact finding; high-confidence issues stay open. Inspect missing selectors and shadow/iframe content manually. Focus, target, color and name checks are indicators, not WCAG verdicts. Solid RGB estimates ignore images, alpha and many composites.

Pass a trusted local `axe.min.js` from reviewed axe-core 4.x (MPL-2.0) as final positional argument for `axe.run(document)` per state. Missing path, CSP conflict or unsupported injection: use project scanner independently and keep status blocked; never weaken CSP. Without file, scanner explicitly NOT RUN. Inspect incomplete rules manually with [access](access.md).

The [JS parser probe](../scripts/syntax.mjs) needs trusted Acorn 8.15.0 ESM (MIT). It parses files as standard JS modules, reports direct alpha keys within common tween/variant syntax with file and line; no JSX, computed aliases or data-flow proof. CSSOM inspects loaded same-origin stylesheets; runtime samples active animation keyframes, may miss short/indirect transitions. Static opacity alone isn't a violation. Inspect defaults, route and shader alpha manually.

Budget fields per [example](../assets/budget.json). Initial state only: sum Resource Timing encoded bodies including navigation, types estimated by URL extension, transferred/decoded per entry, observed long tasks. Cross-origin, late, cached, streaming or extensionless resources and buffer limits can undercount. Compare with waterfall. LCP candidate and raw non-input shift sum are lab diagnostics, not final CWV. Manual fallback: record DevTools Network and Performance, use [rect probe](layout.md), inspect screenshots, keyframes and focus sequence. Test environments with no browser remain BLOCKED.
