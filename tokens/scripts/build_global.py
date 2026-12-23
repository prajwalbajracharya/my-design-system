import json, os, re

OUT = os.environ.get("TOKENS_OUT", "/mnt/project-files/tokens/")
os.makedirs(OUT, exist_ok=True)

# ---- Source data, transcribed from Figma screenshots ----
dims = {
    "space": [("0",0),("0-125",2),("0-25",4),("0-5",8),("0-75",12),("1",16),("1-25",20),("1-5",24),("2",32),("2-5",40),("3",48),("4",64)],
    "size": [("50",4),("100",8),("150",12),("200",16),("300",20),("400",24),("500",28),("550",32),("600",36),("700",40),("750",44),("800",48),("850",56),("900",60),("1000",96),("1100",144)],
    "border-width": [("none",0),("standard",1),("thick",2)],
    "corner-radius": [("none",0),("100",2),("200",4),("300",6),("400",8),("rounded",9999)],
    "font-size": [("100",12),("200",14),("300",16),("400",20),("500",24),("550",26),("600",28),("800",30),("900",36),("1000",42)],
    "line-height": [("lead-000",12),("lead-00",14),("lead-01",16),("lead-02",18),("lead-03",20),("lead-04",22),("lead-05",24),("lead-06",28),("lead-07",32),("lead-08",42),("lead-09",48)],
    "icon-size": [("100",12),("200",18),("300",24),("400",32),("500",48)],
    "dot-size": [("50",2),("75",3),("100",4),("200",6),("300",8),("350",9),("400",12)],
}
weights = [("regular",400),("medium",500),("bold",600)]
families = [("primary","Roboto")]

steps = ["50","100","200","300","400","500","600","700","800","900","1000"]
palettes = {
 "blush":   "FFF1F0 FFE5E3 F8D3D1 EAB7B4 DF9B97 D27C77 CA635D B64F49 9A3E38 782A25 511714",
 "brown":   "FFEDE0 F9D5BC E7B795 CF956B B26C3A 98501C 743508 5F2800 4A1F00 391800 2C1300",
 "green":   "F1FFF2 D5F0D7 AEDBB1 7CBE83 47A058 158839 007228 005D1D 004B17 013E14 043914",
 "grey":    "FAFAFA F4F4F4 E6E6E6 CFCFCF A3A3A3 7C7B7C 5D5D5D 444444 2E2E2E 292929 191919",
 "blue":    "F7F9FD E5EFFF C7DDFC 89B9FF 4089F4 0058DB 0049B6 003D98 002E73 00265F 001B42",
 "lavender":"F1EFFE E4E1FF DAD6FF CAC4FF B1A9FD 9085FB 7063F2 5446DE 3021BE 1B0DA1 0C007B",
 "orange":  "FFEEE1 FFCBA2 FFAC6A FA8E39 E17017 C15500 B04D00 974200 7C3600 592700 451E00",
 "purple":  "F7EDFF F0DBFF E4BFFF D194FF C272FE A84FEB 9331DD 7913C6 5C049F 3E006E 2A004B",
 "red":     "FFEFEF FFD8D8 FFBFC0 FA898B F15559 DF382E C8340E AA1600 861001 6B1005 450800",
 "rose":    "FDECF0 FBD8E1 F5B8CA ED8CAB E25C88 D8356A BC2058 99174A 7A103D 590A2F 390621",
 "skyblue": "F5FBFF E6F5FF BBE0FF 8FCBFD 58B1F9 0D9AF0 0084DE 006CC5 0057AC 03488B 193E60",
 "slate":   "F2F7FA E6EFF5 C7D6DE 9FB5C0 7894A2 5B7A89 456372 324D5A 233A45 1A2D36 162830",
 "teal":    "F3FCFC E4F7F6 BCE9E8 90DCDB 63D3D1 03B9B8 008E8D 006E6E 005150 003B3B 003333",
 "yellow":  "FEF8E6 FFF4D6 FFE9AD FFDF74 FFD13A F7BD00 E3AE00 BE9100 8F6D00 684F00 4F3A03",
}
base = [("white","#FFFFFF"),("black","#000000")]

