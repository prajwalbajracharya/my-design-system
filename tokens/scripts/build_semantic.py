"""Builds mode-independent semantic tokens: typography styles and semantic spacing.
Output: semantic.tokens.json and semantic.css. Everything references global tokens, so an app
that overrides typography or space values in tokens.css gets updated styles automatically."""
import json
T = "/mnt/project-files/tokens/"

# name: (font-size step, line-height step, weight, letter-spacing, use)
# (path, font-size step, line-height step, weight, letter-spacing, figma size/lh, note)
TYPE = [
 ("label.lg",           "300",  "lead-03", "medium",   "none",     "16/20", "Large buttons, tabs, form labels."),
 ("label.lg-strong",    "300",  "lead-03", "bold", "none",     "16/20", "Emphasised large labels."),
 ("label.md",           "200",  "lead-02", "medium",   "none",     "14/18", "Buttons, inputs, form labels (default label)."),
 ("label.md-strong",    "200",  "lead-02", "bold", "none",     "14/18", "Emphasised labels."),
 ("label.sm",           "100",  "lead-01", "medium",   "none",     "12/16", "Badges, tags, small buttons."),
 ("label.sm-strong",    "100",  "lead-01", "bold", "none",     "12/16", "Emphasised small labels."),
 ("label.lg-regular",   "300",  "lead-03", "regular", "none",   "16/20", "Button labels, standard size (PJ 2026-12-01: buttons use Regular)."),
 ("label.md-regular",   "200",  "lead-02", "regular", "none",   "14/18", "Button labels, compact size."),
 ("label.sm-regular",   "100",  "lead-01", "regular", "none",   "12/16", "Button labels, ultra compact size."),
 ("text.lg",            "300",  "lead-05", "regular",   "none",     "16/24", "Long-form reading text."),
 ("text.lg-strong",     "300",  "lead-05", "bold", "none",     "16/24", "Emphasis inside long-form text."),
 ("text.md",            "200",  "lead-04", "regular",   "none",     "14/22", "Default body text."),
 ("text.md-strong",     "200",  "lead-04", "bold", "none",     "14/22", "Emphasis inside body text."),
 ("text.sm",            "100",  "lead-02", "regular",   "none",     "12/18", "Secondary text, helper text, captions."),
 ("text.sm-strong",     "100",  "lead-02", "bold", "none",     "12/18", "Emphasis inside small text."),
 ("titling.title-lg",   "550",  "lead-07", "bold",      "none",     "26/28", "Page and section titles. Line height 28 changed to 32."),
 ("titling.title-sm",   "400",  "lead-05", "bold",      "none",     "20/22", "Card and dialog titles. Line height 22 changed to 24."),
 ("titling.eyebrow",    "200",  "lead-01", "medium", "loosened", "14/14", "Small-caps label above a title. Line height 14 changed to 16."),
 ("display.sm-strong",  "600",  "lead-07", "bold",      "none",     "28/28", "Large numbers and hero text. Line height 28 changed to 32."),
 ("display.sm-subtle",  "600",  "lead-07", "regular",      "none",     "28/28", "Light variant. Line height 28 changed to 32."),
 ("display.lg-strong",  "1000", "lead-09", "bold",      "none",     "42/42", "Hero headlines and key metrics. Line height 42 changed to 48."),
 ("display.lg-subtle",  "1000", "lead-09", "regular",      "none",     "42/42", "Light variant. Line height 42 changed to 48."),
]
UPPER = {"titling.eyebrow"}

# group: [(name, global space step, use)]
SPACE = {
 "inset":  [("2xs","0-125","Tiny badges"),("xs","0-25","Tags, chips"),("sm","0-5","Compact controls, list items"),
            ("md","0-75","Buttons, inputs"),("lg","1","Cards, menus"),("xl","1-5","Dialogs, panels"),("2xl","2","Large containers")],
 "stack":  [("2xs","0-125","Label to helper text"),("xs","0-25","Tightly related lines"),("sm","0-5","Items in a list or form group"),
            ("md","1","Form fields, paragraphs"),("lg","1-5","Groups within a section"),("xl","2","Sub-sections"),("2xl","3","Major sections")],
 "inline": [("2xs","0-125","Icon to tiny text"),("xs","0-25","Icon to label"),("sm","0-5","Buttons in a group, chips"),
            ("md","0-75","Form controls side by side"),("lg","1","Toolbar groups"),("xl","1-5","Columns of content")],
 "layout": [("gutter-compact","1","Page side padding on small screens"),("gutter","1-5","Page side padding on large screens"),
            ("section","3","Space between page sections"),("section-lg","4","Space between major page regions")],
}
SPACE_DESC = {
 "inset": "Padding inside a component (all sides).",
 "stack": "Vertical gap between stacked elements.",
 "inline": "Horizontal gap between elements in a row.",
 "layout": "Page-level spacing.",
}

tok = {"$description": "Semantic typography styles and spacing. Mode-independent. References global tokens only.",
       "text-style": {"$type": "typography", "$description": "Use these instead of raw font-size, line-height and weight tokens."},
       "space": {"$type": "dimension"}}
for name, fs, lh, fw, ls, figma, use in TYPE:
    node = tok["text-style"]
    grp, leaf = name.split(".")
    node = node.setdefault(grp, {})
    t = {"$description": use + f" Figma: {figma}.", "$value": {
        "fontFamily": "{font-family.primary}", "fontSize": "{font-size.%s}" % fs, "fontWeight": "{font-weight.%s}" % fw,
        "lineHeight": "{line-height.%s}" % lh, "letterSpacing": "{letter-spacing.%s}" % ls}}
    if name in UPPER: t["$extensions"] = {"fontVariantCaps": "small-caps"}
    node[leaf] = t
for grp, items in SPACE.items():
    tok["space"][grp] = {"$description": SPACE_DESC[grp]}
    for n, step, use in items:
        tok["space"][grp][n] = {"$value": "{space.%s}" % step, "$description": use}
json.dump(tok, open(T + "semantic.tokens.json", "w"), indent=2)

css = ["/* Semantic typography styles and spacing. Generated from semantic.tokens.json. Do not edit by hand.",
       "   Load after tokens.css. Use a class (.type-text-md) or the variables (font: var(--text-style-text-md-font)). */",
       ":root {", "  /* text styles: font shorthand + letter-spacing */"]
for name, fs, lh, fw, ls, figma, use in TYPE:
    name = name.replace(".", "-")
    css.append(f"  --text-style-{name}-font: var(--font-weight-{fw}) var(--font-size-{fs})/var(--line-height-{lh}) var(--font-family-primary);")
    css.append(f"  --text-style-{name}-letter-spacing: var(--letter-spacing-{ls});")
for grp, items in SPACE.items():
    css.append(f"\n  /* space-{grp}: {SPACE_DESC[grp]} */")
    for n, step, use in items:
        css.append(f"  --space-{grp}-{n}: var(--space-{step});")
css.append("}\n\n/* text style classes */")
for name, *_ in TYPE:
    up = " font-variant-caps: small-caps;" if name in UPPER else ""
    n = name.replace(".", "-")
    css.append(f".type-{n} {{ font: var(--text-style-{n}-font); letter-spacing: var(--text-style-{n}-letter-spacing);{up} }}")
open(T + "semantic.css", "w").write("\n".join(css) + "\n")
print("styles", len(TYPE), "spacing", sum(len(v) for v in SPACE.values()))
