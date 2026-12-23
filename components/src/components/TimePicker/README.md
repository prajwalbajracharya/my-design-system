# Time Picker

A Time Picker is a form field for one time of day, from a list every 15 minutes or, when the exact minute matters, from precise columns.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from PJ's screenshots, 2026-12-23; guesses marked) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-23 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / TimePicker. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/TimePicker/` · import `{ TimePicker }` from the package |

> **Where the sizes came from.** PJ's two screenshots (the 15-minute list and the six-step precise flow). Precise: 80px columns, 36px rows, 288 high (measured 81, 36, 286). The list uses the design system's Dropdown rows (40 high, full width); the screenshot shows 34px rows with an inset rounded highlight [needs input: keep the Dropdown rows?]. Guesses: dark-mode values, compact, error and disabled looks (taken from Text Input).

## 01 Purpose / when to use

| | `list` (default) | `precise` |
|---|---|---|
| Use for | Planning: meetings, bookings, reminders | Recording: when something happened |
| Times | Every 15 minutes (`step`) | Any minute |
| Saves | At once | On Apply |

**When not to use**
- A length of time ("45 minutes"): use a Text Input or a Dropdown.
- A date: use **Date Picker**.

## 02 Anatomy

1. **Label**, required asterisk, optional info.
2. **Field**: clock icon and time.
3. **End of the field**: divider and chevron (list), or a clear X once there is a time (precise).
4. **List**: Dropdown panel at the end edge of the field, about seven times visible.
5. **Columns** (precise): Hours, Minutes, AM/PM. The chosen row sits in the middle.
6. **Footer** (precise): Apply.

The "Selected time: 5:05 PM" box in the screenshot is page content, not part of the component.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Type | `type` | `list` · `precise` | `list` |
| Interval | `step` | minutes | 15 (list), 1 (precise) |
| Hour format | `hourCycle` | `12` ("5:05 PM") · `24` ("17:05") | `12` |
| Value | `value` / `defaultValue` / `onValueChange` | `"HH:mm"`, always 24-hour, or `null` | `null` |
| Limits | `min`, `max` | `"HH:mm"` | — |
| Label, Required, Info, Helper text, Error | `label`, `required`, `info`, `helperText`, `error` | same as Text Input | — |
| Placeholder | `placeholder` | text | "Select a time" · "hh:mm AM" |
| Compact | `compact` | boolean: 32 instead of 40 | `false` |
| State | `disabled` | boolean | `false` |
| — | `name` | submits `HH:mm` with a form | — |
| Text overrides | `labels` | every string, including AM and PM | English |

```tsx
import { TimePicker } from '@my-ds/components';

<TimePicker label="Start time" min="08:00" max="18:00" value={start} onValueChange={setStart} />
<TimePicker type="precise" label="Conducted time" required value={time} onValueChange={setTime} />
```

## 04 Behavior & states

- **States**: Enabled, Hover, Focused, Typing, Applied, Error, Disabled (the shared field).
- **List** opens at the chosen time, or at the next time from now. The screenshot shows times without AM / PM; that is `hourCycle={24}`. In 12-hour mode AM / PM is added, because "10:30" alone could mean either.
- **Typing** is always possible: "5", "5:05 pm", "505p" and "17:05" are understood. The list or columns follow.
- **Precise** saves on Apply or Enter. Apply is disabled until hour, minute and AM / PM are all chosen (it was always blue in the screenshot).
- **Leaving the field** saves a full typed time. An unfinished or unavailable time stays with an error. A time only picked in the columns needs Apply.
- **Escape** restores the last time. **Clear** empties the field.

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Field | `component-field-*` | 40 or 32 high |
| Chevron area, divider | `component-time-picker-toggle-width`, `-toggle-divider-height` | 36, 20 |
| Column, list height | `component-time-picker-column-width`, `-list-height` | 80, 288 |
| Row, inset, corners | `component-time-picker-item-height`, `-item-inset`, `-item-corner-radius` | 36, 8, 4 |
| Chosen row | `color-background-selected-default`, `component-color-text-dropdown-item-selected` | core-50, core-500 |
| Footer | `component-time-picker-footer-padding`, `color-background-neutral-transparent-hover` | 8, quiet grey |
| List | `component-dropdown-*` | 40 rows |

## 06 Mobile & touch

List rows are 40 high and column rows 36: above the WCAG 24px minimum, below iOS 44 and Android 48. The panels stay popovers on small screens [needs input: no small-screen design for time yet].

## 07 Usage

**Do**
- Use the list unless the exact minute matters.
- Limit the list with `min` and `max` to times that make sense.
- Say which time zone is meant when it could be unclear.

**Don't**
- Don't set a list `step` under 5; use precise.
- Don't mix 12-hour and 24-hour in one product.

**Rules**
1. List saves at once, precise waits for Apply.
2. The value is always 24-hour `HH:mm`, whatever is shown.

## Variants

**Inputs & Forms → Time Picker**: 12 instances (list and precise: enabled, applied, open, empty, 12- and 24-hour, error, disabled). Supporting component: `.time-columns`. Live tables: review page `components/docs/date-and-time-pickers.html` (`npm run build-docs:pickers`) and Storybook.

## 08 Accessibility

- **List**: the field is a `combobox` and keeps focus; ↑ ↓ move through the times, Enter picks.
- **Precise**: the field opens a dialog. ↓ opens it, ↓ again moves into Hours. ↑ ↓ change a column, ← → move between columns, Tab reaches Apply.
- Column names are visible while a column is empty and always read by screen readers.
- Scrolling to the chosen row is instant when reduced motion is on.
- Tested in Storybook with the a11y addon set to fail on violations.

## 09 Content & localization

- Set `hourCycle` per market. AM, PM and all other strings are in `labels`.

## 10 Related components

- **Date Picker**: the date next to the time.
- **Dropdown**: the list panel and rows.
- **Text Input**: shares the field, label and messages.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-23 | First build from PJ's screenshots: 15-minute list and precise columns. New `component.time-picker.*` tokens. |

## Before publishing checklist

- [ ] List rows confirmed (Dropdown rows, or the inset rows in the screenshot).
- [ ] 12- or 24-hour default confirmed.
- [ ] Small-screen design for precise time.
- [ ] Dark-mode values reviewed.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
