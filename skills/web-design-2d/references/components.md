# Component contracts

Adopt the existing native control or tested primitive. Build only required rows. Each row inherits these dimensions: sibling `--control-gap` (~.5rem), `--control-inline` (~1rem), panel padding `--s6`, group gap `--s4`; target min block size 2.75rem when practical, flexible width, local wrap before truncation. All states use semantic color/type tokens and instant changes unless a motion is specified. Test every applicable row with pointer, Tab/Shift+Tab, activation, Escape where relevant, zoom and long localized text; repeat on a shared route.

|State|Observable contract|
|---|---|
|Rest / hover / focus-visible|Identify action at rest, add affordance on fine hover, immediate visible unobscured focus independently.|
|Pressed / selected / expanded|Separate momentary press from persistent `aria-pressed`, selected item or disclosure state. Selection includes a non-color cue.|
|Disabled / unavailable / read-only|Native disabled when appropriate; if focusable `aria-disabled`, guard actual activation. Explain unavailability. Read-only text can be copied.|
|Pending / success|Prevent duplicate work; mark updating region busy, reserve space, announce confirmed result. Don't trap focus in a replaced node.|
|Empty / partial / error|Differentiate no records, no matches, forbidden and failed load. Keep values, show next step, retry only safe operations.|

|Pattern: anatomy and adaptation|Semantics, interaction and motion|Failure / specific test|
|---|---|---|
|Button, icon button, text link: verb or glyph + name; wrap text|`button type=button` for commands, submit explicitly, `a href` for travel. Enter/Space on buttons, Enter on links; compress child only.|Hide decorative SVG; check icon name, modified click and double activation.|
|Header, mobile navigation, footer: shared shell, current link, optional CTA, secondary/legal links|Use labeled nav landmarks and `aria-current=page`. Disclosure below. Footer stacks by group.|Long brand, menu collision, toolbar overlap, skip link and short height.|
|Breadcrumbs: ordered ancestors with separators hidden from AT|Labeled nav, real links and current item; wrap without reordering.|Check deepest route and back.|
|Card, media, list: title link, figure/caption, optional separate action|Article or list items, no nested controls, intrinsic media; internal lift only.|Missing image keeps meaning and geometry; nested action fires once.|
|Table: caption, headed columns, sort buttons, action names|`scope`, `aria-sort` on current header; local labeled focusable scroll or equivalent stacked fields.|Check long row, numeric alignment, empty results, last column by keyboard.|
|Search and filters: label, field, facets, count, reset|GET form for linkable queries, grouped checkboxes, announce settled counts. Stack facets into disclosure.|Slow older response cannot replace new query. Clear restores results.|
|Pagination: bounded page links and next/previous|Named nav, current page, no dead link for unavailable edge.|Back restores filters and position; deletion on last page recovers.|
|Tabs: tab list, tab and panel pairs, local overflow|See below. Immediate keyboard / sliding indicator for pointer.|Rapid switching, fonts, RTL, no-JS, active tab at far end.|
|Accordion: heading and disclosure, variable content|Native details/summary if suitable; independent Enter/Space. Expand instantly or bounded shell.|No clipped validation or hidden focus; direct fragment opens ancestor.|
|Command menu: trigger, popup, actions|Only app menus use APG menu semantics; arrows, Home/End, typeahead and Escape restore, Tab exits. Anchor per [motion](motion.md).|Nested close only innermost. Test edge flipping and unavailable command.|
|Select or autocomplete: label, value, options, help|Prefer select. For editable combo use tested APG implementation with expanded, controls, active descendant on input, arrows, Enter and Escape; preserve typing.|Slow suggestions, empty state and IME composition do not overwrite entry.|
|Input: label, hint, control and error|Associate `for`, `aria-describedby` and invalid state; autocomplete and correct input type. Error summary links to fields.|Submit invalid, fix, retry; retain valid values, focus summary when helpful.|
|Switch, radio, checkbox: labeled track or grouped choices|Checkbox for on/off, radio group in fieldset with legend. Space toggles, radio arrows. Thumb follows state.|Revert on rejected save with explicit message. Check mixed selection.|
|Dialog, drawer, sheet: title, body, close, optional actions|Modal `dialog.showModal()` where supported, sensible initial focus, inert surroundings, Escape and restoration. Slide shell, not focus. Nonmodal doesn't trap.|Keyboard open, short viewport scroll, nested close, unsaved exit and return if trigger removed.|
|Alert, toast, progress and skeleton|Persistent critical error, polite status for routine confirmations; use alert only for urgency. Hide skeletons from AT; real progress or indeterminate label.|No missed timed action. Test failed request after partial data.|
|Empty/error area: heading, cause, recovery|Keep shell and previous query; focus recovery after route error.|Retry offline, forbidden and truly empty separately.|
|Auth: heading, identifier, password/provider, recovery|Allow paste and managers, meaningful autocomplete, server outcome. Stack without losing alternatives.|Expired reset and busy provider; generic safe error.|
|Dashboard/chart: task heading, scope, time, values, units|Filter controls, labeled axes, text summary and equivalent table; avoid misleading truncated scales.|No data, stale range, keyboard point information, high contrast.|
|Upload: native file input, limits, queue, cancel|Drop optional. Label status per file. Never require drag.|Wrong content, oversized, canceled and rejected upload retain other fields.|
|Product, cart, checkout: variation, price, stock, quantity, total, submit|Radio/select variants, quantity label, announce confirmed total. Stack order summary before commit.|Out of stock after selection, rejected coupon, retry without double charge.|

## Two high-risk patterns

Marketing header: in-flow pill tied to shell; stable logo, links and at most one primary action. Respect brand overrides. Collapse before labels jam. Compact toggle opens a rounded panel or inline list. Start links visible without JS. Enhance a real button with `aria-controls` and `aria-expanded`; toggle `hidden` on its list synchronously. Let Tab reach links. Escape returns to trigger; outside dismissal doesn't steal the next target. Close on route selection; clear stale hidden state when widening. Never assign app menu roles to ordinary navigation. Measure sticky height plus admin bar and safe area; reserve fixed space and set scroll padding. Unstick if the keyboard leaves no usable room.

Tabs: start with linked sections, enhance after all IDs resolve. Label `tablist`; tabs `role=tab`, `aria-controls`, unique id, selected boolean, one tabindex 0, others -1. `tabpanel` labeled by its tab; hide inactive panels and give text-only panel tabindex 0. Left/Right with wrap (respect visual direction), Home/End; vertical uses Up/Down. Move focus only for keyboard interaction. Automatic activation for instant panels; otherwise Enter/Space commits. Keep separate pages as links. Position an inert marker in a relative inner strip using `offsetLeft` and `offsetWidth` (or rect difference plus scroll offset), remeasure on font ready, resize and list scroll. Reveal selection locally, don't jump page. No cycling.

```html
<label for="copies">Copies</label>
<input id="copies" name="copies" type="number" min="1" required aria-describedby="limit">
<small id="limit">At least one copy.</small>
<output role="status" for="copies"></output>
```

## Family sweep

|Routes|Shared contract|Variable checks|
|---|---|---|
|Front, products, services, contact|site shell, CTA and focus|media, form processing, confirmation|
|Archive, category, search/no results, 404|shell, list and links|pagination, recovery, true status|
|Article, privacy, legal|reading measure, landmarks|long tables, embeds, anchors|
|Login, reset, app, error|same identity, compact authenticated navigation|direct URL permissions, expired session, loading|
|Store, cart, checkout, account|product formatting, order summary|guest, failures, isolation and receipts|

After substantial token changes inspect one of **each** applicable family and every critical state, not just the front page.
