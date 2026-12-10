import type { ComponentPropsWithRef, ReactNode } from 'react';
import { TagIcon } from '../../icons/TagIcon';
import { AiSparkleIcon } from '../../icons/AiSparkleIcon';
import { CheckCircleIcon } from '../../icons/CheckCircleIcon';
import { CloseCircleIcon } from '../../icons/CloseCircleIcon';
import { IconAction } from '../../internal/IconAction/IconAction';
import { ButtonLoader } from '../../internal/ButtonContent/ButtonContent';
import './AiTag.css';

/** Figma property "Type". [needs input: confirm Figma names] */
export type AiTagType = 'suggested' | 'choice' | 'loading';

export interface AiTagProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'onClick'> {
  /** The suggested value (a keyword, category or field value proposed by AI). */
  children: ReactNode;
  /** Figma "Type". Default `suggested`. */
  type?: AiTagType;
  /** Leading icon. Defaults to the tag icon (as in Figma); pass `null` for none. Decorative. */
  icon?: ReactNode;
  /** Suggested only: makes the whole tag a button (e.g. apply the suggestion). Omit for a static tag. */
  onClick?: () => void;
  /** Choice only: the person accepts the suggestion (check button). */
  onAccept?: () => void;
  /** Choice only: the person rejects the suggestion (X button). */
  onDismiss?: () => void;
  /** Accessible name of the check button. Default "Accept {label}". */
  acceptLabel?: string;
  /** Accessible name of the X button. Default "Dismiss {label}". */
  dismissLabel?: string;
  /** Loading only: text announced to screen readers. Default "Generating suggestion". */
  loadingLabel?: string;
}

/**
 * AI Tag: a tag proposed by AI, on the AI gradient.
 * Suggested = AI proposes it (trailing sparkle). Choice = the person accepts or dismisses it. Loading = AI is still working.
 */
export function AiTag({
  children,
  type = 'suggested',
  icon,
  onClick,
  onAccept,
  onDismiss,
  acceptLabel,
  dismissLabel,
  loadingLabel = 'Generating suggestion',
  className,
  ...rest
}: AiTagProps) {
  const leading = icon === undefined ? <TagIcon /> : icon;
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
  const cls = ['ds-ai-tag', `ds-ai-tag--${type}`, className].filter(Boolean).join(' ');

  const content = (
    <>
      {leading ? <span className="ds-ai-tag__icon" aria-hidden="true">{leading}</span> : null}
      <span className="ds-ai-tag__label">{children}</span>
    </>
  );

  if (type === 'choice') {
    return (
      <span {...rest} className={cls}>
        {content}
        <span className="ds-ai-tag__divider" aria-hidden="true" />
        <span className="ds-ai-tag__actions">
          <IconAction size="md" surface="transparent" className="ds-ai-tag__action" icon={<CheckCircleIcon />}
            label={acceptLabel ?? (text ? `Accept ${text}` : 'Accept')} onClick={onAccept} />
          <IconAction size="md" surface="transparent" className="ds-ai-tag__action" icon={<CloseCircleIcon />}
            label={dismissLabel ?? (text ? `Dismiss ${text}` : 'Dismiss')} onClick={onDismiss} />
        </span>
      </span>
    );
  }

  if (type === 'loading') {
    return (
      <span {...rest} className={cls} aria-busy="true">
        {content}
        <span className="ds-ai-tag__divider" aria-hidden="true" />
        <span className="ds-ai-tag__loader">
          <ButtonLoader size="ultra-compact" color="ai" />
        </span>
        <span className="ds-visually-hidden" role="status">{loadingLabel}</span>
      </span>
    );
  }

  const sparkle = <span className="ds-ai-tag__icon ds-ai-tag__sparkle" aria-hidden="true"><AiSparkleIcon /></span>;
  if (onClick) {
    return (
      <button type="button" {...(rest as ComponentPropsWithRef<'button'>)} className={`${cls} ds-ai-tag--interactive`} onClick={onClick}>
        {content}
        {sparkle}
      </button>
    );
  }
  return (
    <span {...rest} className={cls}>
      {content}
      {sparkle}
    </span>
  );
}
