# Badge

A Badge is a small, non-interactive label that shows the status or category of something: "Paid", "Overdue", "Beta", "AI generated".

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Badge (run `npm run storybook` in `components/`). Hosted: Design System Storybook artifact. |
| **Code** | `components/src/components/Badge/Badge.tsx` · import `{ Badge }` from the package |

> **Where the sizes came from.** There was no Figma file, only one 2x screenshot of the set (8 semantics × Standard/Compact). Heights (26px and 20px) and colours were measured from it; every fill and border colour matched an existing alias token exactly. Padding, gap and icon size were estimated and mapped to the nearest token; PJ confirmed them as final on 2026-12-11. No new tokens were added: candidate component tokens sit in `Badge.css` as `--ds-badge-*` (sizes now confirmed; they can move to `component.tokens.json`).

## 01 Purpose / when to use

Use a Badge to label an item with a short status or category that a person scans for, in tables, lists, cards and headers.

**When to use**
- A status that belongs to an item: "Paid", "Failed", "In review".
- A category or attribute: "Beta", "Admin", "New".
- To mark content made by AI: the AI semantic.

**When not to use**
- To tell a person something happened or needs attention: use an Inline Alert or Toast. [not built yet]
- For something people click to filter or remove: use a Chip or Tag. [not built yet]
- For a count on an icon ("3 unread"): use a counter/notification dot. [not built yet]
- For an icon on its own: use **Icon Badge**.

## 02 Anatomy

1. **Container**: tinted fill, 1px border, 4px corners.
2. **Leading icon** (optional, Figma "Has Icon"): decorative, in the semantic's icon colour.
3. **Label**: one or two words, in the semantic's text colour.
4. **AI sparkle** (AI semantic only): trailing gradient sparkle, added automatically.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Semantic | `semantic` | `positive`, `critical`, `support`, `core`, `success`, `warning`, `neutral`, `ai` | `neutral` |
| Size | `size` | `standard`, `compact` | `standard` |
| Has Icon | `icon` | any icon node; omit for No | none |
| Label | `children` | text (required) | — |

All native `<span>` attributes pass through (`id`, `title`, `aria-*`, `ref`, `className`).

```tsx
import { Badge } from '@my-ds/components';

<Badge semantic="success">Paid</Badge>
<Badge semantic="warning" size="compact" icon={<ClockIcon />}>Overdue</Badge>
<Badge semantic="ai">AI generated</Badge>  {/* sparkle added automatically */}
```

**Semantic names vs token roles.** The API keeps the Figma names. Two map to renamed token roles: **Positive → `info`** and **Warning → `pending`** (see `tokens/ALIAS-CHANGELOG.md`). Decided (PJ, 2026-12-10): props keep the Figma names.

| Semantic | Meaning |
|---|---|
| Positive | Information ("New", "Updated", "Info") |
| Critical | Error or failure ("Failed", "Blocked") |
| Support | Anything that doesn't fall under another semantic ("Beta", "Pro", a custom category) |
| Core | The primary colour ("Default", "Selected"). Can also be used for anything that doesn't fall under another semantic |
| Success | Done, healthy ("Paid", "Active") |
| Warning | Needs attention soon, pending ("Overdue", "Expiring") |
| Neutral | No status, plain category ("Draft", "Archived") |
| AI | Made or suggested by AI |

Meanings confirmed by PJ (2026-12-10). For "anything else", either Support or Core works: use Core when it should read as the app's primary colour, Support otherwise.

## 04 Behavior & states

A Badge is static: no hover, pressed, focus or disabled states (none appear in the Figma set). It never takes focus and does nothing when clicked.

- **Long labels**: the badge doesn't wrap. If it runs out of room it truncates with an ellipsis; keep labels short so this never happens.
- **Inside a disabled row**: the badge keeps its colours. [needs input: should badges dim inside disabled rows?]

## 05 Sizing & tokens

| | Standard | Compact |
|---|---|---|
| Height | 26px (4 + 18 line + 4) | 20px (2 + 16 line + 2) |
| Text style | `label-md-regular` (14/18, 400) | `label-sm-regular` (12/16, 400) |
| Padding block | 4px `space-0-25` | 2px `space-0-125` |
| Padding inline | 8px `space-inset-sm` | 4px `space-inset-xs` |
| Icon size | 16px `size-200` | 12px `icon-size-100` |
| Icon–label gap | 4px `space-inline-xs` | 4px `space-inline-xs` |
| Corners | 4px `corner-radius-200` | 4px `corner-radius-200` |
| Border | 1px `border-width-standard`, inside the box | same |

Padding includes the border (like a Figma inside stroke), so the outer size matches Figma.

**Colour** (shared `.badge-tone`, internal):

