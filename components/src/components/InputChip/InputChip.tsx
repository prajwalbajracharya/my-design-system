import { type ComponentPropsWithRef, type KeyboardEvent, type ReactNode } from 'react';
import { TagIcon } from '../../icons/TagIcon';
import { CloseIcon } from '../../icons/CloseIcon';
import { IconAction } from '../../internal/IconAction/IconAction';
import './InputChip.css';

export interface InputChipProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** The value the person entered or picked (a recipient, a filter value, a keyword). */
  children: ReactNode;
  /** Leading icon. Defaults to the tag icon (as in Figma); pass `null` for none. Decorative. */
  icon?: ReactNode;
  /** Called when the person removes the chip (click on X, or Delete/Backspace while X has focus). Omit for a read-only chip with no X. */
  onRemove?: () => void;
  /** Accessible name of the X button. Default: "Remove {label}" when the label is plain text, else "Remove". */
  removeLabel?: string;
}

/**
 * Input Chip: a value entered into or picked for a field, shown as a grey pill that the person can remove.
 * Only the X is interactive (Figma states Enabled, Hover, Pressed, Focused all live on the X).
 */
export function InputChip({ children, icon, onRemove, removeLabel, className, ...rest }: InputChipProps) {
  const leading = icon === undefined ? <TagIcon /> : icon;
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
  const name = removeLabel ?? (text ? `Remove ${text}` : 'Remove');
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onRemove?.();
    }
  };
  return (
    <span {...rest} className={['ds-input-chip', onRemove ? 'ds-input-chip--removable' : null, className].filter(Boolean).join(' ')}>
      {leading ? (
        <span className="ds-input-chip__icon" aria-hidden="true">{leading}</span>
      ) : null}
      <span className="ds-input-chip__label">{children}</span>
      {onRemove ? (
        <IconAction className="ds-input-chip__remove" label={name} icon={<CloseIcon />} onClick={onRemove} onKeyDown={onKeyDown} />
      ) : null}
    </span>
  );
}
