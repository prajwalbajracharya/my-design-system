# Status Indicator

A Status Indicator shows the state of an item (a job, a service, an order) as a coloured dot or icon plus a word: "Active", "Failed", "Syncing".

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.1 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Status Indicator (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/StatusIndicator/StatusIndicator.tsx` · import `{ StatusIndicator }` from the package |

> **Where the sizes came from.** One 2x screenshot of the full set (Type × Size/background × Semantic), no Figma file. Text sizes, dot (6px), icon glyphs (15px and 10px) and the compact pill (16px tall) were measured. Three colours match the screenshot exactly; Warning and Neutral were darkened one step for contrast (see 05). Gaps are mapped to the nearest token *(guess)*. Candidate component tokens sit in `StatusIndicator.css` as `--ds-status-*`.

## 01 Purpose / when to use

**When to use**
- The current state of something in a table, list or detail header.
- A state that changes over time (queued → in progress → done).

**When not to use**
- A category or label with a coloured fill: use **Badge**.
- A message the person must read or act on: use an Inline Alert or Toast. [not built yet]
- Priority: use **Priority Indicator**.

## 02 Anatomy

1. **Dot or icon**: carries the semantic colour (and, for icons, a shape per semantic).
2. **Label**: the status in words, default text colour.
3. **Background** (optional, Compact only in Figma): grey pill.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Type | `type` | `dot`, `icon` | `dot` |
| Size | `size` | `standard`, `compact` | `standard` |
| has bg | `background` | `true`, `false` (Figma: Compact only) | `false` |
| Semantic | `semantic` | `success`, `warning`, `danger`, `in-progress`, `neutral` | `neutral` |
| Label | `children` | text (required) | — |

Semantic names are the Figma names (project rule).

```tsx
import { StatusIndicator } from '@my-ds/components';

<StatusIndicator semantic="success">Active</StatusIndicator>
<StatusIndicator semantic="danger" type="icon">Failed</StatusIndicator>
<StatusIndicator semantic="in-progress" size="compact" background>Syncing</StatusIndicator>
```

| Semantic | Icon | Use for |
|---|---|---|
| Success | filled check circle | done, healthy, active |
| Warning | filled triangle with ! | needs attention soon, degraded |
| Danger | filled X circle | failed, error, blocked |
| In Progress | ring with filled pie | running, syncing, in review |
| Neutral | filled minus circle | not started, paused, inactive, draft |

## 04 Behavior & states

Static: no hover, focus or disabled states. It never takes focus. When the status changes while the person watches, the surrounding region should announce it (see 08). Long labels truncate with an ellipsis.

## 05 Sizing & tokens

| | Standard | Compact | Compact / has bg |
|---|---|---|---|
| Height | 18px (line height) | 16px | 16px |
| Text style | `label-md-regular` 14/18 | `label-sm-regular` 12/16 | same |
| Icon | 18px `icon-size-200` (glyph 15px) | 12px `icon-size-100` (glyph 10px) | same |
| Dot | 6px `dot-size-200` in an 8px slot `size-100` | same | same |
| Gap *(guess)* | 4px `space-inline-xs` | 4px | 4px |
| Padding inline | — | — | 4px `space-inset-xs` |
| Fill | — | — | `color-background-neutral-subtle`, pill |

**Colour** (dot and icon only; the label stays `color-text-default`; icon marks use `color-icon-on-strong`):

| Semantic | Token | Light | Dark |
|---|---|---|---|
| Success | `color-icon-success` | #158839 | #7CBE83 |
| Warning | `color-icon-pending` | #C15500 | #FA8E39 |
| Danger | `color-icon-danger` | #DF382E | #FA898B |
| In Progress | `color-icon-core` | #0058DB | #89B9FF |
| Neutral | `color-icon-subtle` | #7C7B7C | #A3A3A3 |

**Decision (2026-12-11, PJ asked for the best call):** the screenshot's Warning orange (#E17017) and Neutral grey (#A3A3A3) only existed under tokens meant for other things (a pending *background* and the *disabled* icon), and both were too faint for graphics on the grey pill (2.9:1 and 2.3:1; 3:1 is needed). Warning now uses `color-icon-pending` and Neutral `color-icon-subtle`: real icon tokens, one step darker, same hue, and every semantic now passes 3:1 on white and on the pill. No new tokens. Figma should be updated to match.

## 06 Mobile & touch

Not interactive, so touch-target rules don't apply. Prefer Compact in dense mobile lists; the indicator grows with text zoom.

## 07 Usage

**Do**
- Always write the status in words.
- Use Icon type where colour-blind users need to tell statuses apart at a glance (each semantic has its own shape).
- Use the same word and semantic for the same status everywhere.

**Don't**
- Don't rely on dot colour alone (WCAG 1.4.1): the label must say the status.
- Don't colour the label.
- Don't make it clickable; if the row is clickable, the row is the target.

**Rules**
1. Label always present.
2. One status per item.
3. has bg is for dense, busy layouts where the indicator needs its own surface (Figma: Compact only).

## Variants

Family page: **Status & Feedback Indicators**.

**Status Indicator** · 30 instances · Type × 2 · Size/background × 3 (Standard/no bg, Compact/no bg, Compact/has bg) · Semantic × 5 · defaults: Dot, Standard, no bg, Neutral.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Status Indicator / Component set). Columns: Instance · Type · Size · Has bg · Semantic · Label. Rows ordered by type, then size/background, then semantic.

## 08 Accessibility

- **Role**: plain text; dot and icon are `aria-hidden`. The label carries the meaning (WCAG 1.4.1).
- **Shape**: the Icon type gives each semantic its own shape, so status doesn't depend on colour.
- **Contrast (graphics, need 3:1)**: light on white: Success 4.6, Warning 4.6, Danger 4.4, In Progress 6.1, Neutral 4.2; on the Compact grey pill all stay at 3.8:1 or more. Dark: 5.6:1 or more on the surface, 3.8:1 or more on the pill. Label 14.6:1.
- **Live updates**: announce changes from a polite live region around the row or panel, not on the indicator.
- **Forced colours**: dot and icon switch to CanvasText.

## 09 Content & localization

- 1-2 words, sentence case: "In review", "Failed".
- Allow 30% growth for translations.
- Right-to-left: the dot/icon moves to the start automatically.

## 10 Related components

- **Badge**: tinted label for status or category.
- **Priority Indicator**: priority instead of state.
- **Icon Badge**: icon-only round badge.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.1 | 2026-12-11 | Warning uses `color-icon-pending`, Neutral uses `color-icon-subtle` (contrast). |
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. New status glyphs in `StatusIcons.tsx`. No new tokens. |

## Before publishing checklist

- [x] Warning and Neutral colours decided (2026-12-11).
- [ ] Figma updated to the darker Warning and Neutral.
- [ ] Gaps confirmed (guess).
- [ ] Decide whether has bg is allowed at Standard size.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
