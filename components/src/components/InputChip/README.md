# Input Chip

An Input Chip shows a value that a person entered into or picked for a field (a recipient, a keyword, a filter value) as a grey pill they can remove.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-10 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Input Chip (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/InputChip/InputChip.tsx` · import `{ InputChip }` from the package |

> **Where the sizes came from.** One 2x screenshot of the set (Enabled, Hover, Pressed, Focused), no Figma file. Height (24px), fill and the X states were measured and match existing tokens exactly. Padding, gaps and icon size are mapped to the nearest token and marked *(guess)* where the measurement was ambiguous. Candidate component tokens sit in `InputChip.css` as `--ds-input-chip-*`.

## 01 Purpose / when to use

**When to use**
- Show each value in a multi-value field: recipients in a "To" field, keywords, selected filter values.
- Let the person remove a value they added.

**When not to use**
- A keyword or category on content (not inside a field): use **Tag**.
- A value proposed by AI: use **AI Tag**.
- A status that the person can't change: use **Badge** or **Status Indicator**.

## 02 Anatomy

1. **Container**: grey pill, no border.
2. **Leading icon** (optional, defaults to the tag icon): decorative.
3. **Label**: the value.
4. **Remove button (X)**: round, 16px. The only interactive part.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| State | (interaction) | Enabled, Hover, Pressed, Focused: browser states of the X | Enabled |
| Icon [needs input: is it a property in Figma?] | `icon` | any icon node, `null` for none | tag icon |
| Label | `children` | text (required) | — |
| — | `onRemove` | function; omit for a read-only chip with no X | — |
| — | `removeLabel` | accessible name of the X | "Remove {label}" |

All native `<span>` attributes pass through (`id`, `aria-*`, `ref`, `className`).

```tsx
import { InputChip } from '@my-ds/components';

<InputChip onRemove={() => remove(id)}>Ana Silva</InputChip>
<InputChip icon={null} onRemove={...}>design-tokens</InputChip>
```

## 04 Behavior & states

The chip itself is static. All four Figma states live on the X:

| State | X button |
|---|---|
| Enabled | X glyph only |
| Hover | 16px circle `color-background-neutral-subtle-hover` |
| Pressed | 16px circle `color-background-neutral-subtle-pressed` |
| Focused (keyboard) | 2px `color-border-focus` ring around the circle |

- **Remove**: click/tap the X, or focus it and press Enter, Space, Delete or Backspace. The app removes the chip and should move focus to the next chip's X, or to the field input when none is left.
- **Long values** truncate with an ellipsis; put the full value in `title` if it matters.
- **Disabled**: not in the Figma set. [needs input: is a disabled chip needed? Until then, hide the X (omit `onRemove`) to make a chip read-only.]

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Height | 24px | `size-400` |
| Padding start / end | 8px / 8px *(end guess)* | `space-inset-sm` |
| Icon size *(guess)* | 16px | `size-200` |
| Icon–label gap | 4px | `space-inline-xs` |
| Label–X gap *(guess, measured ~10)* | 8px | `space-inline-sm` |
| X circle | 16px | `size-200` |
| Corners | pill | `corner-radius-rounded` |
| Text style | 14/18, 400 | `label-md-regular` |
| Fill | `color-background-neutral-subtle` | |
| Text / icon | `color-text-default` / `color-icon-default` | |
| Focus ring | 2px `border-width-thick`, `color-border-focus`, offset 0 | |

Dark mode uses the same tokens' dark values *(not in the screenshot: check on the review page; the hover circle is darker than the chip in dark mode)*.

## 06 Mobile & touch

- The visible X is 16px, but its hit area is extended to 24px (WCAG 2.5.8 minimum) without changing layout.
- iOS 44pt / Android 48dp: a 24px chip can't meet these. In touch-first layouts, keep chips 8px apart so neighbouring targets don't overlap. [needs input: add a larger touch size?]

## 07 Usage

**Do**
- Use the value the person typed or picked, unchanged.
- Return focus sensibly after removing (next chip, or the input).
- Keep the leading icon consistent within one field.

**Don't**
- Don't use Input Chips outside a field as labels: use Tag or Badge.
- Don't put actions other than remove in a chip.
- Don't wrap the label to two lines.

**Rules**
1. One chip = one value.
2. Only the X is interactive.
3. The X always has an accessible name that includes the value.

## Variants

Family page: **Tags & Chips** [needs input: confirm family name; could live in "Inputs & Forms"].

**Input Chip** · 4 instances · State × 4 · default: Enabled, tag icon shown.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page (`components/docs/tags-and-indicators.html`) and in Storybook (Components / Input Chip / Component set). Columns: Instance · State · Has icon · Label · Remove (X).

**Supporting component · .icon-action** · internal round icon-only button (16px, solid fills here; 20px, transparent fills in AI Tag). Not published.

## 08 Accessibility

- **Role**: the chip is text; the X is a `<button>` named "Remove {label}".
- **Keyboard**: Tab reaches each X. Enter/Space/Delete/Backspace removes.
- **Focus**: visible 2px ring (meets WCAG 2.4.7 and 2.4.11).
- **Announce removal**: the field should announce "Ana Silva removed" from a polite live region.
- **Contrast**: text on fill 13.2:1, X icon 12.4:1 (light); 11.4:1 or more in dark.
- **Forced colours**: a system border is added so the pill stays visible.

## 09 Content & localization

- Show the value as entered; don't change case.
- Allow about 30% more width for translations of "Remove"; pass `removeLabel` in the person's language.
- Right-to-left: icon, label and X mirror automatically (flex layout).

## 10 Related components

- **Tag**: removable keyword on content, bordered.
- **AI Tag**: values proposed by AI.
- **Badge**: static status labels.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. New internal `.icon-action`, shared `TagIcon`. No new tokens. |

## Before publishing checklist

- [ ] Padding end, label–X gap and icon size confirmed (guesses).
- [ ] Decide on a disabled state and a larger touch size.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
