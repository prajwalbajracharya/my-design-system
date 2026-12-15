# Search

Search is a field for finding content: a leading search icon, a clear X once there is a value, and an arrow button that submits.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Search (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/Search/Search.tsx` · import `{ Search }` from the package |

> **Where the sizes came from.** One 2x screenshot of the set (Compact True/False × 8 states), no Figma file. Heights, padding, icon slots, divider and colours were measured. Every size is a component token (`component.field.*`, `component.search.*`). Two colours differ from the screenshot on purpose, see 05.

## 01 Purpose / when to use

**When to use**
- Let people find items in a page, list, table or the whole app by typing a query.
- Filter a long option list (in a Dropdown) as people type: use `showSubmit={false}`.

**When not to use**
- Entering data that gets saved (a name, an email): use **Text Input**.
- Picking from a short, known list: use a **Dropdown** or **Radio** group.

## 02 Anatomy

1. **Container** (`role="search"`): bordered field box, 4px corners.
2. **Leading icon**: search icon; replaced by **Loading Bubbles** while loading.
3. **Input**: placeholder "Search", then the query.
4. **Clear button (X)**: appears once there is a value. 20px round, internal `.icon-action`.
5. **Divider**: 1px, 20px high.
6. **Submit button (arrow)**: 36px wide, flush with the right border. Optional.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Compact | `compact` | `true` (32px), `false` (40px) | `false` |
| State: Enabled, Hover, Focused | (interaction) | browser states | Enabled |
| State: Typing | (interaction) | focused with a value | — |
| State: Loading + Focused / Not Focused | `loading` | boolean | `false` |
| State: Applied | (value, not focused) | — | — |
| State: Disabled | `disabled` | boolean | `false` |
| — | `value` / `defaultValue` / `onChange` | native, controlled or not | — |
| — | `onSearch` | `(value) => void`, on Enter or arrow | — |
| — | `onClear` | after X or Escape emptied the field | — |
| — | `showSubmit` | boolean; hide the arrow for search-as-you-type | `true` |
| — | `aria-label`, `clearLabel`, `submitLabel`, `loadingLabel` | strings | "Search", "Clear search", "Submit search", "Searching" |

`className` and `style` go to the container. **Every other prop goes to the native `<input type="search">`**, including `ref`, `id`, `name`, `onKeyDown`, `role`, `aria-controls`, `aria-activedescendant`, `aria-autocomplete` and `aria-expanded`. So a Dropdown can keep focus in the field and drive its list.

```tsx
import { Search } from '@my-ds/components';

<Search onSearch={(q) => runSearch(q)} loading={isFetching} />
<Search compact showSubmit={false} aria-label="Filter options"
  role="combobox" aria-controls="list-id" aria-expanded aria-activedescendant={activeId} onKeyDown={moveActive} />
```

## 04 Behavior & states

| State | Border | Leading | Clear X | Arrow |
|---|---|---|---|---|
| Enabled | `color-border-input-default` | search icon | — | inactive |
| Hover | `color-border-input-hover` | search icon | — | inactive |
| Focused | `color-border-focus` + 4px halo | search icon | — | inactive |
| Typing | focus + halo | search icon | shown | active |
| Loading + Focused | focus + halo | Loading Bubbles | shown | inactive |
| Loading + Not Focused | input default | Loading Bubbles | shown | inactive |
| Applied | input default | search icon | shown | active |
| Disabled | `component-color-border-control-disabled`, grey fill | disabled icon | — | inactive |

- **Enter** or the arrow calls `onSearch(value)` when there is a value and it is not loading.
- **Escape** clears a value (and keeps focus). With an empty field, Escape is left to the caller (e.g. to close a Dropdown).
- **Clear X** empties the field, fires `onChange` with `""` and `onClear`, and moves focus back to the input.
- The X and arrow focus inside the box, so the box keeps its focus look while they are focused.
- Clicking the icon or padding puts the caret in the input.
- Arrow hover/pressed fills (`neutral-transparent-hover/-pressed`) are a guess: not in the screenshot.

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Height | 40px / 32px compact | `component-field-height-standard` / `-compact` |
| Start padding | 8px | `component-search-padding-inline` |
| Leading icon | 18px | `component-field-icon-size` |
| Gaps (icon, text, X) | 8px | `component-field-gap` |
| Clear X circle / glyph | 20px / 16px | `component-search-clear-size` / `-clear-icon-size` |
| Divider | 1 × 20px, `component-color-border-divider` | `component-search-divider-height` |
| Submit button / icon | 36px wide / 16px | `component-search-submit-width` / `-submit-icon-size` |
| Loading | Loading Bubbles Ultra Compact, Neutral (22px wide, centred on the icon slot) | |
| Border / corners | 1px / 4px | `component-field-border-width` / `-corner-radius` |
| Focus halo | 4px `component-color-border-field-focus-halo` (core-500 12%) | `component-field-focus-halo-width` |
| Text | 14/20 regular | `text-md` |
| Colours | value `color-text-default`, placeholder `color-text-placeholder`, icons `color-icon-default`, inactive arrow `color-icon-disabled` | |

**Differences from the screenshot (on purpose):**
- Enabled border is `color-border-input-default` (neutral-500, #7C7B7C). The screenshot shows #939293, which is no token and below 3:1 on white. [needs input: confirm]
- Loading text starts 2px earlier than drawn: the 22px loader overflows the 18px icon slot instead of pushing the text.

Dark mode uses the same tokens' dark values (not in the screenshot; see the review page).

## 06 Mobile & touch

- 40px standard height is under iOS 44pt / Android 48dp; prefer standard over compact on touch. [needs input: a touch size?]
- The clear X is 20px with a 24px hit area (WCAG 2.5.8). The arrow is 36 × the field height.
- Mobile keyboards show a "search" key because the input is `type="search"`; Enter submits.

## 07 Usage

**Do**
- Show results as people type, or on submit, but be consistent within a product.
- Set `loading` while results are fetched, and clear it when they arrive.
- Give the field a specific `aria-label` when there is more than one search on a page ("Search orders").

**Don't**
- Don't use Search for saved data entry.
- Don't hide the clear X.
- Don't put a visible label above it; the icon and placeholder carry the meaning. Use `aria-label`.

**Rules**
1. One Search per region; the container is a `search` landmark.
2. The arrow is only active when there is something to submit.
3. Loading never blocks typing.

## Variants

Family page: **Inputs & Forms**.

**Search** · 16 instances · Compact × 2 · State × 8 · default: Compact False, Enabled, submit arrow shown.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page (`components/docs/text-fields.html`) and in Storybook (Components / Search / Component set). Columns: Instance · Compact · State · Value · Leading · Clear X · Submit arrow.

**Supporting component · .field-box** · internal bordered surface shared with Text Input and Textarea. Not published.
**Supporting component · .icon-action** · internal round icon button (the clear X). Not published.
**Loading Bubbles** · published loader, used here Ultra Compact / Neutral.

## 08 Accessibility

- **Landmark**: container is `role="search"`; input is `type="search"` (role searchbox) named by `aria-label` (default "Search").
- **Loading**: `aria-busy="true"` on the container and a polite status "Searching" (Loading Bubbles).
- **Buttons**: "Clear search" and "Submit search" (rename via props). The arrow is `disabled` when inactive.
- **Keyboard**: Tab to input, X, arrow. Enter submits, Escape clears.
- **Focus**: 1px focus border + 4px halo; the arrow has an inset 2px ring.
- **Contrast**: border 4.2:1, placeholder 6.6:1, value 14.6:1 on white (light).
- **Forced colours**: system border, Highlight focus outline, GrayText inactive arrow.

## 09 Content & localization

- Placeholder: "Search" or "Search {things}". Never put instructions only in the placeholder.
- Pass translated `aria-label`, `clearLabel`, `submitLabel`, `loadingLabel`.
- Right-to-left: layout mirrors; the arrow flips.

## 10 Related components

- **Text Input**: single-line data entry with a label.
- **Dropdown**: uses Search (compact, no arrow) to filter options.
- **Loading Bubbles**: the loader.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. New component tokens `component.field.*`, `component.search.*`, colour `field-focus-halo`. |

## Before publishing checklist

- [ ] Enabled border colour confirmed (token vs screenshot).
- [ ] Arrow hover/pressed fills confirmed.
- [ ] Touch size decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
