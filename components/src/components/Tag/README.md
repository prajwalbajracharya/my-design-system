# Tag

A Tag labels content with a keyword or category that the person can remove: rectangular, with a 1px border (Figma "Standard tag").

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-10 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Tag (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/Tag/Tag.tsx` · import `{ Tag }` from the package |

> **Where the sizes came from.** One 2x screenshot (Enabled, Hover, Pressed, Focused, Disabled), no Figma file. Height (24px), border, padding, gap, the focus ring and all colours were measured. The light hover fill (#FAFAFA) had no token, so two component tokens were added: `component-color-background-tag-hover` and `-tag-pressed` (dark values are guesses). Candidate size tokens sit in `Tag.css` as `--ds-tag-*`.

## 01 Purpose / when to use

**When to use**
- Keywords or categories on an item that the person manages: topics on a document, labels on a ticket.
- A list of applied filters shown above results.

**When not to use**
- Values inside a form field: use **Input Chip**.
- A status the person can't remove: use **Badge** or **Status Indicator**.
- Tags proposed by AI: use **AI Tag**.

## 02 Anatomy

1. **Container**: 1px border, 4px corners, surface fill.
2. **Label**.
3. **Remove icon (X)**: shows what the tag does. The whole tag is the remove target.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| State | (interaction) + `disabled` | Enabled, Hover, Pressed, Focused, Disabled | Enabled |
| Label | `children` | text (required) | — |
| — | `onRemove` | function; omit for a static tag with no X | — |
| — | `removeLabel` | accessible name | "Remove {label}" |

```tsx
import { Tag } from '@my-ds/components';

<Tag onRemove={() => removeTopic('design')}>Design</Tag>
<Tag disabled onRemove={...}>Archived</Tag>
```

## 04 Behavior & states

| State | Fill | Border | Text / X |
|---|---|---|---|
| Enabled | `color-background-surface-default` | `color-border-neutral-subtle` | `color-text-default` / `color-icon-default` |
| Hover | `component-color-background-tag-hover` (new) | same | same |
| Pressed | `component-color-background-tag-pressed` (new) | same | same |
| Focused (keyboard) | as Enabled + 2px `color-border-focus` ring, 1px gap | same | same |
| Disabled | as Enabled | `color-border-disabled` | `color-text-disabled` / `color-icon-disabled` |

- One focusable element: the remove `<button>` is stretched over the whole tag, so hover, press and focus apply to the tag as in Figma.
- **Remove**: click/tap anywhere on the tag, or focus it and press Enter, Space, Delete or Backspace. Move focus to the next tag afterwards.
- **Disabled** tags can't be removed and are skipped by Tab.
- [needs input: should clicking the label do something else (e.g. filter by this tag)? Today the whole tag removes.]

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Height | 24px | `size-400` |
| Padding inline | 8px inside the 1px border | `space-inset-sm` |
| Label–X gap | 8px | `space-inline-sm` |
| X icon box | 16px (glyph 8px) | `size-200` |
| Corners *(guess, measured 4-5)* | 4px | `corner-radius-200` |
| Border | 1px | `border-width-standard` |
| Text style | 14/18, 400 | `label-md-regular` |
| Focus ring | 2px, 1px offset | `border-width-thick`, `border-width-standard` |

New tokens (in `alias.*.tokens.json`, built by `tokens/scripts/build_alias.py`): `component.color.background.tag-hover` = neutral.50 | neutral-tint.800, `component.color.background.tag-pressed` = neutral.100 | neutral-tint.700.

## 06 Mobile & touch

- The whole tag (24px tall) is the target, which meets WCAG 2.5.8 (24px). It doesn't reach iOS 44pt / Android 48dp; keep 8px between tags. [needs input: larger touch size?]

## 07 Usage

**Do**
- Keep labels to 1-3 words.
- Use tags for things the person can change.

**Don't**
- Don't use colour or icons to give tags meaning; use Badge for status.
- Don't mix Tags and Input Chips in one group.

**Rules**
1. One tag = one keyword.
2. If it can't be removed, it isn't a Tag: use Badge.

## Variants

Family page: **Tags & Chips** [needs input: confirm family name].

**Tag** · 5 instances · State × 5 · default: Enabled.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Tag / Component set). Columns: Instance · State · Label · Remove (X).

## 08 Accessibility

- **Role**: label text plus a `<button>` named "Remove {label}".
- **Keyboard**: Tab to the tag; Enter/Space/Delete/Backspace removes. Disabled tags are skipped.
- **Focus**: 2px ring around the whole tag (WCAG 2.4.7, 2.4.11).
- **Contrast**: text 14.6:1 on the surface. The border is 1.6:1; that is fine because the label, not the border, identifies the tag (WCAG 1.4.11 applies to the focus ring, which is 6.1:1). Disabled text is exempt (WCAG 1.4.3).
- **Forced colours**: focus uses Highlight; disabled uses GrayText.

## 09 Content & localization

- Sentence case or as entered. About 20 characters max; allow 30% growth.
- Pass `removeLabel` in the person's language.
- Right-to-left mirrors automatically.

## 10 Related components

- **Input Chip**: values in a field (grey pill, X only).
- **AI Tag**: tags proposed by AI.
- **Badge**: static, coloured status labels.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. New tokens `component.color.background.tag-hover` and `tag-pressed`. |

## Before publishing checklist

- [ ] Corner radius and dark hover/pressed values confirmed (guesses).
- [ ] Decide whether the label can have its own action.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
