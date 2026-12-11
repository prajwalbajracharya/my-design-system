"""Build the AI-readable token outputs from the source token JSON.

Outputs:
  tokens/tokens.index.json          flat list of every token: css var, layer, type, light/dark
                                    reference and resolved value, usage. For AI tools and scripts.
  <out>/project/tokens.json         the token file of the "My Design System" reference artifact
                                    (list-shaped, names identical to the CSS variables minus "--").

Run from the tokens/ folder:  python3 scripts/build_reference.py <artifact-out-dir>
Re-run after any change to global, theme, alias or semantic tokens.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TOK = os.path.dirname(HERE)
load = lambda f: json.load(open(os.path.join(TOK, f)))

G, T, AL, AD, S, C = (load(f) for f in [
    "global.tokens.json", "theme.tokens.json", "alias.light.tokens.json",
    "alias.dark.tokens.json", "semantic.tokens.json", "component.tokens.json"])


def flat(node, path=(), out=None, inherited_type=None):
    out = {} if out is None else out
    if isinstance(node, dict):
        t = node.get("$type", inherited_type)
        if "$value" in node:
            out[".".join(path)] = {"value": node["$value"], "type": t,
                                   "desc": node.get("$description", ""), "ext": node.get("$extensions", {})}
            return out
        for k, v in node.items():
            if not k.startswith("$"):
                flat(v, path + (k,), out, t)
    return out


glob, theme, light, dark, sem, comp = (flat(x) for x in (G, T, AL, AD, S, C))
REF = re.compile(r"^\{([^}]+)\}$")
css = lambda p: p.replace(".", "-")


def resolve(v, mode):
    seen = 0
    while isinstance(v, str) and REF.match(v):
        p = REF.match(v).group(1)
        src = (light if mode == "light" else dark)
        tok = (src.get(p) or theme.get(p) or glob.get(p) or sem.get(p) or comp.get(p))
        mix = (tok.get("ext") or {}).get("mix")
        v = mix["resolved"] if mix else tok["value"]
        seen += 1
        assert seen < 20, p
    return v


# ---------- contrast ----------
def lum(h):
    h = h.lstrip("#")[:6]
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


# ---------- usage notes ----------
ROLE = {
    "core": "the main interactive colour: primary actions, links, selection and focus",
    "neutral": "neutral UI",
    "danger": "errors and destructive actions",
    "critical": "highest-severity alerts that are not errors (outages, blocking issues)",
    "success": "success and completion",
    "pending": "warnings, waiting and in-progress states",
    "info": "informational messages",
    "support": "highlights such as new or beta features",
}
FIXED = {
    "color.background.page": "Page background, behind every surface.",
    "color.background.surface.default": "Default container fill: cards, panels, tables, sidebars on light layouts.",
    "color.background.surface.raised": "Raised containers: menus, popovers, dropdowns. Same as surface in light; one step lighter in dark to show elevation.",
    "color.background.surface.overlay": "Top elevation: modals, sheets, drawers.",
    "color.background.surface.inverse": "Inverted container: tooltips, snackbars, coach marks. Put text-inverse and icon-inverse on it.",
    "color.background.transparent": "Fully transparent fill: ghost buttons and rows at rest.",
    "color.background.overlay": "Scrim behind modals and drawers (black at 60%).",
    "color.background.input.default": "Fill of text inputs, selects and text areas.",
    "color.background.input.disabled": "Fill of a disabled input. Text on it: text-disabled.",
    "color.background.disabled": "Fill of disabled buttons and controls. Text on it: text-disabled.",
    "color.background.neutral.strong": "Solid neutral fill: neutral badges, strong secondary buttons. Text on it: text-on-strong.",
    "color.background.neutral.default": "Neutral fill a step above subtle: chips, tags, progress-style tracks.",
    "color.background.neutral.subtle": "Quiet neutral fill: secondary buttons, table headers, code blocks. Text on it: text-default.",
    "color.background.neutral.subtle-hover": "Hover state of background-neutral-subtle.",
    "color.background.neutral.subtle-pressed": "Pressed state of background-neutral-subtle.",
    "color.background.neutral.transparent-hover": "Hover fill for ghost buttons, menu items and table rows (neutral at 6% light, 8% dark).",
    "color.background.neutral.transparent-pressed": "Pressed fill for ghost buttons, menu items and table rows (neutral at 12% light, 16% dark).",
    "color.background.pending.default": "Decorative pending fill only (status dots, bars). Never put text on it: white text is 3.2:1.",
    "color.background.selected.default": "Selected rows, list items, tabs and menu items.",
    "color.background.selected.hover": "Hover on a selected item.",
    "color.background.selected.pressed": "Pressed on a selected item.",
    "color.border.neutral.strong": "Visible neutral border that must meet 3:1: outlined buttons, cards that need a strong edge.",
    "color.border.neutral.strong-hover": "Hover state of border-neutral-strong.",
    "color.border.neutral.subtle": "Dividers and decorative borders on cards and tables. Not for inputs (below 3:1): use border-input-default.",
    "color.border.input.default": "Border of text inputs, selects, text areas (3:1 or better on surfaces).",
    "color.border.input.hover": "Hovered input border.",
    "color.border.disabled": "Border of a disabled control or input.",
    "color.border.focus": "Keyboard focus ring colour for every focusable element. Draw it 2px wide (border-width-thick).",
    "color.border.surface": "Same colour as the surface. Use for cut-out rings, e.g. overlapping avatars.",
    "color.text.default": "Body copy, titles and labels on page, surface, raised, overlay and every *-subtle background.",
    "color.text.subtle": "Secondary text: metadata, helper text, captions, on page, surface-default and surface-raised. In dark mode it is below 4.5:1 on surface-overlay, neutral-subtle and info-subtle: use text-default there.",
    "color.text.placeholder": "Placeholder text inside inputs.",
    "color.text.disabled": "Text of disabled controls. Exempt from contrast rules by WCAG; never use it for readable content.",
    "color.text.inverse": "Text on background-surface-inverse (tooltips, snackbars). Flips with the mode.",
    "color.text.on-strong": "Text on any *-strong background (primary buttons, solid badges). White in both modes.",
    "color.text.link": "Inline links in body copy, on page and surfaces.",
    "color.text.link-hover": "Hovered link.",
    "color.text.core": "Core-coloured text: selected tab labels, text buttons, on page and surfaces.",
    "color.text.core-strong": "Stronger core text, e.g. on background-core-subtle or selected rows.",
    "color.icon.default": "Default icon colour on page and surfaces.",
    "color.icon.subtle": "Secondary icons: decorative, metadata, input adornments.",
    "color.icon.disabled": "Icons of disabled controls.",
    "color.icon.inverse": "Icons on background-surface-inverse. Flips with the mode.",
    "color.icon.on-strong": "Icons on any *-strong background. White in both modes.",
    "color.icon.core": "Core-coloured icons: selected state, icon buttons in the primary colour.",
    "color.icon.core-strong": "Stronger core icon, e.g. on background-core-subtle.",
}


def usage_alias(p, desc):
    if p in FIXED:
        u = FIXED[p]
    else:
        parts = p.split(".")
        kind = parts[1]
        u = None
        if kind in ("background", "border", "text", "icon") and len(parts) >= 3 and parts[2] in ROLE:
            role = parts[2]
            em = parts[3] if len(parts) > 3 else ""
            r = ROLE[role]
            if kind == "background":
                if em == "subtle":
                    u = f"Tinted {role} background for {r}: banners, inline messages, badges. Text on it: text-{role} or text-default."
                elif em == "strong":
                    u = f"Solid {role} fill for {r}. Text and icons on it: text-on-strong, icon-on-strong."
                elif em.startswith("strong-"):
                    u = f"{em.split('-')[1].capitalize()} state of background-{role}-strong."
                elif em.startswith("transparent-"):
                    st = em.split("-")[1]
                    u = f"{st.capitalize()} fill for ghost {role} buttons and rows ({role} at {'8' if st == 'hover' else '16'}%)."
            elif kind == "border":
                u = (f"Border for {r} where it must be seen (3:1): error inputs, outlined {role} elements." if em == "strong"
                     else f"Soft border around {role}-subtle containers (banners, badges). Decorative, not 3:1.")
            elif kind == "text":
                u = f"Text for {r}, on page, surfaces and background-{role}-subtle."
            elif kind == "icon":
                u = f"Icons for {r}, on page, surfaces and background-{role}-subtle."
        elif kind == "background" and parts[2] == "accent":
            n = parts[3]
            u = f"Decorative categorical fill {n} (avatars, tags, illustrations). Pair with text-accent{n}. Never for status."
        elif kind == "text" and parts[2].startswith("accent"):
            n = parts[2][-1]
            u = f"Text on background-accent-{n}. Decorative categories only."
        elif kind == "gradient":
            u = ("AI features only. Stop of the AI gradient: " + "-".join(parts[3:]) +
                 ". Build gradients as linear-gradient(90deg, start, [mid,] end).")
        elif kind == "chart":
            u = f"Data series {parts[2].split('-')[1]} in charts, in this order. Never for UI or status."
        elif parts[0] == "component":
            u = "Component token: " + " ".join(parts[2:]).replace("-", " ") + ". Use only inside that component."
            if "navlink" in p:
                u += " Navlinks assume a dark sidebar (background-surface-inverse family)."
            if p.endswith(("progress-bar-track", "stepper-segment-upcoming", "step-indicator-upcoming")):
                u += " Same light grey in dark mode for now (open question)."
        if u is None:
            u = desc or p
    if desc and desc not in u and p not in FIXED:
        u += " " + desc
    return u


# ---------- build ----------
index = []
colors = []


def add_color(name, lv, dv, usage, layer, lref=None, dref=None, ty="color"):
    # Lead the note with what the token references, so the reference reads before any resolved hex.
    if layer != "global" and isinstance(lv, str) and lv.startswith("{"):
        r = lambda v: v.strip("{}")
        usage = (f"→ {r(lv)}. " if lv == dv else f"→ {r(lv)} (light) · {r(dv)} (dark). ") + usage
    entry = {"name": name, "value": lv if lv == dv else {"light": lv, "dark": dv}, "usage": usage}
    colors.append(entry)


def as_alias(v):
    m = isinstance(v, str) and REF.match(v)
    return "{" + css(m.group(1)) + "}" if m else v.lower()


# 1. alias (semantic) colours, then component colours
for p in light:
    lv, dv = light[p]["value"], dark[p]["value"]
    u = usage_alias(p, light[p]["desc"])
    layer = "component" if p.startswith("component") else "alias"
    lm, dm = (light[p]["ext"] or {}).get("mix"), (dark[p]["ext"] or {}).get("mix")
    if lm:  # a token at reduced opacity: the page can't express alpha on an alias, so it shows the resolved colour
        pct = lambda m: f"{css(REF.match(m['color']).group(1))} at {round(m['alpha'] * 100)}%"
        u = (f"→ {pct(lm)}. " if pct(dm) == pct(lm) else f"→ {pct(lm)} (light) · {pct(dm)} (dark). ") + u
        add_color(css(p), lm["resolved"].lower(), dm["resolved"].lower(), u, layer)
    else:
        add_color(css(p), as_alias(lv), as_alias(dv), u, layer)
    ent = lambda v, m, mode: {"ref": v, "alpha": m["alpha"], "value": m["resolved"]} if m else {"ref": v, "value": resolve(v, mode)}
    index.append({"var": "--" + css(p), "layer": layer, "type": "color",
                  "light": ent(lv, lm, "light"), "dark": ent(dv, dm, "dark"), "usage": u})

# 2. theme roles
for p, t in theme.items():
    role, step = p.split(".")[1], p.split(".")[2]
    rdesc = T["color"][role].get("$description", "")
    u = (f"Theme role {role}, step {step}. {rdesc} Don't use in components: reference it through "
         f"color-background-*, color-text-*, color-border-* or color-icon-* aliases.")
    add_color(css(p), as_alias(t["value"]), as_alias(t["value"]), u, "theme")
    index.append({"var": "--" + css(p), "layer": "theme", "type": "color",
                  "light": {"ref": t["value"], "value": resolve(t["value"], "light")}, "dark": None, "usage": u})

# 3. global palettes
for p, t in glob.items():
    if t["type"] != "color":
        continue
    fam = p.split(".")[1]
    if fam == "base":
        u = "Pure " + p.split(".")[2] + ". Raw value: use text-on-strong, background-surface-default or the overlay alias instead."
    elif fam == "ai-gradient":
        u = "Fixed AI-gradient colour. Only the color-gradient-ai-* aliases may use it."
    else:
        u = f"Raw {fam} palette step. Never use in UI. Theme roles, accents and charts reference it."
    add_color(css(p), t["value"].lower(), t["value"].lower(), u, "global")
    index.append({"var": "--" + css(p), "layer": "global", "type": "color",
                  "light": {"ref": None, "value": t["value"]}, "dark": None, "usage": u})


# dimension families
def px(p):
    return resolve(glob[p]["value"], "light")


def fam(prefix, usage_fn, layer="global", src=None):
    src = src or glob
    out = []
    for p, t in src.items():
        if p.startswith(prefix + "."):
            v = resolve(t["value"], "light")
            if isinstance(v, (int, float)) and prefix == "letter-spacing":
                v = f"{v}em"
            u = usage_fn(p, t)
            out.append({"name": css(p), "value": str(v), "usage": u})
            index.append({"var": "--" + css(p), "layer": layer, "type": t["type"] or "dimension",
                          "light": {"ref": t["value"] if isinstance(t["value"], str) and REF.match(t["value"]) else None,
                                    "value": v}, "dark": None, "usage": u})
    return out


SEM_SPACE = {
    "inset": "Padding inside a component, all sides",
    "stack": "Vertical gap between stacked elements",
    "inline": "Horizontal gap between elements in a row",
}


def sem_space_use(p, t):
    g, k = p.split(".")[1], p.split(".")[2]
    if g == "layout":
        return t["desc"] + ". Page level."
    return f"{SEM_SPACE[g]}, size {k}. Prefer this over global space-*."


spacing = (fam("space.inset", sem_space_use, "semantic", sem) + fam("space.stack", sem_space_use, "semantic", sem) +
           fam("space.inline", sem_space_use, "semantic", sem) + fam("space.layout", sem_space_use, "semantic", sem) +
           fam("space", lambda p, t: "Global spacing step (multiple of 16px). Use only when no space-inset/stack/inline/layout token fits. Gaps and padding only, never widths or heights."))
# keep only true global space steps for the second call (it also matched nothing semantic because src=glob)

size = fam("size", lambda p, t: "Fixed widths and heights: control heights, avatars, thumbnails. Never padding or gaps (use space-*).")
icon = fam("icon-size", lambda p, t: {"100": "Tiny inline icons", "200": "Icons in small controls and dense lists",
                                       "300": "Default icon size in buttons, inputs, nav", "400": "Feature and empty-state icons",
                                       "500": "Large illustrative icons"}[p.split('.')[1]] + ".")
dot = fam("dot-size", lambda p, t: "Status dots, notification dots, stepper dots.")
radius = fam("corner-radius", lambda p, t: {
    "none": "Square corners: tables, full-bleed areas.", "100": "Tiny elements: checkboxes, tags inside dense rows.",
    "200": "Controls: buttons, inputs, selects, badges.", "300": "Small containers: menus, tooltips, toasts.",
    "400": "Cards, dialogs, panels.", "rounded": "Pills and circles: avatars, toggles, pill badges (9999px)."}[p.split('.')[1]])
bw = fam("border-width", lambda p, t: {"none": "No border.", "standard": "Default border for inputs, cards, dividers.",
                                        "thick": "Focus rings and selected states."}[p.split('.')[1]])
fsize = fam("font-size", lambda p, t: "Font-size step. App-overridable value, fixed name. Use a type-* text style instead of setting this directly.")
lh = fam("line-height", lambda p, t: "Line-height step. App-overridable. Use a type-* text style instead of setting this directly.")
fw = fam("font-weight", lambda p, t: {"regular": "Body text (400).", "medium": "Labels and eyebrow (500).",
                                       "bold": "Strong styles, titles, display strong (600). The heaviest weight in the system."}[p.split('.')[1]])
ls = fam("letter-spacing", lambda p, t: {"none": "Default tracking for all styles.", "loosened": "Eyebrow only (0.65% of font size)."}[p.split('.')[1]])
cmp = fam("component", lambda p, t: "Component token: " + p.split(".", 1)[1].replace(".", " ").replace("-", " ") + ". Use only inside that component.", "component", comp)

# type styles
GROUPS = {"label": "Label", "text": "Text", "titling": "Titling", "display": "Display"}
SAMPLES = {"label": "Save changes", "text": "Your changes are saved automatically every few seconds.",
           "titling": "Project settings", "display": "1,284"}
groups = []
for g, gname in GROUPS.items():
    styles = []
    for p, t in sem.items():
        if not p.startswith(f"text-style.{g}."):
            continue
        v = t["value"]
        r = {k: resolve(x, "light") for k, x in v.items()}
        name = "type-" + css(p.split(".", 1)[1])
        st = {"name": name, "fontSize": r["fontSize"], "lineHeight": r["lineHeight"], "fontWeight": int(r["fontWeight"]),
              "letterSpacing": f"{r['letterSpacing']}em" if r["letterSpacing"] else "0em",
              "sample": "Eyebrow label" if p.endswith("eyebrow") else ("1,284" if g == "display" else SAMPLES[g]),
              "usage": re.split(r" (?:Line height|Figma)", t["desc"] or gname)[0] + f" Class .{name}, or font: var(--{css(p)}-font)." +
                       (" Small caps." if t["ext"].get("fontVariantCaps") else "")}
        styles.append(st)
        index.append({"var": f"--{css(p)}-font", "layer": "semantic", "type": "typography", "class": "." + name,
                      "light": {"ref": v, "value": r}, "dark": None, "usage": st["usage"]})
    groups.append({"name": gname, "family": "family-primary", "styles": styles})

tokens = {
    "name": "My Design System", "version": 1,
    "color": {"themes": [{"id": "light", "name": "Light"}, {"id": "dark", "name": "Dark"}], "tokens": colors},
    "type": {"fonts": [], "families": {"family-primary": "Roboto, system-ui, -apple-system, \"Segoe UI\", sans-serif"},
             "note": "One swappable family (font-family-primary, default Roboto). Three weights only: 400, 500, 600.",
             "groups": groups},
    "spacing": {"note": "Semantic spacing first (inset, stack, inline, layout), then the global steps they reference.", "tokens": spacing},
    "radius": {"note": "Controls 200 (4px), cards and dialogs 400 (8px), pills rounded.", "tokens": radius},
    "size": {"note": "Widths and heights. Never padding or gaps.", "tokens": size},
    "iconSize": {"tokens": icon},
    "dotSize": {"tokens": dot},
    "borderWidth": {"tokens": bw},
    "fontSize": {"note": "App-overridable values. Prefer type-* styles.", "tokens": fsize},
    "lineHeight": {"note": "App-overridable values. Prefer type-* styles.", "tokens": lh},
    "fontWeight": {"tokens": fw},
    "letterSpacing": {"tokens": ls},
    "component": {"note": "Component-tier sizes.", "tokens": cmp},
}

# sanity: unique names, caps
names = [t["name"] for f, v in tokens.items() if isinstance(v, dict) and "tokens" in v for t in v["tokens"]]
dupes = {n for n in names if names.count(n) > 1}
assert not dupes, dupes
for f, v in tokens.items():
    if isinstance(v, dict) and "tokens" in v and f != "color":
        assert len(v["tokens"]) <= 150, (f, len(v["tokens"]))  # was 60; component tier grows with each component
assert len(colors) <= 600, len(colors)

# contrast report: text tokens on the surfaces they claim
surf = ["color.background.page", "color.background.surface.default", "color.background.surface.raised"]
fails = []
for mode in ("light", "dark"):
    for p in light:
        if p.startswith(("color.text.", "color.icon.")) and not p.endswith(("disabled", "inverse", "on-strong")) and "accent" not in p:
            need = 4.5 if ".text." in p else 3
            for s in surf:
                r_ = ratio(resolve((light if mode == "light" else dark)[p]["value"], mode),
                           resolve((light if mode == "light" else dark)[s]["value"], mode))
                if r_ < need:
                    fails.append((mode, p, s, round(r_, 2)))
    for role in ["core", "danger", "info", "support", "critical", "success", "pending", "neutral"]:
        p = f"color.background.{role}.strong"
        src = light if mode == "light" else dark
        r_ = ratio("#FFFFFF", resolve(src[p]["value"], mode))
        if r_ < 4.5:
            fails.append((mode, "text-on-strong", p, round(r_, 2)))

out = sys.argv[1] if len(sys.argv) > 1 else None
json.dump({"$description": "Every token as a flat list, generated by scripts/build_reference.py. 'var' is the CSS custom property. "
                           "'layer' is global < theme < alias/semantic < component: use the highest layer that fits. "
                           "'dark' is null when the value is the same in both modes.",
           "loadOrder": ["tokens.css", "theme.css", "alias.css", "semantic.css"],
           "darkMode": "data-theme=\"dark\" on <html>, or the OS setting unless data-theme=\"light\"",
           "tokens": index}, open(os.path.join(TOK, "tokens.index.json"), "w"), indent=1)
if out:
    os.makedirs(os.path.join(out, "project"), exist_ok=True)
    json.dump(tokens, open(os.path.join(out, "project", "tokens.json"), "w"), indent=1)
print(f"{len(index)} tokens indexed; {len(colors)} colours; contrast failures: {len(fails)}")
for f in fails:
    print("  ", f)
