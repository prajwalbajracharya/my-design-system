# Loading Bubbles

Loading Bubbles are three dots whose sizes cycle large, medium, small to show that something is working. They are the design system's one shared loader: Button (Loading state), AI Tag (Loading type) and every future component with a busy state use this component, never their own dots.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Loading Bubbles (run `npm run storybook` in `components/`) |
| **Code** | `components/src/components/LoadingBubbles/LoadingBubbles.tsx` · import `{ LoadingBubbles }` from the package |

> **Where the sizes came from.** One 2x screenshot of the full set (Size × Colour × Phase), no Figma file. Dot sizes and spacing were measured in pixels and match exactly: Standard 12/8/4, Compact 9/6/3, Ultra Compact 6/4/2. The dots sit in three fixed slots as wide as the large dot, spaced by the small dot, so their centres never move. Colours match the existing `component-color-background-loading-bubble-*` tokens. New tokens: `dot-size-50/75/350/400` (2/3/9/12px) and `component-loading-bubbles-*`.

## 01 Purpose / when to use

**When to use**
- Something short is in progress and the person waits for it: a button action, an AI suggestion, a small panel refreshing.
- Inside another component's busy state (Button `loading`, AI Tag `type="loading"`).
- As a typing or "AI is thinking" indicator in a conversation.

**When not to use**
- The layout of the content that is coming is known: use **Skeleton**, so the page doesn't jump.
- Progress can be measured (upload, multi-step job): use a progress bar. [not built yet]
- A whole page loads: use Skeletons for its layout.

## 02 Anatomy

1. **Slot 1, 2, 3**: fixed boxes as wide and tall as the large dot.
2. **Dots**: filled circles, centred in their slot, in the chosen colour. One is large, one medium, one small at any time.
3. **Status text** (standalone only): visually hidden, read by screen readers ("Loading").

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Size | `size` | `standard`, `compact`, `ultra-compact` | `standard` |
| Colour | `color` | `inverse`, `neutral`, `core`, `danger`, `ai` | `neutral` |
| Phase | `phase` | `1`, `2`, `3` (freezes that frame); omit to animate | animated |
| — | `label` | text announced to screen readers | "Loading" |
| — | `decorative` | `true` inside a component that already announces busy | `false` |

```tsx
import { LoadingBubbles } from '@my-ds/components';

<LoadingBubbles />                                   // neutral, standard, animated, announces "Loading"
<LoadingBubbles color="ai" label="Writing a reply" />
// Inside a component (Button does this for you):
<LoadingBubbles decorative size="compact" color="inverse" />
```

**Which colour**

