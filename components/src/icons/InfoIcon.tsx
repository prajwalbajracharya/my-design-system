/** Outlined "i" in a circle: the info icon next to a field label. Uses currentColor so the parent sets its colour. */
export function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9.5" /><path d="M12 11v6" /><circle cx="12" cy="7.5" r="0.5" fill="currentColor" />
    </svg>
  );
}
