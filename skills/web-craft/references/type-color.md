# Type, copy and color

Choose a family by script coverage, shaping, numerals, available weights, licensing, character and transfer cost. Compare the longest real heading and smallest label in actual languages, with and without web fonts. A system stack often wins for dense work. Add a display voice only when it makes an identifiable difference. If licensed, self-host only needed WOFF2 subsets, include fallback scripts, compare variable versus static bytes; use `font-display:swap` with matched fallback metrics or `optional` when late substitution hurts. Measure layout shifts before adding preload. Never invent a metric override.

```css
.guide {
  --body-face:system-ui,sans-serif; --strong:700; --body-size:clamp(1rem,.96rem + .25vw,1.125rem);
  --title:clamp(2.25rem,1.5rem + 3vw,4.5rem); --section-title:clamp(1.75rem,1.3rem + 2vw,3rem);
  --prose-leading:1.55; --display-leading:1.12; --display-track:-.015em;
  font:var(--body-size)/var(--prose-leading) var(--body-face);
}
.guide .lead-title {font-size:var(--title);line-height:var(--display-leading);
  font-weight:var(--strong);letter-spacing:var(--display-track);text-wrap:balance}
.guide .prose {max-inline-size:var(--measure)}
.guide .amount {font-variant-numeric:tabular-nums;text-align:end}
```

Set hierarchy in HTML first; choose a separate visual class. Try body 16–18px equivalent, support 14–16, display 36–72, section 28–48; body leading 1.45–1.7. Adjust for dense UI. Test caps, accents, descenders, script joins, mixed-direction prices (`bdi`), 200% zoom and spacing overrides. A 55–75ch measure is a Latin starting point, not a character count. Short headlines may balance; long ones need natural breaks and start alignment. Don't hard-break desktop lines on phones. Avoid tracking out paragraphs or clamping required content. On imagery move type onto a stable plane if crop changes readability.

Write labels that persist above inputs, verbs with objects on actions, destination names in links, navigable ancestors in breadcrumbs and units/currency/cadence beside values. Keep captions attached to figures, footnotes readable and reachable with return links. Remove repeated decorative prefixes. Keep approved language, including qualifications. Request missing evidence instead of inventing testimonials, logos, reviews, places, numbers or guarantees. Mark draft substitutions explicitly.

## Roles before swatches

Example palette to **verify** at rendered composites: warm paper gives a low-key drawing surface; rust locates action. Cooler, more saturated combinations may better explain live tools. Start in sRGB; for perceptual steps preview OKLCH inside `@supports`, gamut-check clipped and fallback outputs on target displays.

|Role|Example|Variation to inspect|
|---|---|---|
|surface / surface-alt / surface-raised|#fffaf0 / #f1eee3 / #ffffff|Group related content together; alternate only when the topic changes.|
|text / text-muted / border|#152e31 / #425556 / #647778|Muted remains readable. Controls need a discernible edge when the edge identifies them.|
|accent / on-accent / focus|#90391c / white / #005aab|Darker hover #783016, pressed #602814; selected adds a tick and semantic state; disabled uses explicit inactive semantics and stable styling.|
|success / warning / danger / info|#165d34 / #784400 / #9f1724 / #124e81|Add an icon or word with remedy, not hue alone.|
|inverse / on-inverse|#152e31 / #fffaf0|Choose a lighter focus and accent pair; recheck all states independently.|

Two related surfaces and one salient accent are a default, not a color quota. A distinct final band can focus a decision. Stable reading and dashboard surfaces usually beat stripes. Use gradients only for a named purpose such as preserving contrast across a crop; test the worst pixel. Build dark mode only with full semantic pairs. Verify actual contrast via [access](access.md), including placeholder, error, selection, visited links, photos and glass.
