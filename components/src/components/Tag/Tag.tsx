import type { ComponentPropsWithRef, ReactNode } from 'react';
import { CloseIcon } from '../../icons/CloseIcon';
import './Tag.css';

export interface TagProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Short keyword or category (1 to 3 words). */
  children: ReactNode;
  /** Called when the person removes the tag. The whole tag is the remove target; the X shows what it does. Omit for a static tag with no X. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Default: "Remove {label}" when the label is plain text, else "Remove". */
  removeLabel?: string;
  /** Figma State = Disabled. */
  disabled?: boolean;
}

/**
 * Tag: a removable keyword or category, rectangular with a 1px border (Figma "Standard tag").
 * Figma states Enabled, Hover, Pressed, Focused and Disabled apply to the whole tag.
 */
export function Tag({ children, onRemove, removeLabel, disabled = false, className, ...rest }: TagProps) {
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
  const name = removeLabel ?? (text ? `Remove ${text}` : 'Remove');
  return (
    <span
      {...rest}
      aria-disabled={disabled || undefined}
      className={['ds-tag', onRemove ? 'ds-tag--removable' : null, disabled ? 'ds-tag--disabled' : null, className].filter(Boolean).join(' ')}
    >
      <span className="ds-tag__label">{children}</span>
      {onRemove ? (
        <button
          type="button"
          className="ds-tag__remove"
          aria-label={name}
          disabled={disabled}
          onClick={onRemove}
          onKeyDown={(e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
              e.preventDefault();
              onRemove();
            }
          }}
        >
          <span className="ds-tag__icon" aria-hidden="true"><CloseIcon /></span>
        </button>
      ) : null}
    </span>
  );
}
