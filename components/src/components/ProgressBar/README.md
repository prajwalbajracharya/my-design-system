# Progress Bar

A Progress Bar shows how far a task with a known length has got (an upload, an import, a sync), and whether it is going well.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Progress Bar (run `npm run storybook` in `components/`). [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/ProgressBar/ProgressBar.tsx` · import `{ ProgressBar }` from the package |

> **Where the sizes came from.** There was no Figma file, only one screenshot of the set (4 semantics × 3 label layouts × 2 sizes) exported at 2x. Colours were sampled from it and match existing tokens exactly (fills are the role's 500 step, text is the role's text token). Bar thickness, spacing and text styles were measured from the screenshot and mapped to the nearest token; anything not certain is marked *(guess)*. Track thickness lives in local CSS variables for now (candidate component tokens, see 05).

## 01 Purpose / when to use

Use a Progress Bar when the system knows **how much** of a task is done and the person benefits from seeing it: file uploads, imports, exports, syncs, long saves.

**When to use**
- A task that takes more than about 2 seconds and has a measurable amount done (bytes, files, records).
- To report how the task is going: **Info** while it runs, **Warning** when it hits a recoverable problem, **Error** when it failed, **Success** when it finished.

**When not to use**
- The length is unknown and the wait is short: use a loader or skeleton. For a longer wait of unknown length, use the **indeterminate** Progress Bar (below) until the total is known.
- Moving through a multi-step form or flow: use the **Stepper**.
- Showing a static amount that is not a task (storage used, a score, a quota): use a meter. [not built yet; needs input: should Progress Bar double as a meter?]
- Under about 2 seconds: show nothing, or the Button loading state.

## 02 Anatomy

1. **Label**: what is progressing ("Document upload"). Label-md strong in Label Top / Bottom; regular subtle in Big Number. Also the accessible name.
2. **Value**: "70% complete" (Label Top / Bottom, right-aligned) or the **big number** "70%" above the bar (Big Number).
3. **Track**: full-width rounded bar in the track colour.
4. **Fill**: rounded bar from the start edge; colour follows the semantic.
5. **Helper / status text** (optional): "1 minute remaining". Warning, Error and Success add a leading **status icon** and take the role's text colour.
6. **Action** (optional): an inline text button at the end of the helper line, e.g. "Retry" on Error.

The track and fill are the internal base component **ProgressTrack** (shared with Stepper, not published).

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Semantic | `semantic` | `info`, `warning`, `error`, `success` | `info` |
| Size | `size` | `standard`, `compact` | `standard` |
| Label layout | `labelLayout` | `top` (Label Top), `bottom` (Label Bottom), `big-number` (Big Number) | `top` |
| Title text | `label` | string (required) | — |
| Progress | `value`, `max` | number, 0 to `max` (required unless indeterminate) | `0`, `100` |
| Indeterminate *(not in Figma)* | `indeterminate` | boolean: unknown length, sliding fill, no value shown | `false` |
| Value text | `valueText` | string; replaces "70% complete" / "70%" | derived from `value` |
| Helper text | `helperText` | text or node; omit to hide the line | — |
| Action | `action` | `{ label, onClick }` | — |

Other `<div>` attributes pass through (`className`, `id`, `data-*`, `aria-*`).

```tsx
import { ProgressBar } from '@my-ds/components';

<ProgressBar label="Document upload" value={70} helperText="1 minute remaining" />

<ProgressBar
  label="Document upload"
  value={70}
  semantic="error"
  helperText="TB_test.pdf failed to upload."
  action={{ label: 'Retry', onClick: retry }}
/>

<ProgressBar label="Import" value={3} max={5} valueText="3 of 5 files" labelLayout="big-number" size="compact" />

<ProgressBar label="Document upload" indeterminate helperText="Preparing files…" />
```

## 04 Behavior & states

| Semantic | When | Fill | Helper text + icon |
|---|---|---|---|
| Info | Running normally | core role (`component-color-background-progress-bar-fill`) | `color-text-subtle`, no icon |
| Warning | Running but hit a recoverable problem ("Connection lost. Retrying…") | `color-icon-pending` | `color-text-pending` + warning triangle (`color-icon-pending`) |
| Error | Stopped; the person needs to act | `color-icon-danger` | `color-text-danger` + error circle (`color-icon-danger`), usually with Retry |
| Success | Finished (normally at 100%) | `color-icon-success` | `color-text-success` + check (`color-icon-success`) |

- The app chooses the semantic; the component never switches it on its own (reaching 100% does not turn it green).
- Error keeps the bar at the value reached when it failed (70% in the design).
- The fill animates to a new value over `motion-duration-moderate` with `motion-easing-standard`; no animation with reduced motion.
- Values are clamped to 0 to `max` and the shown percentage is rounded.
- Action button: Rest `color-text-link`; Hover / Pressed `color-text-link-hover` + underline *(guess, not in Figma)*; Focused 2px `color-border-focus` ring, like Link.
- There is no Disabled, Hover or Pressed state for the bar itself: it is not interactive.

**Indeterminate** *(added 2026-12-11 at PJ's request; not in Figma, so the look is a guess)*
- A fill 30% of the track wide slides from the start edge to past the end, looping every `motion-duration-loop` (1.2s) with `motion-easing-in-out`. Right-to-left layouts slide the other way.
- No value text: "N% complete" and the big number are hidden (pass `valueText`, e.g. "Preparing…", to show something). Use Label Top or Label Bottom; Big Number has no number to show.
- Reduced motion: the fill stays still at the start edge; the helper text carries the status.
- Switch to a real `value` as soon as the total is known. Any semantic works, but it is meant for Info.

## 05 Sizing & tokens

| | Standard | Compact |
|---|---|---|
| Track thickness | 8px `size-100` | 4px `size-50` |
| Track / fill corners | `corner-radius-rounded` | `corner-radius-rounded` |
| Everything else | same | same |

Compact only changes the bar thickness; the text is the same size in both (as in the screenshot).

| Part | Token |
|---|---|
| Label (Top / Bottom) | `label-md-strong` (14/18, 600), `color-text-default` |
| Label (Big Number) | `label-md-regular` (14/18, 400), `color-text-subtle` (confirmed) |
| Value "70% complete" | `label-md-regular`, `color-text-subtle` |
| Big number "70%" | `titling-title-sm` (20/24, 600), `color-text-default` (confirmed) |
| Helper text and action | `text-sm` (12/18, 400) |
| Status icon | 16px box `size-200`, centred on the text line *(guess: no 16px icon-size token; nearest are 12 and 18)* |
| Text ↔ bar gap | 8px `space-stack-sm` |
| Line ↔ line gap (label → helper) | 4px `space-stack-xs` |
| Big number ↔ bar | 4px `space-stack-xs` |
| Icon ↔ helper text | 4px `space-inline-xs` |
| Label ↔ value, helper ↔ action | at least 8px `space-inline-sm` (space-between) |
| Width | fills its container (Figma frame is 280px) |

| Colour | Light | Dark |
|---|---|---|
| Track `component-color-background-progress-bar-track` | neutral-200 | neutral-700 **(new)** |
| Info fill `component-color-background-progress-bar-fill` | core-500 | core-300 **(new)** |
| Warning / Error / Success fill `color-icon-{pending,danger,success}` | 500 step | 300 step |

**Token change in this release:** the progress and stepper component colours had no dark values (the light grey track glowed on dark surfaces). Dark values were added in `tokens/scripts/build_alias.py` (marked **new** above and in the Stepper doc).

**Candidate component tokens** (local CSS variables in `ProgressTrack.css` until confirmed): `--ds-progress-track-height-standard` (`size-100`), `--ds-progress-track-height-compact` (`size-50`). [needs input: promote to `component.progress-bar.*` in `build_global.py`?]

## 06 Mobile & touch

- The bar is not interactive, so touch targets only apply to the **action**. Its text is 18px tall; on coarse pointers its hit area grows to 24px tall with an invisible overlay (WCAG 2.5.8) without moving the layout. It does not reach iOS 44pt / Android 48dp. [needs input: on touch-first screens, use a Button for Retry instead of the inline action?]
- The bar fills its container, so it works at any width. Label and value sit on one line and wrap if the label is long; keep labels short on phones.
- Prefer Compact in dense lists (one bar per file row), Standard as the main progress on a page or dialog.

## 07 Usage

**Do**
- Name what is progressing ("Document upload", "Importing contacts").
- Give a useful helper line: time left, files left, or what went wrong.
- On Error, say what failed and offer the fix (Retry) in the same line.
- Switch to Success when the task finishes, then remove or replace the bar after a moment.
- Use `valueText` for counts when they mean more than a percentage ("3 of 5 files").

**Don't**
- Don't use it for steps in a flow; use Stepper.
- Don't fake progress (a bar that jumps to 90% and waits). If you can't measure it, use a loader.
- Don't rely on colour alone: Warning, Error and Success always come with icon and text.
- Don't put more than one action in the helper line.
- Don't recolour fills per app; re-theme with `theme.tokens.json`.

**Rules**
1. Every Progress Bar has a `label`.
2. Warning, Error and Success always have helper text.
3. Error stays visible until the person acts or dismisses the task.
4. One semantic at a time; the app decides it.

## Variants

The Figma set is **4 semantics × 3 label layouts × 2 sizes = 24 instances**, plus **4 indeterminate** instances (Info × Label Top/Bottom × 2 sizes) added in code. The live set and the variants table (light and dark) are on the review page (`components/docs/progress-and-stepper.html`) and in Storybook (Components / Progress Bar / Component set).

| Label layout | Use |
|---|---|
| Label Top | Default. Label and value above the bar, helper below. |
| Label Bottom | When the bar should line up with other content above it (e.g. under a file row). |
| Big Number | When the percentage is the main message (a dedicated upload or import screen). |

Supporting component: **ProgressTrack** (internal): track + fill, thickness standard / compact / segment, used by Progress Bar and Stepper.

## 08 Accessibility

- **Role**: the track has `role="progressbar"` with `aria-valuenow`, `aria-valuemin` (0), `aria-valuemax` and `aria-valuetext` ("70%" or your `valueText`). Indeterminate leaves out the value attributes, which is how ARIA marks an unknown amount.
- **Name**: `aria-labelledby` points at the label. **Description**: `aria-describedby` points at the helper text.
- **Announcements**: the helper line is an `aria-live="polite"` region, so "Connection lost. Retrying…", errors and "All documents uploaded" are read out when they change, without moving focus. The visible "70% complete" is hidden from screen readers (it duplicates `aria-valuetext`); screen readers don't announce every percentage change.
- **Action**: a native `<button>` ("Retry"), reachable with Tab, Enter / Space to activate, visible focus ring.
- **Colour**: never the only signal; Warning / Error / Success add an icon and text (WCAG 1.4.1).
- **Contrast** (default theme): text passes 4.5:1 in both modes (light: subtle 6.6, pending 5.4, danger 5.3, success 6.1, link 6.1 on surface; dark: all 5.7 or more). Fill against track (WCAG 1.4.11, 3:1): light 3.5 to 4.9, dark 4.2 to 4.8. The track itself is decorative (1.25:1 light, 1.46:1 dark on surface).
- **Reduced motion**: no fill animation. **Forced colours**: track gets a border, fill uses `Highlight`.

## 09 Content & localization

- Label: 1 to 4 words, sentence case, a noun phrase ("Document upload").
- Value: "N% complete" by default. Localise with `valueText` (e.g. `"70 %"` in French, or a count); `aria-valuetext` follows it.
- Helper: one short sentence. Warning: say what is happening and that the system is handling it. Error: say what failed (name the file). Success: say what finished.
- Use the ellipsis character (…) for ongoing actions.
- Long labels wrap above the value; allow about 30% extra length for translations.
- Right-to-left: the fill grows from the right; the action moves to the left end.

## 10 Related components

- **Stepper**: progress through the steps of a flow (shares ProgressTrack).
- **Button**: loading state for actions under about 2 seconds; a standalone Retry on touch screens.
- **Link**: the action is styled like a small Link but is a button.
- **Inline Alert, Toast**: for errors that need more space than one line. [not built yet]
- **Skeleton, loaders**: short unknown-length waits. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. New internal ProgressTrack, new WarningIcon / ErrorIcon. Dark values added for the progress and stepper colour tokens. Indeterminate added (PJ); Big Number text sizes confirmed by PJ. |

## Before publishing checklist

- [ ] Status icon size confirmed (16px), and whether a 16px `icon-size` token is wanted.
- [ ] Track thickness promoted to component tokens (or kept local).
- [ ] Indeterminate look confirmed (30% sliding fill, 1.2s loop) and added to Figma.
- [ ] Meter use decided.
- [ ] Action hover style and touch approach for Retry decided.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Checked in light and dark, on page, surface and raised backgrounds.
- [ ] Screen reader pass (VoiceOver, NVDA): live announcements not too chatty.
