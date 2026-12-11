# Text Input

A Text Input lets people enter one line of text, such as a name or an email address, with a label, optional info, a leading icon and helper text.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Text Input (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/TextInput/TextInput.tsx` · import `{ TextInput }` from the package |

> **Where the sizes came from.** One 2x screenshot (Compact True/False × 8 states), no Figma file. All sizes and colours were measured; sizes are component tokens (`component.field.*`). Label, helper and box come from internal parts shared with Textarea. The example value in the screenshot named a real company domain; the docs use `name@example.com` to stay brand-agnostic.

## 01 Purpose / when to use

**When to use**
- Short, free-form answers: names, emails, phone numbers, titles.

**When not to use**
- More than one line: use **Textarea**.
- Finding content: use **Search**.
- Choosing from known options: use **Dropdown**, **Radio** or **Checkbox**.

## 02 Anatomy

1. **Label**: bold, names the field.
2. **Required asterisk** (optional): red, right after the label.
3. **Info button** (optional): 16px icon with more context.
4. **Field box**: bordered surface.
5. **Leading icon** (optional, e.g. mail): decorative.
6. **Input**: placeholder, then the value.
7. **Helper text** (optional): one or two lines; becomes the error message in red.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Compact | `compact` | `true` (32px), `false` (40px) | `false` |
| State: Enabled, Hovered, Focused, Typing, Applied | (interaction / value) | — | Enabled |
| State: Disabled | `disabled` | boolean | `false` |
| State: Error, Applied + Error | `error` | `true`, or a message that replaces the helper text | `false` |
| Label | `label` | node | — |
| Required (asterisk) | `required` | boolean (also native `required`) | `false` |
| Info icon | `info` / `infoLabel` | text behind the icon / its name | — / "More information" |
| Leading icon | `leadingIcon` | icon node | — |
| Helper text | `helperText` | node | — |

`className` and `style` go to the outer wrapper; every other prop (`ref`, `id`, `name`, `type`, `value`, `onChange`, `autoComplete`, `aria-*`) goes to the native `<input>`. `type` defaults to `text`.

```tsx
import { TextInput } from '@my-ds/components';

<TextInput label="Email" type="email" required leadingIcon={<MailIcon />}
  helperText="We'll send the receipt here." error={emailError} />
```

## 04 Behavior & states

| State | Border | Text | Helper |
|---|---|---|---|
| Enabled | `color-border-input-default` | placeholder `color-text-placeholder` | `color-text-subtle` |
| Hovered | `color-border-input-hover` | | |
| Focused | `color-border-focus` + 4px halo | caret | |
| Typing | focus + halo | value `color-text-default` | |
| Applied | input default | value | |
| Disabled | `component-color-border-control-disabled`, `color-background-input-disabled` | `color-text-disabled` | unchanged (as drawn) |
| Error / Applied + Error | `color-border-danger-strong` | | `color-text-danger` |

- Error + Focused is not in the screenshot: the border stays red and the halo turns red (`field-error-halo`). [needs input]
- Disabled keeps the label and helper colours as drawn; Checkbox/Radio/Toggle dim theirs. [needs input: align?]
- Clicking the icon or padding puts the caret in the input.
- Info shows a native tooltip on hover and is read as the button's description. [needs input: switch to a Tooltip component when it exists]

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Box height | 40px / 32px compact | `component-field-height-standard` / `-compact` |
| Inline padding | 12px | `component-field-padding-inline` |
| Leading icon / gap | 18px / 8px | `component-field-icon-size` / `-gap` |
| Border / corners | 1px / 4px | `component-field-border-width` / `-corner-radius` |
| Focus halo | 4px, core-500 12% | `component-field-focus-halo-width`, `component-color-border-field-focus-halo` |
| Label → box | 8px | `component-field-label-gap` |
| Label → info | 4px | `component-field-label-info-gap` |
| Info icon | 16px, `color-icon-subtle` | `component-field-info-icon-size` |
| Box → helper | 8px | `component-field-helper-gap` |
| Label | 14/18, 600 | `label-md-strong` |
| Value | 14/20, 400 | `text-md` |
| Helper | 12/16, 400 | `text-sm` |
| Leading icon colour | `color-icon-subtle` | |

Enabled border uses `color-border-input-default` (#7C7B7C) where the screenshot shows #939293 (no token, under 3:1). [needs input: confirm]

## 06 Mobile & touch

- 40px is under iOS 44pt / Android 48dp; use the standard size on touch. [needs input: a touch size?]
- The info button is 16px with a 24px hit area (WCAG 2.5.8).
- Set `type`, `inputMode` and `autoComplete` so phones show the right keyboard and autofill.

## 07 Usage

**Do**
- Always show a label (or pass `aria-label` when the context names the field).
- Keep helper text to two lines; say what to enter, not that it is required.
- Write error messages that say how to fix it.

**Don't**
- Don't use the placeholder as the label.
- Don't show an error before people have finished typing (validate on blur or submit).
- Don't disable fields to show read-only data; show text instead.

**Rules**
1. One field = one value.
2. Required fields show the asterisk and set `required`.
3. An error always comes with a message.

## Variants

Family page: **Inputs & Forms**.

**Text Input** · 16 instances · Compact × 2 · State × 8 · default: Compact False, Enabled.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page (`components/docs/text-fields.html`) and in Storybook (Components / Text Input / Component set). Columns: Instance · Compact · State · Value · Helper text · Error. Every instance: Label "Label", Required Yes, Info Yes, Leading icon Mail.

**Supporting component · .form-field** · internal label / info / helper wrapper, shared with Textarea. Not published.
**Supporting component · .field-box** · internal bordered surface, shared with Textarea and Search. Not published.

## 08 Accessibility

- **Name**: `<label for>` names the input. The asterisk is hidden from screen readers; native `required` is announced instead.
- **Description**: helper text or error message is linked with `aria-describedby` (your own `aria-describedby` ids are kept).
- **Error**: `aria-invalid="true"`.
- **Info**: a button named "More information", described by the info text.
- **Focus**: focus border + 4px halo; info button has a 2px ring.
- **Contrast**: border 4.2:1, placeholder 6.6:1, helper 6.6:1, error text 5.3:1 on white (light).
- **Forced colours**: system border, Highlight focus outline, dashed border in error.

## 09 Content & localization

- Labels: short nouns in sentence case ("Email address").
- Helper and errors: full sentences, at most two lines; allow ~30% growth for translations (helper wraps).
- Right-to-left: icon, text and label row mirror automatically.

## 10 Related components

- **Textarea**: same chrome, multiple lines.
- **Search**: finding content.
- **Inline Alert**: errors about the whole form.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. Internal `.form-field` and `.field-box`; `InfoIcon`. |

## Before publishing checklist

- [ ] Error + Focused look confirmed.
- [ ] Disabled label/helper colours decided (dim or not).
- [ ] Enabled border colour confirmed.
- [ ] Info: Tooltip component decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
