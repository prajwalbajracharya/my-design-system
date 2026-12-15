# AI Tag

An AI Tag shows a tag that AI proposed, on the AI gradient. It comes in three types: **Suggested** (AI proposes it), **Choice** (the person accepts or dismisses it) and **Loading** (AI is still working).

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.2 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / AI Tag (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/AiTag/AiTag.tsx` · import `{ AiTag }` from the package |

> **Where the sizes came from.** One 2x screenshot (Suggested, Choice, Loading), no Figma file. Height (24px), gradient, divider and loader colours match existing tokens exactly (`color-gradient-ai-background-subtle-*`, `component-color-border-divider-ai`, `component-color-background-loading-bubble-ai`). Padding, gaps and icon sizes are mapped to the nearest token, marked *(guess)* where unclear. No hover/pressed/focus states were in the set; PJ decided (2026-12-11) they work like the Input Chip's X and apply only to the check and cross buttons. Candidate component tokens sit in `AiTag.css` as `--ds-ai-tag-*`.
>
> **Naming.** [needs input: confirm the component name "AI Tag" and the Type names Suggested / Choice / Loading, taken from the screenshot's column headers.]

## 01 Purpose / when to use

**When to use**
- AI suggests a tag, category or field value for the person's content ("Suggested").
- The person must confirm or reject each AI suggestion ("Choice").
- AI is generating suggestions right now ("Loading").

**When not to use**
- Tags the person added themselves: use **Tag** or **Input Chip**.
- To mark content as AI-made without any action: use **Badge** (semantic AI).

## 02 Anatomy

1. **Container**: pill on the subtle AI gradient (blue to purple), no border.
2. **Leading icon** (defaults to the tag icon): decorative.
3. **Label**: the suggested value.
4. **AI sparkle** (Suggested): gradient sparkle.
5. **Divider** (Choice, Loading): 1px `component-color-border-divider-ai`.
6. **Accept / Dismiss buttons** (Choice): outlined check-circle and X-circle, 20px round buttons, `color-icon-subtle`.
7. **Loader** (Loading): **Loading Bubbles**, Ultra Compact, AI colour, animated.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Type | `type` | `suggested`, `choice`, `loading` | `suggested` |
| Label | `children` | text (required) | — |
| — | `icon` | icon node, `null` for none | tag icon |
| — | `onAccept`, `onDismiss` | Choice only | — |
| — | `acceptLabel`, `dismissLabel` | accessible names | "Accept {label}", "Dismiss {label}" |
| — | `loadingLabel` | Loading only: announced text | "Generating suggestion" |

```tsx
import { AiTag } from '@my-ds/components';

<AiTag>Marketing</AiTag>
<AiTag type="choice" onAccept={() => accept(id)} onDismiss={() => reject(id)}>Q3 report</AiTag>
<AiTag type="loading">Finding tags</AiTag>
```

## 04 Behavior & states

- **The tag itself never changes** on hover, press or focus, in any type (PJ, 2026-12-11).
- **Suggested**: static.
- **Choice**: accept and dismiss are separate buttons, with the same states as the Input Chip's X: hover = `color-background-neutral-subtle-hover` circle, pressed = `color-background-neutral-subtle-pressed` circle, focus = 2px `color-border-focus` ring around the circle. Only the button under the pointer or with focus changes. After the person chooses, the app replaces the AI Tag (accepted → Tag; dismissed → removed) and moves focus to the next suggestion.
- **Loading**: the dots run one cycle per `motion-duration-loop`; under reduced motion they stay still. The tag is `aria-busy` and announces `loadingLabel` once.
- Long labels truncate with an ellipsis.

## 05 Sizing & tokens

| | Value | Token |
|---|---|---|
| Height | 24px | `size-400` |
| Padding start / end | 8px / 8px (Choice end 2px + 2px inside the button) | `space-inset-sm`, `space-inset-2xs` |
| Gap | 4px | `space-inline-xs` |
| Icons (tag, sparkle) *(guess)* | 16px | `size-200` |
| Label–divider | 8px | `space-inline-sm` |
| Divider | 1px × 16px | `border-width-standard`, inset `space-0-25` |
| Action buttons *(guess)* | 20px circle, 16px icon, 4px apart | `size-300`, `size-200`, `space-inline-xs` |
| Loader dots | 6/4/2px, 2px gap (Loading Bubbles, Ultra Compact, AI) | `component-loading-bubbles-*-ultra-compact` |
| Text style | 14/18, 400 | `label-md-regular` |
| Fill | gradient `color-gradient-ai-background-subtle-start → -end` | |
| Divider / dots | `component-color-border-divider-ai` / `component-color-background-loading-bubble-ai` | |
| Text / icons | `color-text-default` / `color-icon-default`; actions `color-icon-subtle` | |

## 06 Mobile & touch

- Choice buttons are 20px with a 24px hit area (WCAG 2.5.8). They sit 4px apart, so their 24px areas touch; [needs input: larger touch size on mobile, e.g. a 32px tag with 24px buttons?]

## 07 Usage

**Do**
- Show AI suggestions with AI Tag so people can tell them apart from their own tags.
- Use Choice when a wrong suggestion would cause harm or noise; use Suggested when one click to apply is enough.
- Replace Loading with the real suggestions as soon as they arrive.

**Don't**
- Don't add your own sparkle or gradient elsewhere to imitate it.
- Don't leave Loading on screen without a timeout or error message.
- Don't use AI Tag for tags the person added.

**Rules**
1. Every AI suggestion is visibly AI (gradient + sparkle or AI loader).
2. Choice always offers both accept and dismiss.
3. Loading is announced to screen readers.

## Variants

Family page: **Tags & Chips** [needs input: confirm family name].

**AI Tag** · 3 instances · Type × 3 · default: Suggested.

Read the table as: one row per variant; the Instance column is the real component in light and dark. Live table on the review page and in Storybook (Components / AI Tag / Component set). Columns: Instance · Type · Has icon · Label · Trailing.

**Supporting components** · `.icon-action` (20px, solid fills, same states as the Input Chip X) (not published) and the public **Loading Bubbles** (Ultra Compact, AI colour).

## 08 Accessibility

- **Roles**: text; Choice has two `<button>`s ("Accept {label}", "Dismiss {label}"). The tag itself is not focusable.
- **Keyboard**: Tab to each button; Enter/Space activates.
- **Loading**: `aria-busy="true"` plus a visually hidden `role="status"` text, so screen readers hear "Generating suggestion".
- **AI disclosure**: the sparkle is decorative. If "suggested by AI" matters, say it in the surrounding heading ("Suggested tags") so screen-reader users get it too.
- **Contrast**: text on gradient 12.3:1 or more (light). Accept/dismiss icons 3.6:1 (passes 3:1 for graphics).
- **Forced colours**: a system border is added and the divider uses CanvasText.

## 09 Content & localization

- Same rules as Tag: 1-3 words, as AI produced them (but sentence case).
- Translate `acceptLabel`, `dismissLabel` and `loadingLabel`.
- Right-to-left mirrors automatically.

## 10 Related components

- **Tag**: the accepted result.
- **Input Chip**: values in a field.
- **Badge (AI)** and **Icon Badge (AI)**: mark AI-made content without an action.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.2 | 2026-12-11 | Loader is now the shared **Loading Bubbles** (Ultra Compact, AI): dots 6/4/2px as measured (was 6/4/4). |
| 0.1.1 | 2026-12-11 | Hover, pressed and focus only on the check and cross buttons, same as the Input Chip X (solid fills). Removed the clickable Suggested option. |
| 0.1.0 | 2026-12-10 | First build in React from one screenshot. Shared loader gains an `ai` colour; new `CheckCircleIcon`, `CloseCircleIcon`. No new tokens. |

## Before publishing checklist

- [ ] Name and Type names confirmed.
- [ ] Button states added to the Figma set (decided 2026-12-11: same as the Input Chip X, buttons only).
- [ ] Touch size on mobile decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
