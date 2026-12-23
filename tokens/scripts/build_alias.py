"""Builds theme + alias (semantic + component colour + chart) tokens.
Value syntax in SPEC:  grey/500 = global palette   core.500 = theme role ramp
  @background.surface.default = another alias       (no raw colours: every value references a token)
  mix(<ref>,0.08) = <ref> at 8% opacity            L|D = light|dark (one value = both modes)
"""
import json, os, re
T = os.environ.get("TOKENS_OUT", "/mnt/project-files/tokens/")
G = json.load(open(T + "global.tokens.json"))
STEPS = ["50","100","200","300","400","500","600","700","800","900","1000"]

ROLES = [  # role, palette, description
 ("core", "blue", "Main interactive colour: primary buttons, links, selection, focus. Re-theme an app by pointing this at another palette."),
 ("neutral", "grey", "Text, icons, borders, neutral fills."),
 ("neutral-tint", "slate", "Secondary neutral: dark-mode surfaces, selected state in dark mode, nav."),
 ("danger", "red", "Errors and destructive actions."),
 ("critical", "rose", "Highest-severity alerts that are not errors (e.g. outages, blocking issues)."),
 ("success", "green", "Success and completion."),
 ("pending", "orange", "Warnings, waiting, in-progress states."),
 ("info", "skyblue", "Informational messages (was 'positive')."),
 ("support", "purple", "Highlights such as new or beta features."),
 ("ai", "lavender", "AI features: loading bubbles, AI dividers."),
]

