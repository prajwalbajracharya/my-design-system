/**
 * Status glyphs for Inline Alert and Toast. All use currentColor; decorative (aria-hidden).
 * Filled icons draw their inner mark in --ds-status-mark (white: color-icon-on-strong), like StatusIcons.
 */
const mark = 'var(--ds-status-mark, var(--color-icon-on-strong))';

/** Outline "i" in a circle. Inline Alert uses this one glyph for every semantic (as in the Figma set). */
export function InfoOutlineIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8 7.25v4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="8" cy="5" r="0.8" fill="currentColor" />
    </svg>
  );
}

/** Filled circle with "i". Toast, Info. */
export function InfoFilledIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M12 11v6" stroke={mark} strokeWidth="2.25" strokeLinecap="round" />
      <circle cx="12" cy="7.5" r="1.3" fill={mark} />
    </svg>
  );
}

/** Filled circle with "!". Toast, Error. */
export function ErrorFilledIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M12 7v6" stroke={mark} strokeWidth="2.25" strokeLinecap="round" />
      <circle cx="12" cy="16.5" r="1.3" fill={mark} />
    </svg>
  );
}