component = {
  "avatar-group": [("overlap-1",-4),("overlap-2",-6)],
  "size": [("stepper-segment-height",6)],
  # Button (2026-12-01). Inferred from screenshots; every value references an existing token.
  "button": [
    ("height-standard","{size.700}"),("height-compact","{size.550}"),("height-ultra-compact","{size.500}"),
    ("padding-inline-standard","{space.inset.lg}"),("padding-inline-compact","{space.inset.md}"),("padding-inline-ultra-compact","{space.inset.sm}"),
    ("gap-standard","{space.inline.sm}"),("gap-compact","{space.inline.sm}"),("gap-ultra-compact","{space.inline.xs}"),
    ("icon-size-standard","{icon-size.200}"),("icon-size-compact","{icon-size.200}"),("icon-size-ultra-compact","{icon-size.100}"),
    ("icon-only-icon-size-standard","{icon-size.300}"),("icon-only-icon-size-compact","{icon-size.200}"),("icon-only-icon-size-ultra-compact","{icon-size.100}"),
    ("focus-ring-offset","{space.0-125}"),
  ],
  # Loading Bubbles (2026-12-11). Measured from PJ's screenshot (2x export). Shared by Button, AI Tag and
  # any future loader. Dots sit in fixed slots as wide as the large dot; the gap equals the small dot.
  "loading-bubbles": [
    ("dot-large-standard","{dot-size.400}"),("dot-medium-standard","{dot-size.300}"),("dot-small-standard","{dot-size.100}"),
    ("dot-large-compact","{dot-size.350}"),("dot-medium-compact","{dot-size.200}"),("dot-small-compact","{dot-size.75}"),
    ("dot-large-ultra-compact","{dot-size.200}"),("dot-medium-ultra-compact","{dot-size.100}"),("dot-small-ultra-compact","{dot-size.50}"),
    ("gap-standard","{dot-size.100}"),("gap-compact","{dot-size.75}"),("gap-ultra-compact","{dot-size.50}"),
    ("duration","{motion.duration.loop}"),("easing","{motion.easing.in-out}"),
  ],
  # Skeleton (2026-12-11). Text bar heights = font sizes SM/MD/LG; line gap 20px [needs input].
  "skeleton": [
    ("radius-rectangle","{corner-radius.200}"),("radius-text","{corner-radius.rounded}"),
    ("text-height-sm","{font-size.100}"),("text-height-md","{font-size.200}"),("text-height-lg","{font-size.300}"),
    ("text-gap","{space.1-25}"),
    ("duration","{motion.duration.loop}"),("easing","{motion.easing.in-out}"),
  ],
  # Inline Alert (2026-12-11). Measured from one screenshot; mapped to existing tokens.
  "inline-alert": [
    ("padding-block","{space.inset.sm}"),("padding-inline","{space.inset.md}"),("padding-inline-stacked","{space.inset.sm}"),
    ("gap","{space.inline.sm}"),("action-gap","{space.inline.lg}"),("stack-gap","{space.stack.sm}"),
    ("icon-size","{size.200}"),("corner-radius","{corner-radius.200}"),
  ],
  # Toast (2026-12-11). max-width 480 measured; no global size is that large.
  "toast": [
    ("max-width",480),
    ("padding-block","{space.inset.lg}"),("padding-inline","{space.inset.md}"),("accent-bar-width","{space.0-25}"),
    ("gap","{space.inline.sm}"),("actions-gap","{space.inline.md}"),("icon-size","{icon-size.300}"),
    ("corner-radius","{corner-radius.200}"),("region-offset","{space.layout.gutter}"),("region-gap","{space.stack.sm}"),
  ],
  # Form fields (2026-12-11): shared by Text Input, Textarea and Search. Measured from PJ's 2x screenshot.
  "field": [
    ("height-standard","{size.700}"),("height-compact","{size.550}"),
    ("padding-inline","{space.inset.md}"),("gap","{space.inline.sm}"),("icon-size","{icon-size.200}"),
    ("corner-radius","{corner-radius.200}"),("border-width","{border-width.standard}"),
    ("focus-halo-width","{space.0-25}"),
    ("label-gap","{space.stack.sm}"),("label-info-gap","{space.inline.xs}"),("info-icon-size","{size.200}"),
    ("helper-gap","{space.stack.sm}"),
  ],
  "search": [
    ("padding-inline","{space.inset.sm}"),("clear-size","{size.300}"),("clear-icon-size","{size.200}"),
    ("submit-width","{size.600}"),("submit-icon-size","{size.200}"),("divider-height","{size.300}"),
  ],
  "textarea": [
    ("min-height",64),("padding-block","{space.inset.sm}"),
  ],
  # Selection controls (2026-12-11): shared by Checkbox, Radio and Toggle. Measured from 2x screenshots.
  "selection-control": [
    ("slot-size","{size.400}"),("gap","{space.inline.sm}"),("halo-size","{size.500}"),
    ("focus-ring-width","{border-width.thick}"),("focus-ring-offset",1),
  ],
  "checkbox": [
    ("box-size","{size.300}"),("border-width","{border-width.standard}"),("corner-radius","{corner-radius.100}"),
    ("icon-size","{size.200}"),("halo-corner-radius","{corner-radius.300}"),
  ],
  "radio": [
    ("size","{size.300}"),("border-width","{border-width.standard}"),("dot-size","{size.150}"),
  ],
  "toggle": [
    ("track-width","{size.600}"),("track-height","{size.300}"),("thumb-size","{size.200}"),("thumb-inset","{space.0-125}"),
    ("duration","{motion.duration.moderate}"),("easing","{motion.easing.standard}"),
  ],
  # Elevation geometry (2026-12-11, Dropdown). Figma effect styles Shadow/Floating and Shadow/Scroll/Bottom.
  # Colours live in alias color.shadow.*. Values are guesses from the screenshot [needs input].
  "elevation": [
    ("floating-offset-y","{space.0-25}"),("floating-blur","{space.1-5}"),
    ("scroll-offset-y","{space.0-125}"),("scroll-blur","{space.0-5}"),
  ],
  # Dropdown panel (2026-12-11). From PJ's spec sheet (anatomy + redlines); refs follow the spec's own token names.
  "dropdown": [
    ("min-width",160),("max-width",320),("max-height",400),
    ("corner-radius","{corner-radius.400}"),("border-width","{border-width.standard}"),
    ("search-padding-block","{space.0-75}"),("search-padding-inline","{space.1}"),
    ("list-padding-block","{space.0-5}"),
    ("item-height","{size.700}"),("item-height-standard","{size.800}"),
    ("item-padding-block","{space.0-5}"),("item-padding-inline","{space.1}"),
    ("item-gap","{space.1}"),("item-control-gap","{space.inline.sm}"),
    ("empty-padding-block","{space.1-5}"),
    ("footer-min-width",284),("footer-padding-block","{space.0-75}"),("footer-padding-inline","{space.1}"),("footer-gap","{space.0-5}"),
  ],
  # Date Picker / Date Range Picker (2026-12-23). Measured from PJ's 2x screenshots (desktop + responsive).
  # A calendar is 7 cells of 44 = 308 wide. presets widths are raw: no global size is that large.
  "date-picker": [
    ("cell-size","{size.750}"),("day-size","{size.700}"),("range-corner-radius","{corner-radius.200}"),
    ("header-height","{size.700}"),("weekday-height","{size.750}"),
    ("panel-padding","{space.1}"),("panel-gap","{space.0-5}"),("panel-corner-radius","{corner-radius.400}"),
    ("title-gap","{space.0-75}"),("entry-gap","{space.0-75}"),("calendar-gap","{space.0-75}"),
    ("presets-width",284),("presets-width-integrated",188),("presets-calendar-gap","{space.1-5}"),
    ("footer-padding","{space.1}"),("footer-gap","{space.0-75}"),
    ("trigger-height","{size.550}"),("trigger-padding-inline","{space.0-5}"),("trigger-gap","{space.0-5}"),
    ("modal-margin","{space.1}"),
  ],
  # Time Picker (2026-12-23). Column width and list height are raw: measured (81 x 286) and rounded to the grid.
  "time-picker": [
    ("column-width",80),("list-height",288),("item-height","{size.600}"),("item-inset","{space.0-5}"),
    ("item-corner-radius","{corner-radius.200}"),("footer-padding","{space.0-5}"),
    ("toggle-width","{size.600}"),("toggle-divider-height","{size.300}"),
  ],
}

