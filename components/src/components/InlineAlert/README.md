# Inline Alert

An Inline Alert is a short message that sits inside the page, next to what it is about, and stays until the situation changes: "Semantic Messaging. This text provides additional context."

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Inline Alert (run `npm run storybook` in `components/`). Hosted: Design System Storybook artifact. |
| **Code** | `components/src/components/InlineAlert/InlineAlert.tsx` · import `{ InlineAlert }` from the package |

> **Where the sizes came from.** There was no Figma file, only one 2x screenshot of the set (6 semantics × Stacked Off/On). Every fill, border, text and icon colour matched an existing alias token exactly. Heights (48px one-line, 100px stacked two-line), padding and the 32px action button were measured. Sizes and gaps are component tokens, `component.inline-alert.*`, each pointing at an existing global or semantic token. Icon size, icon gap and corner radius were the least certain measurements.

## 01 Purpose / when to use

Use an Inline Alert to tell people something about the content or task in front of them, in context, without interrupting them.

**When to use**
- A form or section has a problem to fix: "Payment failed. Check the card details."
- Something about this page they should know before acting: "Read-only. You have view access."
- The result of an action that changes this page, with a way to reverse it: "Item archived." + Undo.

**When not to use**
- A brief confirmation of something that just happened elsewhere or in the background: use a **Toast**.
- A status label on one item in a list: use a **Badge** or **Status Indicator**.
- Something that must block the person until they decide: use a dialog. [not built yet]
- A field-level validation message: use the input's error text. [not built yet]

## 02 Anatomy

1. **Container**: tinted fill, 1px border, 4px corners.
2. **Icon** (Figma "Has Icon", default on): outline "i" in a circle, 16px, in the semantic's icon colour. The Figma set uses the same glyph for every semantic.
3. **Title**: bold lead text, ends with a full stop.
4. **Description**: regular text on the same line, wraps under the title.
5. **Action** (Figma "Has Action"): usually one compact Secondary Subtle Button ("Undo"), white fill on the tint. On the right when Stacked is Off; below and right-aligned when Stacked is On.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Semantic | `semantic` | `core`, `danger`, `pending`, `success`, `support`, `neutral` | `core` |
| Stacked | `stacked` | `false`, `true`, `'auto'` (code only) | `false` |
| Has Icon | `hasIcon` | boolean | `true` |
| (icon swap) | `icon` | any icon node | outline "i" |
| Has Action / Action | `action` | any node, usually a `Button`; omit for No | none |
| Title | `title` | text | — |
| Description | `children` | text | — |
| — | `role` | `alert`, `status`, `note` | `alert` for danger, `status` otherwise |

All native `<div>` attributes pass through (`id`, `aria-*`, `ref`, `className`).

```tsx
import { InlineAlert, Button } from '@my-ds/components';

<InlineAlert semantic="success" title="Item archived." action={<Button variant="secondary-subtle" size="compact" onClick={undo}>Undo</Button>}>
  You can find it in Archive for 30 days.
</InlineAlert>

<InlineAlert semantic="danger" title="Payment failed.">Check the card details and try again.</InlineAlert>

{/* In a side panel or card that can be narrow: stack below 400px of the alert's own width */}
<InlineAlert stacked="auto" title="Sync paused." action={<Button variant="secondary-subtle" size="compact">Resume</Button>}>
  Changes are saved on this device.
</InlineAlert>
```

**Semantic names = token role names** (PJ, 2026-12-11): the prop value, the CSS class and the colour tokens all use the same word. The Figma layer names differ:

| `semantic` | Figma name | Meaning (suggested) |
|---|---|---|
| `core` | Info | Helpful information, nothing is wrong |
| `danger` | Error | Something failed or must be fixed before continuing |
| `pending` | Warning | Something may go wrong or needs attention soon |
| `success` | Success | An action worked |
| `support` | Notice (purple) | A highlight that is not a status: a new feature, a tip, a plan limit [needs input: confirm meaning] |
| `neutral` | Neutral | Plain message with no status (plain surface) |

