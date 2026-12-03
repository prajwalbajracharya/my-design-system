# My Design System

A generic, brand-agnostic design system for building apps with Claude and other AI tools: design tokens plus React components, browsable in Storybook.

| Folder | What's in it |
|---|---|
| `tokens/` | Design tokens (colour, sizing, spacing, typography, motion) as JSON and CSS. Start with `tokens/AI-GUIDE.md`. |
| `components/` | React + TypeScript components built only on the tokens, with Storybook stories and docs. See `components/README.md`. |

## Run Storybook locally

Needs Node.js 20 or newer.

```bash
cd components
npm install
npm run storybook        # opens http://localhost:6006
```

Optional, to run the story tests (accessibility checks and interactions):

```bash
npx playwright install chromium
npx vitest --project storybook run
```

## Re-theming

Change `tokens/theme.tokens.json` (and the font family) per app; components pick it up through the tokens. No brand colours or logos live in this repo.

## Contributing

1. Read `tokens/AI-GUIDE.md` and the "Rules for new components" in `components/README.md`.
2. Work on a branch and open a pull request.
3. Use tokens only: no raw colour or size values in component CSS.
