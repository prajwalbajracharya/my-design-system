/**
 * Filled status glyphs used by Status Indicator (Type = Icon). Each draws its shape in currentColor and its inner
 * mark in --ds-status-mark (white on the filled shape: color-icon-on-strong). Decorative: always aria-hidden.
 */
const mark = 'var(--ds-status-mark, var(--color-icon-on-strong))';

export function StatusSuccessIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M7.5 12.3l3 3 6-6" fill="none" stroke={mark} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StatusWarningIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2.5L23 21.5H1z" fill="currentColor" />
      <path d="M12 9v6" stroke={mark} strokeWidth="2" strokeLinecap="square" />
      <path d="M12 17.25v1.5" stroke={mark} strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

export function StatusDangerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke={mark} strokeWidth="2.25" strokeLinecap="round" />
    </svg>
  );
}

/** Ring with a filled pie (about 60%, clockwise from 12 o'clock): work under way. */
export function StatusInProgressIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 12V6a6 6 0 1 1-3.53 10.85z" fill="currentColor" />
    </svg>
  );
}

export function StatusNeutralIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M7.5 12h9" stroke={mark} strokeWidth="2.25" strokeLinecap="round" />
    </svg>
  );
}
