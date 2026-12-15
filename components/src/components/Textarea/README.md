# Textarea

A Textarea lets people enter several lines of text, such as a note or a description. It has the same label, info, helper and states as Text Input.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Textarea (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/Textarea/Textarea.tsx` · import `{ Textarea }` from the package |

> **Where the sizes came from.** One 2x screenshot (8 states, no Compact property), no Figma file. Sizes are component tokens (`component.field.*`, `component.textarea.*`).

## 01 Purpose / when to use

**When to use**
- Free text that may run past one line: comments, descriptions, notes, feedback.

**When not to use**
- Short answers: use **Text Input**.
- Formatted text: use a rich-text editor [needs input: none in the DS yet].

## 02 Anatomy

1. **Label**, 2. **Required asterisk**, 3. **Info button**: as in Text Input.
4. **Box**: the `<textarea>` itself, bordered, at least 64px high.
5. **Resize handle**: native, bottom-right corner, vertical only.
6. **Helper text** / error message.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| State: Enabled, Hover, Focused, Typing, Applied | (interaction / value) | — | Enabled |
| State: Disabled | `disabled` | boolean | `false` |
| State: Error, Applied + Error | `error` | `true`, or a message replacing the helper text | `false` |
| Label, Required, Info, Helper text | `label`, `required`, `info` / `infoLabel`, `helperText` | as Text Input | — |
| — | `resize` | `vertical`, `none` | `vertical` |
| — | `rows` | number | 2 |

`className` and `style` go to the outer wrapper; every other prop (`ref`, `id`, `name`, `value`, `onChange`, `maxLength`, `aria-*`) goes to the native `<textarea>`.

```tsx
<Textarea label="Notes" helperText="Visible to your team only." rows={4} />
```

## 04 Behavior & states

Same as Text Input (border, halo, error and disabled colours). Text wraps; the box scrolls when the text is taller than the box; people drag the handle to make it taller. Error + Focused is a guess (red border, red halo). [needs input]

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Min height | 64px | `component-textarea-min-height` |
| Padding | 8px block, 12px inline | `component-textarea-padding-block`, `component-field-padding-inline` |
| Text | 14/20 regular | `text-md` |
| Border, corners, halo, label, helper | as Text Input | `component-field-*` |

The screenshot's two lines sit 22px apart; the build uses the 20px line height of `text-md`, like every other field. [needs input: keep 20?]

## 06 Mobile & touch

- The resize handle is hard to grab on touch; on mobile, set `rows` to fit the expected text.
- The info button has a 24px hit area.

## 07 Usage

**Do**
- Size it (`rows`) to the expected answer length.
- Say limits in the helper text ("Up to 500 characters").

**Don't**
- Don't use it for one-line answers.
- Don't turn off resizing unless the layout needs a fixed height.

**Rules**
1. Always labelled. 2. Errors always have a message.

## Variants

Family page: **Inputs & Forms**.

**Textarea** · 8 instances · State × 8 · default: Enabled.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page (`components/docs/text-fields.html`) and in Storybook (Components / Textarea / Component set). Columns: Instance · State · Value · Helper text · Error.

**Supporting component · .form-field**, **.field-box** · shared with Text Input. Not published.

## 08 Accessibility

- `<label for>` names it; helper/error via `aria-describedby`; `aria-invalid` in error; native `required`.
- Enter adds a line (it never submits).
- Contrast and forced colours as Text Input.

## 09 Content & localization

- Same as Text Input. Placeholder text is a hint, never the only instruction.

## 10 Related components

- **Text Input**: one line.
- **Search**: finding content.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. Token `component.textarea.*`. |

## Before publishing checklist

- [ ] Line height (20 vs 22) confirmed.
- [ ] Error + Focused look confirmed.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass.
