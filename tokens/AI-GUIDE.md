# AI guide: building with this design system

Read this before writing any UI with these tokens. It tells you which token to use, how they're named, and how to theme. Component docs will be added below the token rules as components are built.

## Files

| File | Read it for |
|---|---|
| `tokens.index.json` | **Start here when you need a value.** Every token (552) as a flat list: CSS variable, layer, light and dark value, and a usage note. |
| `tokens.css`, `theme.css`, `alias.css`, `semantic.css` | The CSS to load, in that order. Generated: never edit by hand. |
| `global.tokens.json` | Raw palettes and scales (W3C design-token format). |
| `theme.tokens.json` | Role ramps. **The only file to edit to re-theme an app.** |
| `alias.light.tokens.json`, `alias.dark.tokens.json` | Colour aliases per mode. |
| `semantic.tokens.json` | Text styles and semantic spacing. |
| `component.tokens.json` | Component-tier sizes. |
| `scripts/` | Build scripts. After changing a JSON file run `build_global.py`, `build_alias.py`, `build_semantic.py`, then `build_reference.py` to refresh the index. |
| `figma-original/` | History only. Don't use. |

The same rules and every token, with swatches and live type samples, are in the **My Design System** reference page.

A generic, brand-agnostic product design system. It carries no logo and no brand colours: an app gets its identity by pointing the theme roles at a palette and choosing a font. Every value lives in a token. Build with the tokens by name, never with the values they hold today.

## Rules for anyone building with this system

1. **Never hardcode a value.** No hex, rgb, px or font-weight literal in component or page CSS. Write `var(--color-text-default)`, `var(--space-inset-md)`, `var(--corner-radius-200)`.
2. **Use the highest layer that fits.** Component token, then alias or semantic token, then (only if nothing fits) a global step. Theme roles and palettes are never used directly in UI.
3. **If no token fits, stop and propose one.** Name it in the patterns below, say which existing token it should reference, and ask. Don't invent a one-off value.
4. **Both modes, always.** Every colour token has a light and a dark value. Never branch on the mode yourself; set `data-theme` on `<html>` and the tokens switch.
5. **Three weights only:** `font-weight-regular` (400), `font-weight-medium` (500), `font-weight-bold` (600). Never 300, 700 or 800.
6. **No brand or logo colours, no extra palettes.** Status means status: never use `danger` for decoration or `accent` for status.

## The token layers

| Layer | CSS variables | Use it for |
|---|---|---|
| Global | `--color-blue-500`, `--space-1`, `--size-400`, `--font-size-200` | Raw palettes and scales. Referenced by the layers above. Don't use palettes in UI. |
| Theme | `--color-core-*`, `--color-neutral-*`, `--color-danger-*` … | Role ramps (11 steps each). Re-theming happens here. Don't use in UI. |
| Alias (colour) | `--color-background-*`, `--color-border-*`, `--color-text-*`, `--color-icon-*` | Every colour in a page or component. Has light and dark values. |
| Semantic | `--space-inset-*`, `--space-stack-*`, `--space-inline-*`, `--space-layout-*`, `.type-*` text styles | Spacing intent and typography. |
| Component | `--component-color-*`, `--component-*` | Values that belong to one component. Use only inside it. |

Load the stylesheets in this order: `tokens.css`, `theme.css`, `alias.css`, `semantic.css`. Light is the default. Dark applies with `<html data-theme="dark">`, or from the OS setting unless `data-theme="light"` is set.

## Colour

**Roles.** `core` is the main interactive colour (primary buttons, links, selection, focus). `neutral` is text, icons, borders and quiet fills. `neutral-tint` is the secondary neutral used for dark surfaces and the dark sidebar. Status roles: `danger` (errors, destructive actions), `critical` (severe alerts that are not errors), `success`, `pending` (warnings, waiting), `info`, `support` (new or beta). `ai` is for AI features only.

