# Components

React (TypeScript) components for the design system, built only on the tokens in `../tokens`. Storybook is the browsable catalogue.

```bash
npm install
npm run storybook      # http://localhost:6006 (toolbar: Light / Dark / Light + Dark)
npm run build-storybook
npm run typecheck
npx playwright install chromium            # once, for the story tests
npx vitest --project storybook run         # runs every story as a test (incl. a11y checks, play functions)
npm run build-docs     # regenerates docs/button.html (review page)
```

## Layout

| Path | What |
|---|---|
| `src/components/<Name>/` | Public components: `Name.tsx`, `Name.css`, `Name.stories.tsx`, `README.md` (the component doc). |
| `src/internal/` | Base/hidden building blocks. Never exported from `src/index.ts`. |
| `src/foundations/` | Foundations pages (Design Tokens, Typography Tokens), generated from `../tokens/tokens.index.json` and `global.tokens.json`. |
| `src/patterns/` | Patterns: one recurring task solved with several components. Examples, not exported. |
| `src/kitchen-sink/` | Kitchen Sink: Introduction, Scenarios, All Components. Examples, not exported. |
| `src/storybook/` | Helpers for the pages above: component catalogue, example frame, menu button. Not exported. |
| `src/styles/tokens.ts` | Imports the four token CSS files in order. Apps import it once. |
| `src/index.ts` | The public API. |
| `docs/` | Generated review pages. |
| `.storybook/` | Storybook config, set up with `npm create storybook@latest` (addons: docs, a11y, vitest, mcp, Chromatic). `preview.tsx` loads the tokens and adds the Light / Dark / Light + Dark toolbar. `preview-head.html` loads the default font for Storybook only. |

## Storybook sidebar

Foundations, Atoms, Molecules, Organisms, Patterns, Kitchen Sink, Internal. The order is set in `.storybook/preview.tsx`; a component's level is the first part of its story title, e.g. `title: 'Molecules/Search'`.

| Level | Rule | Components |
|---|---|---|
| Atoms | One element with one job. | Avatar, Badge, Button, Checkbox, Counter, Icon Badge, Link, Loading Bubbles, Priority Indicator, Radio, Risk Indicator, Skeleton, Status Indicator, Tag, Toggle |
| Molecules | A few parts working as one control or display. | AI Tag, Avatar Group, Date Picker, Date Range Picker, Input Chip, Progress Bar, Search, Stepper, Text Input, Textarea, Time Picker |
| Organisms | A self-contained block with its own content and actions. | Action Bar, Dropdown, Inline Alert, Toast |
| Patterns | Several components solving one task. | Bulk Actions, Filter Menu, Form Validation |

All Components fills itself from the stories, and fails with a clear message if a title has no valid level. Add a new component to a scenario by hand when it belongs there.

## Rules for new components

Read `../tokens/AI-GUIDE.md` first. No raw values in CSS: alias/semantic tokens, or a component token added in `../tokens/scripts/build_global.py` (sizes) or `build_alias.py` (colours) that references an existing token, then rebuild the tokens. Plain CSS with `ds-` prefixed class names so the same styles could back a web-component build later.