SPEC = {
"color.background": """
page                      neutral.100 | neutral-tint.1000
surface.default           base/white | neutral-tint.900
surface.raised            base/white | neutral-tint.800
surface.overlay           base/white | neutral-tint.700
surface.inverse           neutral-tint.900 | neutral.100
transparent               mix(base/white,0)
overlay                   mix(base/black,0.6)
input.default             base/white | neutral-tint.900
input.disabled            neutral.100 | neutral.900
disabled                  neutral.200 | neutral.700
neutral.strong            neutral.600
neutral.default           neutral.200 | neutral.600
neutral.subtle            neutral.100 | neutral.700
neutral.subtle-hover      neutral.200 | neutral.800
neutral.subtle-pressed    neutral.300 | neutral.600
neutral.transparent-hover   mix(neutral.1000,0.06) | mix(neutral.50,0.08)
neutral.transparent-pressed mix(neutral.1000,0.12) | mix(neutral.50,0.16)
core.subtle               core.50 | core.1000
core.strong               core.500
core.strong-hover         core.700
core.strong-pressed       core.800
core.transparent-hover    mix(core.500,0.08) | mix(core.300,0.12)
core.transparent-pressed  mix(core.500,0.16) | mix(core.300,0.20)
danger.subtle             danger.50 | danger.1000
danger.strong             danger.600
danger.strong-hover       danger.700
danger.strong-pressed     danger.800
danger.transparent-hover  mix(danger.500,0.08) | mix(danger.300,0.12)
danger.transparent-pressed mix(danger.500,0.16) | mix(danger.300,0.20)
info.subtle               info.50 | info.1000
info.strong               info.700
support.subtle            support.50 | support.1000
support.strong            support.600
critical.subtle           critical.50 | critical.1000
critical.strong           critical.600
success.subtle            success.50 | success.1000
success.strong            success.600
pending.subtle            pending.50 | pending.1000
pending.default           pending.400
pending.strong            pending.600
selected.default          core.50 | neutral-tint.700
selected.hover            core.100 | neutral-tint.600
selected.pressed          core.200 | neutral-tint.500
accent.1                  lavender/200 | lavender/900
accent.2                  blush/200 | blush/900
accent.3                  teal/200 | teal/900
accent.4                  yellow/200 | yellow/900
accent.5                  brown/200 | brown/900
accent.6                  slate/200 | slate/700
""",
"color.border": """
neutral.strong            neutral.500
neutral.strong-hover      neutral.600 | neutral.400
neutral.subtle            neutral.300 | neutral.700
input.default             neutral.500
input.hover               neutral.600 | neutral.400
disabled                  neutral.200 | neutral.800
focus                     core.500 | core.300
surface                   base/white | neutral-tint.900
core.strong               core.500 | core.300
core.subtle               core.100 | core.800
danger.strong             danger.500 | danger.300
danger.subtle             danger.100 | danger.800
info.strong               info.500 | info.300
info.subtle               info.100 | info.800
support.strong            support.500 | support.300
support.subtle            support.100 | support.800
critical.strong           critical.500 | critical.300
critical.subtle           critical.100 | critical.800
success.strong            success.500 | success.300
success.subtle            success.100 | success.800
pending.strong            pending.500 | pending.300
pending.subtle            pending.100 | pending.800
""",
"color.text": """
default                   neutral.900 | neutral.100
subtle                    neutral.600 | neutral.400
placeholder               neutral.600 | neutral.400
disabled                  neutral.400 | neutral.500
inverse                   base/white | neutral.900
on-strong                 base/white
core                      core.500 | core.300
core-strong               core.600 | core.200
link                      core.500 | core.300
link-hover                core.700 | core.200
danger                    danger.600 | danger.300
info                      info.700 | info.300
support                   support.600 | support.300
critical                  critical.600 | critical.300
success                   success.600 | success.300
pending                   pending.600 | pending.300
accent1                   lavender/800 | lavender/200
accent2                   blush/800 | blush/200
accent3                   teal/800 | teal/200
accent4                   yellow/900 | yellow/200
accent5                   brown/800 | brown/200
accent6                   slate/800 | slate/200
""",
"color.icon": """
default                   neutral.800 | neutral.200
subtle                    neutral.500 | neutral.400
disabled                  neutral.400 | neutral.500
inverse                   base/white | neutral.900
on-strong                 base/white
core                      core.500 | core.300
core-strong               core.600 | core.200
danger                    danger.500 | danger.300
info                      info.600 | info.300
support                   support.500 | support.300
critical                  critical.500 | critical.300
success                   success.500 | success.300
pending                   pending.500 | pending.300
""",
"color.gradient.ai": """
background-strong-start   ai-gradient/blue-500
background-strong-mid     ai-gradient/purple-500
background-strong-end     ai-gradient/pink-500
background-subtle-start   ai-gradient/blue-100 | blue/1000
background-subtle-end     ai-gradient/purple-100 | purple/1000
border-subtle-start       ai-gradient/blue-200 | ai-gradient/blue-800
border-subtle-end         ai-gradient/purple-200 | ai-gradient/purple-800
""",
"color.chart": """
categorical-1             blue/500 | blue/300
categorical-2             green/800 | green/300
categorical-3             rose/600 | rose/300
categorical-4             orange/500 | orange/300
categorical-5             purple/600 | purple/300
categorical-6             skyblue/800 | skyblue/400
""",
"color.shadow": """
floating                  mix(base/black,0.16) | mix(base/black,0.5)
scroll                    mix(base/black,0.12) | mix(base/black,0.4)
""",
"component.color.border": """
control                   neutral.500 | neutral.400
control-disabled          neutral.300 | neutral.700
control-selected          core.500
control-selected-hover    core.600
control-selected-pressed  core.700
control-selected-disabled mix(core.500,0.3)
divider                   neutral.200 | neutral.700
divider-inverse           neutral.500
divider-ai                ai.100 | ai.600
stepper-segment-current   core.200 | core.800
field-focus-halo          mix(core.500,0.12) | mix(core.300,0.24)
field-error-halo          mix(danger.500,0.12) | mix(danger.300,0.24)
dropdown                  neutral.300 | neutral.700
""",
"component.color.background": """
avatar-group-overflow     core.100 | core.900
separator-dot             neutral.600 | neutral.400
navlink-active-on-light   info.100 | info.1000
navlink-active-on-dark    info.200
navlink-hover-on-dark     neutral-tint.700
skeleton-base             neutral.200 | neutral.800
skeleton-highlight        neutral.100 | neutral.700
tag-hover                 neutral.50 | neutral-tint.800
tag-pressed               neutral.100 | neutral-tint.700
toggle-off                neutral.500
toggle-off-hover          neutral.600 | neutral.400
toggle-off-pressed        neutral.700 | neutral.300
control-selected          core.500
control-selected-hover    core.600
control-selected-pressed  core.700
control-selected-disabled mix(core.500,0.3)
control-disabled          neutral.300 | neutral.800
control-halo-selected-hover   mix(core.500,0.12) | mix(core.300,0.16)
control-halo-selected-pressed mix(core.500,0.32) | mix(core.300,0.32)
toggle-thumb              base/white
toggle-thumb-disabled     base/white | neutral.400
loading-bubble-ai         ai.400
loading-bubble-neutral    neutral-tint.500 | neutral-tint.300
loading-bubble-core       core.500 | core.300
loading-bubble-danger     danger.600 | danger.300
loading-bubble-on-strong  base/white
progress-bar-track        neutral.200 | neutral.700
progress-bar-fill         core.500 | core.300
stepper-segment-current   core.200 | core.800
stepper-segment-fill      core.500 | core.300
stepper-segment-upcoming  neutral.200 | neutral.700
step-indicator-current    core.100 | core.900
step-indicator-upcoming   neutral.100 | neutral.800
date-range                core.100 | core.900
toast-stack-overlay       mix(@background.surface.default,0.5)
""",
"component.color.text": """
navlink-inactive          neutral.200
navlink-active            neutral-tint.900
navlink-header            info.200
dropdown-item-selected    core.500 | core.200
""",
}
DESC = {
 "color.background.pending.default": "Decorative fill only (dots, bars). Don't put text on it: white text is 3.2:1.",
 "color.background.info.strong": "Uses step 700 because the info palette (skyblue) is light; 600 fails 4.5:1 with white text.",
 "color.background.core.strong": "Uses step 500: the theme's main colour.",
 "color.background.overlay": "Scrim behind modals.",
 "color.border.surface": "Same colour as the surface. Use for cut-out rings, e.g. overlapping avatars.",
 "color.border.neutral.subtle": "Dividers and decorative borders. Not for inputs (below 3:1); use border.input.",
 "color.text.inverse": "Text on background.surface.inverse. Flips with the mode.",
 "color.text.on-strong": "Text on any *.strong background. White in both modes.",
 "color.icon.inverse": "Icons on background.surface.inverse. Flips with the mode.",
 "color.icon.on-strong": "Icons on any *.strong background. White in both modes.",
 "color.chart.categorical-1": "Blue.", "color.chart.categorical-2": "Green.",
 "color.chart.categorical-3": "Rose. Replaces the deprecated maroon palette.",
 "color.chart.categorical-4": "Orange.", "color.chart.categorical-5": "Purple.", "color.chart.categorical-6": "Sky blue.",
 "component.color.border.field-focus-halo": "4px halo outside a focused Text Input, Textarea or Search (core-500 12%, measured).",
 "component.color.border.field-error-halo": "Focus halo of a field in error. Guess: danger at the same strength as the focus halo.",
 "component.color.background.control-halo-selected-hover": "Soft halo behind a selected checkbox or radio on hover. Unselected uses background.neutral.subtle-hover.",
 "component.color.background.control-halo-selected-pressed": "Soft halo behind a selected checkbox or radio when pressed. Unselected uses background.neutral.subtle-pressed.",
 "component.color.background.toggle-off": "Light uses neutral-500 (4.2:1 on white) for 3:1 non-text contrast; PJ 2026-12-11. Hover and pressed move one step darker.",
 "color.shadow.floating": "Shadow colour for floating surfaces (dropdowns, menus, popovers). Geometry: component.elevation.floating-*. Guess [needs input].",
 "color.shadow.scroll": "Edge shadow on a pinned region when content scrolls under it (dropdown footer Overflow=Yes). Geometry: component.elevation.scroll-*.",
 "color.background.selected.hover": "Dark steps lighter than selected.default (was darker; pressed matched the surface). PJ 2026-12-15.",
 "color.background.selected.pressed": "Dark steps lighter than selected.hover. PJ 2026-12-15.",
 "component.color.text.dropdown-item-selected": "Selected row text. Light = text.core. Dark uses core-200 so it keeps 4.5:1 on the lighter dark selected hover (core-300 would drop to 3.2:1).",
 "component.color.border.dropdown": "1px inside border of the dropdown panel. Same step as border.neutral.subtle [needs input: exact Figma value].",
 "component.color.background.date-range": "Band behind the days between the start and end of a date range. Light measured (core-100); dark is a guess.",
 "component.color.background.toast-stack-overlay": "Surface at 50%. Dark mode follows surface, as in the original.",
}

