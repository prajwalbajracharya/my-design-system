import type { ComponentPropsWithRef } from 'react';
import { SearchIcon } from '../../icons/SearchIcon';
import { CloseIcon } from '../../icons/CloseIcon';
import './DropdownSearchField.css';

export interface DropdownSearchFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'value' | 'onChange'> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible name of the clear (X) button. */
  clearLabel?: string;
}

/**
 * INTERNAL, TEMPORARY stand-in for "Search Input Compact" (32px high), which is being built as its own component.
 * Swap this for the public Search component once it lands; the Dropdown only relies on the props below
 * (value, onValueChange, ref, aria-* and onKeyDown reaching the native input).
 */
export function DropdownSearchField({ value, onValueChange, clearLabel = 'Clear search', className, style, ref, ...input }: DropdownSearchFieldProps) {
  return (
    <div className={['ds-dd-search', className].filter(Boolean).join(' ')} style={style}>
      <span className="ds-dd-search__icon"><SearchIcon /></span>
      <input
        {...input}
        ref={ref}
        type="text"
        autoComplete="off"
        spellCheck={false}
        className="ds-dd-search__input"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
      />
      {value && (
        <button type="button" className="ds-dd-search__clear" aria-label={clearLabel} onClick={() => onValueChange('')}>
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
