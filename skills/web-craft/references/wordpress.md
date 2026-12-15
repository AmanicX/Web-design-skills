# WordPress intake and extension choice

First identify where HTML, configuration and data actually originate. Inspect available project files, `wp-content`, lockfiles and build scripts, PHP constraints, core version, database engine/version, active parent/child theme, plugins and must-use plugins, editor, multisite/network settings, shop, caching/CDN, staging and deployment permissions. A theme folder does not prove activation. With authorized access use Site Health, editor template list, hosting panel or read-only `wp core version`, `wp theme list`, `wp plugin list` if WP-CLI is present; select the correct site. Do not print config/secrets. Verify official docs against installed versions. Record evidence versus unknowns.

|Observation|Smallest appropriate integration|Trap and validation|
|---|---|---|
|Self-hosted classic PHP|Child theme overriding the narrowest template/part or hook, scoped stylesheet and editor support.|Child functions augment rather than replace parent functions. Inspect parent enqueue handles, don't double-load.|
|Block theme|Check Site Editor saved templates/parts and global styles before theme files. Extend presets, parts and patterns in a controlled theme.|Database customization can shadow file edits. Export a safe copy, compare revisions; don't reset edits without consent.|
|Hybrid classic + blocks|Trace actual template selection; use supported theme.json presets with classic hooks.|Presence of theme.json alone doesn't establish a block theme.|
|Elementor, Bricks or existing builder|Inspect global kit, template conditions, widget styles, responsive settings and generated CSS. Change the owning control or scoped extension.|Duplicate theme/builder header, outdated generated CSS. Rebuild caches only through documented staging workflow.|
|Managed / WordPress.com|Verify plan, permitted plugins, filesystem, inline/script restrictions, backup access and support process.|Offer editable blocks, patterns or allowed CSS if custom execution unavailable. Don't bypass limits.|
|Headless|Trace frontend routing, REST schema, preview auth, cache tags, webhook invalidation and canonical origin separately.|Anonymous caches exposing preview or stale draft. Test publish/update/unpublish.|
|Multisite|Confirm blog context, per-site uploads, roles, languages, network activation scope and shared caches.|Test second site and denied cross-site access. Avoid network-wide changes for one tenant.|

Never edit core, vendor plugins or generated bundles as source. Keep portable types, data, shortcodes and workflows in owned plugins; presentation in theme. Prefer existing blocks/hooks to a new runtime. Replacing builders needs explicit migration scope and mapping of saved layout data. If access is file-only, provide a patch, preview steps and a WP blocker, not a pass from static HTML.

## Routing proof

Check Reading settings first. Trace block `templates/*.html` or classic `.php`: front-page before the configured posts index (`home` then `index`) or page hierarchy; pages use assigned template, page slug/id, page, singular, index as applicable. Single custom posts can specialize by post type and slug before single/singular/index. Follow the actual [hierarchy](https://developer.wordpress.org/themes/templates/template-hierarchy/) for taxonomy, author/date, attachment or special routes. Reuse `parts/` or `get_template_part()` for shared chrome. Check plugin overrides.

Test front page distinct from posts page, single/page/CPT, archive, category/tag, search/no matches, real 404, pagination, comments if enabled and password protected views. Verify logged-out, toolbar, editor and permitted restricted roles. Preserve paths, canonical, metadata, sitemap, feeds and existing redirects. Test localized dates, RTL, translations, wide/full blocks, nested columns, missing media, galleries, captions, embeds, editor-updated long navigation and caches.

Continue by need: [templates, effects and editor](wp-blocks.md), [data and API](wp-data.md), [commerce, cache and delivery](wp-ops.md).
