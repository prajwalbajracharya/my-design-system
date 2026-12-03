# Alias tokens: open questions and what to add next

The first round of suggestions has been **applied**. See `ALIAS-CHANGELOG.md`. This file now lists only what's still open.

## Open questions on the component and chart aliases

1. ~~Chart maroon~~ **Resolved:** rose is kept, and the deprecated palette is not used.
2. ~~Navlink tokens~~ **Resolved:** kept as dark-sidebar tokens.
3. ~~Progress and stepper colour~~ **Resolved:** the fills now use core.500.
4. **`progress-bar-track`, `stepper-segment-upcoming` and `step-indicator-upcoming` are light grey in dark mode too.** On a dark surface they'll look like bright stripes. I suggest dark values of grey/700, 700 and 800.
5. **Same names, different values in border and background.** `control-disabled` is grey/700 as a border but grey/800 as a background in dark mode. `stepper-segment-current` is blue/300 as a border but blue/200 as a background. That's fine if it's intentional, but check it isn't a typo.
6. **`divider` (grey/200) and `border.neutral.subtle` (grey/300) are almost the same.** Do you need both?
7. **Charts:** categorical-2 (green/800) and categorical-6 (skyblue/800) are much darker than the others in light mode, so they'll look heavier. For a balanced chart palette, consider steps 500–600 for every series. Also, 6 colours is a small set. Most systems define 8–10, plus sequential and diverging scales.

## Other aliases worth adding

Ordered by how much they'll improve what AI builds. The values are suggestions to start from.

| Group | Tokens | Why |
|---|---|---|
| ~~Typography styles~~ **Done** | `text-style.display`, `heading-lg/md/sm`, `body-lg/md/sm`, `label-md/sm`, `caption`. Each one bundles size, line height, weight and letter spacing | The biggest win. AI stops mixing random sizes and line heights |
| ~~Semantic spacing~~ **Done** | `space.inset.{xs…xl}` (padding), `space.stack.{xs…xl}` (vertical gap), `space.inline.{xs…xl}` (horizontal gap), `space.layout.{section, page-gutter}` | Makes spacing intent explicit, and fixes the space-vs-size overlap |
| **Semantic radius** | `radius.control` (4), `radius.card` (8), `radius.modal` (8), `radius.pill` (rounded) | Keeps corners consistent |
| **Elevation and shadow** | `shadow.sm/md/lg/xl`, with a colour token for each mode. Pair them with `bg.surface.raised/overlay` | No shadows exist yet |
| **Focus ring** | `focus.ring-width` (2px), `focus.ring-offset` (2px), plus `border.focus` (exists) | Accessible focus everywhere |
| **Border width** | `border-width.control` (1), `border-width.focus` (2), `border-width.selected` (2) | |
| **Opacity scale** | `opacity.disabled` (0.4), `opacity.hover` (0.08), `opacity.pressed` (0.16), `opacity.scrim` (0.6) | Replaces one-off alpha values like the 30% |
| **Motion** | `duration.fast/normal/slow` (100/200/300ms), `easing.standard/enter/exit` | Consistent animation |
| **Z-index** | `z.dropdown/sticky/overlay/modal/toast/tooltip` | Stops stacking bugs |
| **Breakpoints and sizes** | `breakpoint.sm/md/lg/xl`, `size.control.sm/md/lg` (height 32/40/48), `size.touch-target` (44) | Responsive layouts and tap targets |
| **Data viz** | `chart.sequential.*`, `chart.diverging.*`, `chart.grid`, `chart.axis` | Charts beyond 6 categories |

## Notes on the type styles

The styles now match Figma. The line-height fixes are listed in ALIAS-CHANGELOG.md.

Next suggested: semantic radius, elevation and shadow, and the focus-ring width.
