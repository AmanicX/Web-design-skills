# From task to visual grammar

Write the first decision in the visitor's words: “Can I replace this part?” needs a legible diagram and compatibility lookup; “Is this my kind of gallery?” needs a memorable work and a quiet index. For the former compare a labeled diagram with a search-first composition; pick search if visitors know part numbers. For the latter compare a single work with a salon grid; pick the grid if variety drives selection. Do not combine both leads out of indecision. Name one repeatable signature (e.g. measurements set along a ruled edge). Verify it survives at 320 and with the logo covered.

## Decision lenses, not mathematical laws

|Lens|Use it|Countercheck|
|---|---|---|
|Proximity, common region|Group price, units and cadence; put a larger gap before the next offer.|A box around every line destroys grouping.|
|Similarity, repetition|Reuse row height, action shape and status location.|A danger action needs explicit language and distinction.|
|Continuity, alignment|Carry the title axis through steps; align numbers by decimal or end.|Don't imply a chronological path through unrelated items.|
|Closure|A partial next thumbnail can suggest more.|Add real controls; cropped labels are not a navigation system.|
|Figure/ground and contrast|A solid label plane separates text from imagery.|Recheck the brightest crop and focused controls.|
|Hierarchy, scale, focal point|One dominant subject, supporting evidence, then next action.|A large heading that pushes the only task below the keyboard is a liability.|
|Balance and proportion|Counter a heavy image with compact copy and negative space.|Equal box widths don't equal visual balance; account for transparent pixels.|
|Rhythm and whitespace|Repeat section intervals and tighten internal groups.|Sparse density slows comparisons in operations tools.|
|Hick–Hyman and progressive disclosure|Group uncommon settings behind a descriptively named disclosure.|Hiding common destinations adds decisions. Keep a searchable alphabetic list when names are known.|
|Fitts|Keep frequent actions large and close to the working area.|Separate destructive neighbors; avoid moving targets.|
|Jakob / familiar patterns|Put search, account and cart where the audience expects.|Test a domain convention before imposing a consumer pattern.|
|Recognition over recall, cognitive load|Show selected filters, units and current step near results.|Repeated instructional text can bury the state.|
|Aesthetic-usability effect|A composed interface can improve first impressions.|Measure task success and error recovery separately; confidence isn't evidence.|

## Build one source

Inventory current computed values at two widths and states. Cluster by **purpose** before merging identical pixels: a 16px gutter and a 16px button inset need not grow together. Map primitives → semantic roles → component aliases. Extend existing variables, theme presets or framework theme. Generate secondary formats only when a checked build step owns them. Record breakpoint conditions in the same contract even if media queries need literal values.

```css
.guide {
  --s2:.5rem; --s4:1rem; --s6:1.5rem; --ink:#152e31; --rust:#90391c;
  --text:var(--ink); --accent:var(--rust); --on-accent:white;
  --control-gap:var(--s2); --control-inline:var(--s4);
  --gutter:clamp(var(--s4),4vw,4rem); --section:clamp(3rem,8vw,7rem);
  --measure:66ch; --shell:76rem; --tracks:4; --edge:1px;
  --control-r:.5rem; --panel-r:1rem; --media-r:0; --nav-r:999rem;
  --ring:3px solid currentColor; --overlay-layer:3; --tint:.82;
  --lift:0 .5rem 1rem #1021241f; --press:100ms; --travel:180ms;
  --nav-gap:var(--control-gap); --nav-inset:var(--control-inline);
}
.guide :focus-visible {outline:var(--ring); outline-offset:4px}
```

Complete with [type and color](type-color.md), [spacing](layout.md) and [motion](motion.md). Test ring contrast against the outside, not just the button fill. Declare layers by containing stacking context; use borders for separation, shadow for actual elevation, rounding by role. Avoid triple chrome (panel + inner cards + outlined items) without three real levels. One consistent icon stroke, view box, optical size and filled/outlined state vocabulary. Hide redundant graphics from AT; name the control. A brand icon needs permission; an emoji isn't a reliable functional glyph.

Accept a system when compared components have the same source, edge and state behavior across templates, and every outlier has a role and an owner.
