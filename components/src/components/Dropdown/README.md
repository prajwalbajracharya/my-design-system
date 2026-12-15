# Dropdown

A Dropdown is a floating panel that lets a person pick one or more options from a list, with optional search and an optional Apply footer. It is the shared panel behind Select, Combobox, filter menus and similar triggers.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from PJ's spec sheet, 2026-12-11; PJ decisions 2026-12-15; remaining guesses marked) |
| **Version** | 0.3.0 |
| **Last updated** | 2026-12-15 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Dropdown. [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Dropdown/` · import `{ Dropdown, DropdownPanel, DropdownFooter }` from the package |

> **Where the sizes came from.** PJ's spec sheet (anatomy, redlines, type variants, width and height behaviour, footer layouts). Every size in the redlines is used as given. Guesses: shadow geometry and colour, the dropdown border colour, the control-to-label gap (8px, measured), density 0 row height and dark-mode values. The search field is the public **Search** component (Compact, no submit button).

## 01 Purpose / when to use

**When to use**
- Choosing from a list that is too long for radios or checkboxes on the page (about 6+ options), or where space is tight.
- Filters: pick several values, then Apply (Type=Checkbox) or one value, then Apply (Type=Radio).
- Quick single choice that applies immediately (Type=Single), e.g. sort order or a view switcher.
- As the panel of another component: Select, Combobox, Menu, Filter chip. Use `DropdownPanel` + your own content when the rows are not plain options.

**When not to use**
- 2 to 5 options with room on the page: use **Radio** or **Checkbox** inline.
- Actions (Edit, Delete) rather than values: use a Menu built on `DropdownPanel` with `role="menu"` items. [Menu not built yet]
- Free text entry with suggestions: use a Combobox. [not built yet]

## 02 Anatomy

1. **Container**: surface fill, 1px inside border (`component-color-border-dropdown`), 8px corners, Shadow/Floating, clips content, max 400 high.
2. **Search** (optional, Has Search): Search component, Compact (32 high), no submit button, in a wrapper with 12 / 16 padding.
3. **Divider**: 1px under the search wrapper (search block = 57).
4. **List (slot)**: full width, fills the height, 8px vertical padding. The only part that scrolls.
5. **List item**: 40 high at density -2, padding 8 / 16. Optional control (radio or checkbox), label (Label/MD, one line, ellipsis), optional right-aligned meta.
6. **Footer** (optional, Has Footer): 57 high, 12 / 16 padding, gap 8, min width 284. Not used with Type=Single.
7. **Footer top border**: 1px, `component-color-border-divider`.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Type | `type` | `single` · `radio` · `checkbox` | `single` |
| Type: Empty state | (automatic) | shown when search matches nothing | — |
| Has Search | `search` | boolean | `false` |
| Has Footer | `footer` | boolean (ignored for Single) | `true` for radio / checkbox |
| Footer layout | `footerLayout` | `inline` · `stacked` | `inline` |
| Footer buttons | `onSaveAsDefault` (shows Save as default), `clearable` (Clear), Apply always | | Clear on |
| Density | `density` | `compact` (-2, 40px) · `standard` (0, allows secondary text) | `compact` |
| Row dividers | `dividers` | boolean | `false` |
| Options | `options` | `{ value, label, description?, meta?, icon?, disabled? }[]` | — |
| Selection | `value` / `defaultValue` / `onValueChange` | `string \| null` (single, radio) · `string[]` (checkbox) | — |
| Search text | `query` / `defaultQuery` / `onQueryChange`, `filter` | function, or `false` to filter yourself | label contains query |
| Width | `triggerWidth` | number or CSS length | — |
| Text overrides | `labels` | `{ search, clearSearch, noResults, saveAsDefault, clear, apply }` | English |
| — | `onClose(reason)` | `'escape'` · `'select'` · `'apply'` | — |
| — | `autoFocus` | focus search (or list) on mount | `true` |
| — | `aria-label` / `aria-labelledby` | names the list and search field | required |

```tsx
import { Dropdown } from '@my-ds/components';

// Filter: several values, applied together
<Dropdown type="checkbox" aria-label="Status" search options={statuses}
  value={status} onValueChange={setStatus} onSaveAsDefault={saveDefault} onClose={close} />

// Sort: one value, applies on click
<Dropdown type="single" aria-label="Sort by" options={sorts} value={sort} onValueChange={setSort} onClose={close} />

// Server search: filter yourself
<Dropdown type="radio" aria-label="Assignee" search filter={false} query={q} onQueryChange={setQ} options={results} />
```

**Composition.** `Dropdown` = `DropdownPanel` (container, pinned `search` and `footer` slots, scrolling list slot, height hold) + internal list rows + `DropdownFooter`. Build other panels from the same parts:

```tsx
<DropdownPanel aria-label="Columns" search={<MySearch />} footer={<DropdownFooter onClear={reset} onApply={apply} />}>
  {/* any rows */}
</DropdownPanel>
```

The trigger owns open state, positioning (below the trigger, 4px gap [needs input: placement and flip rules]) and returning focus when the panel closes.

## 04 Behavior & states

| Type | Control | Click / Enter | Commit | Footer |
|---|---|---|---|---|
| Single | none | picks and asks to close (`onClose('select')`) | immediately | none |
| Radio | radio | moves the pending choice | on **Apply** | Save as default · Clear · Apply |
| Checkbox | checkbox | toggles the option in the pending set | on **Apply** | Save as default · Clear · Apply |
| Empty state | — | "No results" | — | buttons disabled (Radio / Checkbox) |

- **Pending selection**: Radio and Checkbox edit a draft; **Apply** commits it (`onValueChange`) and asks to close; **Clear** empties the draft; nothing changes until Apply (PJ, 2026-12-15); **Save as default** passes the draft to `onSaveAsDefault`. Escape discards the draft.
- **Rows**: hover / keyboard highlight = `background-neutral-transparent-hover`; pressed = `-pressed`. Selected = `background-selected-default` + `component-color-text-dropdown-item-selected` (hover `selected-hover`, pressed `selected-pressed`). In dark mode hover and pressed step lighter (neutral-tint 600 / 500) and the selected text is core-200 (PJ, 2026-12-15). Disabled = `text-disabled`, skipped by the keyboard.
- **Keyboard highlight** shows a 2px inset focus ring on the active row (pointer use shows the hover fill only).
- **Width**: hugs content. Min 160, or 286 with a footer; never narrower than the trigger. Max is the larger of 320 and the trigger width; long labels truncate with an ellipsis and show the full text in a tooltip (native `title` for now [needs input: swap for the Tooltip component]).
- **Height**: hugs content up to 400 (about 170 at the smallest with search). Beyond that only the list scrolls; search and footer stay pinned. While a list item is hidden below the footer, the footer shows a shadow (Overflow=Yes).
- **While typing in search** the panel holds its height, so it does not jump on every keystroke; it releases when the search is cleared.
- **Motion**: none yet [needs input: open / close transition].

## 05 Sizing & tokens

| Part | Token | Value |
|---|---|---|
| Min / max width | `component-dropdown-min-width`, `-max-width` | 160, 320 |
| Max height | `component-dropdown-max-height` | 400 |
| Corners, border | `component-dropdown-corner-radius`, `-border-width` | 8 (`corner-radius-400`), 1 |
| Border colour | `component-color-border-dropdown` | neutral-300 · dark neutral-700 [guess] |
| Fill | `color-background-surface-default` | white · dark neutral-tint-900 |
| Shadow | `component-elevation-floating-offset-y`, `-blur`, `color-shadow-floating` | 0 4 24, black 16% · dark 50% [guess] |
| Search wrapper | `component-dropdown-search-padding-block`, `-inline` | 12 (`space-0-75`), 16 (`space-1`) |
| Dividers | `component-color-border-divider` | 1px |
| List padding | `component-dropdown-list-padding-block` | 8 (`space-0-5`) |
| Row | `component-dropdown-item-height`, `-padding-block`, `-padding-inline` | 40 (`size-700`), 8, 16 |
| Row, density 0 | `component-dropdown-item-height-standard` | min 48 (`size-800`) [guess] |
| Control to label | `component-dropdown-item-control-gap` | 8 (measured) |
| Text to meta | `component-dropdown-item-gap` | 16 |
| Label / secondary / meta | `text-style-label-md-regular` / `text-style-text-sm` + `color-text-subtle` / `label-md-regular` subtle | 14/18 · 12/18 |
| Empty state | `component-dropdown-empty-padding-block`, `text-style-text-md`, `color-text-subtle` | 24 |
| Footer | `component-dropdown-footer-min-width`, `-padding-block`, `-padding-inline`, `-gap` | 284, 12, 16, 8 |
| Footer overflow shadow | `component-elevation-scroll-offset-y`, `-blur`, `color-shadow-scroll` | 0 -2 8, black 12% [guess] |
| Footer buttons | Button `size="compact"` | 32 high |

New tokens in this build: `component.dropdown.*`, `component.elevation.*` (shadow geometry, reusable by any floating surface), `color.shadow.floating` / `color.shadow.scroll`, `component.color.border.dropdown`.

## 06 Mobile & touch

| Target | Size | WCAG 2.5.8 (24px) | iOS 44pt / Android 48dp |
|---|---|---|---|
| Row, density -2 | 40 high, full width | Yes | No |
| Row, density 0 | 48+ high | Yes | Yes |
| Footer buttons | 32 high | Yes | No |

- On touch-first screens use density `standard` or present the list as a bottom sheet. [needs input: mobile pattern, e.g. sheet below 600px]

## 07 Usage

**Do**
- Name the list (`aria-label` or `aria-labelledby` pointing at the trigger's label).
- Use Single for choices that apply instantly, Radio / Checkbox when the person should confirm with Apply.
- Turn search on for more than about 10 options.
- Keep labels short; add a description only at density 0.

**Don't**
- Don't mix row types or densities in one list.
- Don't put buttons or links inside rows; rows are options.
- Don't use the footer with Type=Single.

**Rules**
1. One row type and one density per list.
2. Search and footer are always pinned; only the list scrolls.
3. Row subtext (meta) is a right-aligned label on the same line. Only density 0 has a second line.
4. Row dividers are off by default.

## Variants

**Menus & Overlays → Dropdown** [needs input: family page name]: 9 instances (Single, Radio, Checkbox, Empty state, Min width, Truncation, Wider trigger, At max height, Density 0). Supporting components: `.list-item` (30: control × selected × 5 states), `.dropdown-footer` (6 layouts), Search, Compact (2). Live tables with light and dark previews: review page `components/docs/dropdown.html` (`npm run build-docs:dropdown`) and Storybook.

## 08 Accessibility

- **Roles**: the list is `role="listbox"` (`aria-multiselectable="true"` for Checkbox); rows are `role="option"` with `aria-selected` and `aria-disabled`. The drawn radio / checkbox inside a row is decorative (`inert`, hidden from assistive tech).
- **With search**: focus stays in the search field, which is `role="combobox"` with `aria-controls` (the list), `aria-expanded`, `aria-autocomplete="list"` and `aria-activedescendant` (the highlighted row). **Without search**: the list itself is focusable and uses `aria-activedescendant`.
- **Keyboard**: ↓ / ↑ move (skipping disabled rows), PageDown / PageUp jump 10, Home / End go to the first / last (list focus; in the search field they move the caret), typing letters jumps to matching options (list focus), Enter picks (Single) or selects / toggles (Radio / Checkbox), Space does the same in the list, Escape asks to close, Tab reaches the footer buttons.
- **Empty state** "No results" is a `role="status"` message.
- **Focus on open** moves to the search field (or list); the trigger returns focus on close.
- **Contrast**: selected text on `background-selected-default` 5.8:1 light; dark core-200 on neutral-tint-700 6.5:1, on hover (600) 4.6:1, on pressed (500) 3.3:1 (momentary); footer buttons follow Button. Border is decorative (shadow + border define the edge).
- **Forced colours**: selected row uses Highlight, border CanvasText.
- Tested in Storybook with the a11y addon set to fail on violations.

## 09 Content & localization

- Option labels: sentence case, no trailing punctuation, one line. Put detail in the description (density 0).
- Every visible string is overridable through `labels` (Search, Clear search, No results, Save as default, Clear, Apply).
- Long translations: labels truncate; footer buttons switch to `footerLayout="stacked"` when they do not fit inline.
- Search matches the label, case-insensitive, by "contains". Pass `filter` for accent-insensitive or fuzzy matching.
- Right-to-left: the panel mirrors (controls on the right, footer actions on the left).

## 10 Related components

- **Checkbox / Radio**: the row controls reuse their internal base parts (`.CheckboxBox`, `.RadioDot`).
- **Button**: footer buttons (Compact Tertiary Prominent, Tertiary Subtle, Primary).
- **Search**: the search field (`compact`, `showSubmit={false}`); it passes the combobox ARIA and key handling through to its input.
- **Select, Combobox, Menu, Filter chip**: will use this panel. [not built yet]
- **Tooltip**: full text of truncated labels. [not built yet]

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.3.0 | 2026-12-15 | The search field is now the public Search component (Compact, no submit); the internal stand-in is removed. |
| 0.2.0 | 2026-12-15 | PJ decisions: dark selected hover / pressed step lighter (alias change) with core-200 selected text (new `component.color.text.dropdown-item-selected`); Clear stays draft-only. |
| 0.1.0 | 2026-12-11 | First build from PJ's spec sheet. Public `Dropdown`, `DropdownPanel`, `DropdownFooter`; internal list item and temporary search field. New dropdown, elevation and shadow tokens. |

## Before publishing checklist

- [ ] Shadow (Shadow/Floating, Shadow/Scroll/Bottom) and border colour confirmed.
- [x] Clear behaviour confirmed (draft only).
- [x] Dark selected hover / pressed fixed.
- [ ] Density 0 row height confirmed.
- [x] Search stand-in replaced by the Search component.
- [ ] Tooltip for truncated labels.
- [ ] Placement / flip rules and open-close motion decided (for Select / Combobox).
- [ ] Dark-mode values reviewed.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
