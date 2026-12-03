"""Build the browsable token reference page: tokens/reference/token-reference.html.

Each alias, theme and semantic token leads with the token it references; resolved hex/px
values are secondary. The page embeds the real CSS (tokens, theme, alias, semantic), so
every swatch is drawn with var(--token) and the light/dark toggle uses the real themes.

Run from the tokens/ folder after build_reference.py:  python3 scripts/build_reference_page.py
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
TOK = os.path.dirname(HERE)
idx = json.load(open(os.path.join(TOK, "tokens.index.json")))["tokens"]
css = "\n".join(open(os.path.join(TOK, f)).read() for f in ["tokens.css", "theme.css", "alias.css", "semantic.css"])
css = css.replace("</style", "<\\/style")


def ref_name(r):
    return r.strip("{}").replace(".", "-") if isinstance(r, str) and r.startswith("{") else None


def side(s):
    if not s:
        return None
    out = {"v": s["value"] if not isinstance(s["value"], dict) else None}
    r = ref_name(s.get("ref"))
    if r:
        out["r"] = r
    if "alpha" in s:
        out["a"] = round(s["alpha"] * 100)
    return out


rows = []
for e in idx:
    if e["type"] == "typography":
        continue
    usage = re.sub(r"^→ .*?\)\. |^→ [^.]*\. ", "", e["usage"])
    rows.append({"n": e["var"][2:], "l": e["layer"], "t": e["type"], "u": usage,
                 "L": side(e["light"]), "D": side(e["dark"])})

type_rows = [{"n": e["class"][1:], "u": e["usage"], "s": e["light"]["value"],
              "r": {k: ref_name(v) for k, v in e["light"]["ref"].items()}} for e in idx if e["type"] == "typography"]

tpl = open(os.path.join(HERE, "reference_page.template.html")).read()
html = (tpl.replace("/*__TOKENS_CSS__*/", css)
        .replace("__DATA__", json.dumps(rows, separators=(",", ":")).replace("</", "<\\/"))
        .replace("__TYPE__", json.dumps(type_rows, separators=(",", ":")).replace("</", "<\\/")))
os.makedirs(os.path.join(TOK, "reference"), exist_ok=True)
open(os.path.join(TOK, "reference", "token-reference.html"), "w").write(html)
print(f"{len(rows)} tokens + {len(type_rows)} text styles -> reference/token-reference.html ({len(html)//1024} KB)")