| Colour | Use on | Token (light · dark) |
|---|---|---|
| Inverse | strong fills: Primary button, Destructive Primary, dark inverse bars | `loading-bubble-on-strong` (white · white) |
| Neutral | default surfaces, Subtle buttons | `loading-bubble-neutral` (#5B7A89 · #9FB5C0) |
| Core | Prominent buttons, core-coloured contexts | `loading-bubble-core` (#0058DB · #89B9FF) |
| Danger | Destructive Secondary and Tertiary buttons | `loading-bubble-danger` (#C8340E · #FA898B) |
| AI | AI features: AI Tag, AI replies | `loading-bubble-ai` (#B1A9FD · #B1A9FD) |

**Which size**: match the host. Button Standard/Compact/Ultra Compact use the same-named size; AI Tag (24px) uses Ultra Compact. Standalone in a panel: Standard.

## 04 Behavior & states

No interactive states. The three Figma phases are the three frames of one loop:

| Phase | Slot 1 | Slot 2 | Slot 3 |
|---|---|---|---|
| 1 | large | medium | small |
| 2 | small | large | medium |
| 3 | medium | small | large |

**Motion.** The large dot travels left to right: each dot cycles large → small → medium, one cycle every `component-loading-bubbles-duration` (`motion-duration-loop`, 1200ms) with `component-loading-bubbles-easing` (`motion-easing-in-out`). Sizes interpolate smoothly between phases *(guess: Figma may step between frames; [needs input: smooth vs. stepped])*. The first frame is Phase 1. Under `prefers-reduced-motion: reduce` the animation is off and Phase 1 shows. Width never changes, so nothing around it moves.

## 05 Sizing & tokens

| | Standard | Compact | Ultra Compact |
|---|---|---|---|
| Large dot | 12px `dot-size-400` | 9px `dot-size-350` | 6px `dot-size-200` |
| Medium dot | 8px `dot-size-300` | 6px `dot-size-200` | 4px `dot-size-100` |
| Small dot | 4px `dot-size-100` | 3px `dot-size-75` | 2px `dot-size-50` |
| Gap between slots (= small dot) | 4px | 3px | 2px |
| Total size | 44 × 12px | 33 × 9px | 22 × 6px |

Component tokens: `--component-loading-bubbles-dot-{large|medium|small}-{standard|compact|ultra-compact}`, `-gap-*`, `-duration`, `-easing`. Colours: `--component-color-background-loading-bubble-{on-strong|neutral|core|danger|ai}`.

## 06 Mobile & touch

Not interactive, so touch-target rules don't apply. Keep the same size on mobile as the host component.

## 07 Usage

**Do**
- Use this component for every three-dot loader; don't draw dots in a component.
- Pick the colour by the surface it sits on (Inverse on strong fills).
- Give standalone loaders a specific `label` ("Loading comments").

**Don't**
- Don't show more than one loader for the same task.
- Don't use it for long waits with known progress.
- Don't recolour it with custom CSS; add a colour to the set instead.

**Rules**
1. Inside a component that sets `aria-busy` or announces its own state, pass `decorative`.
2. Standalone, it announces through `role="status"`; keep the label short.
3. Never animate under reduced motion (built in).

## Variants

Family page: **Status & Feedback Indicators** [needs input: or a "Loading" family page].

**Loading Bubbles** · 45 instances · Size × 3 · Colour × 5 · Phase × 3 · defaults: Standard, Neutral, animated (Phase 1 first).

Read the table as: one row per variant; the Instance column is the real component in light and dark (the Inverse rows sit on a strong fill). Live table on the review page and in Storybook (Components / Loading Bubbles / Component set). Columns: Instance · Size · Colour · Phase · Dots (slot 1/2/3). Rows ordered by size, then colour, then phase.

## 08 Accessibility

- **Standalone**: `role="status"` (polite live region) with visually hidden text, default "Loading". The dots are `aria-hidden`.
- **Inside a component** (`decorative`): the whole loader is `aria-hidden`; the host announces. Button sets `aria-busy="true"` and keeps its label for screen readers; AI Tag sets `aria-busy` and has its own status text.
- **Motion**: off under `prefers-reduced-motion: reduce` (WCAG 2.3.3). The loop never flashes.
- **Contrast (graphics)**: Neutral 4.6:1, Core 6.1:1, Danger 5.3:1 on white; Inverse is white on strong fills (Primary button 6.1:1). **AI is 2.1:1 on white** and below 3:1; acceptable only because the state is also given in text (AI Tag label + status text). [needs input: darker AI loader token, e.g. `ai-500`, if AI loaders appear without text]
- **Forced colours**: dots switch to CanvasText.

## 09 Content & localization

- Standalone `label`: short, specific, sentence case: "Loading results", "Generating reply".
- No visible text, so nothing to translate except the label.
- Right-to-left: the large dot still travels left to right *(guess; [needs input: mirror in RTL?])*.

## 10 Related components

- **Skeleton**: placeholder in the shape of known content.
- **Button**: uses Loading Bubbles in its Loading state.
- **AI Tag**: uses Ultra Compact AI bubbles in its Loading type.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. Replaces the internal Button loader: Button and AI Tag now use this component. New tokens `dot-size-50/75/350/400`, `component-loading-bubbles-*`; removed `component-button-loader-*`. |

## Before publishing checklist

- [ ] Smooth vs. stepped animation confirmed.
- [ ] Family page decided.
- [ ] AI colour contrast decided.
- [ ] RTL direction decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
