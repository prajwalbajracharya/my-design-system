# Stepper

A Stepper shows where a person is in a multi-step flow (a setup wizard, a long form split into pages), what they have finished and what is left.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Stepper (run `npm run storybook` in `components/`). [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Stepper/Stepper.tsx` · import `{ Stepper }` from the package |

> **Where the sizes came from.** One screenshot (2x export) of the set: "# of steps" 3, 4, 5 and 6, each with step 1 complete, step 2 current and the rest upcoming. Colours were sampled and match existing tokens exactly. The segment height uses the existing `component-size-stepper-segment-height` token (6px). Gaps and text styles were measured and mapped to the nearest token; uncertain values are marked *(guess)*.

## 01 Purpose / when to use

Use a Stepper at the top of a flow that has **3 to 6 named steps** done in order, so the person knows how far they are and what comes next.

**When to use**
- Setup and creation wizards ("Program details → Program settings → … → Review and activate").
- Long forms split into pages, where the steps are known up front.

**When not to use**
- One task with a measurable amount done (an upload): use **Progress Bar**.
- 2 steps: a heading like "Step 1 of 2" is enough. More than 6: group steps, or use a side list. [needs input: a vertical Stepper?]
- Steps that can be done in any order: use Tabs or a checklist. [not built yet]
- Site or app navigation: use navigation components.

## 02 Anatomy

Each step is one equal-width column:

1. **Segment**: 6px rounded bar across the column. Complete = full; Current = partly filled on a light core track; Upcoming = empty grey track.
2. **Step indicator**: 20px circle. Complete = filled core circle with a check; Current = light core circle with a core ring and the step number; Upcoming = light grey circle with a grey ring and a grey number.
3. **Step label**: "Program details". Complete and Current: core-strong colour, medium weight. Upcoming: subtle colour, regular weight.

Base components (internal, not published): **ProgressTrack** (the segment, shared with Progress Bar) and **StepIndicator** (the circle).

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| # of steps | `steps` | array of `{ label }`, 3 to 6 (a console warning outside that range) | — |
| Step state (per step) | `currentStep` | 0-based index; earlier steps are complete, later upcoming; `steps.length` = all complete | — |
| Current segment fill | `currentStepProgress` | 0 to 100: real progress within the current step | `0` |
| Clickable completed steps *(not in Figma)* | `onStepClick` | `(index) => void`; when set, completed steps are buttons | — |
| — | `aria-label` | accessible name of the stepper | `"Progress"` |
| — | `statusLabels` | `{ complete, current, upcoming }` screen-reader words | `completed`, `current step`, `not started` |

```tsx
import { Stepper } from '@my-ds/components';

<Stepper
  aria-label="Create program"
  currentStep={1}
  steps={[
    { label: 'Program details' },
    { label: 'Program settings' },
    { label: 'Competency settings' },
    { label: 'Add competencies' },
  ]}
/>
```

`currentStepProgress` follows real progress (PJ, 2026-12-11): pass how much of the current step is done, for example the share of its required fields filled in. The design's 30% is an example value. It is visual only; screen readers hear "current step".

```tsx
<Stepper
  aria-label="Create program"
  steps={steps}
  currentStep={2}
  currentStepProgress={(requiredDone / requiredTotal) * 100}
  onStepClick={(i) => goToStep(i)}
/>
```

## 04 Behavior & states

| Step state | Segment | Indicator | Label |
|---|---|---|---|
| Complete | 100% `stepper-segment-fill` | `color-background-core-strong` + white check (`color-icon-on-strong`) | `label-md` (500), `color-text-core-strong` |
| Current | `currentStepProgress` of `stepper-segment-fill` on `stepper-segment-current` | `step-indicator-current` fill, `component-color-border-stepper-segment-current` ring, number `color-text-core-strong` | `label-md` (500), `color-text-core-strong` |
| Upcoming | empty `stepper-segment-upcoming` | `step-indicator-upcoming` fill, `stepper-segment-upcoming` ring, number `color-text-subtle` | `label-md-regular` (400), `color-text-subtle` |

- By default the Stepper is **display only**, as in the design.
- With `onStepClick`, **completed steps become buttons** so people can go back and edit them *(added 2026-12-11 at PJ's request; states not in Figma, guesses)*. The whole column (segment, indicator, label) is the button. Hover and Pressed: label turns `color-text-link-hover` and is underlined. Focused: 2px `color-border-focus` ring, 4px gap, 4px corners. Current and upcoming steps are never clickable, so people can't skip ahead.
- Segment fills animate between values (`motion-duration-moderate`), none with reduced motion.
- No Error or Disabled step states are in the design. [needs input: a step with errors, e.g. after "Review" finds a problem?]

## 05 Sizing & tokens

| Part | Value | Token |
|---|---|---|
| Segment height | 6px | `component-size-stepper-segment-height` |
| Segment corners | pill | `corner-radius-rounded` |
| Gap between steps | 12px | `space-inline-md` |
| Segment ↔ indicator row | 8px | `space-stack-sm` |
| Indicator size | 20px | `size-300` |
| Indicator ring | 1px | `border-width-standard` |
| Indicator number | 12/16, 500 | `label-sm` |
| Check icon | 12px | `icon-size-100` |
| Indicator ↔ label | 8px | `space-inline-sm` |
| Label | 14/18 | `label-md` / `label-md-regular` |
| Width | fills its container; every step gets an equal column | — |

| Colour token | Light | Dark |
|---|---|---|
| `component-color-background-stepper-segment-fill` | core-500 | core-300 **(new)** |
| `component-color-background-stepper-segment-current` (current track) | core-200 | core-800 **(new)** |
| `component-color-border-stepper-segment-current` (current indicator ring) | core-200 **(was core-300)** | core-800 **(new)** |
| `component-color-background-stepper-segment-upcoming` (upcoming track and upcoming ring) | neutral-200 | neutral-700 **(new)** |
| `component-color-background-step-indicator-current` | core-100 | core-900 **(new)** |
| `component-color-background-step-indicator-upcoming` | neutral-100 | neutral-800 **(new)** |

**Dark values are new in this release**: these tokens had a single value for both modes.

**Ring colour** (best guess, PJ asked for one on 2026-12-11): `component-color-border-stepper-segment-current` is the only border token in the stepper, so it is taken to be the current indicator's ring. Its value moved from core-300 to core-200 to match the screenshot (core-800 in dark). The upcoming ring has no border token and reuses the upcoming segment colour (neutral-200), as in the screenshot.

## 06 Mobile & touch

- Display-only Steppers have no touch targets. With `onStepClick`, each completed step's button is the whole column: about 34px tall (6px segment + 8px gap + 20px row) and the column's width. That passes WCAG 2.5.8 (24px) but not iOS 44pt / Android 48dp *(guess: acceptable because the flow's Back button is the main way back)*.
- Equal columns get narrow fast: at 6 steps on a 360px phone each column is about 50px, so labels wrap word by word. *(guess at the fix)* [needs input: on narrow screens show segments + indicators only and put "Step 2 of 6: Program settings" under the bar?]
- Keep labels to 1 to 3 words so they fit on tablets.

## 07 Usage

**Do**
- Use short noun labels ("Program details", "Review and activate").
- Keep the step count and order fixed for the whole flow.
- Make the last step a review/confirm step when the flow creates something.
- Give the Stepper an `aria-label` naming the flow ("Create program").

**Don't**
- Don't use it for fewer than 3 or more than 6 steps.
- Don't add or remove steps mid-flow; it breaks the person's sense of how far they are.
- Don't use it as navigation that can jump ahead to unfinished steps (only completed steps are clickable).
- Don't recolour; re-theme with `theme.tokens.json` (core role).

**Rules**
1. 3 to 6 steps, each with a label.
2. Exactly one current step, unless the flow is finished.
3. Steps go in order: everything before the current step is complete.

## Variants

The Figma set has **4 instances** ("# of steps" = 3, 4, 5, 6), each showing all three step states. Code adds **clickable completed steps** in Enabled, Hover and Focused (3 more instances on the review page). The live set and the variants table (light and dark) are on the review page (`components/docs/progress-and-stepper.html`) and in Storybook (Components / Stepper / Component set).

Supporting components (internal): **StepIndicator** (Complete / Current / Upcoming) and **ProgressTrack** (segment thickness).

## 08 Accessibility

- **Structure**: a `<nav>` named by `aria-label` (default "Progress") containing an ordered list `<ol>`; each step is an `<li>`.
- **Current step**: `aria-current="step"` on the current `<li>`.
- **Status in text**: each label ends with visually hidden ", completed" / ", current step" / ", not started", so the state never depends on colour, the check or the fill. Localise with `statusLabels`.
- **Decorative parts**: the segment and the indicator are `aria-hidden`; the list order gives the step number.
- **Clickable steps**: completed steps are native `<button>`s named "Program details, completed"; Tab to reach them, Enter / Space to activate, visible focus ring. The app should move focus to the step's heading after navigating.
- **Contrast** (default theme): labels 8.0:1 light, 10.3:1 dark (core-strong); upcoming labels 6.6:1 / 5.7:1; indicator numbers 6.0:1 or more; white check on core 6.1:1. Fill against track: 4.9:1 light, 4.8:1 dark. Tracks themselves are decorative.
- **Forced colours**: indicators get a border; complete uses `Highlight`.

## 09 Content & localization

- Labels: 1 to 3 words, sentence case, nouns or short verb phrases, no numbers (the indicator shows the number).
- Labels wrap inside their column; allow about 30% extra length.
- Right-to-left: steps run right to left and segments fill from the right (the list follows the text direction).
- Numbers come from the list position; they are not translated text.

## 10 Related components

- **Progress Bar**: one task's progress (shares ProgressTrack).
- **Button**: Back / Next / Finish controls under the flow.
- **Tabs**: sections that can be visited in any order. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. New internal StepIndicator; shares ProgressTrack with Progress Bar. Dark values added for stepper colour tokens. PJ: current fill follows real progress (default 0), clickable completed steps added, ring uses the stepper-segment-current border token (now core-200). |

## Before publishing checklist

- [ ] Clickable step states (Hover, Pressed, Focused) confirmed and added to Figma.
- [ ] Ring token change (core-300 → core-200) reflected in Figma.
- [ ] Narrow-screen behaviour decided.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