## 04 Behavior & states

The alert itself is static: no hover, pressed or focus states (none in the Figma set). Only the action is interactive, with the Button's own states.

- **Stacked Off** (default): one row. The text fills the space and wraps; icon and action stay aligned with the first line.
- **Stacked On**: for containers narrower than 400px. The action drops below the text, right-aligned.
- **`stacked="auto"`** (code only): the alert switches by its own width using a CSS container query. The alert then can't size itself from its content, so use it where it fills a block (the default) or has a width.
- **Dismissing**: there is no close button in the Figma set. Remove the alert when the situation is resolved. [needs input: is a dismissible variant needed?]
- **Appearing**: no enter motion is defined. [needs input]

## 05 Sizing & tokens

| | Stacked Off | Stacked On |
|---|---|---|
| Height, one line / two lines | 48px (8 + 32 row + 8) | 100px two lines (8 + 44 text + 8 + 32 button + 8) |
| Padding block | 8px `component-inline-alert-padding-block` → `space-inset-sm` | same |
| Padding inline | 12px `component-inline-alert-padding-inline` → `space-inset-md` | 8px `component-inline-alert-padding-inline-stacked` → `space-inset-sm` |
| Text → action | 16px min `component-inline-alert-action-gap` → `space-inline-lg` | 8px below `component-inline-alert-stack-gap` → `space-stack-sm` |
| Icon | 16px `component-inline-alert-icon-size` → `size-200` | same |
| Icon → text | 8px `component-inline-alert-gap` → `space-inline-sm` | same |
| Text style | title `text-md-strong` (14/22, 600), description `text-md` (14/22, 400) | same |
| Action | Button `compact` (32px), Secondary Subtle | same |
| Corners | 4px `component-inline-alert-corner-radius` → `corner-radius-200` | same |
| Border | 1px `border-width-standard`, inside the box | same |

In Stacked Off the text and icon centre on a 32px row (the compact button height), so a one-line alert is 48px with or without an action.

**Colour** (shared `.feedback-tone`, internal):

| Semantic | Fill | Border | Text | Icon |
|---|---|---|---|---|
| Core | `color-background-core-subtle` | `color-border-core-subtle` | `color-text-core` | `color-icon-core` |
| Danger | `…-danger-subtle` | `…-danger-subtle` | `color-text-danger` | `color-icon-danger` |
| Pending | `…-pending-subtle` | `…-pending-subtle` | `color-text-pending` | `color-icon-pending` |
| Success | `…-success-subtle` | `…-success-subtle` | `color-text-success` | `color-icon-success` |
| Support | `…-support-subtle` | `…-support-subtle` | `color-text-support` | `color-icon-support` |
| Neutral | `color-background-surface-default` | `color-border-neutral-subtle` | `color-text-default` | `color-icon-default` |

The action button keeps its Secondary Subtle look and gets a `color-background-surface-default` fill underneath, as in the screenshot. Dark mode uses the same tokens' dark values (not in the screenshot) *(guess: check the dark rows on the review page)*.

Component tokens (`tokens/component.tokens.json`, built by `tokens/scripts/build_global.py`): `component.inline-alert.padding-block`, `padding-inline`, `padding-inline-stacked`, `gap`, `action-gap`, `stack-gap`, `icon-size`, `corner-radius`.

## 06 Mobile & touch

- The alert is not a touch target; its action is. The compact button is 32px tall: above WCAG 2.5.8 (24px) but below iOS 44pt and Android 48dp. [needs input: same touch-target approach as Button, still open]
- Use Stacked On (or `stacked="auto"`) on phones and in panels under 400px, so the text gets the full width.
- At 200% text zoom the alert grows with the text; nothing truncates.

## 07 Usage

