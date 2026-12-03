# Global tokens: issues to review

Every value in `global.tokens.json`, `component.tokens.json` and `tokens.css` is copied exactly from the Figma screenshots, except for PJ's decisions made on 27 Nov: the brand colours were removed, typography became app-overridable, and letter spacing was converted to em. These are things to decide on. They're ordered by how much they'll matter when you build the semantic layer and when AI tools use the tokens.

## Decide before the aliases

1. ~~brand-blue and brand-red duplicate palette values.~~ **Resolved:** these are logo colours, so they've been removed to keep the system generic.
2. ~~base/core~~ **Resolved:** replaced by the `core` role ramp in `theme.tokens.json` (default: blue).
3. **The space and size scales overlap.** 4, 8, 12, 16, 20, 24, 32, 40 and 48 are in both scales, under different names (`space/1` = `size/200` = 16px). That's fine if the rule is "space for gaps and padding, size for widths and heights", but the rule should be written down, or tools will pick one at random.
4. **The two scales use different naming schemes.** `space` is a multiplier of 16 (`0-5` = 8, `1` = 16, `2` = 32). `size` uses 50–1100 steps that aren't proportional (`300` = 20, `550` = 32, `1000` = 96). If you're open to renaming, matching the schemes makes them easier to guess.

## Typography

**Decided:** typography is generic. Font family, sizes, weights, line heights and letter spacing are app-level defaults that each application can override. Only the token names stay fixed. In CSS, an app redefines e.g. `--font-family-primary` and `--font-weight-regular` in its own `:root`. In the JSON these groups are marked `"$extensions": {"themeable": true}`.

5. **The font-size names skip 700.** The order goes `600` = 28, `800` = 30, `900` = 36. Also, 800 is only 2px above 600 while the other steps are 4–6px. Was a step removed or renamed?
6. **`font-size/550` = 26 sits between steps.** It's fine if it's intentional. Just confirm it's needed.
7. ~~Line-height gap~~ **Resolved:** added 32 (lead-07) and 48 (lead-09). The old lead-07 (42) is now lead-08.
8. **Line-height names don't match font-size names.** `lead-000`… `lead-07` against `100`… `1000`. It would help to note which line height goes with which font size, or to add composite typography tokens (size + line height + weight) in the semantic layer.
9. **`font-weight/medium` is a text variable in Figma (T icon), not a number.** I stored it as the number 470 in the code. In Figma, change it to a number variable so exports stay consistent.
10. ~~Non-standard weights~~ **Resolved:** three standard weights: regular 400, medium 500 and bold 600.
11. ~~"thin" naming~~ **Resolved:** thin was deleted.
12. ~~Letter-spacing unit.~~ **Resolved:** the value is relative to font size, and PJ confirmed 0.65% = **0.0065em**.

## Colour palettes

13. **Some dark steps are almost the same.** `green/900` #013E14 vs `green/1000` #043914 are very close. Also close: `grey/800` #2E2E2E vs `grey/900` #292929, `slate/900` vs `slate/1000`, and `teal/900` #003B3B vs `teal/1000` #003333.
14. **Some palettes overlap each other.**
    - `brown/50` #FFEDE0 and `orange/50` #FFEEE1 are practically the same.
    - `brown/700–800` are almost `orange/900–1000`.
    - `blush/50`, `red/50` and `rose/50` are nearly the same.
    - The 50 steps of blue, skyblue, slate, teal and grey are all near-white and hard to tell apart.

    That's 14 palettes in total. If some only exist for illustrations or charts, say so, so AI tools don't use them for UI.
15. **Saturated colours look slightly duller in the screenshots than their hex codes.** This is normal colour-profile conversion when a screenshot is taken, not a mistake in the values. I checked the transcription against the hex text, and the lightness ramps all go from light to dark as expected.

## Structure

16. **Component tokens are in the Global collection.** `component/avatar-group` (overlap -4, -6) and `component/size/stepper-segment-height` (6) are component-tier tokens. I put them in a separate `component.tokens.json`. Could these be aliases too? For example, stepper height 6 = `dot-size/200`.
17. **`corner-radius/rounded` = 9999.** This works as a pill or circle shape. Just noting it's a convention, not a real radius.
18. **All dimensions are in px.** I kept them as px to match Figma. If the product uses rem for accessibility (font scaling), that's a choice to make in the build step, not in the source tokens.

## Format notes

- The JSON follows the W3C Design Tokens (DTCG) format: `$value`, `$type` and `{group.token}` references. It uses the widely supported string forms (`"16px"`, `"#BBE0FF"`), which Style Dictionary v4 and Tokens Studio read directly.
- In the JSON a reference looks like `{color.blue.500}`. In CSS it's `var(--color-blue-500)`.
- `tokens.css` is generated from the JSON, so edit the JSON, not the CSS.
