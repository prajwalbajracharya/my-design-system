import type { ComponentPropsWithRef, ReactNode } from 'react';
import { AiSparkleIcon } from '../../icons/AiSparkleIcon';
import { toneClass, type BadgeSemantic } from '../../internal/BadgeTone/badgeTone';
import './IconBadge.css';

/** Figma property "Size". */
export type IconBadgeSize = 'standard' | 'compact' | 'ultra-compact';

export interface IconBadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Figma "Semantic". Default `neutral`. */
  semantic?: BadgeSemantic;
  /** Figma "Size". Default `standard`. */
  size?: IconBadgeSize;
  /** The icon. Required for every semantic except `ai`, which shows the AI sparkle unless you pass one. */
  icon?: ReactNode;
  /**
   * What the badge means, read by screen readers ("Verified", "AI generated").
   * Leave it out only when visible text next to the badge already says the same thing; the badge is then hidden from assistive tech.
   */
  label?: string;
}

/** Icon Badge: a round, non-interactive badge that holds one icon. Same semantics as Badge, three sizes. */
export function IconBadge({ semantic = 'neutral', size = 'standard', icon, label, className, ...rest }: IconBadgeProps) {
  const a11y = label ? { role: 'img' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  return (
    <span
      {...a11y}
      {...rest}
      className={['ds-icon-badge', `ds-icon-badge--${size}`, toneClass(semantic), className].filter(Boolean).join(' ')}
    >
      <span className="ds-icon-badge__icon" aria-hidden="true">
        {icon ?? (semantic === 'ai' ? <AiSparkleIcon /> : null)}
      </span>
    </span>
  );
}
