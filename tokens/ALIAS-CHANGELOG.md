# Alias change log (27 Nov 2026)

This log covers every change from your Figma aliases to the code version. Your exact Figma version is saved in `figma-original/`.

## New structure

| File | What it holds |
|---|---|
| `global.tokens.json` / `tokens.css` | Raw palettes and scales. `base/core` moved out (see theme). New: `color.ai-gradient.*` |
| **`theme.tokens.json` / `theme.css`** | **New.** Role ramps: `core`, `neutral`, `neutral-tint`, `danger`, `critical`, `success`, `pending`, `info`, `support`, `ai`. Each one maps all 11 steps of a palette. **This is the only file an app changes to re-theme.** |
| `alias.light/dark.tokens.json` / `alias.css` | Semantic colours, component colours and chart colours. They reference theme roles, never palettes directly. The exceptions are accents, charts and the AI gradient, which are fixed hues on purpose. |
| `component.tokens.json` | The component sizes, unchanged. |

Load the CSS in this order: `tokens.css`, `theme.css`, `alias.css`.

**Naming pattern:** `color.{property}.{role}.{emphasis}` for background and border, where emphasis is `subtle`, `default`, `strong` or `transparent`, with an optional `-hover` or `-pressed` suffix. Text and icon use flat names: `color.text.danger`, `color.icon.subtle`.

## Renames (old to new)

`bg` = `color.background`.

