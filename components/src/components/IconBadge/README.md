# Icon Badge

An Icon Badge is a round, non-interactive badge that holds one icon. It marks an item with a status or category where there's no room for a label, or next to text that already says it.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Icon Badge (run `npm run storybook` in `components/`). Hosted: Design System Storybook artifact. |
| **Code** | `components/src/components/IconBadge/IconBadge.tsx` · import `{ IconBadge }` from the package |

> **Where the sizes came from.** One 2x screenshot (8 semantics × Standard/Compact/Ultra Compact). Circle sizes 36/32/24px were measured and map to `size-600/550/400`. Icon sizes were estimated from the glyph size; PJ confirmed them as final on 2026-12-11. Colours are the same `.badge-tone` as Badge. No new tokens.

## 01 Purpose / when to use

**When to use**
- A status or category on an avatar, list item, card or table cell where a text label won't fit.
- Next to a heading or name, when the text nearby already explains it ("Verified" + check).
- To mark AI content compactly: the AI semantic shows the sparkle.

**When not to use**
- When people need to read the status: use **Badge** with a label.
- For something clickable: use an icon-only Button (Tertiary, with a label).
- For a count: use a counter/notification dot. [not built yet]

## 02 Anatomy

1. **Container**: circle, tinted fill, 1px border inside.
2. **Icon**: centred, in the semantic's icon colour. AI: the gradient sparkle.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Semantic | `semantic` | `positive`, `critical`, `support`, `core`, `success`, `warning`, `neutral`, `ai` | `neutral` |
| Size | `size` | `standard`, `compact`, `ultra-compact` | `standard` |
| Icon (instance swap) | `icon` | any icon node. Required, except AI shows the sparkle when omitted | — |
| — | `label` | accessible name ("Verified") | none (decorative) |

```tsx
import { IconBadge } from '@my-ds/components';

<IconBadge semantic="success" icon={<CheckIcon />} label="Verified" />
<IconBadge semantic="ai" size="ultra-compact" label="AI generated" />
<IconBadge semantic="warning" icon={<ClockIcon />} />  {/* decorative: text nearby says "Pending" */}
```

Semantics, their token roles (Positive → `info`, Warning → `pending`) and meanings are the same as Badge: Positive = information, Support or Core = anything that doesn't fall under another semantic (Core is the primary colour).

## 04 Behavior & states

Static: no hover, pressed, focus or disabled states. Never focusable. If it needs a tooltip, put the tooltip on the item it sits on, not on the badge. [needs input: should Icon Badge support a tooltip?]

## 05 Sizing & tokens

| | Standard | Compact | Ultra Compact |
|---|---|---|---|
| Diameter | 36px `size-600` | 32px `size-550` | 24px `size-400` |
| Icon | 20px `size-300` | 20px `size-300` | 16px `size-200` |
| Corners | `corner-radius-rounded` | same | same |
| Border | 1px `border-width-standard`, inside | same | same |

Colours: see Badge 05 (shared `.badge-tone`): fill `color-background-{role}-subtle`, border `color-border-{role}-subtle`, icon `color-icon-{role}`; Neutral uses `color-icon-default`; AI uses the gradient fill and border and the gradient sparkle.

Candidate component tokens in `IconBadge.css`: `--ds-icon-badge-size`, `--ds-icon-badge-icon-size`. [needs input: promote to `component.icon-badge.*`?]

## 06 Mobile & touch

Not interactive, so touch-target rules don't apply. Ultra Compact (24px) is the smallest; don't scale it below that.

## 07 Usage

**Do**
- Give it a `label` unless nearby text already says the same thing.
- Use one icon per meaning, consistently across the app.
- Match size to its neighbour: Ultra Compact next to 14px text, Compact or Standard next to avatars and titles.

**Don't**
- Don't use it as a button.
- Don't put text or numbers inside it.
- Don't pass a different icon to the AI semantic.
- Don't rely on it alone for important status: show a labelled Badge too.

**Rules**
1. One icon, centred.
2. Meaningful badges have a `label`; decorative ones don't.
3. AI always uses the sparkle.

## Variants

Family page: **Status & Feedback Indicators**.

**Icon Badge** · 24 instances · 8 semantics × 3 sizes · defaults: Neutral, Standard · AI uses the sparkle.

Columns: Instance · Semantic · Size · Icon. Rows ordered by semantic, then size. Live table on the review page (`components/docs/badge.html`) and in Storybook (Components / Icon Badge / Component set).

Supporting component: shares **.badge-tone** with Badge (see Badge).

## 08 Accessibility

- With `label`: `role="img"` + `aria-label`, read as one image ("Verified, image").
- Without `label`: `aria-hidden="true"`; use only when visible text says the same thing.
- The icon inside is always `aria-hidden`.
- Contrast (icons on fill, default theme): light 3.7:1 or more, dark 6.0:1 or more. Pass 3:1 for graphics.
- Forced colours: the circle border stays visible.

## 09 Content & localization

- `label`: 1 to 3 words, sentence case, says the meaning not the picture ("Verified", not "Check mark").
- Translate the `label`. Icons should not depend on culture-specific symbols.

## 10 Related components

- **Badge**: the labelled version, same semantics.
- **Button** (icon-only): when the icon does something.
- **Avatar**: Icon Badge can sit on an avatar's corner. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | Icon sizes and semantic meanings confirmed by PJ. |
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. Shares `.badge-tone` and `AiSparkleIcon` with Badge. No new tokens. |

## Before publishing checklist

- [x] Icon sizes confirmed (PJ, 2026-12-11).
- [ ] Tooltip decision.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass.
