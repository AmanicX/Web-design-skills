# Local WordPress exercise

Prerequisite: disposable WordPress site, permitted plugin install, active theme and matching supported PHP. No database changes in the example. Run `php -l examples/wp/fold-note/fold-note.php` from the package root. Copy only `fold-note/` into that test site's `wp-content/plugins/`, activate Fold Note in Plugins, create a draft with the core Shortcode block:

```text
[wcstudy_note label="Check the rim"]The two flaps should cross.[/wcstudy_note]
```

Save, reload editor and preview in the real theme. The editor may show source; front end should render a native, keyboard-operable disclosure, inheriting typography. Insert a second instance. Verify independent toggles, 320px, RTL and logged-in toolbar. Try blank text (no element), ampersands and harmless `<b>sample</b>` (plain text, no markup). The callback doesn't recursively execute shortcodes. No editor preview parity or theme compatibility claim without testing. To undo remove the example blocks, deactivate and remove the copied plugin. Never activate on production as a test.