| Old | New | Note |
|---|---|---|
| bg/surface, bg/base | `bg.surface.default` | They were identical in both modes, so they're merged into one token |
| bg/surface-inverse | `bg.surface.inverse` | **Value fix:** dark is now grey/100 (it was the same as surface) |
| bg/{role}-prominent | `bg.{role}.strong` | applies to every role |
| bg/{role}-prominent-hover / -pressed | `bg.{role}.strong-hover` / `-pressed` | |
| bg/core-prominent-pressed | `bg.core.strong-pressed` | **Value:** blue/900 changed to core.800, to match the 700/800 pattern |
| bg/{role}-transparent-hover / -pressed | `bg.{role}.transparent-hover` / `-pressed` | **Now actually transparent** (role colour at 6–20% opacity) |
| bg/neutral-prominent / -default / -subtle | `bg.neutral.strong` / `default` / `subtle` | **Value:** dark strong is grey/600 instead of 500 (white text was 4.2:1) |
| bg/neutral-subtle-hover / -pressed | `bg.neutral.subtle-hover` / `-pressed` | |
| bg/input-disabled | `bg.input.disabled` | |
| bg/positive-* | `bg.info.*` | renamed from positive to info |
| bg/positive-prominent | `bg.info.strong` | **Value:** skyblue/500 changed to 700 (white text was 3.0:1) |
| bg/support-prominent, critical-, success-, pending- | `bg.{role}.strong` | **Value:** light changed from 500 to 600, to match danger and fix contrast |
| bg/pending-vivid | `bg.pending.default` | Decorative only, no text on it |
| bg/selected, -hover, -pressed | `bg.selected.default` / `hover` / `pressed` | |
| bg/accent1–6 | `bg.accent.1`–`6` | |
| opacity/overlay (#0D1019 at 60%) | `bg.overlay` | **Value:** black at 60%, so it's generic and from a palette |
| border/{role}-prominent / -subtle | `border.{role}.strong` / `subtle` | |
| border/neutral-hover | `border.neutral.strong-hover` | |
| border/inverse | `border.surface` | It always matched the surface (a cut-out ring) |
| border/focus-ring | `border.focus` | |
| text/inverse (white in both modes) | `text.on-strong` | Use on any `.strong` background |
| text/core-prominent | `text.core-strong` | **Value:** dark blue/400 changed to core.200 (it was 4.1:1) |
| text/positive | `text.info` | |
| icon/inverse (white in both modes) | `icon.on-strong` | |
| icon/neutral-prominent, icon/neutral-subtle | `icon.subtle` | Merged. **Value:** light is grey/500 (grey/400 was 2.5:1) |
| icon/core-prominent | `icon.core-strong` | **Value:** dark blue/400 changed to core.200 |
| icon/pending-prominent | `icon.pending` | |
| icon/pending-vivid | removed | Failed 3:1. Use `icon.pending`, or `bg.pending.default` for dots |
| icon/positive | `icon.info` | |
| gradient/background/ai-prominent-* | `gradient.ai.background-strong-*` | Points to the new `ai-gradient` palette |
| gradient/background/ai-subtle-* | `gradient.ai.background-subtle-*` | **Value:** dark now uses blue/1000 and purple/1000 (it was near-white) |
| gradient/border/ai-subtle-* | `gradient.ai.border-subtle-*` | |
| chart-blue … chart-skyblue | `color.chart.categorical-1`–`6` | Named by order, not hue |
| chart-maroon | `color.chart.categorical-3` | **Temporary:** rose/600 and rose/300, because the deprecated maroon palette isn't in the globals |
| component/…/loading-bubble-inverse | `loading-bubble-on-strong` | Same reasoning as text.on-strong |
| component/…/control-selected-disabled (#0058DB at 30%) | same name | Now core.500 at 30%, so it follows the theme |

## New tokens

- `bg.surface.raised` and `bg.surface.overlay`: dark-mode elevation (slate/800 and slate/700).
- `bg.input.default`, `border.input.default` (grey/500, 3:1 or better) and `border.input.hover`.
- `text.placeholder`.
- `text.inverse` and `icon.inverse`: these now flip with the mode and go on `bg.surface.inverse`.

## Unchanged values

Everything not listed above keeps its Figma value. Component colours keep their names. Only their references changed (blue to core, grey to neutral, and so on), so they follow the theme.

## Checks

- **0 contrast failures.** Text is 4.5:1 or better and icons and borders 3:1 or better, on the page, surface and raised surface, in both modes.
- White text on every `.strong` background is 4.5:1 or better.
- All 511 CSS variables resolve, and both themes render in a browser.

## Round 2 (27 Nov 2026, PJ's answers)

- `chart.categorical-3` stays **rose** (600 / 300). The deprecated maroon palette is not used.
- The navlink tokens stay as they are (dark sidebar).
- `component.color.background.progress-bar-fill` and `stepper-segment-fill`: skyblue/700 changed to **core.500**, so progress now follows the theme.
- **New: `semantic.tokens.json` / `semantic.css`.** These hold typography styles and semantic spacing. They don't depend on light or dark mode, and they only reference global tokens. Load order is now `tokens.css`, `theme.css`, `alias.css`, `semantic.css`.

### Typography styles (`text-style.*`): matches the Figma text styles

**Line-height scale fix (globals):** two steps were added and the top of the scale was renumbered so it stays in order. `lead-07` = **32** (new), `lead-08` = **42** (this was `lead-07`), and `lead-09` = **48** (new). In Figma, anything bound to the old `lead-07` (42) must move to `lead-08`.

| Style | Figma | Code | Weight* | Changed? |
|---|---|---|---|---|
| label/lg, lg-strong | 16/20 | 16/20 | medium / bold | |
| label/md, md-strong | 14/18 | 14/18 | medium / bold | |
| label/sm, sm-strong | 12/16 | 12/16 | medium / bold | |
| text/lg, lg-strong | 16/24 | 16/24 | regular / bold | |
| text/md, md-strong | 14/22 | 14/22 | regular / bold | default body text |
| text/sm, sm-strong | 12/18 | 12/18 | regular / bold | |
| titling/title-lg | 26/28 | **26/32** | bold | line height 28 → 32 (1.08 → 1.23) |
| titling/title-sm | 20/22 | **20/24** | bold | line height 22 → 24 (1.1 → 1.2) |
| titling/eyebrow | 14/14 | **14/16** | medium, small caps, loosened | line height 14 → 16 |
| display/sm-strong, sm-subtle | 28/28 | **28/32** | bold / regular | line height 28 → 32 |
| display/lg-strong, lg-subtle | 42/42 | **42/48** | bold / regular | line height 42 → 48 |

*Weights (final, using my judgement as PJ asked): three standard weights, regular 400, medium 500 and bold 600. thin, semi-bold and heavy were deleted. Body text is regular. Labels and the eyebrow are medium, so they read as UI. Every Strong style, both titles and Display Strong are bold. Both Display Subtle styles are regular. Eyebrow uses small caps.

In CSS, use the class `.type-text-md`, `.type-titling-title-lg` and so on, which is the Figma path joined with dashes. Or use `font: var(--text-style-text-md-font); letter-spacing: var(--text-style-text-md-letter-spacing);`. The eyebrow class also sets small caps.

Font sizes not used by any style: 500 (24), 800 (30) and 900 (36).

### Semantic spacing (`space.*`)

| Group | Meaning | 2xs | xs | sm | md | lg | xl | 2xl |
|---|---|---|---|---|---|---|---|---|
| `space.inset` | Padding inside a component | 2 | 4 | 8 | 12 | 16 | 24 | 32 |
| `space.stack` | Vertical gap | 2 | 4 | 8 | 16 | 24 | 32 | 48 |
| `space.inline` | Horizontal gap | 2 | 4 | 8 | 12 | 16 | 24 | – |
| `space.layout` | Page level | gutter-compact 16, gutter 24, section 48, section-lg 64 | | | | | | |

## Round 4 (30 Nov 2026): no raw values in aliases

- `bg.transparent` was the raw `#FFFFFF00`. It's now `base.white` at 0%.
- The 10 translucent tokens kept a computed hex in `$value`. `$value` is now the token reference, and the opacity sits in `$extensions.mix.alpha` and `$extensions["studio.tokens"].modify` (the Tokens Studio form, so Figma applies it). CSS was already `color-mix(var(--…))` and is unchanged apart from `transparent`.
- No resolved colour changed in either mode. Every alias now references a theme role or a global token.