**Naming.** Backgrounds and borders follow `color-{background|border}-{role}-{emphasis}[-hover|-pressed]`, where emphasis is `subtle`, `default`, `strong` or `transparent`. Text and icons are flat: `color-text-danger`, `color-icon-subtle`.

**Surfaces.** `color-background-page` sits behind everything. Containers use `color-background-surface-default`; menus and popovers `-surface-raised`; modals and sheets `-surface-overlay`. In dark mode these step lighter to show elevation, so use the right one even though they look the same in light. `color-background-overlay` is the scrim behind a modal. Tooltips and snackbars use `-surface-inverse` with `color-text-inverse` and `color-icon-inverse`.

**Pairs that always pass contrast** (4.5:1 for text, 3:1 for icons and borders, in both modes):
- `color-text-default` on page, every surface, and every `*-subtle` background.
- `color-text-subtle` on page, `surface-default` and `surface-raised`. In dark mode it drops below 4.5:1 on `surface-overlay`, `neutral-subtle` and `info-subtle`, so use `color-text-default` there.
- `color-text-on-strong` and `color-icon-on-strong` on every `*-strong` background.
- `color-text-{role}` on page, surfaces and `color-background-{role}-subtle`.
- `color-text-inverse` on `color-background-surface-inverse`.

**States.** A filled control uses `-strong`, then `-strong-hover`, then `-strong-pressed`. A ghost control rests on `color-background-transparent` and uses `-transparent-hover` and `-transparent-pressed`. Selected rows and tabs use `color-background-selected-{default|hover|pressed}`. Disabled controls use `color-background-disabled`, `color-border-disabled` and `color-text-disabled`.

**Borders.** Inputs use `color-border-input-default` and `-hover` (3:1). Dividers and card edges use `color-border-neutral-subtle` or `component-color-border-divider` (decorative, below 3:1). Keyboard focus is `color-border-focus` at `border-width-thick` (2px) on every focusable element.

**Fixed hues.** `color-background-accent-1…6` with `color-text-accent1…6` are decorative categories (avatars, tags). `color-chart-categorical-1…6` are chart series, used in order. `color-gradient-ai-*` builds the AI gradient and is for AI features only. These don't follow the theme on purpose.

**No raw values.** Every alias references a theme role or a global token, never a hex code. Translucent tokens (`*-transparent-*`, `color-background-overlay`, the `*-disabled` selected controls, the toast overlay) are a token at an opacity. In CSS that is `color-mix(in srgb, var(--color-core-500) 8%, transparent)`. In the JSON, `$value` is the reference and the opacity sits in `$extensions` (`mix.alpha`, plus the Tokens Studio `studio.tokens.modify` form for Figma). New aliases follow the same rule.

**Sidebar.** Navlink tokens (`component-color-*-navlink-*`) assume a dark sidebar built on `neutral-tint`.

## Typography

Set every piece of text with a `.type-*` class, or with `font: var(--text-style-<name>-font); letter-spacing: var(--text-style-<name>-letter-spacing)`. Never set font-size, line-height and weight separately.

- **Text** (`type-text-lg|md|sm`, each with `-strong`): reading text. `type-text-md` is the default body text.
- **Label** (`type-label-lg|md|sm`, each with `-strong` and `-regular`): UI text on inputs, tabs, badges. `type-label-md` is the default label. Buttons use the `-regular` (400) variants.
- **Titling**: `type-titling-title-lg` for page and section titles, `type-titling-title-sm` for card and dialog titles, `type-titling-eyebrow` (small caps) above a title.
- **Display** (`type-display-sm|lg`, `-strong` or `-subtle`): hero text and key numbers.

The family is `--font-family-primary` (default Roboto). An app may override the family and the values of `--font-size-*`, `--line-height-*`, `--font-weight-*` and `--letter-spacing-*` in its own `:root`. The names never change.

## Spacing and size

