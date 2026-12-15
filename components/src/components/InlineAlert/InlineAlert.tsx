import type { ComponentPropsWithRef, ReactNode } from 'react';
import { InfoOutlineIcon } from '../../icons/FeedbackIcons';
import { defaultRole, feedbackClass, type FeedbackSemantic } from '../../internal/FeedbackTone/feedbackTone';
import './InlineAlert.css';

/** Figma property "Semantic". */
export type InlineAlertSemantic = FeedbackSemantic;
/** Figma property "Stacked". `auto` (code only) stacks when the alert itself is narrower than 400px. */
export type InlineAlertStacked = boolean | 'auto';

export interface InlineAlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'children'> {
  /** Figma "Semantic", named by token role: core (Info), danger (Error), pending (Warning), success, support (Notice), neutral. Default `core`. */
  semantic?: InlineAlertSemantic;
  /** Bold lead text ("Semantic Messaging."). Optional, but most alerts have one. Include the full stop. */
  title?: ReactNode;
  /** Description that follows the title on the same line. */
  children?: ReactNode;
  /** Figma "Has Icon". Default `true`. */
  hasIcon?: boolean;
  /** Replace the default outline "i" glyph. Decorative: hidden from screen readers. */
  icon?: ReactNode;
  /** Figma "Has Action": the action slot. Usually one compact Secondary Subtle Button ("Undo"). Omit for none. */
  action?: ReactNode;
  /**
   * Figma "Stacked". `false` (default): one row, action on the right. `true`: the action drops below, right-aligned;
   * use it in containers narrower than 400px. `auto`: switch by the alert's own width (CSS container query).
   */
  stacked?: InlineAlertStacked;
  /**
   * Live-region role. Default: `alert` for danger, `status` for the rest, so an alert that appears after an action is
   * announced. For an alert that is part of the page from the start, `note` avoids an announcement on load.
   */
  role?: 'alert' | 'status' | 'note';
}

/**
 * Inline Alert: a short, persistent message inside the page, next to what it is about. Six semantics.
 * The title and description are one sentence pair; the optional action sits on the right, or below when stacked.
 */
export function InlineAlert({
  semantic = 'core',
  title,
  children,
  hasIcon = true,
  icon,
  action,
  stacked = false,
  role,
  className,
  ...rest
}: InlineAlertProps) {
  const layout = stacked === 'auto' ? 'auto' : stacked ? 'stacked' : 'inline';
  return (
    <div
      {...rest}
      role={role ?? defaultRole(semantic)}
      className={['ds-inline-alert', `ds-inline-alert--${layout}`, className].filter(Boolean).join(' ')}
    >
      <div className={['ds-inline-alert__box', feedbackClass(semantic)].join(' ')}>
        {hasIcon ? (
          <span className="ds-feedback__icon ds-inline-alert__icon" aria-hidden="true">
            {icon ?? <InfoOutlineIcon />}
          </span>
        ) : null}
        <p className="ds-inline-alert__text">
          {title ? <strong className="ds-inline-alert__title">{title}</strong> : null}
          {title && children ? ' ' : null}
          {children}
        </p>
        {action ? <div className="ds-feedback__action ds-inline-alert__action">{action}</div> : null}
      </div>
    </div>
  );
}