def parse(v):
    """-> ('ref', dtcg_path) | ('raw', hex) | ('mix', dtcg_path, alpha)"""
    v = v.strip()
    m = re.fullmatch(r"mix\((.+),\s*([\d.]+)\)", v)
    if m: return ("mix", parse(m.group(1))[1], float(m.group(2)))
    if v.startswith("#"): return ("raw", v)
    if v.startswith("@"): return ("ref", "color." + v[1:])
    if "/" in v: return ("ref", "color." + v.replace("/", "."))
    return ("ref", "color." + v)  # role ramp

# ---- registry for resolving ----
REG = {}
def walk(node, path, out):
    for k, v in node.items():
        if k.startswith("$"): continue
        if isinstance(v, dict) and "$value" in v: out[".".join(path + [k])] = v["$value"]
        elif isinstance(v, dict): walk(v, path + [k], out)
walk(G, [], REG)
theme = {"$description": "Theme role ramps. The ONLY file an application edits to re-theme: point a role at a different global palette. All alias tokens reference these roles, never palettes directly (except accents, charts and the AI gradient).", "color": {}}
for role, pal, desc in ROLES:
    theme["color"][role] = {"$type": "color", "$description": desc + f" Default: {pal}.", **{s: {"$value": "{color.%s.%s}" % (pal, s)} for s in STEPS}}
    for s in STEPS: REG[f"color.{role}.{s}"] = "{color.%s.%s}" % (pal, s)

