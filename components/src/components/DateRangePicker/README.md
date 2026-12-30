# Date Range Picker

A Date Range Picker is a compact button that filters a page or report by time: a preset, one specific date or a custom range.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from PJ's screenshots, 2026-12-23; guesses marked) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-23 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Molecules / Date Range Picker. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/DateRangePicker/` · import `{ DateRangePicker, rollingDays }` from the package |

> **Where the sizes came from.** PJ's 2x screenshots (desktop with separate presets, desktop with presets in one panel, responsive). Measured and mapped to tokens: 44px calendar cells, 40px days, 40px preset rows, 32px button. Guesses: dark-mode band colour, the small-screen breakpoint, hover and pressed fills of the button.

## 01 Purpose / when to use

**When to use**
- Filtering a dashboard, report or table by time.
- When most people want one of a few common periods and some need exact dates.

**When not to use**
- One date in a form (birthday, due date): use **Date Picker**.
- A time of day: use **Time Picker**.

**Which presets layout?**

| | `separate` (default) | `integrated` |
|---|---|---|
| Looks like | A presets dropdown. Specific date and Custom range open the calendar beside it | Presets and calendar in one panel |
| A preset | Applies at once | Fills the calendar and waits for Apply |
| Choose it when | Most people pick a preset and move on | People compare or adjust: they see which days a preset covers |
| Specific date row | Yes | No (pick the same day twice) |

## 02 Anatomy

1. **Trigger**: 32 high, calendar icon, current value, chevron.
2. **Presets**: Dropdown rows. 284 wide on its own, 188 as a column in the integrated panel.
3. **Chevron rows**: Specific date and Custom range.
4. **Title**: "Select date" or "Select date range" (separate and modal only).
5. **Date fields**: one, or start and end with a dash. 40 high with labels; 32 high without labels when integrated.
6. **Month header**: previous, month and year, next. No month or year menu, as drawn.
7. **Calendar**: weekday names, days, range band.
8. **Footer**: Cancel and Apply.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Presets | `presetsLayout` | `separate` · `integrated` | `separate` |
| Preset rows | `presets` | `{ id, label, range(today) }[]` | past rolling 7, 30, 90, 180, 365 days |
| Specific date row | `specificDate` | boolean (separate only) | `true` |
| Custom range row | `customRange` | boolean | `true` |
| Value | `value` / `defaultValue` / `onValueChange` | `{ type: 'preset', preset, start, end }` · `{ type: 'date', start, end }` · `{ type: 'range', start, end }` | `null` |
| Disabled days | `min`, `max`, `isDateUnavailable` | `"YYYY-MM-DD"`, function | — |
| Desktop / small screen | `presentation` | `auto` · `popover` · `modal` | `auto` |
| — | `align` | `start` · `end`: trigger edge the panel lines up with | `end` |
| — | `locale`, `weekStartsOn` | e.g. `"en-GB"`; 0 = Sunday, 1 = Monday | `"en-US"`, `1` |
| State | `disabled` | boolean | `false` |
| Text overrides | `labels` | every visible and spoken string | English |
| — | `today` | overrides today (tests, server time) | the person's own date |

```tsx
import { DateRangePicker, defaultDatePresets, rollingDays } from '@my-ds/components';

// Presets in their own dropdown; no future dates
<DateRangePicker aria-label="Reporting period" value={period} onValueChange={setPeriod} max={today} />

// Presets inside the calendar panel
<DateRangePicker aria-label="Reporting period" presetsLayout="integrated" value={period} onValueChange={setPeriod} />

// Your own presets
<DateRangePicker aria-label="Pay period" presets={[
  { id: 'past-pay-period', label: 'Past pay period', range: () => lastPayPeriod },
  rollingDays(30),
]} />
```

Dates are plain `"YYYY-MM-DD"` strings, so a picked day never shifts between time zones. Both ends are included. Save the preset `id`, not only its dates, if a saved filter should keep rolling.

## 04 Behavior & states

