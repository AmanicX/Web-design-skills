# Pointer gallery

For every decorative row gate on `(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)`; branch by actual pointer too on mixed devices. Keep a visible resting affordance and stationary hit box. Keyboard receives an immediate outline and the same information, touch gets the named primary action without a preliminary hover. Avoid decoration for repeated dense operations. Bounds are seeds; inspect the nearest neighbor and halve or remove movement on collisions.

|Trigger and intent|Implementation / limit|Risk, avoid when|Tap and key parity|
|---|---|---|---|
|Card entry: clickable layer|translate child up 2px|shadow paint, crowded rows|open link|
|Link: indicate direction|underline pseudo scaleX 0→1|don't remove normal link distinction|outline + navigate|
|CTA: emphasize commit|solid fill slides inside clipped shell ≤100%|contrast during overlap|solid active color|
|Next: show direction|logical arrow shift ≤3px|RTL mismatch|labeled button|
|Gallery: inspect crop|image scale ≤1.04 in fixed frame|raster size or lost subject|detail route|
|Alternate photo|hard inset clip across one edge|paint, avoid critical info|explicit view selector|
|Diagram: boundary|SVG dash offset one perimeter|many strokes|selected outline|
|Preview: corner cue|extend two rules 4px|avoid resize affordance confusion|preview button|
|Toggle: inset depth|child inset shadow shift 1px|paint or false state|real checked state|
|Art detail: spotlight|translate prepainted small light ≤24px|avoid text, large repaint|fixed highlight|
|Decorative magnet|inner glyph toward pointer ≤4px|avoid small controls|static CTA|
|Index: following preview|translate reserved floating thumbnail, clamp to viewport|avoid obstruction and large media|focus inline preview, tap details|
|Cover: slight tilt|perspective parent, rotate ≤3°|avoid text, vestibular motion|flat image|
|Comparison|range input sets clipped edge 0–100%|large recomposition|arrows, direct before/after buttons|
|Swatch: sample variant|instant image swap after decode, keep selection separate|race or unavailable stock|radio commits, text status|
|Gallery: suggest previous/next|adjacent strip translates ≤8px on entry side|avoid when direction ambiguous|prev/next controls|
|Mesh: inspect part|[raycast](camera.md) nearest selectable; solid rim change|cost of dense meshes|named part list|

```js
// Attach once to the stationary link. Return cleanup to its owner.
function attract(link, glyph) {
  const ok = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
  const events = new AbortController(), opts = {signal:events.signal}
  let frame=0, x=0, y=0
  function reset(){cancelAnimationFrame(frame); frame=0; glyph.style.removeProperty('transform')}
  function paint(){
    frame=0
    const r=link.getBoundingClientRect(), bound=n=>Math.max(-4,Math.min(4,n*.08))
    glyph.style.transform=`translate(${bound(x-r.left-r.width/2)}px,${bound(y-r.top-r.height/2)}px)`
  }
  link.addEventListener('pointermove', e=>{
    if (!ok.matches || e.pointerType==='touch') return reset()
    x=e.clientX; y=e.clientY; if(!frame) frame=requestAnimationFrame(paint)
  },opts)
  for(const event of ['pointerleave','pointercancel','blur']) link.addEventListener(event,reset,opts)
  ok.addEventListener('change',reset,opts)
  return ()=>{events.abort();reset()}
}
```

Do not replace the global cursor, intercept text selection or dispatch framework renders on each move. Confirm no layout shifts in a trace and try crossing quickly in both directions.