def num(v):
    return str(v)

# ---- Build DTCG JSON ----
g = {"$description": "Global (primitive) tokens, transcribed from the Figma 'Global' collection. Semantic aliases should reference these, e.g. {color.blue.500}."}
for grp, items in dims.items():
    g[grp] = {"$type": "dimension"}
    for k, v in items:
        g[grp][k] = {"$value": f"{num(v)}px"}
g["letter-spacing"] = {"$type": "number", "$description": "Multiplier of the font size (em). Figma shows 0.65, meaning 0.65% of font size = 0.0065em (confirmed by PJ).", "$extensions": {"css-unit": "em"}, "none": {"$value": 0}, "loosened": {"$value": 0.0065}}
APP = {"themeable": True}
g["font-family"] = {"$type": "fontFamily", "$description": "App-level default. Each application may override this (redefine --font-family-primary).", "$extensions": APP, **{k: {"$value": v} for k, v in families}}
g["font-weight"] = {"$type": "fontWeight", "$description": "App-level defaults tuned for the default font (variable weights). Each application may override the values; keep the names.", "$extensions": APP, **{k: {"$value": v} for k, v in weights}}
g["font-weight"]["medium"]["$description"] = "Typed as a string (T) in Figma; stored here as a number."
for k in ("font-size", "line-height", "letter-spacing"):
    g[k]["$description"] = (g[k].get("$description", "") + " App-level defaults: each application may override the values; keep the names.").strip()
    g[k].setdefault("$extensions", {}).update(APP)
