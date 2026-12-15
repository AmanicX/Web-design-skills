# Layout diagnostics

Choose a rhythm against the body line and density. Example CSS-pixel steps 0/4/8/12/16/20/24/32/40/48/64/80/96/120/144; convert text-relative gaps to rem. Keep hairlines and named optical offsets separate. Split sibling gap, control inset, panel padding, copy interval, section interval and outer gutter. Avoid a global reset over third-party embeds.

Marketing starting estimates: gutters 16–24 small, 24–40 medium, 48–80 wide; bound content around 1120–1440 px. Section padding 48–80 small, 80–128 wide. Tune for task density, not device labels. Use one outer full-bleed band with one inner shell for header, main bands and footer:

```css
.guide .shell {inline-size:min(var(--shell),calc(100% - 2 * var(--gutter)));margin-inline:auto}
.guide .band {padding-block:var(--section)}
.guide .grid {display:grid;grid-template-columns:repeat(var(--tracks),minmax(0,1fr));gap:var(--s4)}
.guide .grid > * {min-inline-size:0; grid-column:1/-1}
.guide .tile {display:flex;flex-direction:column;gap:var(--s2)}
.guide .tile > :last-child {margin-block-start:auto}
@media (min-width:42rem){.guide{--tracks:8}.guide .grid>.tile{grid-column:span 4}}
@media (min-width:70rem){.guide{--tracks:12}}
```

Use 4 columns as a small alignment scaffold, 8 for pairs, 12 for thirds or a 5/7 split. Let content dictate actual thresholds: shrink until the widest viable item plus both insets no longer fits; stack before that point. For a reusable panel inside several sidebars, set `container-type:inline-size` on its parent and query that width; keep a default stack. For comparable cards align trailing actions, but let editorial items differ in height. Use baseline alignment on labels and values; center the icon box, then inspect the ink. Don't stretch paragraphs on ultrawide.

## Trace a discrepancy

Capture full page and problem crop. In DevTools temporarily outline shells, enable the grid overlay and log:

```js
console.table([...document.querySelectorAll('.shell')].map(el=>{
  const {x,right,width}=el.getBoundingClientRect(), s=getComputedStyle(el)
  return {id:el.id,x,right,width,pad:s.paddingInlineStart,margin:s.marginBlockStart,line:s.lineHeight}
}))
```

Compare equivalent inner text edges (rect + padding + border), widths, adjoining gaps and centerlines; allow 1–2 CSS px rounding for repeated axes, not a cumulative drift. Compare title→description distance against description→next group. Mark intentional asymmetric art/full bleeds by selector and width. Walk up to the first mismatching ancestor; change its token or layout. Check adjacent widths, opposing direction and all consumers.

|Symptom|Inspect → repair|
|---|---|
|Body inset twice header|Nested shell or child padding → remove duplicate ownership, not a negative margin.|
|Long URL forces page wide|Flex automatic minimum, `1fr`, unbroken content → `min-inline-size:0`, `minmax(0,1fr)`, `overflow-wrap:anywhere` on that value.|
|Parent seems to move down|First child margin collapsing → own spacing with grid gap, scoped margin reset or flow-root.|
|Unexpected artwork gap|Inline baseline, intrinsic ratio, transparent perimeter → block image with width/height, verify crop and object-position.|
|CTA clips translation|Fixed height or nowrap → min height, wrap text, move action row below.|
|Misaligned arrow, radii vary|Inspect SVG view boxes and nested padding; normalize art box and role token before a documented optical correction.|
|Missing content under sticky region|Examine overflow ancestors, transforms, stacking and measured header height; unstick on short screens.|

Never conceal a page overflow with root clipping. Contain only the intentional decorative layer or a labeled local scroll region.
