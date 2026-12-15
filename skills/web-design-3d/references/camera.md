# Camera and interaction

Model input → normalized intent → pose → render. Keep one immutable rest transform per part. Define progress from [actual chapter](scroll.md) bounds. Sample absolute state so going backward or reloading halfway is deterministic. Example timeline (angles in degrees, distances in normalized bounding radii):

|Progress|Visual pose|HTML counterpart|
|---|---|---|
|0–.3|overview yaw −25→15, distance 4→3.4|assembly caption / Overview|
|.3–.65|hold yaw, slide lid along local normal 0→.6r, lift target .15r|named parts / Separate|
|.65–.85|ease camera to side 15→55, maintain horizon, show attachment point|attachment list / Inspect|
|.85–1|reverse displacement to rest, return to 4r|choose variant / Assemble|

```js
const unit = n=>Math.max(0,Math.min(1,n))
function pose(p) {
  const t=(a,b)=>unit((p-a)/(b-a)), ease=x=>x*x*(3-2*x)
  const opened=ease(t(.3,.65))-ease(t(.85,1))
  return {yaw:-25+40*t(0,.3)+40*ease(t(.65,.85)), lid:.6*opened,
          targetY:.15*opened, distance:4-.6*t(0,.3)+.6*t(.85,1)}
}
```

Use linear mapping for direct manipulation, smooth endpoints for camera legs. Blend quaternion orientations by shortest-path spherical interpolation for changing axes; for a full turn use explicit unwrapped yaw or intermediate keys. Never increment transformations per frame. Prefer a short track to rapid zoom, roll or oscillation. For multiple scenes prewarm the next authorized asset on approach, move through a matched framing, switch discretely at a stable anchor, release the old lease. Keep one HTML chapter current, avoid announcing each frame.

## Input ownership

* Idle → scroll samples pose; explicit button selects a stable chapter or adds bounded yaw. For a product turntable map a full drag width to a chosen arc. Orbit limits e.g. pitch ±25°, radius inside tested framing. Provide Previous/Next, Rotate, Reset and named parts. Define reset as return to current chapter base. Reduced motion freezes automatic travel; explicit controls switch instantly.
* On pointer down save current pose and id. Use `touch-action:pan-y pinch-zoom` where horizontal drag is needed, decide dominant direction, capture only intentional drag, leave vertical swipe and wheel alone. Drag owns yaw until release/cancel; rebase offset against latest scroll to avoid a jump. Cancel on lost capture, navigation, visibility or reset. Avoid inertial spin unless requested.
* Hover for fine pointers only: coalesce once per frame. For canvas rect `b`, use `x=2*(clientX-b.left)/b.width-1`, `y=1-2*(clientY-b.top)/b.height`. Skip zero dimensions and outside points. Update camera matrices then raycast only selectable proxies, nearest visible first. Restore previous material without mutating shared instances. Highlight with a solid edge and corresponding HTML name. Optional light or tilt within 3°, depth offset within reserved margin. Reset on leave. Keyboard focus on the part list selects the same feature.
* Hotspots: project world anchors through camera to rect CSS coordinates; hide duplicate overlays behind camera, occluded or colliding, never their DOM list. Keep labels legible at zoom. Variant switch uses a request generation id: retain current mesh until new geometry validated and decoded, discard stale responses, rebuild bounds, update price only on actual selection. Failed load leaves previous variant and retry. Never rely on picking for checkout.

Test mid-drag resize, scroll reversal, touch cancel, keyboard-only inspection, back navigation, deep-link at .65, reduced preference change and no sound autoplay. Compare each pose with static part descriptions.
