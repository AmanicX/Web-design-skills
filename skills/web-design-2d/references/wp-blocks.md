# WordPress rendering and editor parity

## Tokens and templates

Match `theme.json` schema to the installed core and existing file version. Inspect resolved preset custom properties in front and editor; reuse slugs to avoid invalidating serialized content. Merge only intended settings. Example **fragment** where supported:

```json
{"settings":{"layout":{"contentSize":"66ch","wideSize":"76rem"},
 "color":{"palette":[{"name":"Paper","slug":"paper","color":"#fffaf0"}]},
 "spacing":{"spacingSizes":[{"name":"Gutter","slug":"gutter","size":"clamp(1rem,4vw,4rem)"}]}}}
```

Use `var(--wp--preset--color--paper)` in a scoped block style. A palette array may replace other entries: merge and compare existing user presets. Let layout support manage alignwide/full before adding padding. Put header/footer in shared parts; use editable patterns for recurring sections, synced only when edits should propagate. Test a nested group inside both constrained and full parents.

Classic: set up title-tag and editor styles using `after_setup_theme` where missing, load matching type and content widths in editor. Preserve `language_attributes()`, charset, viewport, `wp_head()`, `body_class()`, `wp_body_open()` where supported, first focusable skip link into a unique main, proper Loop, `wp_footer()` and plugin hooks. Don't place a second header inside builder content. Example for a child-owned landing template:

```php
add_action( 'wp_enqueue_scripts', static function () {
    if ( ! is_page_template( 'templates/guide.php' ) ) { return; }
    $uri = get_stylesheet_directory_uri() . '/dist/';
    wp_enqueue_style( 'fold-guide', $uri . 'guide.css', array(), '1.2.0' );
    wp_enqueue_script( 'fold-guide', $uri . 'guide.js', array(), '1.2.0', true );
} );
```

Use real dependency handles, build versions and emitted paths. Check supported `strategy` or module API before use, order and caching/minifier behavior. Don't enqueue jQuery or a second vendor runtime for simple interactions.

## Block lifecycle

1. Prefer a block style for appearance, pattern for composition, a registered block for distinct attributes/behavior. In an owned plugin call `register_block_type( __DIR__ . '/build/figure' )` on `init` where supported; package actual built metadata, bundles and dependency files. Example metadata on a compatible version:

```json
{"apiVersion":3,"name":"fold/figure","title":"Fold figure","category":"media",
 "attributes":{"mediaId":{"type":"integer"}},"editorScript":"file:./index.js",
 "viewScript":"file:./view.js","style":"file:./style.css","render":"file:./render.php"}
```

2. Register corresponding client block using installed editor packages and generated dependency metadata. Use labeled media selection and inspector controls, `useBlockProps()` in edit; `save` returns null for entirely dynamic output or serialized supported content for static blocks. In PHP validate media access/ID and allowed presets again, use `get_block_wrapper_attributes()` and `wp_get_attachment_image()` with appropriate alt. Use unique per-instance IDs. For static changes retain old save/attribute definitions in deprecations and migrate representative stored blocks; verify reopen without invalid-block warnings.
3. Keep meaningful poster, text, controls and stable ratio server-rendered. Load the local scene bundle only near the relevant front-end block; verify actual network, since asset loading varies by version and theme. Editor preview can remain a labeled still. Never put tokens or private URLs into localized data. Respect CSP; fix build paths, workers and dependencies rather than disabling policy.
4. Mount by block root, not global selectors. Use a WeakMap of cleanup callbacks; on builder insertion mount unseen roots, on removal disconnect observers and dispose leases. Bind via supported builder events or a scoped MutationObserver, not whole-document rewriting. Multiple instances share a renderer budget. Use `ownerDocument` in iframe previews. Scope [glass](glass.md), scroll and interaction rules away from toolbars and form plugins.
5. Edit, duplicate, reorder, change crop and navigation, save, reload editor, compare logged-out cached and uncached frontend. Verify admin bar collision by measuring its occupied edge, not a fixed offset. Test reduced motion and denied assets on mobile. Distribution example `examples/wp/fold-note/` offers a smaller shortcode alternative with installation steps.
