# Action Bar

An Action Bar appears while items are selected in a list, table or grid. It shows how many are selected and the actions that apply to all of them, plus a button to clear the selection.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; sizes and colours are guesses for review) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-07 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Action Bar (run `npm run storybook` in `components/`). [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/ActionBar/ActionBar.tsx` · import `{ ActionBar }` from the package |

> **Where the sizes came from.** One screenshot, no Figma file and no hidden/base set. Every size and colour was inferred and mapped to the nearest existing token, marked *[guess]* below. They are kept as `--ds-action-bar-*` properties at the top of `ActionBar.css` (candidate component tokens) so this component doesn't touch the generated token files yet. Once approved they move to `component.tokens.json` / the alias files.

## 01 Purpose / when to use

Use an Action Bar for **bulk actions on a selection**: once a person ticks one or more rows, it shows the count and the few actions that apply to all of them.

**When to use**
- Lists, tables, inboxes and file grids with multi-select.
- When the actions only make sense with a selection (email, add to list, approve, delete).

**When not to use**
- Actions that don't depend on a selection: use a regular toolbar or Buttons in the page header.
- A single next step after a form: use a Button.
- Confirmation or status after an action: use a Toast / Snackbar.
- More than about 5 actions: keep the most used ones and put the rest behind a "More" action that opens a menu.

## 02 Anatomy

1. **Container**: the inverse surface (dark in light mode, light in dark mode), 40px high, 4px corner radius.
2. **Count**: "{n} selected". A polite live region, so changes are announced.
3. **Actions**: icon-only buttons, in order of importance. The last one is usually **More** (opens a menu).
4. **Divider**: 1px vertical line that separates the actions from Close.
5. **Close**: clears the selection and hides the bar. Escape does the same.
6. **Focus ring** (Focused item only): 2px ring drawn inside the item.

Parts 3 and 5 are the public **Button** (Tertiary Subtle, Compact, Icon only), re-coloured for the inverse surface. Shown on the canvas as the internal **.Action bar item**.

## 03 Properties

Action Bar has no visual variants; it changes only with its content.

| Property | React prop | Values | Default |
|---|---|---|---|
| Count | `count` | number (required) | — |
| Count text | `countLabel` | `(count) => ReactNode` | `` `${count} selected` `` |
| Actions | `actions` | `ActionBarAction[]` (required) | — |
| Close | `onClose` | `() => void` (required; also called by Escape) | — |
| Close label | `closeLabel` | string | `"Clear selection"` |
| Toolbar name | `aria-label` | string | `"Selection actions"` |

`ActionBarAction`: `{ id, label, icon, onClick?, disabled?, opensMenu?, expanded? }`. `label` is required: it is the accessible name and the tooltip (`title`). `opensMenu` adds `aria-haspopup="menu"`; pass `expanded` while its menu is open.

Other `<div>` attributes pass through (`className`, `style`, `id`, `ref`).

```tsx
import { ActionBar } from '@my-ds/components';

{selected.length > 0 && (
  <ActionBar
    count={selected.length}
    actions={[
      { id: 'email', label: 'Email', icon: <MailIcon />, onClick: emailSelected },
      { id: 'add', label: 'Add to list', icon: <PlusIcon />, onClick: addSelected },
      { id: 'approve', label: 'Approve', icon: <CheckIcon />, onClick: approveSelected },
      { id: 'more', label: 'More actions', icon: <MoreIcon />, onClick: openMenu, opensMenu: true, expanded: menuOpen },
    ]}
    onClose={() => setSelected([])}
  />
)}
```

## 04 Behavior & states

| State | What happens | Notes |
|---|---|---|
| Shown | Appears when the selection goes from 0 to 1 or more. | The app decides where (see Placement). Focus doesn't move to it. |
| Count changes | The count text updates and is announced politely. | |
| Item Enabled | Inverse icon colour, transparent background. | |
| Item Hover | 12% tint of the inverse icon colour. *[guess]* | Pointer only. |
| Item Pressed | 20% tint. *[guess]* | |
| Item Focused | 2px ring inside the item in the inverse text colour. *[guess]* | Keyboard only. |
| Item Disabled | Icon at 40% of the inverse icon colour, not focusable, skipped by arrow keys. *[guess]* | |
| Close / Escape | Calls `onClose`; the app clears the selection and removes the bar. | Return focus to the list. |

**Placement.** The bar hugs its content; give it a width (`style={{ width: '100%' }}`) to stretch, and the actions stay at the end. Common placements: above the table, replacing its header; or floating at the bottom centre of the view. [needs input: is there a standard placement and elevation? No shadow tokens exist yet.]

**Motion.** None yet. [needs input: should it slide or fade in, e.g. `motion-duration-moderate` + `motion-easing-standard`, off under reduced motion?]

## 05 Sizing & tokens

### Sizes *[guess: inferred from the screenshot]*

| Part | Value | Token |
|---|---|---|
| Height | 40px | `size-700` |
| Padding start (before count) | 12px | `space-inset-md` |
| Padding end (after Close) | 4px | `space-inset-xs` |
| Min gap count → actions | 24px | `space-inline-xl` |
| Gap between actions, and around the divider | 4px | `space-inline-xs` |
| Action size | 32px square, 18px icon | Button Compact Icon only (`component-button-height-compact`, `-icon-only-icon-size-compact`) |
| Divider | 1px × 24px | `border-width-standard` × `size-400` |
| Corner radius | 4px | `corner-radius-200` |
| Count text | 14/18 Regular | `label-md-regular` |
| Focus ring | 2px, inset | `border-width-thick` |

### Colours

| Part | Token (light → dark resolves) |
|---|---|
| Container | `color-background-surface-inverse` (neutral-tint-900 → neutral-100) |
| Count text | `color-text-inverse` (white → neutral-900) |
| Icons | `color-icon-inverse` |
| Divider | `component-color-border-divider-inverse` (neutral-500) |
| Item hover / pressed | `color-icon-inverse` at 12% / 20% *[guess; candidate tokens `component-color-background-action-bar-item-hover/-pressed`]* |
| Item disabled icon | `color-icon-inverse` at 40% *[guess]* |
| Focus ring | `color-text-inverse` *[guess]* |

The default focus colour (`color-border-focus`, core) is about 2.3:1 on the dark inverse surface, under the 3:1 needed, so the bar uses the inverse text colour instead. [needs input: confirm, or add a `color-border-focus-inverse` token for all inverse surfaces (snackbars, tooltips).]

## 06 Mobile & touch

| Part | Visual size | WCAG 2.5.8 (24px) | iOS 44pt / Android 48dp |
|---|---|---|---|
| Action / Close | 32px | Yes | No |
| Bar | 40px high | — | No |

- On touch-first screens, place the bar at the bottom (thumb reach) and keep to 3 or 4 actions plus Close.
- Hover never shows on touch; Pressed gives the feedback.
- [needs input: a taller touch version (48px bar, 44px actions using `size-800` / Button Standard)?]

## 07 Usage

**Do**
- Show the bar only while something is selected, and hide it when Close is pressed or the selection is cleared.
- Order actions by how often they're used; put rarely used or destructive ones in "More".
- Give every action a short `label` (it's the tooltip and the screen-reader name).
- Keep the count up to date as people select and deselect.

**Don't**
- Don't put actions that don't need a selection in the bar.
- Don't use text buttons or Primary buttons in the bar; it's icon-only by design.
- Don't show more than about 5 actions.
- Don't change its colours per app; it follows the inverse surface tokens.

**Rules**
1. Icon actions always have a label.
2. Close is always present and always last, after the divider.
3. Escape closes the bar.
4. The count reads "{n} selected" (or the localized equivalent).

## Variants

Action Bar has **1 size and no variant properties**. The review page (`components/docs/action-bar.html`) and Storybook show 5 example instances (2 selected, 1 selected, a disabled action, two actions, fixed width) in light and dark. Supporting part **.Action bar item**: the public Button in 3 icons × 5 states = 15 instances on the inverse surface.

## 08 Accessibility

- **Role**: `role="toolbar"` with an `aria-label` (default "Selection actions") and `aria-orientation="horizontal"`.
- **Keyboard**: the toolbar is one Tab stop (roving tab index). Arrow Left/Right move between buttons (wrapping, flipped in RTL), Home/End jump to the first/last, Enter/Space activate, Escape calls `onClose`. Disabled actions are skipped.
- **Names**: each icon button's accessible name is its `label`, rendered visually hidden; `title` shows it as a tooltip. [needs input: replace `title` with the DS Tooltip once it exists.]
- **Count**: `role="status"` (polite live region, `aria-atomic`), so "3 selected" is announced as it changes. The first "1 selected" may not be announced by every screen reader when the bar mounts at the same moment; if that matters, keep the bar mounted (hidden) or announce from the app.
- **Menu action**: `opensMenu` adds `aria-haspopup="menu"` and `aria-expanded`.
- **Focus on close**: the app should move focus back to the list (e.g. the last checkbox) when the bar closes.
- **Contrast**: count text and icons use the inverse pair the token guide lists as passing. The divider is decorative.
- **Forced colours**: the bar gets a `CanvasText` border and divider; buttons keep Button's system borders.
- Icons and the divider are `aria-hidden`.

## 09 Content & localization

- Count: "{n} selected", sentence case, no punctuation. Use `countLabel` with the app's plural rules and number formatting (`Intl.PluralRules`, `toLocaleString`).
- Long counts truncate with an ellipsis rather than pushing the actions out; allow about 30% extra width for translations.
- Action labels: a verb, 1 to 3 words ("Email", "Add to list", "Approve").
- Right-to-left: the layout mirrors automatically (count on the right, Close on the left) and arrow keys follow the reading direction.

## 10 Related components

- **Button**: the actions and Close are Buttons (Tertiary Subtle, Compact, Icon only).
- **Checkbox / Data table**: drive the selection. [not built yet]
- **Menu**: what "More" opens. [not built yet]
- **Toast / Snackbar**: shares the inverse surface; use it for the result of an action. [not built yet]
- **Tooltip**: should replace the native `title`. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-07 | First build in React from one screenshot. Reuses Button; candidate tokens kept in `ActionBar.css`. Close icon added to `src/icons`. |

## Before publishing checklist

- [ ] Sizes and colours confirmed (all guesses today).
- [ ] Focus treatment on inverse surfaces decided.
- [ ] Placement, elevation and enter/exit motion decided.
- [ ] Touch size decided.
- [ ] Candidate `--ds-action-bar-*` values promoted to component tokens.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Checked in light and dark.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
