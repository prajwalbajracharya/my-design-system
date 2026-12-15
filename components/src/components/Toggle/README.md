# Toggle

A Toggle (switch) turns one setting on or off, and the change takes effect immediately.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Final (PJ accepted measured sizes, guesses and dark-mode values, 2026-12-11) |
| **Version** | 0.2.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Toggle; base part in Internal / Selection control base parts. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Toggle/Toggle.tsx` · import `{ Toggle }` from the package |

> **Where the sizes came from.** Two 2x screenshots: the public set (Label Right / Left × Off / On × 5 states) and the hidden switch set. Track, thumb, focus ring and every track colour were measured and match in light mode. The thumb's faint shadow is left out (no shadow tokens yet). PJ made the Off track darker for contrast and accepted the dark-mode values (2026-12-11).

## 01 Purpose / when to use

**When to use**
- A single setting that applies right away: "Dark mode", "Email notifications", "Show archived".
- Settings lists, where each row is one switch.

**When not to use**
- The change only applies after Save / Submit: use **Checkbox**.
- Choosing between two named options ("Monthly / Yearly"): use **Radio** or a segmented control.
- The action needs confirmation or takes time: use a Button.

## 02 Anatomy

1. **Track** (base part `.ToggleSwitch`): 36 × 20px, fully rounded.
2. **Thumb**: 16px white circle, 2px inset; slides to the end when On.
3. **Focus ring**: 2px, 1px gap, around the track.
4. **Label** ("Toggle Item"): 14px Regular.
5. **Secondary text** (optional): 12px subtle. The screenshot shows it only with Label Right.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Label: Right / Left | `labelPosition` | `right`, `left` | `right` |
| Off / On | `checked` / `defaultChecked` | boolean | `false` |
| State: Disabled | `disabled` | boolean | `false` |
| State: Hover, Pressed, Focused | (interaction) | set by the browser | — |
| Toggle Item | `label` | text / node | — |
| Secondary text | `description` | text / node | — |

Other native `<input>` attributes pass through. `data-force-state` is for docs and stories only.

```tsx
<Toggle label="Email notifications" description="A summary every Monday" checked={on} onChange={(e) => setOn(e.target.checked)} />
<Toggle labelPosition="left" label="Dark mode" style={{ justifyContent: 'space-between', width: '100%' }} />
```

## 04 Behavior & states

| State | Off | On |
|---|---|---|
| Enabled | Track `toggle-off` (neutral-500) | Track `control-selected` (core-500) |
| Hover | `toggle-off-hover` (neutral-600) | `control-selected-hover` (core-600) |
| Pressed | `toggle-off-pressed` (neutral-700) | `control-selected-pressed` (core-700) |
| Focused | Focus ring + Hover fill | Focus ring + Hover fill |
| Disabled | `background-disabled` (neutral-200) | `control-selected-disabled` (core-500 at 30%) |

- Off is one step darker than the screenshot (neutral-500, PJ 2026-12-11) so it meets 3:1; Hover and Pressed move one step too.
- Disabled dims the label and secondary text to `color-text-disabled`.
- No halo (unlike Checkbox and Radio). The thumb stays white (`toggle-thumb`) in every state.
- Click the track or the label to switch; Space switches when focused.
- The thumb slides in `motion-duration-moderate` (200ms) with `motion-easing-standard`; no motion with reduced-motion on.
- Apply the setting on change. If it can fail, revert the switch and show an Inline Alert or Toast.

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Track | `component-toggle-track-width`, `-track-height` | 36px (`size-600`), 20px (`size-300`) |
| Thumb | `component-toggle-thumb-size`, `-thumb-inset` | 16px (`size-200`), 2px |
| Motion | `component-toggle-duration`, `-easing` | 200ms, standard |
| Focus ring | `component-selection-control-focus-ring-width`, `-offset` | 2px, 1px *(measured about 1.5px)* |
| Gap to text | `component-selection-control-gap` | 8px |
| Text | `label-md-regular` / `text-sm` | as Checkbox |

New tokens: `component.toggle.*`, colours `component.color.background.toggle-thumb` and `toggle-thumb-disabled` (white; neutral-400 in dark). Track colours already existed (`component.color.background.toggle-off*`, `control-selected*`); light `toggle-off*` moved one step darker in this build.

## 06 Mobile & touch

- Track is 36 × 20: below 24px high on its own, so always use it with its label row (whole row clickable) or give it 4px of space around (WCAG 2.5.8 spacing exception).
- In settings lists on touch screens, make each row at least 44/48px high and full width (`labelPosition="left"`, `justify-content: space-between`).
- [needs input: touch density]

## 07 Usage

**Do**
- Label the setting, not the action: "Dark mode", not "Turn on dark mode".
- Use Label Left in settings lists, so labels line up and switches sit at the end.
- Apply the change immediately and visibly.

**Don't**
- Don't use a Toggle in a form that needs Submit.
- Don't add "On / Off" text next to it; the switch shows the state.
- Don't change the label when the state changes.

**Rules**
1. Every Toggle has an accessible name.
2. Toggling applies immediately.
3. One setting per Toggle.

## Variants

**Inputs & Forms → Toggle**: 20 instances (Label Right / Left × Off / On × 5 states), default Label Right / Off / Enabled. Supporting component `.ToggleSwitch`: 10 instances (Off / On × 5 states), internal. Review page `components/docs/selection-controls.html` and Storybook (Component set).

## 08 Accessibility

- **Role**: a real `<input type="checkbox" role="switch">`, announced as "switch, on / off".
- **Name / description**: label via `aria-labelledby`, secondary text via `aria-describedby`.
- **Keyboard**: Tab to focus, Space to switch. (Enter is not required for native switches.)
- **Contrast**: Off track neutral-500 is 4.2:1 on white, and the white thumb on it 4.2:1 (WCAG 1.4.11 needs 3:1). On: core-500 6.1:1. Dark Off: 3.4:1.
- **Forced colours**: outlined track, ButtonText thumb; Highlight when On.

## 09 Content & localization

- 1 to 4 words, sentence case. Secondary text says what changes.
- With Label Left in a full-width row, long labels wrap and the switch stays at the end. Right-to-left mirrors, including the thumb direction.

## 10 Related components

Checkbox, Radio, Inline Alert / Toast (for failures), Settings list pattern [not built yet].

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.2.0 | 2026-12-11 | PJ decisions: Off track neutral-500 (hover 600, pressed 700) for 3:1 contrast; disabled text dimmed; dark values final. |
| 0.1.0 | 2026-12-11 | First build from the public and base-set screenshots. Base part `.ToggleSwitch`. New `component.toggle.*` tokens. |

## Before publishing checklist

- [x] Off-track contrast decided (neutral-500, 4.2:1).
- [ ] Secondary text with Label Left decided (allowed in code, not in the screenshot).
- [ ] Thumb shadow decided.
- [x] Dark-mode values reviewed.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass.
