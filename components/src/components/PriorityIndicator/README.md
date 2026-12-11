# Priority Indicator

A Priority Indicator shows how urgent a task, ticket or request is, as a coloured chevron plus a word: High, Medium, Low.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.1 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Priority Indicator (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/PriorityIndicator/PriorityIndicator.tsx` · import `{ PriorityIndicator }` from the package |

> **Where the sizes came from.** One 2x screenshot (High, Medium, Low), no Figma file. Text (14px), chevron glyphs (9px wide) and the 4px gap were measured; High and Low match existing tokens exactly; Medium is one step darker for contrast. Icon box size is a guess. Candidate component tokens sit in `PriorityIndicator.css` as `--ds-priority-*`.

## 01 Purpose / when to use

**When to use**
- Priority of work items in lists, boards and detail views.

**When not to use**
- State or progress: use **Status Indicator**.
- Severity of an alert: use an Inline Alert. [not built yet]

## 02 Anatomy

1. **Chevron icon**: double up (High), single up (Medium), down (Low), in the priority colour.
2. **Label**: the priority in words.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Priority | `priority` | `high`, `medium`, `low` | — (required) |
| Label | `children` | text | "High" / "Medium" / "Low" |

```tsx
import { PriorityIndicator } from '@my-ds/components';

<PriorityIndicator priority="high" />
<PriorityIndicator priority="low">Baja</PriorityIndicator>  {/* translated label */}
```

[needs input: are more levels needed (Critical / Urgent, None)?]

## 04 Behavior & states

Static: no hover, focus or disabled states. To let people change priority, put it inside a menu or select; the indicator itself is not a control.

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Icon box *(guess)* | 16px (glyph ~9px wide) | `size-200` |
| Gap | 4px | `space-inline-xs` |
| Text style | 14/18, 400 | `label-md-regular` |
| High | `color-icon-critical` | #D8356A |
| Medium | `color-icon-pending` | #C15500 (one step darker than the screenshot, same decision as Status Warning) |
| Low | `color-icon-core` | #0058DB |

## 06 Mobile & touch

Not interactive. Keep the label visible on small screens; don't shrink to the icon alone.

## 07 Usage

**Do**
- Show the word with the icon.
- Sort and filter by priority in the same order: High, Medium, Low.

**Don't**
- Don't use the chevron on its own (WCAG 1.4.1).
- Don't recolour priorities per app; re-theme through `theme.tokens.json`.

**Rules**
1. Label always present.
2. Direction carries meaning too: up = higher, down = lower.

## Variants

Family page: **Status & Feedback Indicators**.

**Priority Indicator** · 3 instances · Priority × 3.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Priority Indicator / Component set). Columns: Instance · Priority · Icon · Label.

## 08 Accessibility

- **Role**: plain text; the chevron is `aria-hidden`. Screen readers read "High".
- **Not colour alone**: the word and the chevron's direction and count both carry priority.
- **Contrast** (light, on white): High 4.5:1, Medium 4.6:1, Low 6.1:1 (graphics need 3:1). Dark: 4.4:1 or more.
- If the word alone is ambiguous in a table, label the column "Priority".

## 09 Content & localization

- Pass translated labels as `children`.
- Right-to-left: the icon moves to the start automatically; chevrons don't mirror (up/down).

## 10 Related components

- **Status Indicator**: state instead of priority.
- **Badge**: tinted labels.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.1 | 2026-12-11 | Medium uses `color-icon-pending` (contrast). |
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. New chevron icons. No new tokens. |

## Before publishing checklist

- [ ] Icon size confirmed (guess).
- [x] Medium colour decided (2026-12-11): `color-icon-pending`.
- [ ] Extra levels decided.
- [ ] Owner and Figma link filled in.
