# Radio

A Radio lets a person pick exactly one option from a short list. Radios always come in a group.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Final (PJ decisions 2026-12-11) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Radio; base part in Internal / Selection control base parts. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Radio/Radio.tsx` · import `{ Radio }` from the package |

> **Where the design came from.** The public Radio panel in the first screenshot was blank, so only the hidden base set (Selected No / Yes × 5 states) was available. Ring, dot, halo, focus ring and colours were measured from it and match exactly in light mode. The label and secondary text layout is copied from Checkbox *(needs input: confirm the public Radio set looks like Checkbox)*.

## 01 Purpose / when to use

**When to use**
- 2 to about 6 mutually exclusive options that should all be visible ("Standard / Express / Pick up").
- When comparing the options matters, so each can carry secondary text.

**When not to use**
- More than about 6 options, or space is tight: use a Select / Dropdown. [not built yet]
- Several can be chosen: use **Checkbox**.
- A single on/off: use **Toggle** (immediate) or **Checkbox** (on submit).

## 02 Anatomy

1. **Ring** (base part `.RadioDot`): 20px circle, 1px border.
2. **Dot**: 12px circle (3px gap to the ring), shown when selected.
3. **Halo**: 28px circle behind the ring on Hover and Pressed.
4. **Focus ring**: 2px, 1px gap, on keyboard focus.
5. **Label** ("Radio Item"): 14px Regular *(from Checkbox)*.
6. **Secondary text** (optional): 12px subtle *(from Checkbox)*.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Selected: No / Yes | `checked` / `defaultChecked` | boolean | `false` |
| State: Disabled | `disabled` | boolean | `false` |
| State: Hover, Pressed, Focused | (interaction) | set by the browser | — |
| Radio Item | `label` | text / node | — |
| Secondary text | `description` | text / node | — |
| — | `name`, `value` | group name, submitted value | — |

Other native `<input>` attributes pass through. `data-force-state` is for docs and stories only.

```tsx
<fieldset>
  <legend>Delivery</legend>
  <Radio name="delivery" value="standard" label="Standard" description="3 to 5 working days" defaultChecked />
  <Radio name="delivery" value="express" label="Express" description="Next working day" />
</fieldset>
```

[needs input: add a `RadioGroup` component (fieldset + legend + value/onChange for the group)? Not in the screenshots, so not built.]

## 04 Behavior & states

| State | Selected: No | Selected: Yes |
|---|---|---|
| Enabled | Ring `border-control` | Ring + dot `control-selected` (core-500) |
| Hover | Halo `background-neutral-subtle-hover` | Ring `control-selected-hover` (core-600), dot `control-selected-pressed` (core-700), halo core-500 at 12% |
| Pressed | Halo `background-neutral-subtle-pressed` | Ring core-600, dot core-700 (same as Hover), halo core-500 at 32% |
| Focused | Focus ring | Focus ring, ring + dot `control-selected-hover` (core-600), same as Checkbox |
| Disabled | Ring `control-disabled` | Ring + dot `control-selected-disabled` (core-500 at 30%) |

- The selected Focused state uses the same values as Checkbox (core-600), per PJ 2026-12-11. The base-set screenshot showed a darker core-700 / core-900; that is superseded.
- Disabled dims the label and secondary text to `color-text-disabled`.
- Clicking the ring or label selects it. A selected radio can't be cleared by clicking it again.
- Keyboard (native): Tab moves into the group (to the selected radio), arrow keys move and select.

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Slot | `component-selection-control-slot-size` | 24px |
| Ring | `component-radio-size`, `component-radio-border-width` | 20px, 1px |
| Dot | `component-radio-dot-size` | 12px (`size-150`) |
| Halo | `component-selection-control-halo-size` | 28px, round |
| Focus ring | `component-selection-control-focus-ring-width`, `-offset` | 2px, 1px |
| Gap / text | as Checkbox | 8px; `label-md-regular`; `text-sm` |

New tokens: `component.radio.*`. Shared with Checkbox: `component.selection-control.*`, halo colours.

## 06 Mobile & touch

Same as Checkbox: 28px hit area on the ring, whole row clickable with a label (passes WCAG 2.5.8). Touch-first lists need rows of at least 44/48px. [needs input: touch density]

## 07 Usage

**Do**
- Always use radios in a group with a `<legend>` that asks the question.
- Pre-select the safest or most common option when there is one.
- Order options logically (by frequency, size, or time).

**Don't**
- Don't use a single radio on its own: use a Checkbox.
- Don't use radios to trigger actions or navigation.
- Don't mix radios and checkboxes in one group.

**Rules**
1. One group = one `name`.
2. Every group has a visible question (legend).
3. At most one radio in a group is selected.

## Variants

**Inputs & Forms → Radio**: 10 instances (Selected No / Yes × 5 states), default No / Enabled with label and secondary text. Supporting component `.RadioDot`: 10 instances, internal. Review page `components/docs/selection-controls.html` and Storybook (Component set).

## 08 Accessibility

- **Role**: a real `<input type="radio">`; grouping, arrow keys and form submission are native.
- **Name / description**: label via `aria-labelledby`, secondary text via `aria-describedby`.
- **Group**: wrap in `<fieldset>` + `<legend>` (or `role="radiogroup"` + `aria-labelledby`).
- **Contrast**: ring 4.2:1 on white; dot core-500 6.1:1 on white. Dark: the selected ring and dot (core-500) are 2.3:1 on dark surfaces (dark values accepted by PJ).
- **Forced colours**: ButtonText ring, Highlight dot.

## 09 Content & localization

- Labels: short, parallel phrasing, sentence case. Secondary text explains the difference.
- Long labels wrap; the ring stays aligned with the first line. Right-to-left mirrors automatically.

## 10 Related components

Checkbox, Toggle, Select [not built yet], Segmented control [not built yet].

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | PJ decisions: Focused selected = Checkbox values (core-600), `radio-dot-focus` token removed; disabled text dimmed; dark values final. |
| 0.1.0 | 2026-12-11 | First build from the base-set screenshot (public panel was blank). Base part `.RadioDot`. |

## Before publishing checklist

- [ ] Public Radio set screenshot reviewed (label layout assumed from Checkbox).
- [x] Selected Focused colours confirmed (same as Checkbox).
- [ ] RadioGroup component decided.
- [x] Dark-mode values reviewed.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass.