- `space-inset-{2xs…2xl}`: padding inside a component.
- `space-stack-{2xs…2xl}`: vertical gap between stacked elements.
- `space-inline-{2xs…xl}`: horizontal gap in a row.
- `space-layout-{gutter-compact|gutter|section|section-lg}`: page padding and section gaps.
- Global `space-*` only when no semantic step fits. `space` is for gaps and padding; `size-*` is for widths and heights (control heights, avatars). Never swap them, even where the pixel values match.
- Icons use `icon-size-*` (300 = 24px is the default in controls). Dots use `dot-size-*`.

## Shape

`corner-radius-200` (4px) for controls such as buttons, inputs and badges. `corner-radius-300` (6px) for menus, tooltips and toasts. `corner-radius-400` (8px) for cards, dialogs and panels. `corner-radius-rounded` for pills, avatars and toggles. Borders are `border-width-standard` (1px); focus and selected states use `border-width-thick` (2px).

## Motion

`motion-duration-{fast|moderate|slow|loop}` (100/200/400/1200ms) and `motion-easing-{standard|linear|in-out}`. Animate only with these, and wrap every animation in `@media (prefers-reduced-motion: no-preference)` so the resting frame shows otherwise.

## Not defined yet

There are no tokens yet for shadows, opacity, z-index, breakpoints or control heights. Don't add shadows with made-up values. Separate elevation with the surface tokens and borders, and propose a token when a component truly needs one.

## Re-theming an app

Edit only `theme.tokens.json`: point a role (for example `core`) at another palette, then rebuild the CSS. Every alias, component and chart that references the role follows. To change the font, override `--font-family-primary` and, if the new font needs it, the font-weight values.

## Building components

Components are the next phase. Each one is built from the tokens only and documented the same way, so people and AI tools can rely on it.

### Before you build

1. List every colour, space, size, radius and text style the component needs, and find the token for each. Use `color-*` aliases, `space-inset/stack/inline-*`, `size-*`, `corner-radius-*` and `.type-*` styles.
2. If a value exists only for this component, add a component token instead of a literal: `component-color-{background|border|text}-{component}[-{part}][-{state}]` for colours, `component-{component}-{property}` or `component-size-{component}-{part}` for dimensions. It must reference an existing alias or global token.
3. If no token fits at all, stop and propose one (name, reference, why). Don't ship a hardcoded value.

### Every component must

- Work in light and dark without any mode-specific code.
- Have hover, pressed, focus-visible and disabled states where it is interactive, using the state tokens (`-hover`, `-pressed`, `color-border-focus` at `border-width-thick`, the `*-disabled` tokens).
- Meet contrast: text 4.5:1, icons and borders 3:1. Use the pairs listed in the README.
- Use only the three weights, through the `.type-*` styles.
- Contain no brand colours and no fixed font names.

### How each component is documented

Each component gets a folder `components/<Name>/` with:

- `README.md`: one-sentence summary first. Then **When to use**, **When not to use**, **Anatomy** (its parts), **Variants and sizes**, **States**, **Tokens used** (a table of part, property, token), **Accessibility** (role, keyboard, labels) and **Do / Don't**.
- `preview.html`: a live preview showing the main variants and states.

Write the Tokens used table from the real CSS, so it always matches what the component does.

## Built components

Code lives in `/mnt/project-files/components/` (React + TypeScript + Storybook). Import components from `src/index.ts`; never import from `src/internal/`.

| Component | Doc | Notes |
|---|---|---|
| Button | `components/src/components/Button/README.md` | `variant` primary · secondary-prominent · secondary-subtle · tertiary-prominent · tertiary-subtle; `size` standard · compact · ultra-compact; `icon` + `iconLayout` none · start · end · only (label still required); `loading`, `disabled`. One Primary per view. Labels Regular, animated loader (v0.2.0). |

`data-theme="light|dark"` now works on any element, not only `<html>`, to scope a subtree (used for side-by-side previews).
