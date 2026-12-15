# Motion as a state transition

For each moving part record: event → reason, anchor, start/end and bounds, property owner, time/curve, interruption, keyboard/touch/reduced path, cost, cleanup and completion signal. Example: pointer opens account list → locate its owner; attachment edge +4px and .985 to rest, transform 175ms responsive curve, CSS retarget on reversal, keyboard instant, tap identical, reduce instant, verify paint with blur off/on. State becomes available immediately, never waits for animation completion.

**Audit** CSS transitions (including `all`), keyframes, WAAPI, JS tween/spring configs, framework presence defaults, route snapshots, utility presets, SVG, skeletons and poster swaps. Trace actual sampled alpha, including transparent color, masks used as fades, filters and inherited layers. No animated fades. A constant tint, disabled treatment or instantaneous scrim is fine. Disable default crossfading route effects or skip the transition entirely. Compare computed keyframes, start/middle/end and interrupted state. Source cues need confirmation.

|Case|Bad → corrected starting point|
|---|---|
|Press / repeated keyboard|Button slides away → fixed hit box, child scale .98 for 80–120ms, keys immediate.|
|Pointer feedback|Transition everything → underline scaleX from inline start or arrow 2px for 120–180ms.|
|Small overlays|Grow from zero at screen center → attached 3–6px offset for 150–220ms. Tooltip on focus and hover, Escape, reposition at collision; selection via native control or accessible list.|
|Modal, sheet|Whole page dissolves → dialog centered 6px settle or drawer translates from physical edge, 220–360ms. Scrim static.|
|Section / scene|Each paragraph delayed → one diagram progression 350–650ms or a narrative move 500–1000ms if useful. Scroll maps directly.|
|Progress / confirmation|Fake loader → actual progress scaleX or native progress; draw SVG check only after success.|

Use `cubic-bezier(.2,.8,.2,1)` for early response, `cubic-bezier(.4,0,.2,1)` for travel, linear for mapped progress. Tune by distance. Prefer instantaneous handling for frequent work. CSS transitions retarget simple states; keyframes for finite sequences; WAAPI for controlled seek/reverse; one owner per property. Where a spring helps release, inspect installed library units, hold mass constant, adjust stiffness for travel time then increase damping until overshoot stays inside limits; test high-velocity and reduced paths. Never transplant constants across solvers.

```css
.act > span {display:inline-block}
@media (prefers-reduced-motion:no-preference) {
  .act > span {transition:transform var(--press) cubic-bezier(.2,.8,.2,1)}
  .act:active > span {transform:scale(.98)}
}
```

## Position before movement

Read trigger, natural panel size and visual viewport in the same coordinates. Compare remaining space below/above after header and safe inset; flip if needed, constrain height to available and enable internal scroll. Clamp inline coordinate, aligning logical start or end. With a fixed untransformed portal use `originX=clamp(triggerCenterX-panelLeft,0,panelWidth)` and y=0 or panel height. Offset *toward* trigger. For local absolute coordinates subtract containing rect and account for scrolling. Recompute on resize, visual viewport or ancestor scroll, fonts and content. If neither side fits, use in-flow disclosure or accessible sheet.

On open, update expanded/hidden before motion. On reversal sample current transform **before** canceling the running effect, then animate to the new destination. For immediate close, hide synchronously and restore focus on Escape. For animated exit, make descendants inert, move focus out, clean up on finish or cancel using an operation id so stale callbacks cannot hide a reopened panel. Outside press must respect trigger, nested portals and intended next focus. Escape peels one layer. Use [component semantics](components.md), not timing, to determine focus. For a morph measure old and final rects, invert offset and size on a separate visual shell, animate to identity without stretching text.

## Pattern substitutions

* Switch: translate thumb inside track from logical start to end. Tabs: measure marker in scroll coordinates. Accordion: expose semantics immediately, animate a measured visual wrapper only if safe, remove fixed height on settle and remeasure dynamic content; otherwise native instant.
* Search: allocate room first; reveal field from the icon edge without moving focused neighbors. Input: change solid border and helper text, no shake. Card detail: retain trigger and scroll position, reverse the same shell or reopen directly.
* Sheet: track displacement directly after axis intent, set appropriate `touch-action` before gesture, allow native orthogonal scroll. Capture pointer on engagement, settle by bounded distance/velocity; handle cancel and lost capture. Regrab from current transform. Provide buttons.
* Navigation: default real links. Only enhance verified same-origin ordinary clicks in a compatible router. Keep downloads, targets, modifiers, fragment history and back/forward native. Preserve focus and scroll restoration. If supported, opt into a bounded shared translation without default old/new crossfade; otherwise direct switch.

Batch reads before writes. Use one RAF, clamp elapsed time after suspension, cancel on unmount/route/hidden/reduced change. Release timers, observers, listeners and temporary style hints. Profile clip, masks, layout, filters, raster and compositing; no presumed GPU path. Repeat click → Escape halfway → reopen → resize → navigate back. Look for stuck focus, stale locks, doubled listeners or a visible jump.
