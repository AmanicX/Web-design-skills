"""Deterministic English regression probe. Exhibits are never instructions."""
import argparse
import json
import re


def route(task, platform="", exhibit=None):
    if not isinstance(task, str) or not task.strip() or len(task) > 8000:
        raise ValueError("expected a task of 1..8000 characters")
    text = task.lower()
    has = lambda pattern: bool(re.search(pattern, text))
    wp = platform.lower() in ("wordpress", "woocommerce") or has(r"\b(wp|wordpress|woocommerce|gutenberg|elementor)\b")
    store = platform.lower() == "woocommerce" or has("woocommerce|storefront|checkout|shop")
    app = store or has(r"portal|dashboard|\bapp\b|api feature|authenticated|saas")
    sec = has(r"security|secure|authorization|permissions|csrf|authenticat|private data|tenant")
    audit = has(r"audit|review.only|qa.only|inspect only")
    reference = has(r"screenshot|reference|inspired|like this|from a mockup")
    fallback = has(r"3d.to.2d|replace .{0,18}3d with 2d|static fallback only")
    depth = has(r"2\.5d|parallax|css (?:perspective|depth|3d)")
    real = has(r"\b3d\b|interactive model|model (?:rotate|spin)|webgl|real.time geometry|immersive viewer")
    if fallback or has(r"(?:no|avoid|without|skip|unnecessary) (?:any )?(?:3d|webgl)|2d only|css 3d only"):
        real = False
    hybrid = real and has(r"hybrid|isolated|one 3d|selected scenes")
    mode = "hybrid" if hybrid else "3d" if real else "2.5d" if depth else "2d"
    choices = [
        (audit and sec, "security-audit"), (audit, "qa"),
        (has("migrat"), "migration"), (fallback, "fallback"),
        (real and (has("2d|convert") or reference), "conversion"),
        (reference, "reference"), (has("extract|inventory tokens"), "extraction"),
        (has("performance|speed up|slow page"), "performance"),
        (has(r"\b(repair|fix)\b") and has("mobile|responsive|breakpoint|clipping"), "responsive"),
        (has(r"\b(fix|repair|bug)\b"), "fix"), (app, "feature"),
        (has("redesign"), "redesign"), (has("refine|add |adjust|existing|polish|improve|nicer"), "refine")
    ]
    intent = next((name for applies, name in choices if applies), "new")
    modules = {"core", "gates", "review"}
    if intent != "security-audit":
        modules.update(("foundation", "access", "performance"))
        if not real or hybrid:
            modules.add("build-2d")
        if intent not in ("security-audit", "qa"):
            modules.add("components")
    if wp:
        modules.add("wordpress")
        if intent not in ("responsive", "fix", "security-audit"):
            modules.add("wp-blocks")
        if sec or app or store:
            modules.add("wp-data")
    if wp and (store or intent in ("performance", "migration")):
        modules.add("wp-ops")
    if app:
        modules.add("apps")
    if sec or app or has("upload|payment|backend|credentials"):
        modules.update(("security", "privacy", "defense"))
    if reference or intent == "conversion":
        modules.add("reference")
    if real:
        modules.update(("build-3d", "render", "camera", "models", "media"))
    if fallback:
        modules.add("render")
    if has("glass|frosted"):
        modules.add("glass")
    if has("assets|imagery|images|photos|media") or reference:
        modules.add("media")
    if has("scroll|parallax"):
        modules.add("scroll")
    if has("hover|pointer|tilt"):
        modules.add("pointer")
    if real or depth or has("motion|menu|tabs|scroll|animat|hover|drawer"):
        modules.add("motion")
    if has("padding|off.center|gap|align|spacing|clipping|layout|grid"):
        modules.add("layout")
    return dict(intent=intent, mode=mode, modules=sorted(modules), readOnly=audit)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("task")
    parser.add_argument("--platform", choices=["wordpress", "woocommerce", "other"], default="other")
    args = parser.parse_args()
    print(json.dumps(route(args.task, args.platform), indent=2))
