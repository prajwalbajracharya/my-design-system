# Toast

A Toast is a short, temporary message about something the app just did, shown above the page: "Message sent.", "Upload failed." It can offer one action and can be closed.

| | |
|---|---|
| **Owner** | [needs input: owner name or team] |
| **Status** | Draft (built from one screenshot; open items below) |
| **Version** | 0.1.0 |
| **Last updated** | 2026-12-11 |
| **Figma** | [needs input: Figma link] |
| **Storybook** | Components / Toast (run `npm run storybook` in `components/`). Hosted: Design System Storybook artifact. |
| **Code** | `components/src/components/Toast/Toast.tsx` · import `{ Toast }` from the package |

> **Where the sizes came from.** There was no Figma file, only one 2x screenshot of the set (Success, Warning, Error, Info). Every fill, bar, text and icon colour matched an existing alias token exactly. Width (480px, now the max width), height (64px one line), padding, the 4px bar and the 24px icon were measured. All sizes and gaps are component tokens, `component.toast.*`. No shadow for now (no shadow tokens yet).

## 01 Purpose / when to use

Use a Toast to confirm or report something that just happened, without interrupting the person and without taking space in the page.

**When to use**
- Confirm an action: "Message sent." with Undo.
- Report a background result: "Export ready.", "Upload failed." with Retry.

**When not to use**
- Information that must stay visible or that the person needs to act on to continue: use an **Inline Alert**.
- Errors in a form: show them in the form (Inline Alert, field errors).
- Decisions the person must make: use a dialog. [not built yet]
- Anything critical: a toast can be missed.

## 02 Anatomy

1. **Container**: tinted fill, no border, 4px corners, no shadow (for now).
2. **Accent bar**: 4px on the start edge, in the semantic's strong border colour.
3. **Status icon**: filled, 24px box (20px glyph): check circle, warning triangle, "!" circle, "i" circle.
4. **Message**: one or two lines, in the semantic's text colour.
5. **Action** (optional): one compact Secondary Subtle Button ("Undo", "Retry"), white fill on the tint.
6. **Close**: compact Tertiary Subtle icon-only Button with an X.

## 03 Properties

| Figma property | React prop | Values | Default |
|---|---|---|---|
| Semantic | `semantic` | `success`, `pending`, `danger`, `core` | `core` |
| Description | `children` | text (required) | — |
| Action | `action` | any node, usually a `Button`; omit for none | none |
| Close | `onClose` | function; omit to hide the close button | — |
| — | `closeLabel` | accessible name of the close button | `"Dismiss"` |
| — | `role` | `alert`, `status` | `alert` for danger, `status` otherwise |

All native `<div>` attributes pass through (`id`, `aria-*`, `ref`, `className`).

```tsx
import { Toast, ToastRegion, Button } from '@my-ds/components';

{/* Once, at the app root: toasts appear at the top right */}
<ToastRegion>
  {toasts.map((t) => <Toast key={t.id} semantic={t.semantic} onClose={() => hide(t.id)}>{t.message}</Toast>)}
</ToastRegion>

<Toast semantic="success" onClose={hide} action={<Button variant="secondary-subtle" size="compact" onClick={undo}>Undo</Button>}>
  Message sent.
</Toast>

<Toast semantic="danger" onClose={hide} action={<Button variant="secondary-subtle" size="compact" onClick={retry}>Retry</Button>}>
  Upload failed. Check your connection.
</Toast>
```

**Semantic names = token role names** (PJ, 2026-12-11), shared with Inline Alert. Figma names: `success` = Success, `pending` = Warning, `danger` = Error, `core` = Info.

**Toast Region** (`ToastRegion`): the container toasts appear in. Props: `position` `fixed` (default, top right of the viewport) or `static` (in the flow, for docs); `aria-label` (default "Notifications"); children = toasts, newest first.

## 04 Behavior & states

The toast is static apart from its buttons, which have the Button states.

- **Placement** (PJ, 2026-12-11): **top right**, in a `ToastRegion`, 24px from the top and right edges (`component-toast-region-offset`). In right-to-left layouts it mirrors to the top left.
- **Stacking**: newest at the top, 8px apart (`component-toast-region-gap`). Every toast is the region's width: 480px max, narrower on small screens (viewport minus 24px each side).
- **Auto-dismiss and motion**: up to the app. [needs input: suggested max 3 visible; 5 seconds for success and core; no auto-dismiss for danger or any toast with an action; pause the timer on hover and focus.]
- **Close**: the X calls `onClose`. [needs input: should Escape dismiss the newest toast?]
- **Long messages**: wrap to a second line; the icon and buttons stay aligned with the first line. Keep it to 2 lines.
- **Width**: fluid, up to `component-toast-max-width` (480px).

## 05 Sizing & tokens

| | Value |
|---|---|
| Max width | 480px `component-toast-max-width` |
| Height, one line | 64px (16 + 32 row + 16) |
| Padding block | 16px `component-toast-padding-block` → `space-inset-lg` |
| Padding inline (after the bar, and end) | 12px `component-toast-padding-inline` → `space-inset-md` |
| Accent bar | 4px `component-toast-accent-bar-width` → `space-0-25` |
| Icon | 24px `component-toast-icon-size` → `icon-size-300` |
| Icon → text | 8px `component-toast-gap` → `space-inline-sm` |
| Text → actions, action → close | 12px `component-toast-actions-gap` → `space-inline-md` |
| Text style | `text-md` (14/22, 400) |
| Action, close | Button `compact` (32px) |
| Corners | 4px `component-toast-corner-radius` → `corner-radius-200` |
| Shadow | none for now |
| Region offset (top, right) | 24px `component-toast-region-offset` → `space-layout-gutter` |
| Gap between toasts | 8px `component-toast-region-gap` → `space-stack-sm` |
| Region z-index | 1000, CSS variable `--ds-toast-region-z` [needs input: no z-index tokens yet] |