| Semantic | Fill | Border | Text | Icon |
|---|---|---|---|---|
| Positive | `color-background-info-subtle` | `color-border-info-subtle` | `color-text-info` | `color-icon-info` |
| Critical | `…-critical-subtle` | `…-critical-subtle` | `color-text-critical` | `color-icon-critical` |
| Support | `…-support-subtle` | `…-support-subtle` | `color-text-support` | `color-icon-support` |
| Core | `…-core-subtle` | `…-core-subtle` | `color-text-core` | `color-icon-core` |
| Success | `…-success-subtle` | `…-success-subtle` | `color-text-success` | `color-icon-success` |
| Warning | `…-pending-subtle` | `…-pending-subtle` | `color-text-pending` | `color-icon-pending` |
| Neutral | `color-background-neutral-subtle` | `color-border-neutral-subtle` | `color-text-default` | `color-icon-default` |
| AI | gradient `color-gradient-ai-background-subtle-start → -end` | gradient `color-gradient-ai-border-subtle-start → -end` | `color-text-default` | `color-icon-default`; sparkle uses `color-gradient-ai-background-strong-*` |

Light mode fills are role-50 and borders role-100; this matched the screenshot pixel for pixel. Dark mode uses the same tokens' dark values (not in the screenshot) *(guess: check the dark row on the review page)*.

Candidate component tokens (in `Badge.css`, not yet in `component.tokens.json`): `--ds-badge-padding-block`, `--ds-badge-padding-inline`, `--ds-badge-gap`, `--ds-badge-icon-size`, `--ds-badge-radius`. [needs input: promote to `component.badge.*` once sizes are confirmed?]

## 06 Mobile & touch

Badges are not interactive, so touch-target rules (iOS 44pt, Android 48dp, WCAG 2.5.8 24px) don't apply. Don't make a badge tappable; if the row it sits in is tappable, the row is the target.

- On small screens prefer Compact in dense lists and Standard in headers and cards.
- Keep the label readable at 200% text zoom: the badge grows with the text.

## 07 Usage

**Do**
- Keep labels to one or two words, sentence case: "In review", not "IN REVIEW".
- Pick the semantic by meaning, and use it the same way across the app.
- Use Compact in tables and dense lists, Standard elsewhere.
- Use the AI semantic for anything generated or suggested by AI.

**Don't**
- Don't rely on colour alone: the label must say the status (WCAG 1.4.1).
- Don't make a badge clickable or put a close button in it.
- Don't put more than two badges side by side on one item.
- Don't use the AI semantic for decoration, and don't add your own sparkle: it comes with the semantic.
- Don't change colours per app; re-theme with `theme.tokens.json`.

**Rules**
1. One badge = one status or category.
2. The label carries the meaning; the colour supports it.
3. Icon is optional and decorative.
4. AI always shows the trailing sparkle.

## Variants

Family page: **Status & Feedback Indicators**.

**Badge** · 32 instances · 8 semantics × 2 sizes × Has Icon Yes/No · defaults: Neutral, Standard, no icon. AI always adds the trailing sparkle.

Read the table as: one row per variant; the Instance column is the real component rendered in light and dark. The live table is on the review page (`components/docs/badge.html`) and in Storybook (Components / Badge / Component set).

Columns: Instance · Semantic · Size · Has Icon · AI sparkle · Label. Rows ordered by semantic, then size, then icon.

**Supporting component · .badge-tone** · internal CSS class shared with Icon Badge: one class per semantic sets fill, border, text and icon colour. Not published.

## 08 Accessibility

- **Role**: plain text in a `<span>`. Screen readers read the label in reading order.
- **Meaning**: carried by the label, not the colour (WCAG 1.4.1). If the label alone is unclear out of context, add context in the surrounding text or with `aria-describedby` on the item.
- **Icons**: the leading icon and AI sparkle are `aria-hidden`.
- **Contrast** (measured, default theme, text on badge fill): light 4.8:1 (Warning) to 13.2:1 (Neutral); dark 6.0:1 to 8.9:1. All pass 4.5:1. Icons are 3.7:1 or more (pass 3:1 for graphics).
- **Live updates**: if a badge changes while the person watches ("Saving" → "Saved"), announce it from the surrounding region (`aria-live="polite"`), not the badge.
- **Forced colours**: fills are replaced by the system; the border stays visible (also for AI).

## 09 Content & localization

- 1 to 2 words, about 16 characters max in English. Allow about 30% more for translations.
- Sentence case, no punctuation, no emoji.
- Use the same word for the same status everywhere ("Paid", never "Settled" on another screen).
- Right-to-left: icon and sparkle follow the reading direction automatically (flex layout).

## 10 Related components

- **Icon Badge**: the icon-only, round version with the same semantics.
- **Button**: actions. A badge is never an action.
- **Inline Alert, Toast**: messages that need attention. [not built yet]
- **Chip / Tag**: interactive, removable or filterable labels. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | Padding, gap and icon sizes confirmed as final by PJ. |
| 0.1.1 | 2026-12-10 | Semantic meanings and Figma prop names confirmed by PJ. |
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. New internal `.badge-tone` and shared `AiSparkleIcon`. No new tokens. |

## Before publishing checklist

- [x] Padding, gap and icon sizes confirmed (PJ, 2026-12-11).
- [x] Semantic meanings and prop names confirmed (Figma names, 2026-12-10).
- [ ] Dark mode checked against Figma.
- [ ] Decide whether badges dim inside disabled rows.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
