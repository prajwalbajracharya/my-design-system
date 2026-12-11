# Checkbox

A Checkbox lets a person select any number of options from a list, or turn on one setting that takes effect when they submit.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Final (PJ accepted measured sizes, guesses and dark-mode values, 2026-12-11) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Checkbox; base part in Internal / Selection control base parts. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Checkbox/Checkbox.tsx` · import `{ Checkbox }` from the package |

> **Where the sizes came from.** Two 2x screenshots: the public set (Unselected / Selected / Indeterminate × 5 states, with label and secondary text) and the hidden base set (the bare box). Box, border, halo, focus ring and colours were measured from pixels; every colour matches the screenshot exactly in light mode. Corner radius, icon drawing, gap to text and dark-mode values were guesses; PJ accepted them as final on 2026-12-11.

## 01 Purpose / when to use

**When to use**
- Several independent options a person can pick any of ("Email", "Push", "SMS").
- One opt-in on a form that applies on submit ("I agree to the terms", "Remember me").
- A parent "select all" over a list: it shows **Indeterminate** when some, not all, children are selected.

**When not to use**
- Only one option from a list can be chosen: use **Radio**.
- A setting that applies immediately (no Save button): use **Toggle**.
- Choosing a filter or tag in a compact row: use chips. [not built yet]

## 02 Anatomy

1. **Box** (base part `.CheckboxBox`): 20px square, 1px border, 2px corners.
2. **Check mark / dash**: 16px icon area inside the box, white on the selected fill. Dash = Indeterminate.
3. **Halo**: 28px soft square behind the box on Hover and Pressed, 6px corners.
4. **Focus ring**: 2px ring, 1px gap, on keyboard focus.
5. **Label** ("Checkbox Item"): 14px Regular.
6. **Secondary text** (optional): 12px, subtle colour, under the label.

The box sits in a 24px slot; the first text line is centred on it. Gap from slot to text: 8px (10px from the visible box, as measured).

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Selected: Unselected / Selected | `checked` / `defaultChecked` | boolean | `false` |
| Selected: Indeterminate | `indeterminate` | boolean (wins over `checked` visually) | `false` |
| State: Disabled | `disabled` | boolean | `false` |
| State: Hover, Pressed, Focused | (interaction) | set by the browser | — |
| Checkbox Item | `label` | text / node | — |
| Secondary text | `description` | text / node | — |

All other native `<input>` attributes pass through to the real input (`name`, `value`, `required`, `onChange`, `aria-*`, `ref`); `className` and `style` go on the row. `data-force-state="hover|pressed|focused"` is for docs and stories only.

```tsx
import { Checkbox } from '@my-ds/components';