**Colour** (shared `.feedback-tone`, internal):

| Semantic | Fill | Accent bar | Text | Icon |
|---|---|---|---|---|
| Success | `color-background-success-subtle` | `color-border-success-strong` | `color-text-success` | `color-icon-success` |
| Pending | `…-pending-subtle` | `…-pending-strong` | `color-text-pending` | `color-icon-pending` |
| Danger | `…-danger-subtle` | `…-danger-strong` | `color-text-danger` | `color-icon-danger` |
| Core | `…-core-subtle` | `…-core-strong` | `color-text-core` | `color-icon-core` |

The icon's inner mark (check, "!", "i") is cut out in the toast's fill colour, so it is near-white in light mode (as in Figma) and dark in dark mode, where the icon colours are light. The close X uses `color-icon-default` on every semantic.

Component tokens (`tokens/component.tokens.json`, built by `tokens/scripts/build_global.py`): `component.toast.max-width`, `padding-block`, `padding-inline`, `accent-bar-width`, `gap`, `actions-gap`, `icon-size`, `corner-radius`, `region-offset`, `region-gap`. A shadow comes back once shadow tokens exist (`shadow.sm/md/lg`, proposed in `tokens/ALIAS-FEEDBACK.md`).

## 06 Mobile & touch

- The action and close buttons are 32px: above WCAG 2.5.8 (24px), below iOS 44pt and Android 48dp. [needs input: same touch-target approach as Button]
- On phones the region stays at the top right and is the screen width minus 24px each side; keep it clear of the status bar and notch (add `env(safe-area-inset-top)` to the offset in native shells).
- Don't auto-dismiss a toast with an action too quickly: people with motor or reading difficulties need time (WCAG 2.2.1).

## 07 Usage

**Do**
- Keep it to one short sentence; two lines at most.
- Offer at most one action, and only one that is also available elsewhere (the toast may disappear).
- Use `danger` for failures that the person can retry; say what failed.
- Close the toast when its action runs.

**Don't**
- Don't put essential information or the only way to do something in a toast.
- Don't show a toast for every small action; confirm only what isn't visible otherwise.
- Don't stack many toasts; replace or queue them.
- Don't rely on colour alone: the words must say what happened.

**Rules**
1. One toast = one event.
2. Message first, then at most one action, then close.
3. Errors and toasts with actions stay until closed. [needs input]

## Variants

Family page: **Status & Feedback Indicators**.

**Toast** · 4 variants · Success, Pending (Warning), Danger (Error), Core (Info) · each shown with an action ("Undo"; "Retry" for Danger) and close · default Core · shown in a Toast Region.

Read the table as: one row per variant; the Instance column is the real component rendered in light and dark. The live table is on the review page (`components/docs/inline-alert-and-toast.html`) and in Storybook (Components / Toast / Component set).

Columns: Instance · Semantic · Icon · Action · Has Close. Rows in Figma order.

**Supporting component · .feedback-tone** · internal CSS class shared with Inline Alert. Not published.

## 08 Accessibility

- **Role**: `role="alert"` for `danger` (assertive), `role="status"` otherwise (polite), with `aria-atomic="true"` so the whole message is read. Live regions are announced reliably only if the region is in the page before the message arrives: render one `ToastRegion` when the app starts and add toasts inside it.
- **Close button**: named "Dismiss" (change with `closeLabel`); a real `<button>` with the Button focus ring.
- **Focus**: a toast never takes focus when it appears. The region is a landmark named "Notifications", so people can jump to it.
- **Timing**: an auto-dismissing toast must give enough time and pause on hover and focus (WCAG 2.2.1, 2.2.2).
- **Icon**: decorative, `aria-hidden`.
- **Contrast** (measured, default theme, text on fill): light 4.8:1 (Danger, Pending) to 5.9:1; dark 6.0:1 to 8.5:1. All pass 4.5:1.
- **Forced colours**: a system-coloured border is added around the toast.

## 09 Content & localization

- One sentence, about 60 characters in English; two lines at most. Allow about 30% more for translations.
- Past tense for confirmations ("Message sent."), plain cause for errors ("Upload failed. Check your connection.").
- Action labels are verbs: "Undo", "Retry", "View".
- Right-to-left: the accent bar moves to the right edge (logical `border-inline-start`), icon and buttons follow the reading direction.

## 10 Related components

- **Inline Alert**: persistent, in-page message with the same semantics.
- **Action Bar**: floating bar for bulk actions on a selection.
- **Button**: the action and close button inside the toast.

## 11 Change history

| Version | Date | Change |
|---|---|---|
| 0.1.0 | 2026-12-11 | First build in React from one screenshot. Uses the internal `.feedback-tone`, Status Indicator's success and warning glyphs, new `ErrorFilledIcon` and `InfoFilledIcon`. PJ review: no shadow, 480px as max width, sizes as `component.toast.*` tokens, semantic values = token roles, new `ToastRegion` at the top right. |

## Before publishing checklist

- [x] Sizes, gaps and max width as component tokens.
- [x] Placement: top right.
- [ ] Shadow tokens added and a shadow brought back.
- [ ] Auto-dismiss timing, max visible and motion decided.
- [ ] Dark mode checked against Figma.
- [ ] Owner and Figma link filled in.
- [ ] Screen reader pass (VoiceOver, NVDA).
