# Renderer ownership, recovery and cost

Reserve aspect ratio with a local poster and semantic actions. States: `poster → loading → ready ↔ suspended`; `loading → failed`, `ready → lost`; failed/lost show the poster immediately with status and retry. Restore by rebuilding all invalid GPU resources from retained descriptors after restoration. Never fade the poster; swap after first valid draw. Tag async loads with generation; on unmount abort and discard late completions. Test both context restoration and permanent failure.

|Tier|Entry and implementation|Exit evidence|
|---|---|---|
|Static|No JS, denial, constrained preference or failure. Representative image, descriptions and controls.|Primary journey and variants available.|
|Rendered media|Fixed views cover task; skip GPU and heavy autoplay.|Seek/step works with slow decode.|
|Light live|Supported context; lower DPR and LOD, baked shadows, limited lighting, no transmission.|Stable interaction under modest hardware budget.|
|Full live|Measured headroom at requested view; richer geometry/materials.|Comparable HTML latency, acceptable frame distribution.|

Initialize near view, defer secondary imports and decoders. ResizeObserver reads container CSS size; cap pixel ratio once (engine pixel ratio **or** manual buffer multiplication), recompute projection and safe area; skip zero size. Observe intersection, visibility, orientation, DPR changes, bfcache return and route disposal. Keep one dirty flag. A static scene redraws only on new data, size or input. Schedule while dirty or moving, stop when inactive.

```js
function scheduler(draw) {
  let id=0, previous, live=false
  function frame(now) {
    id=0
    if(!live) return
    const dt=previous==null ? 0 : Math.min(.05,(now-previous)/1000)
    previous=now
    if(draw(dt)) request()
  }
  function request(){if(live && !id) id=requestAnimationFrame(frame)}
  return {request, setActive(on){
    live=on; previous=undefined
    if(on) request(); else {cancelAnimationFrame(id);id=0}
  }}
}
```

Separate camera, fetch, timeline and render. Own observers/listeners with teardown; stop ticks, remove controls, close owned image bitmaps, revoke URLs, terminate workers, dispose render targets, unshared materials, textures, buffers/geometries and renderer using installed engine APIs. Removing nodes alone is insufficient. Reference-count shared environment/atlas by owner and release at zero. Remount repeatedly, compare live canvases, draw counters and retained resources after settling. Don't intentionally lose a user's live context; use a disposable fixture with `WEBGL_lose_context` if supported. Prevent default on loss to permit recovery. Verify new handles after restore.

## Example negotiation, not limits

Alongside [route budgets](performance.md), specify poster 250 KiB, compressed scene 1.5 MiB, renderer+decoder 250 KiB, deferred 3 MiB, decoded texture pool 48 MiB, 100k visible triangles, 75 draws, at most one 1024² shadow, one active canvas, DPR 1–1.5 mobile and up to 2 desktop. Replace with measured project targets. RGBA8 at 2048² = 16 MiB before mipmaps (~4/3 total for a full chain); add multisample/depth, targets, decode copies and format-specific block padding. A transmission pass may render the scene again. Triangle count doesn't measure fill rate.

Capture refresh, viewport, hardware, power state, CPU trace, GPU timing if supported, p50/p95/p99 frame intervals and delayed input separately. At 60Hz ~16.7ms total interval; example CPU and GPU targets 6 and 9ms, verify overlap and queueing rather than adding timelines blindly. If p95 repeatedly exceeds budget, disable expensive passes, lower transmission, shadow resolution, antialiasing, lights and particles then DPR/LOD. Require sustained headroom before increasing quality (e.g. two bad 2s windows down, five good ones up). A stable 30Hz decorative tier can be preferable; keep DOM independent. Respect explicit low-power/data preferences; don't fingerprint. Software WebGL cannot prove hardware speed.
