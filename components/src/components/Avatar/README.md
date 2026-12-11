# Avatar

An Avatar represents a person as their initials in a circle, in eight sizes from XS (24px) to 4XL (144px). Each size has a set place in the product.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Ready (best guesses accepted 2026-12-11; owner and Figma link still open) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Avatar (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/Avatar/Avatar.tsx` · import `{ Avatar }` from the package |

> **Where the sizes came from.** One 2x screenshot with sizes and usage notes, no Figma file. Circle sizes are given in the screenshot and match the size tokens; fill (#C7D6DE) and initials (#233A45) match `accent-6` tokens exactly. Initials sizes were measured; 2XL and 4XL fall between font-size tokens; the nearest tokens were accepted on 2026-12-11. Photo support is an addition, kept. Candidate component tokens sit in `Avatar.css` as `--ds-avatar-*`.

## 01 Purpose / when to use

**When to use**
- To show who owns, created, or is assigned to something, or who is signed in.

| Size | px | Where it's used (from the screenshot) |
|---|---|---|
| XS | 24 | Charts and reporting (e.g. dense chart labels) |
| SM | 28 | Dense data tables |
| MD | 36 | Tables |
| LG | 40 | Side sheet, popover |
| XL | 48 | Modals |
| 2XL | 60 | Mini profile card |
| 3XL | 96 | Profile settings |
| 4XL | 144 | Large profile header (best guess; none given) |

The screenshot names product screens (e.g. "LAI", "Informs Table", "TnA Modal"); they are written generically here so the DS stays app-agnostic.

**When not to use**
- Several people in a small space: use **Avatar Group**.
- Teams, companies or objects: not covered; Avatar is for people only.

## 02 Anatomy

1. **Circle**: neutral-tint fill.
2. **Initials**: first letter of the first and last name; XS shows only the first.
3. **Photo** *(addition)*: optional; covers the circle. Initials show if it fails to load.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Size | `size` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl` | `md` |
| (initials) | `name` | the person's full name | — (required) |
| — | `initials` | override text | from `name` |
| — | `src` | image URL | none |
| — | `decorative` | boolean | `false` |

```tsx
import { Avatar } from '@my-ds/components';

<Avatar name="Ana Bell" />                       {/* AB */}
<Avatar name="Ana Bell" size="xs" />             {/* A */}
<Avatar name="Ana Bell" size="3xl" src={photoUrl} />
<span><Avatar name="Ana Bell" size="sm" decorative /> Ana Bell</span>
```

## 04 Behavior & states

Static: no hover, focus or disabled states. To open a profile, wrap the avatar in a Link or Button (that control gets the focus ring). No presence dot or editable photo in this version.

## 05 Sizing & tokens

| Size | Circle | Initials |
|---|---|---|
| XS | 24px `size-400` | 12px `font-size-100`, 1 letter |
| SM | 28px `size-500` | 12px `font-size-100` |
| MD | 36px `size-600` | 14px `font-size-200` |
| LG | 40px `size-700` | 14px `font-size-200` |
| XL | 48px `size-800` | 16px `font-size-300` |
| 2XL | 60px `size-900` | 24px `font-size-500` |
| 3XL | 96px `size-1000` | 28px `font-size-600` |
| 4XL | 144px `size-1100` | 42px `font-size-1000` |

| | Token | Light | Dark |
|---|---|---|---|
| Fill | `color-background-accent-6` | #C7D6DE (exact) | #324D5A |
| Initials | `color-text-accent6` | #233A45 (exact) | #C7D6DE |
| Weight | `font-weight-regular` | 400 | |
| Radius | `corner-radius-rounded` | full | |

All avatars use one colour, as in the screenshot (no per-person colours).

## 06 Mobile & touch

Not interactive. A wrapping control needs at least 44pt (iOS) / 48dp (Android) / 24px (WCAG 2.5.8): XS to LG avatars need extra padding to reach 44/48.

## 07 Usage

**Do**
- Use the size listed for the place you're designing.
- Show the person's name next to the avatar wherever space allows, and mark the avatar `decorative`.

**Don't**
- Don't put more than two initials.
- Don't scale avatars to in-between sizes.

**Rules**
1. One size per list or table.
2. Initials come from the display name; override them only for names where the default is wrong.

## Variants

Family page: **Avatars**.

**Avatar** · 8 instances · Size × 8 · default: MD.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Avatar / Component set). Columns: Instance · Size · px · Initials · Usage.

## 08 Accessibility

- **Role**: `role="img"` named by `name`, so screen readers say "Ana Bell", not "A B". With `decorative`, it is hidden.
- **Photos** get an empty `alt`; the name is on the container.
- **Contrast**: initials 8.0:1 (light), 6.0:1 (dark).
- **Forced colours**: 1px outline keeps the circle visible.

## 09 Content & localization

- Initials use the first character of each word, so they work for accented and non-Latin names; override `initials` where the culture orders names differently.
- Right-to-left: no change.

## 10 Related components

- **Avatar Group**: overlapping avatars with "+N".

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | All best guesses accepted as final; open questions closed. |
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. No new tokens. |

## Before publishing checklist

- [x] 2XL and 4XL initials sizes confirmed (2026-12-11).
- [x] Photo support kept, one colour for all (2026-12-11).
- [x] Generic usage wording and 4XL usage (2026-12-11).
- [ ] Owner and Figma link filled in.
