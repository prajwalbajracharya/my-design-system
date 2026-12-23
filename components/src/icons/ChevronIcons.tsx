/** Chevrons for pickers and lists. Use currentColor. Mirror ChevronRight in right-to-left layouts from CSS. */
const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={d} />
  </svg>
);
export const ChevronDownIcon = () => <Chevron d="M6.5 9.5l5.5 5.5 5.5-5.5" />;
export const ChevronRightIcon = () => <Chevron d="M9 5.5l6.5 6.5L9 18.5" />;