# keep key order consistent with Figma: font-family/size/weight/letter-spacing/line-height after radius
g["motion"] = {"$description": "Motion. Added 2026-12-01 (PJ approved animated button loader). Always honour prefers-reduced-motion.",
  "duration": {"$type": "duration",
    "fast": {"$value": "100ms", "$description": "Micro feedback: hover, press."},
    "moderate": {"$value": "200ms", "$description": "Small transitions: fades, toggles."},
    "slow": {"$value": "400ms", "$description": "Larger transitions: panels, dialogs."},
    "loop": {"$value": "1200ms", "$description": "One cycle of a looping loader."}},
  "easing": {"$type": "cubicBezier",
    "standard": {"$value": [0.2, 0, 0, 1], "$description": "Default for most transitions."},
    "linear": {"$value": [0, 0, 1, 1], "$description": "Constant speed: loops and progress."},
    "in-out": {"$value": [0.4, 0, 0.2, 1], "$description": "Symmetric: pulsing loaders."}}}
order = ["space","size","border-width","corner-radius","font-family","font-size","font-weight","letter-spacing","line-height","icon-size","dot-size","motion"]
g = {"$description": g["$description"], **{k: g[k] for k in order}}

color = {"$type": "color", "base": {}}
for k, v in base:
    color["base"][k] = {"$value": v}
for p, hexes in palettes.items():
    hs = hexes.split()
    assert len(hs) == 11, p
    color[p] = {s: {"$value": "#" + h} for s, h in zip(steps, hs)}
color["ai-gradient"] = {"$description": "Fixed colours for the AI gradient only. Not for general UI.", **{k: {"$value": v} for k, v in [
    ("blue-100","#DBEEFF"),("blue-200","#BEDCF7"),("blue-500","#0783FF"),("blue-800","#2E5375"),
    ("purple-100","#F7F2FF"),("purple-200","#E0D2F6"),("purple-500","#AD6AFF"),("purple-800","#461B8B"),
    ("pink-500","#FF0091")]}}
g["color"] = color

c = {"$description": "Component-tier tokens shown in the same Figma collection.", "component": {}}
for grp, items in component.items():
    c["component"][grp] = {"$type": "dimension", **{k: {"$value": v if isinstance(v, str) else f"{v}px"} for k, v in items}}

json.dump(g, open(OUT + "global.tokens.json", "w"), indent=2)
json.dump(c, open(OUT + "component.tokens.json", "w"), indent=2)

# ---- Build CSS from the JSON (single source of truth) ----
def flatten(node, path, inherited_type, out):
    t = node.get("$type", inherited_type)
    for k, v in node.items():
        if k.startswith("$"):
            continue
        if isinstance(v, dict) and "$value" in v:
            out.append((path + [k], v["$value"], v.get("$type", t)))
        elif isinstance(v, dict):
            flatten(v, path + [k], t, out)

path_ctx = [None]
def css_val(val, t):
    if isinstance(val, str) and val.startswith("{"):
        return "var(--" + val.strip("{}").replace(".", "-") + ")"
    if t == "number" and path_ctx[0] == "letter-spacing":
        return f"{val}em" if val else "0"
    if t == "cubicBezier":
        return "cubic-bezier(" + ", ".join(str(x) for x in val) + ")"
    if t == "fontFamily":
        return f"'{val}', sans-serif"
    return str(val)

lines = ["/* Generated from global.tokens.json and component.tokens.json. Do not edit by hand. */", ":root {"]
for label, data in (("Global", g), ("Component", c)):
    items = []
    flatten(data, [], None, items)
    lines.append(f"  /* {label} */")
    prev = None
    for path, val, t in items:
        grp = path[0] if path[0] != "color" and path[0] != "component" else "/".join(path[:2])
        if grp != prev:
            note = " (app default: override per application)" if grp in ("font-family", "font-size", "font-weight", "letter-spacing", "line-height") else ""
            lines.append(f"\n  /* {grp}{note} */")
            prev = grp
        path_ctx[0] = path[0]
        if grp != prev and grp in ("font-family", "font-weight"):
            pass
        lines.append(f"  --{'-'.join(path)}: {css_val(val, t)};")
    lines.append("")
lines.append("}")
open(OUT + "tokens.css", "w").write("\n".join(lines) + "\n")
print("ok")
