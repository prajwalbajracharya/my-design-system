import type { ComponentPropsWithRef, ReactNode } from 'react';
import { AiSparkleIcon } from '../../icons/AiSparkleIcon';
import { toneClass, type BadgeSemantic } from '../../internal/BadgeTone/badgeTone';
import './Badge.css';

export type { BadgeSemantic };
/** Figma property "Size". */
export type BadgeSize = 'standard' | 'compact';

export interface BadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Short status or category text (1 to 2 words). The text must carry the meaning; colour only supports it. */
  children: ReactNode;
  /** Figma "Semantic". Default `neutral`. */
  semantic?: BadgeSemantic;
  /** Figma "Size". Default `standard`. */
  size?: BadgeSize;
  /** Leading icon (Figma "Has Icon" = Yes). Decorative: it is hidden from screen readers. Omit for no icon. */
  icon?: ReactNode;
}

/**
 * Badge: a small, non-interactive label that shows a status or category. Semantic colours come from the alias tokens.
 * The AI semantic adds the trailing AI sparkle automatically.
 */
export function Badge({ children, semantic = 'neutral', size = 'standard', icon, className, ...rest }: BadgeProps) {
  return (
    <span {...rest} className={['ds-badge', `ds-badge--${size}`, toneClass(semantic), className].filter(Boolean).join(' ')}>
      {icon ? (
        <span className="ds-badge__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="ds-badge__label">{children}</span>
      {semantic === 'ai' ? (
        <span className="ds-badge__icon ds-badge__ai">
          <AiSparkleIcon />
        </span>
      ) : null}
    </span>
  );
}
