import { useId } from 'react';

/**
 * AI sparkle: one large and one small four-point star, filled with the AI gradient
 * (color-gradient-ai-background-strong-start / -mid / -end). Each instance gets its own gradient id.
 * Decorative: always aria-hidden.
 */
export function AiSparkleIcon() {
  const id = `ds-ai-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--color-gradient-ai-background-strong-start)' }} />
          <stop offset="0.55" style={{ stopColor: 'var(--color-gradient-ai-background-strong-mid)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-gradient-ai-background-strong-end)' }} />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id})`}
        d="M10 2.5c.7 4.4 3.1 6.8 7.5 7.5-4.4.7-6.8 3.1-7.5 7.5-.7-4.4-3.1-6.8-7.5-7.5 4.4-.7 6.8-3.1 7.5-7.5zM18 14c.35 2 1.5 3.15 3.5 3.5-2 .35-3.15 1.5-3.5 3.5-.35-2-1.5-3.15-3.5-3.5 2-.35 3.15-1.5 3.5-3.5z"
      />
    </svg>
  );
}
