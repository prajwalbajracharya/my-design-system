# Skeleton

A Skeleton is a grey placeholder in the shape of content that is still loading: a block for an image or card, a circle for an avatar, bars for lines of text. It shows the layout before the content arrives, so the page doesn't jump.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Skeleton (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/Skeleton/Skeleton.tsx` · import `{ Skeleton }` from the package |

> **Where the sizes came from.** One 2x screenshot (Rectangle, Circle, Text in SM/MD/LG), no Figma file. Measured: Rectangle 80 × 40px with 4px corners, Circle 24px, Text bars 80px wide and as tall as the font size (12/14/16px), fully rounded, 20px apart. Fill #E6E6E6 = existing `component-color-background-skeleton-base`. The pulse animation, multi-line behaviour and default text width are *guesses*. New tokens: `component-skeleton-*`.

## 01 Purpose / when to use

**When to use**
- Content with a known layout is loading: lists, cards, tables, profile headers.
- First load of a page or panel, when a spinner would make the page jump later.

**When not to use**
- A short action in place (saving, sending): use **Loading Bubbles** in the Button.
- The layout is unknown: use **Loading Bubbles**.
- Empty states (nothing to load): use an empty-state message.

## 02 Anatomy

1. **Shape**: rectangle, circle or text bar, filled with the skeleton colour.
2. **Pulse** (motion): the fill fades to the highlight colour and back.
3. **Text group** (Text with `lines` > 1): stacked bars, the last one shorter.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Shape | `shape` | `rectangle`, `circle`, `text` | `rectangle` |
| Text size | `size` | `sm` (12px), `md` (14px), `lg` (16px) | `md` |
| — | `lines` | number of text bars | `1` |
| — | `width` | any CSS length | rectangle 80px · circle 24px · text 100% |
| — | `height` | any CSS length (rectangle only) | 40px |
| — | `static` | `true` turns the pulse off | `false` |

```tsx
import { Skeleton } from '@my-ds/components';

<div aria-busy="true" aria-label="Loading profile">
  <Skeleton shape="circle" width="40px" />
  <Skeleton shape="text" size="lg" width="60%" />
  <Skeleton shape="text" size="sm" lines={3} />
</div>
```

## 04 Behavior & states

No interactive states. While content loads the fill pulses between `skeleton-base` and `skeleton-highlight`, one cycle every `component-skeleton-duration` (1200ms, `motion-duration-loop`) with `motion-easing-in-out` *(guess; [needs input: pulse vs. shimmer sweep])*. Off under `prefers-reduced-motion: reduce` and with `static`. Replace the skeletons with the content in one step when it arrives; don't fade each one separately.

## 05 Sizing & tokens

| | Rectangle | Circle | Text SM | Text MD | Text LG |
|---|---|---|---|---|---|
| Default size | 80 × 40px | 24 × 24px `size-400` | 100% × 12px | 100% × 14px | 100% × 16px |
| Height token | `size-700` | `size-400` | `component-skeleton-text-height-sm` (`font-size-100`) | `-md` (`font-size-200`) | `-lg` (`font-size-300`) |
| Corners | 4px `component-skeleton-radius-rectangle` | round | round `component-skeleton-radius-text` | round | round |
| Line gap | — | — | 20px `component-skeleton-text-gap` (`space-1-25`) | same | same |

- 80px has no size token: the default rectangle width is `2 × size-700`. Always pass the real content size.
- Last bar of several: 60% wide *(guess)*.
- Colours: `component-color-background-skeleton-base` (#E6E6E6 light · #2E2E2E dark), `-highlight` (#F4F4F4 · #444444).

## 06 Mobile & touch

Not interactive. Use the same layout as the content on each breakpoint, so nothing shifts when it loads.

## 07 Usage

**Do**
- Match the size and position of the real content.
- Mark the loading region with `aria-busy="true"` and a label.
- Show at most one skeleton per content item (one circle + text, not a dozen pieces).

**Don't**
- Don't use skeletons for content that loads in under ~300ms *(guess)*; it flickers.
- Don't put text, icons or borders on a skeleton.
- Don't leave skeletons up when loading fails: show an error.

**Rules**
1. Skeletons are always `aria-hidden` (built in); the container announces loading.
2. Text bar height = font size of the text it stands for (SM/MD/LG).
3. Pulse off under reduced motion (built in).

## Variants

Family page: **Status & Feedback Indicators** [needs input: or a "Loading" family page].

**Skeleton** · 5 instances · Shape × 3 · Text size × 3 · default: Rectangle.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / Skeleton / Component set). Columns: Instance · Shape · Text size · Size · Corners.

## 08 Accessibility

- **Hidden**: every skeleton is `aria-hidden="true"`; it has no meaning on its own.
- **Busy state**: the region that is loading sets `aria-busy="true"` and an accessible name ("Loading profile"); when content arrives, remove `aria-busy`. For long loads, add a polite status message.
- **Motion**: pulse off under `prefers-reduced-motion: reduce`; it is slow and never flashes.
- **Contrast**: decorative, so 1.4.11 does not apply. Light #E6E6E6 on white is faint by design.
- **Forced colours**: fills switch to GrayText and stop pulsing.

## 09 Content & localization

No text. Right-to-left: the shorter last line aligns to the start automatically.

## 10 Related components

- **Loading Bubbles**: three-dot loader for actions and unknown layouts.
- **Avatar** (Circle), **Card**, **List** [not built yet]: typical content that skeletons stand in for.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. New `component-skeleton-*` tokens. |

## Before publishing checklist

- [ ] Pulse vs. shimmer confirmed.
- [ ] Multi-line last-line width confirmed (60%).
- [ ] Line gap 20px confirmed for all text sizes.
- [ ] Family page decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
