# Counter

A Counter shows how many items something holds, as a small pill with a list icon and a number. It comes in two types (Prominent, Subtle) and five semantics (Success, Warning, Critical, Core, Neutral).

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Counter (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/Counter/Counter.tsx` · import `{ Counter }` from the package |

> **Where the sizes came from.** One 2x screenshot (Type × Semantic, number "2"), no Figma file. Height (20px), width with one digit (33px) and all Subtle fills were measured and match tokens exactly. Icon size, gap and text size are guesses. Prominent fills for Success, Warning and Critical are one step darker than the screenshot (see 05). Candidate component tokens sit in `Counter.css` as `--ds-counter-*`.

## 01 Purpose / when to use

**When to use**
- A count next to a section, tab, list or filter: "2 open items", "14 findings".
- When the count's urgency matters, pick a semantic: Critical for overdue items, Success for completed ones.

**When not to use**
- A status or category word: use **Badge**.
- An unread dot or a notification count on an icon: [needs input: is there a notification badge component?].
- Risk levels: use **Risk Indicator**.

## 02 Anatomy

1. **Container**: a fully rounded pill, filled with the semantic colour.
2. **Icon**: list icon (default), 12px. Can be replaced or removed.
3. **Value**: the number. Above `max` (default 99) it shows "99+".

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Type | `variant` | `prominent`, `subtle` | `subtle` [needs input: Figma default] |
| Semantic | `semantic` | `success`, `warning`, `critical`, `core`, `neutral` | `neutral` |
| (number) | `count` | number | — (required) |
| — | `max` | number | 99 |
| — | `icon` | node, or `null` for none | list icon |
| — | `label` | `(n) => string` (screen-reader text) | "{n} items" |

```tsx
import { Counter } from '@my-ds/components';

<Counter count={2} />
<Counter count={5} variant="prominent" semantic="critical" label={(n) => `${n} overdue tasks`} />
```

## 04 Behavior & states

Static: no hover, focus or disabled states. If the count is clickable (e.g. it filters a list), wrap it in a Button or Link; the counter itself is not a control. When the number changes live, announce the change from the surrounding region (e.g. `aria-live="polite"` on a status line), not from the counter.

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Height | 20px | `size-300` |
| Min width | 20px | `size-300` |
| Padding inline | 6px (measured) | `space-0-25` + `space-0-125` (no 6px space token) |
| Gap *(guess)* | 2px | `space-0-125` |
| Icon *(guess)* | 12px | `icon-size-100` |
| Text *(guess)* | 14/18, 400, tabular numbers | `label-md-regular` |
| Radius | full | `corner-radius-rounded` |

| Semantic | Prominent fill (text + icon `color-text-on-strong`) | Subtle fill / text |
|---|---|---|
| Success | `color-background-success-strong` #007228 (screenshot #158839) | `color-background-success-subtle` / `color-text-success` |
| Warning | `color-background-pending-strong` #B04D00 (screenshot #C15500) | `color-background-pending-subtle` / `color-text-pending` |
| Critical | `color-background-critical-strong` #BC2058 (screenshot #D8356A) | `color-background-critical-subtle` / `color-text-critical` |
| Core | `color-background-core-strong` #0058DB (exact) | `color-background-core-subtle` / `color-text-core` |
| Neutral | `color-background-neutral-strong` #5D5D5D (exact) | `color-background-neutral-subtle` / `color-text-default` |

The screenshot's Success, Warning and Critical fills (role-500) pass 4.5:1 with white in light mode, but no alias token keeps role-500 in dark mode. `background-{role}-strong` is the same in both modes, so Prominent counters look the same on light and dark surfaces. [needs input: keep the strong tokens, or add `component.color.background.counter-*` at role-500 to match Figma exactly?]

## 06 Mobile & touch

Not interactive, so no touch target. If you wrap it in a control, that control needs at least 44pt (iOS) / 48dp (Android) / 24px (WCAG 2.5.8).

## 07 Usage

**Do**
- Say what is counted, nearby in text or through `label`.
- Use Subtle by default; save Prominent for counts that need attention.

**Don't**
- Don't use colour alone to say a count is bad or good (WCAG 1.4.1). Pair it with a heading or label.
- Don't show 0 unless zero is meaningful; hide the counter instead.

**Rules**
1. Numbers only. Words go in a Badge.
2. One Prominent counter per group at most.

## Variants

Family page: **Status & Feedback Indicators**.

**Counter** · 10 instances · Type × 2 · Semantic × 5 · default: Subtle, Neutral [needs input].

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Counter / Component set). Columns: Instance · Type · Semantic · Icon · Value.

## 08 Accessibility

- **Role**: `role="img"` with an accessible name from `label` ("2 items" by default). The icon and the visible number are hidden, so screen readers read one phrase.
- **Contrast**: every Prominent and Subtle pair passes 4.5:1 in light mode (lowest: Subtle Warning 4.75:1) and in dark mode.
- **Forced colours**: a 1px outline keeps the pill visible.

## 09 Content & localization

- Numbers use the font's tabular figures so counters line up in lists.
- Translate `label`; format large numbers in your locale before passing `max` text if needed. [needs input: localised number formatting, e.g. "1,2 k"?]
- Right-to-left: icon moves to the start automatically.

## 10 Related components

- **Badge**: words instead of numbers; same semantic colours.
- **Risk Indicator**: letter-in-circle risk level.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. New List icon. No new tokens. |

## Before publishing checklist

- [ ] Prominent fill tokens decided (strong vs Figma role-500).
- [ ] Icon size, gap and text size confirmed (guesses).
- [ ] Default Type and Semantic confirmed.
- [ ] Owner and Figma link filled in.