- **Trigger states**: Enabled, Hover, Pressed, Focused, Open (quiet grey fill), Disabled.
- **Trigger text**: the preset name, "Jan 12", or "Jan 8 - Jan 19". The year is added when it is not this year.
- **Picking a range**: first click sets one end, second click the other, in either order. A third click starts again. The band previews while the pointer moves.
- **Typing**: separators appear by themselves; "1/2/2025" and a pasted "2025-01-02" also work. The calendar follows.
- **Errors**: an unfinished or impossible date, a date outside the limits, or an end before the start is explained under the field, and Apply stays disabled.
- **Integrated**: choosing a preset fills the dates; changing any date switches the row to Custom range.
- **Closing**: Apply saves. Cancel and Escape go from the calendar back to the presets, then close. Pressing outside closes without saving.
- **Small screens** (under 600 wide or 480 high [guess: no breakpoint tokens yet]): presets stay a dropdown, the calendar opens as a modal. Integrated falls back to this too.
- **Placement**: 8 below the trigger; the calendar opens 8 beside the presets, lined up with the first chevron row. Both flip or shift to stay on screen and are never clipped by a scrolling parent.
- **Motion**: none yet [needs input: open / close transition].

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Trigger | `component-date-picker-trigger-height`, `-padding-inline`, `-gap` | 32, 8, 8 |
| Trigger border | `color-border-input-default` | neutral-500 (measured) |
| Calendar cell / day | `component-date-picker-cell-size`, `-day-size` | 44, 40 |
| Selected day | `color-background-core-strong`, `color-text-on-strong` | core-500, white |
| Range band | `component-color-background-date-range` | core-100 (measured) · dark core-900 [guess] |
| Band corners | `component-date-picker-range-corner-radius` | 4 |
| Header / weekday row | `component-date-picker-header-height`, `-weekday-height` | 40, 44 |
| Panel padding / corners | `component-date-picker-panel-padding`, `-panel-corner-radius` | 16, 8 |
| Gap between panels | `component-date-picker-panel-gap` | 8 |
| Presets width | `component-date-picker-presets-width`, `-presets-width-integrated` | 284, 188 |
| Title gap / between fields / above calendar | `component-date-picker-title-gap`, `-entry-gap`, `-calendar-gap` | 12, 12, 12 |
| Footer | `component-date-picker-footer-padding`, `-footer-gap` | 16, 12 |
| Border, shadow | the Dropdown's: `component-color-border-dropdown`, `component-elevation-floating-*`, `color-shadow-floating` | |
| Modal | `color-background-surface-raised`, `color-background-overlay` | scrim black 60% |
| Text | title and month `label-lg`, days `label-lg-regular`, weekdays `label-md-regular` subtle | 16, 16, 14 |

## 06 Mobile & touch

| Target | Size | WCAG 2.5.8 (24px) | iOS 44pt / Android 48dp |
|---|---|---|---|
| Day | 44 × 44 (40 circle) | Yes | iOS yes, Android no |
| Preset row | 40 high, full width | Yes | No |
| Trigger | 32 high | Yes | No |
| Previous / next | 32 × 32 | Yes | No |
| Cancel / Apply | 40 high | Yes | No |

The modal keeps room for six weeks, so the arrows do not move when the month changes. Custom range does not open the keyboard by itself; Specific date does, as drawn.

## 07 Usage

**Do**
- Name what the dates filter with `aria-label`.
- Set `max` to today when the data cannot be in the future.
- Keep to about seven presets, shortest first.

**Don't**
- Don't use both layouts in one product area.
- Don't use it for a single required date in a form.

**Rules**
1. One presets layout per product.
2. A separate preset applies at once; everything with a calendar waits for Apply.
3. Rolling presets include today.

## Variants

**Inputs & Forms → Date Range Picker**: 8 trigger instances (6 states, empty, range) and 6 panels (separate: presets, custom range, specific date; integrated: preset, custom range; modal). Supporting components: `.preset-list`, `.calendar-panel`, `.calendar`, `.date-entry`. Live tables with light and dark previews: review page `components/docs/date-and-time-pickers.html` (`npm run build-docs:pickers`) and Storybook.

## 08 Accessibility

- **Trigger**: a button named "Reporting period: Past rolling 7 days", with `aria-haspopup` and `aria-expanded`.
- **Separate presets**: `role="menu"` with `menuitemradio` rows. ↑ ↓ Home End move, Enter picks, → opens the calendar.
- **Integrated presets**: a `listbox` in the dialog.
- **Calendar**: `role="grid"`; each day is a button read as "Sunday, January 12, 2025". Arrows move by day and week, Home / End to the ends of the week, Page Up / Down by month, with Shift by year. Unavailable days can be reached but not picked.
- **Today** is announced (`aria-current="date"`) but not drawn [needs input: a visible marker for today].
- **Modal**: a native `<dialog>`: focus stays inside and the page behind is inert. Focus returns to the trigger on close.
- Tested in Storybook with the a11y addon set to fail on violations.

## 09 Content & localization

- `locale` sets month and weekday names, the date format and the typing order (DD / MM / YYYY in `en-GB`).
- Preset names say what is included: "Past rolling 7 days". Sentence case.
- Every string can be replaced through `labels`. Right-to-left mirrors the layout and the arrow keys.

## 10 Related components

- **Date Picker**: one date in a form; same calendar.
- **Dropdown**: the preset rows and floating surface.
- **Text Input**, **Button**: field chrome and footer buttons.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-23 | First build from PJ's screenshots: separate and integrated presets, specific date, custom range, small-screen modal. New `component.date-picker.*` tokens and `component.color.background.date-range`. |

## Before publishing checklist

- [ ] Dark range band colour confirmed.
- [ ] Marker for today decided.
- [ ] Small-screen breakpoint confirmed and made a token.
- [ ] Open / close motion decided.
- [ ] Month / year menu: confirmed not needed.
- [ ] Dark-mode values reviewed.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
