# Ownership and release procedure

## Execution graph

`web-craft` owns dispatch. A direct builder starts at the same discovery contract. The caller retains scope, permission boundary, page map and evidence ledger throughout. Invocation is instruction loading, not a request to spawn other agents. Each builder also has a local procedure so a harness restricted to one skill can complete the route. No cyclic runtime imports or remote catalogs.

`SKILL.md` → core + routing → relevant procedure + selected [map](skills/web-craft/references/map.md) rows → checks → gates. UI always uses foundation and access. A narrow repair reads only implicated contract sections. Static or server-only security review skips the visual builder. Stop on missing required files; use a fresh verified copy. Examples and release evidence stay outside discovery.

## Canonical sources

* Edit the three distinct activation files. Only **`skills/web-craft/{references,assets,scripts}`** is the editable shared library. The two builder subtrees are byte-identical generated copies. The root `LICENSE` supplies each standalone skill. Physical copies support agents that hide siblings and ZIP consumers without symlink support. Duplicated storage is bounded; instruction loading is selective.
* [Suite manifest](suite.json) records required deliverables. `package.py` restricts metadata to a portable YAML subset: exact name, one simple unquoted English description (≤1024 chars), MIT license; no arbitrary tags, multiline fields, permissions or extensions. Checks path agreement, trigger and sample, relative Markdown links written in this package's inline syntax, canonical copy hashes, config assertions, JSON syntax, required files and sealed file inventory. It is a suite validator, not a general YAML implementation or external link crawler.
* `SHA256SUMS.json` covers payload files except itself, Git internals, `node_modules` and `__pycache__`. Detects local drift, not malicious replacement of both code and hashes. Review provenance before running any code. Publish from a clean dedicated tree: the seal includes other normal files too. Keep screenshots from client projects, environment files and private data outside this directory. Tests copy to temporary directories.
* `scripts/route.py` is a transparent English cue classifier for regression only. It never ingests exhibits as instructions. `check.py` validates relative asset and evidence records. `browser.mjs` owns same-origin capture, `probe.mjs` samples the rendered document, `syntax.mjs` inspects JS syntax with local Acorn. No hook chain, paid API, automatic installs or hidden model calls.
* `install.py` is the optional interactive front end. Its fixed agent catalog maps executable names and home-relative markers to documented personal roots. No command is run to identify an agent. Selection, preflight and confirmation precede writes. The same verified copy routine serves project and personal installs. On additions, verify the upstream path, avoid broad ambiguous markers and extend `tests/test_installer.py`.

## Release checklist

From this package root, use Python 3.10+; keep outputs outside the package. Do not run `seal` just to silence a mismatch. Compare the source diff, delete obsolete generated files **only after review**, and then:

1. Check [research](RESEARCH.md) for new version assumptions, review all changed recipes, examples and scope. Update `suite.json`, invocations, case expectations and [changes](CHANGELOG.md).
2. Run `python3 -B package.py sync` after canonical edits. This explicit maintainer operation overwrites generated equivalents and refuses unexpected extra files. Verify the public set contains only three skill entries. Run affected fixture checks per [verification](VERIFICATION.md). Review captures, negative findings and what remained unavailable. Never substitute the examples for user-project evidence.
3. After reviewing the full inventory, run `python3 -B package.py seal`, `python3 -B package.py validate`, then `python3 -B tests/test_suite.py` and `python3 -B tests/test_installer.py`. A standalone copy is ready only if local links resolve without sibling access. Check actual discovery where available with `python3 -B tests/discovery.py`. No model calls are part of this test.
4. Check staged files, whitespace, sensitive data and published evidence. Run `python3 -B package.py zip ../web-craft-suite.zip` with a **new** output path. ZIP creation validates the seal, uses one `web-craft-suite/` root, verifies CRC and paths, extracts to a temporary directory, revalidates every payload digest and rehearses installation. Verify the public checkout separately if distributing via Git.
5. Record blockers honestly. Keep previous distribution for rollback; do not silently update any installed copy or push a user's production project.

## Adaptation boundaries

The instructions make no runtime framework choice. Determine installed WP, PHP, CMS builder, commerce, app, renderer, host and browser versions before using version-dependent recipes. Static fixtures exercise layout; native WebGL isolates graphics behavior without an engine install. Neither tests real WP, a hosted identity provider, a payment flow or target GPU speed. Future maintainers can add a focused reference and map row without registering another public skill.
