# Legible materials

Choose opaque for long reading, forms and tables. Use static tint over controlled imagery when an underlayer helps orientation. Backdrop blur diffuses detail behind a compact floating tool; `filter:blur()` instead softens the element itself. Optical layering adds a directional edge and soft occlusion consistent with the light, not several nested blurs. Actual model refraction requires renderer support, environment, thickness and a transmission budget; see [render tiers](render.md).

```css
.pane {--solid:#fffaf0;--mix:255 250 240;--fg:#152e31;
  background:var(--solid);color:var(--fg);padding:1rem;border-radius:1rem;
  border:1px solid #726b60;box-shadow:inset 0 1px #ffffff91,0 .5rem 1.25rem #18242524}
.pane.night {--solid:#172327;--mix:23 35 39;--fg:#fffaf0}
.pane.rail {border-radius:999rem;padding:.5rem 1rem}
.pane.popup {position:absolute;z-index:var(--overlay-layer)}
.pane.sheet {border-radius:1rem 1rem 0 0;padding-block-end:max(1rem,env(safe-area-inset-bottom))}
.pane :focus-visible {outline:3px solid currentColor;outline-offset:3px}
@supports(backdrop-filter:blur(1px)){
  .pane {background:rgb(var(--mix)/.82);backdrop-filter:blur(12px) saturate(110%)}
}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(prefers-reduced-motion:reduce){
  .pane {background:var(--solid);backdrop-filter:none}
}
@media(forced-colors:active){
  .pane {background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none;backdrop-filter:none}
}
```

Start small at .65–.85 tint alpha and 8–20px blur if affordable; these imply no contrast guarantee. Place a dropdown outside a blurred parent's stacking/clip context as necessary. Use [anchor math](motion.md). Let narrow pills become panels. Keep sheet body opaque if contents scroll. Provide a solid class override for constrained profiles regardless of media query availability.

Test light and night over black, white, split edges, busy image and every actual scroll crop. Inspect focus, disabled and active at rest and during travel, fallback with filter disabled and forced colors. If worst contrast fails increase tint or use opaque; don't add glow. Trace scroll paint with effect on/off, especially moving overlays; drop the filter before reducing readability. Never animate transparency.
