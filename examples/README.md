# Synthetic exercises

From the package root start `python3 -m http.server 8173 --bind 127.0.0.1 --directory examples/site`. Use a browser at `http://127.0.0.1:8173/index.html`. All art and motion here were made for these exercises. The site has no account, telemetry or remote resources.

|Path|Exercise and expected outcome|
|---|---|
|`/index.html`, `/sizes.html`|Narrow disclosure, keyboard tabs, intrinsic figure, native accordion and real local halfway calculation. Try 210 → 105, reject 999. Without JS read both panels and measurement instructions.|
|`/study.html`|Original source for [adaptation exercise](../skills/web-craft/references/reference.md). Compare text/figure roles and split to index and scene, record intentionally changed edges, identity, media and breakpoint assumptions.|
|`/story.html`|Wide sticky anchor story with bounded parallax, masks, rail travel, scaled art, SVG path and progress. Check natural exit and local snap links. Small or reduced view keeps static steps.|
|`/media.html`|Compare an eight-frame CSS-pixel canvas illustration with a silent WebM half-turn. At ≥48rem by 40rem without reduced motion, scroll halfway to seek. Touch native controls to release scroll ownership. The local server lacks range support, so only this tiny bundled clip may be read into memory.|
|`/glass.html`|Compare frosted and solid treatments against different parts of the illustration, expand the light surface and tab to the dark link.|
|`/scene.html`|Seven-triangle original WebGL mesh, on-demand hover/drag/scroll, keyboard buttons, static equivalent. `?test=disabled` skips context acquisition, `?test=failure` simulates an unusable asset, `?test=slow` delays the loader for one second. Retry uses normal path. The regression also forces actual context loss if supported and intercepts a local 404.|
|`/stress.html`|RTL, unbroken text, translated menu, large price, mock nested CMS classes and 400 local rows. Test local versus root overflow.|
|`/broken.html`|Deliberately broken focus, contrast, alpha animations, geometry, name, image, tokens and link. Training only. See [observed sample](../evidence/observed.json).|

`python3 -B tests/policy_probe.py broken` should exit 1 with five synthetic findings. `python3 -B tests/policy_probe.py fixed` should exit 0. [State model](policy.py) accepts a **trusted server identity and already verified CSRF decision**. It uses a lock and revision to serialize competing updates. No production auth, database, HTTP endpoint or real credentials are included. See [app guide](../skills/web-craft/references/apps.md) for the integration boundary and [WP setup](wp/README.md) for a separate shortcode exercise.

[Asset ledger](assets.json) covers standalone visual files. Inline art in study/story is original source markup; no third-party font or icon pack. To regenerate the optional WebM, use `python3 -B examples/make_clip.py /path/to/new.webm` with existing Pillow and FFmpeg with libvpx-vp9. Compare outputs and update the ledger only if intentionally replacing the clip. No renderer or encoder needed just to read the suite.
