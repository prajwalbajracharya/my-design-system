# Avatar Group

An Avatar Group shows a few people as overlapping avatars, with a "+N" chip when there are more than fit. Three sizes: SM, MD, LG.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Avatar Group (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/AvatarGroup/AvatarGroup.tsx` · import `{ AvatarGroup }` from the package |

> **Where the sizes came from.** One 2x screenshot (Size × Overflow), no Figma file. Avatar sizes (28/36/40), overlaps (4/4/6px) and the overflow fill (#E5EFFF) were measured and match existing tokens exactly, including the `component-avatar-group-*` tokens that already existed. The 2px ring was measured. Overflow behaviour (how many to show) is a guess.

## 01 Purpose / when to use

**When to use**
- Assignees, participants or reviewers of one item, where space is tight.

**When not to use**
- One person: use **Avatar**.
- A full list of people people need to read: use a list with names.

## 02 Anatomy

1. **Avatars**: Avatar at the group's size, each with a 2px cut-out ring in the surface colour. Later avatars sit on top.
2. **Overflow chip** ("+N"): shown only when there are more people than `max`. Same size as the avatars.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Size | `size` | `sm`, `md`, `lg` | `md` [needs input: Figma default] |
| Overflow | — (derived) | True when `people.length > max` | |
| — | `people` | `{ name, src?, initials? }[]` | — (required) |
| — | `max` | circles shown, counting "+N" | 3 *(guess, from the screenshot)* |
| — | `label` | group name for screen readers | "{n} people" |
| — | `moreLabel` | `(n, names) => string` | "{n} more: {names}" |

```tsx
import { AvatarGroup } from '@my-ds/components';

<AvatarGroup people={[{ name: 'Ana Bell' }, { name: 'Ben Okafor' }, { name: 'Chen Li' }]} />
<AvatarGroup size="sm" max={3} people={team} label="Reviewers" />  {/* 5 people: 2 avatars + "+3" */}
```

## 04 Behavior & states

Static. Hidden names show as a native tooltip on the "+N" chip and are read by screen readers. [needs input: should "+N" open a popover with the full list? It would then become a button with hover, pressed and focus states.]

## 05 Sizing & tokens

| Size | Avatar | Overlap | Token |
|---|---|---|---|
| SM | 28px (Avatar SM) | −4px | `component-avatar-group-overlap-1` |
| MD | 36px (Avatar MD) | −4px | `component-avatar-group-overlap-1` |
| LG | 40px (Avatar LG) | −6px | `component-avatar-group-overlap-2` |

| | Token | Light | Dark |
|---|---|---|---|
| Ring (2px, outside the circle) | `color-border-surface`, `border-width-thick` | #FFFFFF | #1A2D36 |
| Overflow fill | `component-color-background-avatar-group-overflow` | #E5EFFF (exact) | #00265F |
| Overflow text | `color-text-core` | #0058DB (exact) | #89B9FF |

The ring uses the surface colour, so on a different background (e.g. the grey page) set `--color-border-surface` to that background on the group's container.

## 06 Mobile & touch

Not interactive. If "+N" becomes a button, it needs at least 44pt (iOS) / 48dp (Android) / 24px (WCAG 2.5.8).

## 07 Usage

**Do**
- Keep groups short: 3 to 5 circles.
- Put the most relevant people first (e.g. owner).

**Don't**
- Don't mix sizes in one group.
- Don't use a group for one or two people if names fit; show names instead.

**Rules**
1. "+N" counts people not shown, never the total.
2. The overflow chip always sits last.

## Variants

Family page: **Avatars** [needs input: confirm family name].

**Avatar Group** · 6 instances · Size × 3 · Overflow × 2 · default: MD, Overflow False [needs input].

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Avatar Group / Component set). Columns: Instance · Size · Overflow · Avatars shown · Overlap.

## 08 Accessibility

- **Role**: `role="group"` named "{n} people" (or `label`). Each avatar is an image named by the person; "+3" is read as "3 more: Chen Li, Dana Ruiz, Eli Stone".
- **Contrast**: overflow text 5.3:1 (light).
- **Forced colours**: ring drawn in Canvas so avatars stay separate.

## 09 Content & localization

- Translate `label` and `moreLabel`.
- Right-to-left: the stack runs right to left automatically (logical margins).

## 10 Related components

- **Avatar**: the single-person building block.
- **Counter**: a count without faces.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. Uses the existing avatar-group tokens; no new tokens. |

## Before publishing checklist

- [ ] Default `max` and overflow rule confirmed.
- [ ] "+N" interactivity decided.
- [ ] Owner and Figma link filled in.
