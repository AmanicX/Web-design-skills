# Native navigation and chapter effects

```css
html {scroll-padding-block-start:var(--occupied,0px)}
@media(prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}
```

Measure the occupied sticky stack including safe areas with ResizeObserver. Add only residual scroll margin on destinations. Smooth behavior requests navigation/programmatic travel; it doesn't tune wheel physics. JS requests `instant` under reduced motion, otherwise `auto` to honor CSS. Preserve fragments, scrollbars, touch inertia, Page keys, Space, Home/End, focused inputs, modal restoration, nested regions and history. Avoid global event interception. Consider an engine only with explicit immersive need, one timeline owner, evidence of improvement and tested native exit.

## Effect selector and lab

The distribution's `examples/site/story.html` and `story.js` run the marked visual mappings together in a small lab. `media.html` compares a stepped Canvas 2D illustration sequence to an original seekable clip; touching the player returns control to the visitor. Use only the meaningful ones on a real page. Normal flow and final artwork must exist before JS. For continuous motion use verified native view/scroll timelines where available (`CSS.supports('animation-timeline: view()')` plus an actual render test), otherwise one scheduled update. IntersectionObserver handles entry/pause, never an exact progress clock.

|Purpose|Working mapping or lab element|Simpler equivalent|
|---|---|---|
|Compare sequential chapters|Bound a sticky figure to a taller article; steps are anchors and chapter text stays in flow.|Inline figure, all steps visible.|
|Layered parallax|Move back plate −12px and foreground +8px with progress; exclude text.|Flat illustration.|
|Directional reveal|Animate inset edge of a decorative stripe, not body content.|Complete stripe.|
|Progress|Use `(scrollTop)/(scrollHeight-clientHeight)` with zero-range guard; chapter uses its own start/end.|Numbered chapters.|
|Horizontal workbench|Translate inner rail by measured excess times progress in a bounded sticky frame.|Ordinary wrapped list, explicit chapter links; no hidden focus targets in translated content.|
|Panel handoff|Translate next decorative panel over previous within a fixed illustration.|Separate sections in DOM order.|
|Inspect detail|Scale art ≤1.08, adjust focal crop or add tiny perspective.|Dedicated detail image, no zoom.|
|Split milestones|Map section ranges to figure and current indicator; synchronize product view with text.|Direct links and static captions.|
|Diagram and type|SVG stroke dash, rect width morph, underline scale, short title ornament travels only a few px.|Completed diagram with text description.|
|Discrete gallery|Local overflow, snap inline proximity, controls or keyboard scroll.|Wrapped list; disable snap on variable tall items.|
|Frame set / video / live object|Cached canvas frames and bounded video seeking below; actual mesh in `scene.html`.|Poster plus transcript/views.|

```js
// Supply decoded frames, context, a metadata-ready muted clip and normalized p.
function show(p, frames, ctx, clip) {
  const n=Math.round(Math.max(0,Math.min(1,p))*(frames.length-1))
  if(frames[n]) ctx.drawImage(frames[n],0,0,ctx.canvas.width,ctx.canvas.height)
  if(clip && Number.isFinite(clip.duration) && !clip.seeking)
    clip.currentTime=Math.max(0,Math.min(clip.duration,p*clip.duration))
}
```

Bound decoded frames to a small sliding window; keep a last good frame, abort obsolete fetches. Schedule only changed indices. For video coalesce to last requested position on `seeked`, avoid fighting user playback, measure keyframe latency, use controls and captions. If seek lag dominates, choose discrete poster steps. For multi-scene keyframes use [camera](camera.md).

For a pin subtract its measured height from available chapter travel; compute start from its containing scroller, not global viewport assumptions. Cache geometry until resize, font completion, image load, orientation or observed content change. One RAF reads offsets then writes all effects. Reserve layout before media loads. Recompute on deep links and restored pages, reset transforms on reduced preference changes, stop offscreen loops. Test tiny heights (remove pin), dynamic bars, interrupted jumps, back from another route and vertical swipe through a gallery.
