# Date Picker

A Date Picker is a form field for one date. People type it or pick it from a calendar.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from PJ's screenshots, 2026-12-23; guesses marked) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-23 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / DatePicker. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/DatePicker/` · import `{ DatePicker }` from the package |

> **Where the sizes came from.** PJ's 2x screenshots ("Only calendar dropdown" and the responsive Birthdate flow). The field is the shared Text Input box; the calendar is the same one as in Date Range Picker. Guesses: compact, error and disabled looks (taken from Text Input) and the small-screen breakpoint.

## 01 Purpose / when to use

**When to use**
- One date in a form: birthday, start date, due date.

**When not to use**
- Filtering by period: use **Date Range Picker**.
- Date and time: put a Date Picker and a **Time Picker** side by side.

## 02 Anatomy

1. **Label**, required asterisk, optional info.
2. **Field**: calendar icon, date, chevron (no chevron on small screens, as drawn).
3. **Helper or error text**.
4. **Calendar**: month header, weekdays, days.
5. **Footer**: Cancel and Apply.
6. **Modal** (small screens): adds a title and its own date field.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Label, Required, Info, Helper text, Error | `label`, `required`, `info`, `helperText`, `error` | same as Text Input | — |
| Placeholder | `placeholder` | text at rest; the format hint shows while focused | `MM / DD / YYYY` |
| Compact | `compact` | boolean: 32 instead of 40 | `false` |
| Value | `value` / `defaultValue` / `onValueChange` | `"YYYY-MM-DD"` or `null` | `null` |
| Disabled days | `min`, `max`, `isDateUnavailable` | `"YYYY-MM-DD"`, function | — |
| Desktop / small screen | `presentation` | `auto` · `popover` · `modal` | `auto` |
| State | `disabled` | boolean | `false` |
| — | `locale`, `weekStartsOn` | e.g. `"en-GB"`; 0 = Sunday, 1 = Monday | `"en-US"`, `1` |
| — | `name` | submits `YYYY-MM-DD` with a form | — |
| Text overrides | `labels` | every string | English |

```tsx
import { DatePicker } from '@my-ds/components';

<DatePicker label="Birthdate" required placeholder="Choose your birthday"
  max={today} value={birthdate} onValueChange={setBirthdate} />
```

## 04 Behavior & states

| State | What shows |
|---|---|
| Enabled | Placeholder, or "Jan 12, 2025" |
| Focused | Blue border and halo, "MM / DD / YYYY" |
| Typing | "01 / 12 / ", separators added; the calendar follows |
| Error | Red border and message under the field |
| Disabled | Grey, cannot be opened |

- Pressing the field opens the calendar and keeps the cursor in the field, so typing always works. Tabbing in does not open it.
- **Apply** or **Enter** saves. **Cancel** or **Escape** restores the last date.
- **Leaving the field** saves a full typed date, like any form field. A day that was only clicked needs Apply.
- An impossible date (Feb 30) or one outside the limits stays visible with an error and is not saved.
- **Small screens** (under 600 wide or 480 high [guess]): the field opens a modal with its own date field.
- For dates far away (birthdays), typing is quickest: there is no month or year menu, as drawn.

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Field | `component-field-*` | 40 or 32 high, 12 padding, 18 icon |
| Chevron area | `component-time-picker-toggle-width` | 36 |
| Gap to calendar | `component-date-picker-panel-gap` | 8 |
| Calendar, days, footer | `component-date-picker-*` | see Date Range Picker |

## 06 Mobile & touch

Days are 44 × 44 targets, Cancel and Apply 40 high, the field 40 high (iOS asks for 44, Android 48). The typing field asks for the number keyboard.

## 07 Usage

**Do**
- Keep the label visible; the placeholder is only an example.
- Set `min` and `max` so impossible dates cannot be picked.
- Say why a date is refused through `labels.unavailableDate`, e.g. "We are closed on this day".

**Don't**
- Don't use the placeholder as the only label.
- Don't ask for a date when "Today" or "Tomorrow" would do.

**Rules**
1. One date per field.
2. Always allow typing.

## Variants

**Inputs & Forms → Date Picker**: 9 instances (Enabled, Focused, Typing, Applied, Error, Disabled, Compact, calendar popover, modal). Supporting components: `.date-entry`, `.calendar-panel`, `.calendar`. Live tables: review page `components/docs/date-and-time-pickers.html` (`npm run build-docs:pickers`) and Storybook.

## 08 Accessibility

- The field is a `combobox` that opens a dialog, named by its label; helper and error text are linked to it.
- ↓ opens the calendar; ↓ again moves into it. In the calendar: arrows by day and week, Home / End, Page Up / Down by month, with Shift by year.
- The chevron is a mouse shortcut and is skipped by Tab.
- Days are read in full ("Sunday, January 12, 2025"). Focus returns to the field on Apply, Cancel and Escape.
- Tested in Storybook with the a11y addon set to fail on violations.

## 09 Content & localization

- `locale` changes the format, the typing order and the names. Every other string is in `labels`.
- Errors say what to do: "Enter a valid date".

## 10 Related components

- **Date Range Picker**: periods and presets.
- **Time Picker**: time of day.
- **Text Input**: shares the field, label and messages.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-23 | First build from PJ's screenshots: typing, calendar popover, small-screen modal. |

## Before publishing checklist

- [ ] Month / year menu: confirmed not needed for birthdays.
- [ ] Marker for today decided.
- [ ] Small-screen breakpoint confirmed.
- [ ] Dark-mode values reviewed.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
