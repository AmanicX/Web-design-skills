# Budget before polish

Start with [example lab caps](../assets/budget.json). Values there are **bytes** for a small page and milliseconds for main-thread tasks. Also negotiate total route after interaction, compressed initial JS ~150 KiB, CSS ~60 KiB, critical media ~300–500 KiB, two font files ~100 KiB combined, third-party count/bytes, server response target, memory ceiling and [scene costs](render.md). Adjust to the real baseline and audience with documented reasons. Don't treat decoded size as transfer.

1. Record commit/build mode, device CPU/GPU, power, refresh, browser, DPR, viewport, cache state, latency, throughput and CPU throttle. Use production-like local build and a deterministic journey. Measure cold and warm separately; run at least three comparable trials when possible. Record range and median, not cherry-picked runs. Preserve before/after waterfall and main-thread timeline. The local runner uses isolated contexts and routing, thus not a warm-cache benchmark.
2. Record navigation/resource timing, encoded bodies versus actual transfers including overhead and decoded bytes, JS execution and long tasks, layout shifts and interaction traces. Flag incomplete cross-origin timing, unsupported observers and cache/worker effects. DevTools Performance: mark click → first response → next paint, inspect layout, paint, raster and blocking scripts. A Playwright trace is journey evidence, not a GPU profiler.
3. Good field [Core Web Vitals](https://web.dev/articles/vitals) at p75 by device class: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1. Confirm field source, period and sample. A local LCP candidate, shift sum, synthetic click or Lighthouse TBT is not field percentile evidence or substitute INP.

|Symptom|Isolate → correct|Retest|
|---|---|---|
|Slow first byte|Compare cached/uncached, query count, remote calls, connection wait → paginate, index, pool and invalidate scoped caches.|Check tenant isolation and editor freshness.|
|Late largest element|Inspect discovery, priority, transfer and render delay → eager responsive hero, server markup, prioritize only real critical asset.|Confirm no duplicate preload or alternate crop.|
|Jumping text/media|Inspect shift sources → reserve dimensions, metric-matched fallback, fewer fonts, stable status region.|Slow fonts, long labels and late embeds.|
|Unresponsive input|Profile long tasks, hydration, handlers, repeated DOM reads, tracking → split critical paths, remove duplicate code, cancel stale work, batch updates or use worker if measured.|Repeat actual task with keyboard and touch.|
|Paint spikes|Toggle blur, masks, shadows, SVG complexity, oversized imagery and viewer effects independently.|Compare identical frames and accessibility.|
|Heap growth|Repeat mount/unmount, inspect retained listeners/RAF/timers, detached nodes and textures.|Expect a bounded plateau after warm-up, not an unexplained upward slope.|

Record regression deltas after final polish. Never buy a score by dropping functionality, access or controls.
