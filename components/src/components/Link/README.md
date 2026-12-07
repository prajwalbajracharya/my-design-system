# Link

A Link takes a person to another page, section or resource. It changes the URL; it never performs an action.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-07 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Link (run `npm run storybook` in `components/`). [needs input: hosted Storybook URL] |
| **Code** | `components/src/components/Link/Link.tsx` · import `{ Link }` from the package |

> **Where the sizes came from.** There was no Figma file to measure, only one screenshot of the set (Standalone and Inline × LG/MD/SM × Rest/Hover/Focused). Text sizes read as 16/14/12px and map to existing text styles. Icon size, icon gap and the focus-ring gap are guesses mapped to the nearest token, marked *(guess)* below. No new tokens were added; every value is an existing global, semantic or alias token.

## 01 Purpose / when to use

Use a Link when a person needs to **go** somewhere: another page, a section on this page, a document, a help article.

**When to use**
- **Standalone**: a link on its own line or at the end of a card, section or message ("Learn more", "View all invoices"). The arrow says "this takes you somewhere".
- **Inline**: a link inside a sentence or paragraph. The underline tells it apart from the surrounding text without relying on colour.

**When not to use**
- To do something (save, submit, open a dialog, delete): use a Button. A Link must have an `href`.
- For the main navigation of an app: use the navigation components (Navlink). [not built yet]
- For breadcrumbs or tabs: use those components. [not built yet]

## 02 Anatomy

**Standalone**
1. **Label**: the link text, in the link colour, no underline.
2. **Trailing arrow**: points in the reading direction; mirrored in right-to-left layouts.
3. **Focus ring** (Focused only): 2px ring around label and arrow, 2px gap, 4px corners.

**Inline**
1. **Label**: the link text, in the link colour, always underlined.
2. **Focus ring** (Focused only): as above, around the text.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Style | `variant` | `standalone`, `inline` | `standalone` |
| Size | `size` | `lg`, `md`, `sm` (LG, MD, SM) | `md` |
| State: Hover, Focused | (interaction) | set by the browser | — |
| Label | `children` | text (required) | — |
| — | `href` | URL (required) | — |

All other native `<a>` attributes pass through (`target`, `rel`, `download`, `hrefLang`, `aria-*`, `onClick`, `ref`). When `target="_blank"`, `rel` defaults to `noopener noreferrer`.

```tsx
import { Link } from '@my-ds/components';

<Link href="/billing">Learn more</Link>
<Link href="/reports" size="lg">View all reports</Link>

<p className="type-text-md">
  Change the billing contact in <Link href="/settings" variant="inline">account settings</Link>.
</p>
```

