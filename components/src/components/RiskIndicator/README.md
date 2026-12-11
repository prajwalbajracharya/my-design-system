# Risk Indicator

A Risk Indicator shows a risk level as a letter in a circle: H (High), M (Moderate), L (Low) or NA (not available). It comes in two types (Subtle ring, Prominent fill) and five sizes (SM to 2XL).

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Ready (best guesses accepted 2026-12-11; owner and Figma link still open) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Risk Indicator (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/RiskIndicator/RiskIndicator.tsx` · import `{ RiskIndicator }` from the package |

> **Where the sizes came from.** One 2x screenshot (Size × Risk × Type), no Figma file. Circle sizes (16/20/24/28/36), ring widths and letter sizes were measured; Subtle ring colours match tokens exactly. NA letter size was a best guess, accepted as final on 2026-12-11. Prominent fills are one step darker than the screenshot (see 05). Candidate component tokens sit in `RiskIndicator.css` as `--ds-risk-*`.

## 01 Purpose / when to use

**When to use**
- A compact risk level in tables, cards, charts and profile headers, where space is tight.

**When not to use**
- When there's room for the word: use **Status Indicator** or **Badge** with "High risk".
- Task priority: use **Priority Indicator**.

## 02 Anatomy

1. **Circle**: Subtle = coloured ring on no fill; Prominent = filled circle.
2. **Letter(s)**: H, M, L or NA, bold.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Risk | `risk` | `high`, `moderate`, `low`, `na` | — (required) |
| Type | `variant` | `subtle`, `prominent` | `subtle` |
| Size | `size` | `sm`, `md`, `lg`, `xl`, `2xl` | `md` |
| — | `abbreviation` | 1 to 2 characters | H / M / L / NA |
| — | `label` | text (screen reader + tooltip) | "High risk", "Moderate risk", "Low risk", "Risk not available" |

```tsx
import { RiskIndicator } from '@my-ds/components';

<RiskIndicator risk="high" />
<RiskIndicator risk="moderate" variant="prominent" size="xl" />
<RiskIndicator risk="low" abbreviation="B" label="Riesgo bajo" />  {/* translated */}
```

## 04 Behavior & states

Static: no hover, focus or disabled states. The full meaning shows as a native tooltip (`title`) on mouse hover. Switch to the DS Tooltip once it exists.

## 05 Sizing & tokens

| Size | Circle | Ring | Letter (H/M/L) | NA letters |
|---|---|---|---|---|
| SM | 16px `size-200` | 1px `border-width-standard` | 10px (`font-size-100` − 2px; no 10px token) | 70% |
| MD | 20px `size-300` | 1px | 12px `font-size-100` | 70% |
| LG | 24px `size-400` | 2px `border-width-thick` | 14px `font-size-200` | 70% |
| XL | 28px `size-500` | 2px | 16px `font-size-300` | 70% |
| 2XL | 36px `size-600` | 2px | 24px `font-size-500` | 70% |

Letters are bold 600 (`font-weight-bold`).

| Risk | Subtle ring / letter | Prominent fill (letter `color-text-on-strong`) |
|---|---|---|
| High | `color-border-critical-strong` / `color-text-critical` | `color-background-critical-strong` #BC2058 (screenshot #D8356A) |
| Moderate | `color-border-pending-strong` / `color-text-pending` | `color-background-pending-strong` #B04D00 (screenshot #E17017) |
| Low | `color-border-success-strong` / `color-text-success` | `color-background-success-strong` #007228 (screenshot #158839) |
| N/A | `color-border-neutral-subtle` / `color-text-subtle` | `color-background-neutral-strong` #5D5D5D (exact) |

White on the screenshot's Moderate orange (#E17017) is 3.2:1, which fails for letters this small. Using `background-{role}-strong` for all four keeps one rule (same as Counter) and passes 4.5:1. The screenshot's NA letters were light grey (#A3A3A3, 2.5:1); this uses `color-text-subtle` (6.6:1). Both changes confirmed 2026-12-11.

## 06 Mobile & touch

Not interactive. On touch screens the tooltip is not available, so show the word nearby (column header, legend) wherever the letter alone could be unclear.

## 07 Usage

**Do**
- Add a legend or column header ("Risk") the first time letters appear.
- Use one size per table or list.

**Don't**
- Don't rely on colour alone; the letter carries the level (WCAG 1.4.1).
- Don't mix Subtle and Prominent in the same column.

**Rules**
1. Letters stay 1 to 2 characters. Longer translations go in `label`, not `abbreviation`.
2. NA means "no assessment", not "no risk". Use Low for low risk.

## Variants

Family page: **Status & Feedback Indicators**.

**Risk Indicator** · 40 instances · Size × 5 · Type × 2 · Risk × 4 · default: Subtle, MD.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Risk Indicator / Component set). Columns: Instance · Size · Type · Risk · Letter.

## 08 Accessibility

- **Role**: `role="img"` with `aria-label` "High risk" etc.; the letter is hidden from screen readers so it isn't read as "H".
- **Contrast** (light): Subtle letters 4.75:1 or more on white; Prominent white letters 5.4:1 or more. Dark: Subtle letters use the dark-mode text tokens; Prominent fills are the same as light.
- **Forced colours**: ring forced to CanvasText.

## 09 Content & localization

- Translate both `abbreviation` and `label`. Letters must match the translated words (e.g. Spanish A / M / B for Alto / Medio / Bajo).
- Right-to-left: no change.

## 10 Related components

- **Priority Indicator**: priority, not risk.
- **Status Indicator**, **Badge**: when the word fits.
- **Counter**: same Prominent/Subtle colour rule.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | All best guesses accepted as final; open questions closed. |
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. No new tokens. |

## Before publishing checklist

- [x] Prominent fills and NA letter colour confirmed (2026-12-11).
- [x] NA letter size and SM 10px letter confirmed (2026-12-11).
- [x] Default Type and Size confirmed (2026-12-11): Subtle, MD.
- [ ] Owner and Figma link filled in.