<Checkbox label="Email" description="Weekly summary" name="channels" value="email" />
<Checkbox label="All channels" checked={all} indeterminate={some} onChange={toggleAll} />
<Checkbox aria-label="Select row 1" />   {/* no visible label: name it */}
```

## 04 Behavior & states

| State | Unselected | Selected / Indeterminate |
|---|---|---|
| Enabled | Border `border-control`, fill `background-input-default` | Fill + border `control-selected` (core-500) |
| Hover | Halo `background-neutral-subtle-hover` | Fill `control-selected-hover` (core-600), halo `control-halo-selected-hover` (core-500 at 12%) |
| Pressed | Halo `background-neutral-subtle-pressed` | Fill `control-selected-pressed` (core-700), halo `control-halo-selected-pressed` (core-500 at 32%) |
| Focused | Focus ring `border-focus` | Ring + fill `control-selected-hover` (as in the screenshot) |
| Disabled | Border `control-disabled` | Fill `control-selected-disabled` (core-500 at 30%) |

- Clicking the box **or the label text** toggles it; hovering anywhere on the row shows the halo.
- Space toggles when focused. Focus ring shows for keyboard focus only (`:focus-visible`).
- Indeterminate is cleared by the browser on click; the app decides the new value (usually select all).
- Disabled dims the label and secondary text to `color-text-disabled` (PJ, 2026-12-11). Disabled checkboxes are not focusable.

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Slot | `component-selection-control-slot-size` | 24px (`size-400`) |
| Box | `component-checkbox-box-size` | 20px (`size-300`) |
| Border | `component-checkbox-border-width` | 1px |
| Corners | `component-checkbox-corner-radius` | 2px (`corner-radius-100`) |
| Icon area | `component-checkbox-icon-size` | 16px (`size-200`) |
| Halo | `component-selection-control-halo-size`, `component-checkbox-halo-corner-radius` | 28px, 6px |
| Focus ring | `component-selection-control-focus-ring-width`, `-offset` | 2px, 1px |
| Gap to text | `component-selection-control-gap` | 8px (`space-inline-sm`) |
| Label | `text-style-label-md-regular`, `color-text-default` | 14/18, 400 |
| Secondary text | `text-style-text-sm`, `color-text-subtle` | 12/18, 400 |

New tokens in this build: `component.selection-control.*`, `component.checkbox.*`, colours `component.color.background.control-halo-selected-hover` / `-pressed`. Existing control colours (`component.color.*.control-*`) were already in the alias set and match the screenshot.

Dark mode (accepted by PJ 2026-12-11): borders and fills follow the existing dark control tokens; selected halos use core-300 at 16% / 32%.

## 06 Mobile & touch

| Target | Size | WCAG 2.5.8 (24px) | iOS 44pt / Android 48dp |
|---|---|---|---|
| Box alone | 28px hit area (the halo) | Yes | No |
| Box + label row | row height ≥ 24px, whole row clickable | Yes | Only if the row is ≥ 44/48px |

- With a label, the whole row is the target. In touch-first lists, give each row at least 44px height (padding on the container).
- [needs input: a "touch" density that grows rows to 48px?]

## 07 Usage

**Do**
- Use a visible label. Name label-less checkboxes (table rows) with `aria-label`.
- Group related checkboxes in a `<fieldset>` with a `<legend>`.
- Phrase labels positively: "Send me updates", not "Don't send me updates".

**Don't**
- Don't use a checkbox for an instant on/off setting: use Toggle.
- Don't use Indeterminate as a third answer ("maybe"); it only reflects children.
- Don't put links in the label; put them in the secondary text or next to the group.

**Rules**
1. Every checkbox has an accessible name.
2. Clicking the label toggles the checkbox.
3. Indeterminate only on a parent with children.

## Variants

**Inputs & Forms → Checkbox**: 15 instances (3 selection values × 5 states), default Unselected / Enabled with label and secondary text. Supporting component `.CheckboxBox`: 15 instances (same grid without text), internal, not published. Live tables with light and dark previews: review page `components/docs/selection-controls.html` (`npm run build-docs:selection`) and Storybook (Component set).

## 08 Accessibility

- **Role**: a real `<input type="checkbox">`, visually hidden but stretched over the 28px halo, so native semantics, forms and keyboard all work.
- **Name and description**: the label is the accessible name (`aria-labelledby`), the secondary text is the description (`aria-describedby`), so the description isn't read twice.
- **Indeterminate**: set as the DOM property `input.indeterminate`, announced as "mixed" / "partially checked".
- **Keyboard**: Tab to focus, Space to toggle.
- **Contrast** (default theme): unselected border 4.2:1 on white, 3.8:1 on the grey page (passes 3:1); check mark on fill 6.1:1. Dark: border 5.6:1; the core-500 fill is only 2.3:1 against dark surfaces, but the white mark inside is 6.1:1 (kept; PJ accepted the dark values).
- **Forced colours**: system colours (ButtonText border, Highlight fill).
- Tested in Storybook with the a11y addon set to fail on violations.

## 09 Content & localization

- Labels: short, sentence case, no trailing punctuation. Secondary text: one short sentence.
- Long labels wrap; the box stays aligned with the first line. Allow about 30% extra width for translations.
- Right-to-left: the row mirrors automatically (box on the right).

## 10 Related components

- **Radio**: pick one of several.
- **Toggle**: immediate on/off.
- **Input Chip / Tag**: compact selections. **Table**: row selection uses label-less checkboxes. [Table not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | PJ decisions: disabled text dimmed; guesses and dark-mode values final. |
| 0.1.0 | 2026-12-11 | First build from the public and base-set screenshots. Base part `.CheckboxBox`; shared layout `ChoiceField`. New component tokens. |

## Before publishing checklist

- [x] Corner radius, halo corners and icon drawing confirmed.
- [x] Disabled label colour decided (dimmed).
- [x] Dark-mode values reviewed.
- [ ] Touch density decided.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