**Do**
- Put the alert next to what it is about: top of the form, above the table, inside the card.
- Lead with a short bold title that says what happened, then one sentence of context.
- Offer at most one action, and make it reverse or fix the situation ("Undo", "Retry", "Review").
- Pick the semantic by meaning and use it the same way everywhere.

**Don't**
- Don't stack several alerts in one place; combine them or show the most important.
- Don't use an Inline Alert for a confirmation that needs no follow-up; use a Toast.
- Don't rely on colour alone: the words must say whether it is an error (WCAG 1.4.1).
- Don't use `support` (Notice) for errors or warnings, or `danger` for anything that isn't an error.
- Don't change colours per app; re-theme with `theme.tokens.json`.

**Rules**
1. One alert = one message.
2. Title first, then the description, in one sentence pair.
3. At most one action (the Figma set shows one). [needs input: are 2 actions allowed?]
4. Stack below 400px of container width.

## Variants

Family page: **Status & Feedback Indicators**.

**Inline Alert** · 12 variants · 6 semantics × Stacked Off/On · Has Icon and Has Action are boolean properties · defaults: Core, Stacked Off, Has Icon Yes.

Read the table as: one row per variant; the Instance column is the real component rendered in light and dark. The live table is on the review page (`components/docs/inline-alert-and-toast.html`) and in Storybook (Components / Inline Alert / Component set).

Columns: Instance · Semantic · Has Icon · Has Action · Action · Stacked. Rows ordered by semantic (Figma order: Core/Info, Danger/Error, Pending/Warning, Success, Support/Notice, Neutral), then Stacked Off, On; three extra Core rows show Has Icon No and Has Action No ("— (hidden)").

**Supporting component · .feedback-tone** · internal CSS class shared with Toast: one class per semantic sets fill, border, accent bar, text and icon colour. Not published.

## 08 Accessibility

- **Role**: `role="alert"` for `danger` (assertive), `role="status"` otherwise (polite), so an alert that appears after an action is read out. Screen readers announce changes inside a live region only if the region already exists, so for an alert that appears later, render it and then set its text, or accept that some screen readers read it only when reached. For an alert that is part of the page from the start, pass `role="note"`.
- **Meaning**: the words carry it, not the colour (WCAG 1.4.1). The title says what kind of message it is.
- **Icon**: decorative, `aria-hidden`.
- **Action**: a real `<button>`, in reading order after the text. If it reverses an action ("Undo"), move focus back sensibly after it runs.
- **Contrast** (measured, default theme, text on fill): light 4.8:1 (Danger, Pending) to 14.5:1 (Neutral); dark 6.0:1 to 13.0:1. All pass 4.5:1. Icons are 3.7:1 or more (pass 3:1).
- **Forced colours**: the border becomes the system text colour, so the box stays visible.

## 09 Content & localization

- Title: 2 to 4 words, sentence case, ends with a full stop. Description: one sentence. Keep the whole alert under about 2 lines at Stacked Off.
- Say what happened and what to do: "Payment failed. Check the card details and try again."
- Action labels are verbs: "Undo", "Retry", "Review".
- Allow about 30% more text for translations; the alert wraps, so nothing gets cut.
- Right-to-left: icon, text and action follow the reading direction (grid layout, logical padding).

## 10 Related components

- **Toast**: temporary message, floats above the page, closes itself or by the person.
- **Badge / Status Indicator**: status of one item, no sentence.
- **Button**: the action inside the alert.
- **Dialog**: blocking decisions. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. New internal `.feedback-tone` (shared with Toast) and `InfoOutlineIcon`. Semantic values renamed to token roles; sizes moved to `component.inline-alert.*` tokens. |

## Before publishing checklist

- [x] Sizes and gaps as component tokens.
- [x] Semantic names match the token roles.
- [ ] Other components (Badge, Status Indicator, Counter, Progress Bar) moved to the same naming.
- [ ] Meaning of `support` (Notice) confirmed.
- [ ] Dismissible variant and number of actions decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
