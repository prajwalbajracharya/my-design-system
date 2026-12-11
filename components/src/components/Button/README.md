# Button

A Button starts an action in the current view, such as saving, submitting or opening a dialog.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (sizes approved by PJ 2026-12-01; Destructive added 2026-12-07; remaining items below) |
| **Version** | 0.4.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Button (run `npm run storybook` in `components/`). [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Button/Button.tsx` · import `{ Button }` from the package |

> **Where the sizes came from.** There was no Figma file to measure, only two screenshots. Sizes were inferred and mapped to the nearest existing token, and PJ approved them as they are (2026-12-01). To change one later, edit the token reference in `scripts/build_global.py` (component `button` group) and rebuild; the component follows.

## 01 Purpose / when to use

Use a Button when a person needs to **do** something: submit a form, confirm a dialog, start a process, open a menu or panel.

**When to use**
- The main action of a page, card or dialog (Primary).
- Alternative or supporting actions next to it (Secondary).
- Low-emphasis actions, toolbars and dense areas (Tertiary).
- Actions that delete data or can't be undone: Delete, Remove, Revoke (Destructive, `destructive` prop).

**When not to use**
- To go to another page or URL: use a Link. A Button never changes the URL by itself.
- To switch a setting on or off: use a Toggle or Checkbox.
- To pick one of a few options: use a Segmented control or Radio group.
- To show status: use a Badge or Tag.

## 02 Anatomy

1. **Container**: the clickable area. Background, 1px border, 4px corner radius.
2. **Leading icon** (optional): Icon layout = Start.
3. **Label**: the action text. Always present; hidden visually in Icon only, where it becomes the accessible name.
4. **Trailing icon** (optional): Icon layout = End.
5. **Loader** (Loading state only): the shared **Loading Bubbles** component, centred over the hidden content.
6. **Focus ring** (Focused state only): 2px ring outside the container with a 2px gap.

Parts 2 to 4 are the internal **Button content** base component (not published). Part 5 is the public **Loading Bubbles** component (see its own documentation).

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Type | `variant` | `primary`, `secondary-prominent`, `secondary-subtle`, `tertiary-prominent`, `tertiary-subtle` | `primary` |
| Destructive (Destructive button set) | `destructive` | boolean. With it, `variant` picks the destructive type: `primary` → Primary, `secondary-*` → Secondary, `tertiary-*` → Tertiary | `false` |
| Size | `size` | `standard`, `compact`, `ultra-compact` | `standard` |
| Icon layout | `iconLayout` (+ `icon`) | `none`, `start`, `end`, `only` | `start` if `icon` is set, else `none` |
| State: Disabled | `disabled` | boolean | `false` |
| State: Loading | `loading` | boolean | `false` |
| State: Hover, Pressed, Focused | (interaction) | set by the browser | — |
| Label | `children` | text (required, also for Icon only) | — |

All other native `<button>` attributes pass through (`onClick`, `type`, `form`, `aria-*`, `ref`). `type` defaults to `"button"` so a Button never submits a form by accident; pass `type="submit"` when it should.

```tsx
import { Button } from '@my-ds/components';

<Button onClick={save}>Save</Button>
<Button variant="secondary-subtle" size="compact" icon={<DownloadIcon />}>Export</Button>
<Button variant="tertiary-subtle" icon={<CloseIcon />} iconLayout="only">Close</Button>
<Button loading>Saving</Button>
<Button destructive onClick={remove}>Delete project</Button>
<Button destructive variant="tertiary-prominent" size="compact" icon={<TrashIcon />}>Remove</Button>
```

**Why a `destructive` boolean and not more `variant` values or an `intent` prop.** The destructive set has the same sizes, states, icon layouts, loader and focus ring as the regular set; only colour changes. A boolean keeps one `variant` list (no `destructive-secondary-subtle` combinations that don't exist in the design), reads naturally (`<Button destructive>`), and matches how the Figma set is a sibling set rather than a new Type value. If more colour intents appear later (e.g. success), this can grow into `intent="default" | "destructive" | …` without breaking `variant`. Prominent and Subtle have no destructive counterpart, so they collapse to the one destructive Secondary / Tertiary.

Icons are passed as elements (usually an SVG with `stroke`/`fill="currentColor"`); the Button sets their size and colour.

## 04 Behavior & states

| State | What happens | Notes |
|---|---|---|
| Enabled | Resting look of the type. | |
| Hover | Fill darkens (Primary), fills in (Secondary Prominent), or a translucent tint appears (Subtle and Tertiary). | Pointer devices only. |
| Pressed | One step darker than Hover. | While the pointer or Space/Enter is held. |
| Focused | 2px focus ring with a 2px gap, in `color-border-focus`. | Keyboard focus only (`:focus-visible`), never on mouse click. |
| Disabled | Disabled colours, `not-allowed` cursor, native `disabled`: not focusable, no events. | Prefer explaining why an action is unavailable over disabling silently. |
| Loading | Content is hidden but keeps its width; the animated three-dot loader shows; clicks are ignored; `aria-busy="true"` and `aria-disabled="true"`. Stays focusable. | Width is kept so the layout doesn't jump. |

**Loader motion.** The large dot travels across the three positions (each dot cycles large → small → medium), one cycle every `component-loading-bubbles-duration` (`motion-duration-loop`, 1200ms) with `component-loading-bubbles-easing` (`motion-easing-in-out`). The first frame is Phase 1 (large to small). See **Loading Bubbles**. Under `prefers-reduced-motion: reduce` the animation is off and the static frame shows.

**Secondary Prominent** switches its content to the inverse colour on Hover and Pressed, because it fills with the core colour.

**Destructive** follows the same pattern in the danger colour: Primary darkens on Hover and Pressed, Secondary fills solid (content turns inverse), Tertiary shows a translucent danger tint. Focused uses the same `color-border-focus` ring as every Button (not red), Disabled is the same grey as the regular set, and the loader uses `loading-bubble-on-strong` (Primary) or `loading-bubble-danger` (Secondary, Tertiary).

## 05 Sizing & tokens

### Sizes *(inferred from the screenshots, approved by PJ)*

| | Standard | Compact | Ultra Compact |
|---|---|---|---|
| Height | 40px `size-700` | 32px `size-550` | 28px `size-500` |
| Horizontal padding | 16px `space-inset-lg` | 12px `space-inset-md` | 8px `space-inset-sm` |
| Text style | `label-lg-regular` (16/20, 400) | `label-md-regular` (14/18, 400) | `label-sm-regular` (12/16, 400) |
| Icon (with label) | 18px `icon-size-200` | 18px `icon-size-200` | 12px `icon-size-100` |
| Icon (Icon only) | 24px `icon-size-300` | 18px `icon-size-200` | 12px `icon-size-100` |
| Icon–label gap | 8px `space-inline-sm` | 8px `space-inline-sm` | 4px `space-inline-xs` |
| Icon only width | 40px (square) | 32px (square) | 28px (square) |
| Loader (Loading Bubbles size) | Standard: 12 / 8 / 4px, 44px wide | Compact: 9 / 6 / 3px, 33px wide | Ultra Compact: 6 / 4 / 2px, 22px wide |
| Loader, Icon only *(guess)* | Compact (fits the 40px square) | Ultra Compact | Ultra Compact |

Shared: corner radius `corner-radius-200` (4px), border `border-width-standard` (1px, transparent where the type has no border so all types are the same size), focus ring `border-width-thick` (2px) offset by `component-button-focus-ring-offset` (2px, `space-0-125`).

Button labels are Regular (400), per PJ. They use the `label-*-regular` text styles, added for buttons.

### Component tokens (`component.tokens.json`, all reference existing tokens)

`--component-button-height-{standard|compact|ultra-compact}`, `-padding-inline-*`, `-gap-*`, `-icon-size-*`, `-icon-only-icon-size-*`, `-focus-ring-offset`. The loader's sizes and motion are `--component-loading-bubbles-*` (Loading Bubbles); the old `-loader-*` button tokens were removed in 0.4.0.

### Colour tokens (from `Button.css`)

| Type | Part | Enabled | Hover | Pressed | Disabled |
|---|---|---|---|---|---|
| Primary | Background + border | `color-background-core-strong` | `…-core-strong-hover` | `…-core-strong-pressed` | `color-background-disabled` |
| | Text / icon | `color-text-on-strong` / `color-icon-on-strong` | same | same | `color-text-disabled` / `color-icon-disabled` |
| Secondary Prominent | Background | transparent | `color-background-core-strong` | `…-core-strong-pressed` | transparent |
| | Border | `color-border-core-strong` | = background | = background | `color-border-disabled` |
| | Text / icon | `color-text-core` / `color-icon-core` | `color-text-on-strong` / `color-icon-on-strong` | same as Hover | disabled |
| Secondary Subtle | Background | transparent | `color-background-neutral-transparent-hover` | `…-neutral-transparent-pressed` | transparent |
| | Border | `color-border-neutral-subtle` | same | same | `color-border-disabled` |
| | Text / icon | `color-text-default` / `color-icon-default` | same | same | disabled |
| Tertiary Prominent | Background | transparent | `color-background-core-transparent-hover` | `…-core-transparent-pressed` | transparent |
| | Text / icon | `color-text-core` / `color-icon-core` | same | same | disabled |
| Tertiary Subtle | Background | transparent | `color-background-neutral-transparent-hover` | `…-neutral-transparent-pressed` | transparent |
| | Text / icon | `color-text-default` / `color-icon-default` | same | same | disabled |
| Destructive Primary | Background + border | `color-background-danger-strong` | `…-danger-strong-hover` | `…-danger-strong-pressed` | `color-background-disabled` |
| | Text / icon | `color-text-on-strong` / `color-icon-on-strong` | same | same | disabled |
| Destructive Secondary | Background | transparent | `color-background-danger-strong` | `…-danger-strong-pressed` | transparent |
| | Border | `color-border-danger-strong` | = background | = background | `color-border-disabled` |
| | Text / icon | `color-text-danger` / `color-icon-danger` | `color-text-on-strong` / `color-icon-on-strong` | same as Hover | disabled |
| Destructive Tertiary | Background | transparent | `color-background-danger-transparent-hover` | `…-danger-transparent-pressed` | transparent |
| | Text / icon | `color-text-danger` / `color-icon-danger` | same | same | disabled |
| All | Focus ring | — | — | — | `color-border-focus` (Focused) |
| Loader dots | Primary · Prominent · Subtle · Destructive Secondary/Tertiary | `component-color-background-loading-bubble-on-strong` · `-core` · `-neutral` · `-danger` | | | |

*Guess (no Figma values, read from the screenshot):* Destructive Secondary's border uses `color-border-danger-strong` (light: `danger-500`), one step lighter than the Primary fill (`danger-600`); in the screenshot they look like the same red. Tertiary hover/pressed tints use the translucent `danger-transparent-*` tokens, which look like the screenshot's pale pinks on white and stay correct on other surfaces. [needs input: confirm, or say if the border should match the Primary fill.]

"Transparent" is `color-background-transparent`. Secondary and Tertiary rest on whatever surface they sit on, so they work on page, surface and raised backgrounds alike.

## 06 Mobile & touch

| Size | Visual height | Meets WCAG 2.5.8 (24px) | Meets iOS 44pt / Android 48dp |
|---|---|---|---|
| Standard | 40px | Yes | No: add touch padding or use spacing to reach 44/48 |
| Compact | 32px | Yes | No |
| Ultra Compact | 28px | Yes | No |

- On touch-first screens use **Standard** for primary actions. Use Compact and Ultra Compact in dense desktop UI (tables, toolbars, filters).
- Keep at least 8px (`space-inline-sm`) between adjacent buttons so targets don't overlap.
- Hover styles never show on touch; Pressed gives the feedback.
- [needs input: should the Standard size grow to 44px on touch devices, or should apps add an invisible hit area? A `size-750` (44px) / `size-800` (48px) touch height token is available if wanted.]

## 07 Usage

**Do**
- Use one Primary button per view or section.
- Start labels with a verb: "Save", "Add member", "Export CSV".
- Put the Primary button last (right) in a left-to-right button group; Cancel goes before it as Tertiary Subtle.
- Give Icon only buttons a label (it becomes the accessible name) and a tooltip.
- Use Loading for actions that take more than about a second, and keep the button in place.

**Don't**
- Don't put two Primary buttons side by side.
- Don't use a Button to navigate to another page; use a Link.
- Don't use Prominent types for destructive actions; use `destructive`.
- Don't use Destructive for anything that isn't destructive (e.g. to draw attention). Danger means danger.
- Don't put Destructive Primary next to a regular Primary; a confirm step gets one Destructive Primary plus Cancel.
- Don't change button colours per app; re-theme with `theme.tokens.json`.
- Don't truncate labels; shorten the text instead.

**Rules**
1. Label text uses sentence case.
2. One Primary per view; Secondary for alternatives; Tertiary for low emphasis.
3. Sizes don't mix inside one button group.
4. Icon only always passes a text label as `children`.
5. Irreversible actions ask for confirmation first; the confirm button is Destructive Primary and repeats the verb ("Delete project", not "OK").

## Variants

The full set is **5 types × 3 sizes × 6 states × 4 icon layouts = 360 instances**. The live grid and variants table are on the review page (`components/docs/button.html`) and in Storybook (Components / Button / Component set). Supporting component **.Button content**: 3 sizes × 5 content colours × 4 icon layouts = 60 instances, plus the loader.

| Type | Content colour (base) | Use |
|---|---|---|
| Primary | Inverse | The main action. |
| Secondary Prominent | Prominent (Inverse on hover/pressed) | An important alternative to Primary. |
| Secondary Subtle | Subtle | Neutral alternative actions, e.g. "Save draft". |
| Tertiary Prominent | Prominent | Low-emphasis action that still needs the core colour. |
| Tertiary Subtle | Subtle | Cancel, toolbar actions, dense UI. |

### Destructive button

**3 types × 3 sizes × 6 states × 4 icon layouts = 216 instances**, shown in its own table on the review page and in Storybook (Components / Button / Destructive · Component set).

| Type | Code | Content colour (base) | Use |
|---|---|---|---|
| Primary | `destructive` | Inverse | The confirm action of a destructive flow. |
| Secondary | `destructive variant="secondary-prominent"` | Danger (Inverse on hover/pressed) | A destructive action next to other actions, e.g. "Remove member" in a settings row. |
| Tertiary | `destructive variant="tertiary-prominent"` | Danger | Low-emphasis destructive action in lists, tables and menus. |

The base component gains a fifth content colour, **Danger** (`color-text-danger` / `color-icon-danger`), and a `danger` loader colour.

The base content colour **Inverse** maps to the `on-strong` tokens (white on a strong fill in both modes), not to the `inverse` tokens, which flip with the mode.

## 08 Accessibility

- **Role**: native `<button>`. Never a `div` with a click handler.
- **Keyboard**: Tab to focus, Enter or Space to activate. Focus ring on keyboard focus only.
- **Name**: the label text. For Icon only, the label is rendered visually hidden, so screen readers read it.
- **Disabled**: native `disabled` (skipped by Tab). If people need to discover why it's unavailable, keep it enabled and explain on click instead.
- **Loading**: `aria-busy="true"` and `aria-disabled="true"`, stays focusable, the label stays in the accessible name. [needs input: announce completion through a live region in the app, e.g. "Saved".]
- **Destructive**: colour is not the only signal. The label must say what is destroyed ("Delete file"), and irreversible actions confirm first.
- **Contrast**: every text/background pair comes from the pairs the token guide lists as passing (4.5:1 text, 3:1 icons). Secondary Subtle's border (`color-border-neutral-subtle`) is decorative and below 3:1; the label identifies the control, which satisfies WCAG 1.4.11.
- **Forced colours** (Windows High Contrast): borders switch to system colours so every type keeps a visible outline.
- Icons are `aria-hidden`.

## 09 Content & localization

- Labels: a verb plus an object, 1 to 3 words, sentence case, no trailing punctuation.
- Labels don't wrap or truncate; the button grows with the text. Allow about 30% extra width for translations (German, Finnish).
- Right-to-left: Start and End icons follow the reading direction automatically (flex layout); directional icons such as arrows must be mirrored by the icon itself.
- Don't put numbers or status in the label ("Save (3)"); use a Badge next to it.

## 10 Related components

- **Link**: navigation. [not built yet]
- **Icon button / Split button / Button group**: may reuse the internal Button content. [not built yet]
- **Toggle, Segmented control**: on/off and choice. [not built yet]
- **Action Bar**: groups Buttons in a toolbar.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.4.0 | 2026-12-11 | Loader is now the shared **Loading Bubbles** component, at the sizes from its screenshot: dots grow from 8/6/4 to 12/8/4 (Standard), 8/6/4 to 9/6/3 (Compact), 6/4/4 to 6/4/2 (Ultra Compact); dots sit in fixed slots. Icon-only buttons use one size down *(guess)*. `component-button-loader-*` tokens removed. No API change. |
| 0.3.0 | 2026-12-07 | Added the Destructive button (`destructive` prop): Primary, Secondary, Tertiary in the danger role, all sizes, states and icon layouts. Base content gains a Danger colour and a danger loader. |
| 0.2.0 | 2026-12-01 | Labels switched to Regular (new `label-*-regular` styles). Loader animated with new `motion-*` tokens. Sizes approved as built. |
| 0.1.0 | 2026-12-01 | First build in React from screenshots. Component tokens added. Alias CSS now also scopes `data-theme` to any element (for side-by-side previews). |

## Before publishing checklist

- [x] Sizes confirmed (PJ, 2026-12-01).
- [x] Label weight decided: Regular.
- [x] Loader animated with motion tokens, static under reduced motion.
- [ ] Touch-target approach decided for mobile.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Checked in light and dark, on page, surface and raised backgrounds.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
- [x] Danger type decided: in, as the Destructive button (2026-12-07).
- [ ] Destructive Secondary border token confirmed (guessed from the screenshot).