def resolve(path, mode_reg):
    v = mode_reg.get(path, REG.get(path))
    if v is None: raise KeyError(path)
    return resolve(v.strip("{}"), mode_reg) if v.startswith("{") else v

def hex8(h, a):
    return h[:7] + "%02X" % round(a * 255)

def build(mode):
    idx = 0 if mode == "light" else 1
    root = {"$description": f"Alias tokens ({mode} mode): semantic colours, component colours and chart colours. Both mode files have identical paths."}
    local = {}; flat = []
    for grp, block in SPEC.items():
        node = root
        for part in grp.split("."): node = node.setdefault(part, {})
        node["$type"] = "color"
        for line in block.strip().splitlines():
            name, rest = line.split(None, 1)
            vals = [x.strip() for x in rest.split("|")]
            raw = vals[idx] if len(vals) > 1 else vals[0]
            p = parse(raw); full = grp + "." + name
            tgt = node
            parts = name.split(".")
            for part in parts[:-1]: tgt = tgt.setdefault(part, {})
            if p[0] == "ref":
                tok = {"$value": "{%s}" % p[1]}; local[full] = tok["$value"]
            elif p[0] == "raw":
                tok = {"$value": p[1]}; local[full] = p[1]
            else:
                base = resolve(p[1], local)
                # $value stays a reference (never a raw colour); the opacity lives in $extensions.
                # "studio.tokens" is the Tokens Studio form, so Figma applies the alpha too.
                tok = {"$value": "{%s}" % p[1], "$extensions": {
                    "mix": {"color": "{%s}" % p[1], "alpha": p[2], "resolved": hex8(base, p[2])},
                    "studio.tokens": {"modify": {"type": "alpha", "value": p[2], "space": "srgb"}}}}
                local[full] = hex8(base, p[2])
            if full in DESC: tok["$description"] = DESC[full]
            tgt[parts[-1]] = tok
            flat.append((full, p))
    return root, local, flat

def var(path): return "var(--" + path.replace(".", "-") + ")"
def css_value(p):
    if p[0] == "ref": return var(p[1])
    if p[0] == "raw": return p[1]
    return f"color-mix(in srgb, {var(p[1])} {round(p[2]*100)}%, transparent)"

def css_block(flat, pad):
    lines, prev = [], None
    for full, p in flat:
        grp = ".".join(full.split(".")[:2]) if not full.startswith("component") else ".".join(full.split(".")[:3])
        if grp != prev: lines.append(f"\n{pad}/* {grp} */"); prev = grp
        lines.append(f"{pad}--{full.replace('.', '-')}: {css_value(p)};")
    return "\n".join(lines)

out = {}
for m in ("light", "dark"):
    tree, local, flat = build(m)
    json.dump(tree, open(T + f"alias.{m}.tokens.json", "w"), indent=2)
    out[m] = (local, flat)
json.dump(theme, open(T + "theme.tokens.json", "w"), indent=2)

tl = ["/* Theme role ramps. Generated from theme.tokens.json. To re-theme an app, override these in your own CSS,",
      "   e.g. :root { --color-core-500: var(--color-purple-500); ... } for every step. Load after tokens.css. */", ":root {"]
for role, pal, desc in ROLES:
    tl.append(f"\n  /* {role}: {desc} */")
    for s in STEPS: tl.append(f"  --color-{role}-{s}: var(--color-{pal}-{s});")
tl.append("}")
open(T + "theme.css", "w").write("\n".join(tl) + "\n")

a = ["/* Alias tokens. Generated from alias.light/dark.tokens.json. Do not edit by hand.",
     "   Load order: tokens.css, theme.css, alias.css. Light is the default. Dark applies with data-theme=\"dark\" on <html>,",
     "   or from the OS setting unless data-theme=\"light\" is set. The same attribute on any element scopes a subtree",
     "   (e.g. a dark preview panel inside a light page). */", "",
     ":root, [data-theme=\"light\"] {" + css_block(out["light"][1], "  ") + "\n}", "",
     ":root[data-theme=\"dark\"], [data-theme=\"dark\"] {" + css_block(out["dark"][1], "  ") + "\n}", "",
     "@media (prefers-color-scheme: dark) {", "  :root:not([data-theme=\"light\"]) {" + css_block(out["dark"][1], "    ") + "\n  }", "}", ""]
open(T + "alias.css", "w").write("\n".join(a))

# resolved values for checks
res = {m: {k: resolve(k, out[m][0]) for k in out[m][0]} for m in out}
json.dump(res, open("resolved_v2.json", "w"), indent=1)
print("tokens per mode:", len(out["light"][1]))
