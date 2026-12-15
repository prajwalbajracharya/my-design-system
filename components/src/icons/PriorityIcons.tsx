/** Chevrons used by Priority Indicator. Use currentColor. Decorative: always aria-hidden. */
const common = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function DoubleChevronUpIcon() {
  return (
    <svg {...common} aria-hidden="true" focusable="false">
      <path d="M6.5 11.5L12 6l5.5 5.5M6.5 18L12 12.5l5.5 5.5" />
    </svg>
  );
}

export function ChevronUpIcon() {
  return (
    <svg {...common} aria-hidden="true" focusable="false">
      <path d="M6.5 15L12 9.5l5.5 5.5" />
    </svg>
  );
}

export function ChevronDownIcon() {
  return (
    <svg {...common} aria-hidden="true" focusable="false">
      <path d="M6.5 9.5L12 15l5.5-5.5" />
    </svg>
  );
}