**Router links** (Next.js, React Router): [needs input: should Link accept an `as`/`asChild` prop to render the router's link component? Until then, apps put the `ds-link ds-link--{variant} ds-link--{size}` classes on their router link, or wrap it.]

## 04 Behavior & states

| State | What happens | Notes |
|---|---|---|
| Rest | `color-text-link`. Standalone: no underline. Inline: underlined. | |
| Hover | Text, underline and arrow darken to `color-text-link-hover`. | Pointer devices only. In the screenshot Hover also looks slightly heavier; built as colour only *(guess)*. |
| Focused | 2px ring in `color-border-focus`, 2px gap, 4px corners. Text stays the rest colour. | Keyboard focus only (`:focus-visible`). |
| Pressed | Not in the Figma set: uses the Hover colour. | [needs input: separate Pressed colour?] |
| Visited | Not in the Figma set: looks the same as Rest. | Common for app UI. [needs input: a visited colour for content-heavy pages?] |
| Disabled | Not offered. A link that can't be followed should be plain text. | |

Clicking follows the `href`. Cmd/Ctrl-click and middle-click open a new tab, because it is a real `<a>`.

## 05 Sizing & tokens

| | LG | MD | SM |
|---|---|---|---|
| Standalone text style | `label-lg-regular` (16/20, 400) | `label-md-regular` (14/18, 400) | `label-sm-regular` (12/16, 400) |
| Inline text style | `text-lg` (16/24, 400) | `text-md` (14/22, 400) | `text-sm` (12/18, 400) |
| Arrow size *(guess)* | 18px `icon-size-200` | 12px `icon-size-100` | 12px `icon-size-100` |
| Label–arrow gap *(guess)* | 8px `space-inline-sm` | 4px `space-inline-xs` | 4px `space-inline-xs` |

Standalone uses the label styles (tight line height, like Button). Inline uses the body text styles so a link never changes the line height of its paragraph. Pick the size that matches the paragraph: `text-md` paragraph → MD.

Shared: underline `border-width-standard` (1px) with a 2px offset `space-0-125` *(guess)*; focus ring `border-width-thick` (2px), offset `space-0-125` (2px), corners `corner-radius-200` (4px), same as Button. The screenshot's ring looks a little roomier left and right *(guess: kept 2px all round so the ring never shifts layout)*.

| Part | Rest | Hover | Focused |
|---|---|---|---|
| Text, underline, arrow | `color-text-link` | `color-text-link-hover` | `color-text-link` |
| Focus ring | — | — | `color-border-focus` |

Light: core-500 → core-700 on hover. Dark: core-300 → core-200 on hover (hover gets lighter, so it still reads as "more" on a dark page).

No component tokens: Link uses global, semantic and alias tokens directly. [needs input: promote these to `component.link.*` tokens like Button, once sizes are confirmed?]

## 06 Mobile & touch

| Size | Visual height | Meets WCAG 2.5.8 (24px) | Meets iOS 44pt / Android 48dp |
|---|---|---|---|
| Standalone LG | 20px | No, unless spaced (see below) | No |
| Standalone MD | 18px | No, unless spaced | No |
| Standalone SM | 16px | No, unless spaced | No |
| Inline | line height | Exempt (WCAG 2.5.8 inline exception) | — |

- WCAG 2.5.8 is met by spacing: a 24px circle centred on each standalone link must not touch another target. Keep at least `space-stack-sm` (8px) between stacked standalone links.
- On touch-first screens prefer Standalone LG, or put the link in a full-width row.
- [needs input: should Standalone grow an invisible hit area to 44/48px on touch devices?]

## 07 Usage

**Do**
- Write link text that makes sense on its own: "View invoice", "Read the privacy policy".
- Use Standalone after content (end of a card, empty state, message). Use Inline inside sentences.
- Match an inline link's size to its paragraph.
- Say when a link opens a new tab or downloads a file: "Export guide (PDF, 2 MB)", "(opens in new tab)".

**Don't**
- Don't write "click here" or "read more" without saying what.
- Don't use a Link for actions; use a Button.
- Don't remove the underline from Inline links; colour alone is not enough (WCAG 1.4.1).
- Don't put a Standalone arrow link inside a sentence.
- Don't change link colours per app; re-theme with `theme.tokens.json` (core role).

**Rules**
1. Every Link has an `href`.
2. Inline is always underlined; Standalone always has the arrow.
3. Sentence case, no trailing punctuation inside the link.
4. New-tab links say so in the text.

## Variants

The full set is **2 styles × 3 sizes × 3 states = 18 instances**. The live grid and variants table are on the review page (`components/docs/link.html`) and in Storybook (Components / Link / Component set). No supporting (base) components: the arrow is a shared icon.

| Style | Use |
|---|---|
| Standalone | On its own; label + arrow, no underline. Default. |
| Inline | Inside running text; underlined, no arrow. |

## 08 Accessibility

- **Role**: native `<a href>`. Never a `span` or `button` styled as a link.
- **Keyboard**: Tab to focus, Enter to follow. Focus ring on keyboard focus only.
- **Name**: the link text. The arrow is `aria-hidden`, so screen readers don't read it.
- **Distinguishable**: Inline links are underlined (WCAG 1.4.1). Standalone links stand apart by position and arrow.
- **Contrast** (measured with default theme values): light rest 5.6:1 on page, 6.1:1 on surface; light hover 9.0:1; dark rest 7.6:1 and dark hover 11.0:1 on page. All pass 4.5:1.
- **New tabs**: `rel="noopener noreferrer"` is added. The text should say "(opens in new tab)".
- **Forced colours** (Windows High Contrast): uses the system `LinkText` colour; Standalone gains an underline.

## 09 Content & localization

- 1 to 5 words, sentence case, front-load the meaning ("Billing settings", not "Go to the settings for billing").
- Links wrap with the text (Inline). Standalone labels shouldn't wrap; shorten them. Allow about 30% extra width for translations.
- Right-to-left: the arrow mirrors automatically (`:dir(rtl)`).
- Don't add the arrow as a text character ("Learn more →"); the component draws it.

## 10 Related components

- **Button**: actions. Use Tertiary Prominent for a link-looking action that doesn't navigate.
- **Navlink**: app navigation in the dark sidebar. [not built yet]
- **Breadcrumbs, Tabs**: structured navigation. [not built yet]
- **Inline Alert, Action Bar**: may contain Links.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-07 | First build in React from one screenshot. New `ArrowRightIcon`. No new tokens. |

## Before publishing checklist

- [ ] Arrow size, gap and underline offset confirmed (guesses).
- [ ] Hover weight confirmed (colour only, or also heavier?).
- [ ] Pressed and Visited decided.
- [ ] Router-link support decided (`as`/`asChild`).
- [ ] Touch-target approach decided for Standalone on mobile.
- [ ] Owner, Figma link and hosted Storybook link filled in.
- [ ] Checked in light and dark, on page, surface and raised backgrounds.
- [ ] Keyboard and screen reader pass (VoiceOver, NVDA).
