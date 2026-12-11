import { useCallback, useRef, useState, type ChangeEvent, type ComponentPropsWithRef, type CSSProperties, type KeyboardEvent, type Ref } from 'react';
import { LoadingBubbles } from '../LoadingBubbles/LoadingBubbles';
import { IconAction } from '../../internal/IconAction/IconAction';
import { SearchIcon } from '../../icons/SearchIcon';
import { CloseIcon } from '../../icons/CloseIcon';
import { ArrowRightIcon } from '../../icons/ArrowRightIcon';
import '../../internal/FieldBox/FieldBox.css';
import './Search.css';

export type SearchForceState = 'hover' | 'focused';

export interface SearchProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'type' | 'children'> {
  /** Figma "Compact": 32px instead of 40px. Default false. */
  compact?: boolean;
  /** Figma "Loading": Loading Bubbles replace the search icon; the submit arrow is inactive; aria-busy is set. */
  loading?: boolean;
  /** Called with the current value on Enter or the arrow button. */
  onSearch?: (value: string) => void;
  /** Called after the clear X (or Escape) emptied the field. onChange also fires with an empty value. */
  onClear?: () => void;
  /** Show the trailing arrow submit button. Default true. Turn off for search-as-you-type (e.g. in a Dropdown). */
  showSubmit?: boolean;
  /** Accessible names. Defaults: "Search", "Clear search", "Submit search", "Searching". */
  'aria-label'?: string;
  clearLabel?: string;
  submitLabel?: string;
  loadingLabel?: string;
  /** Applied to the outer box (role="search"). Everything else goes to the native input. */
  className?: string;
  style?: CSSProperties;
  /** Docs and stories only: show Hover or Focused statically. */
  'data-force-state'?: SearchForceState;
}

const valueSetter = () => Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;

/**
 * Search: a field with a leading search icon, a clear X once there is a value and an optional arrow submit button.
 * The native input gets every other prop (ref, aria-controls, aria-activedescendant, aria-autocomplete, onKeyDown ...),
 * so it can drive a listbox (Dropdown) while keeping focus.
 */
export function Search({
  compact = false, loading = false, onSearch, onClear, showSubmit = true,
  'aria-label': ariaLabel = 'Search', clearLabel = 'Clear search', submitLabel = 'Submit search', loadingLabel = 'Searching',
  className, style, disabled, value, defaultValue, onChange, onKeyDown, placeholder = 'Search', ref,
  'data-force-state': forceState, ...input
}: SearchProps) {
  const inner = useRef<HTMLInputElement | null>(null);
  const setRef = useCallback((el: HTMLInputElement | null) => {
    inner.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = el;
  }, [ref]) as Ref<HTMLInputElement>;

  const controlled = value !== undefined;
  const [own, setOwn] = useState(String(defaultValue ?? ''));
  const current = controlled ? String(value ?? '') : own;
  const hasValue = current.length > 0;
  const canSubmit = hasValue && !loading && !disabled;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!controlled) setOwn(e.target.value);
    onChange?.(e);
  };

  const clear = () => {
    const el = inner.current;
    if (!el) return;
    // Set the native value and fire an input event so React's onChange runs (works controlled and uncontrolled).
    valueSetter()?.call(el, '');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
    onClear?.();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (canSubmit) onSearch?.(current);
    } else if (e.key === 'Escape' && hasValue) {
      e.preventDefault();
      clear();
    }
  };

  return (
    <div
      role="search"
      aria-busy={loading || undefined}
      className={[
        'ds-field-box', 'ds-search', compact && 'ds-field-box--compact', disabled && 'ds-field-box--disabled',
        showSubmit && 'ds-search--with-submit', loading && 'ds-search--loading', className,
      ].filter(Boolean).join(' ')}
      style={style}
      data-field-state={forceState}
      onMouseDown={(e) => {
        // Clicks on the padding or the icon put the caret in the input, like a native field.
        if (e.target === e.currentTarget || (e.target as Element).closest('.ds-search__lead')) {
          e.preventDefault();
          inner.current?.focus();
        }
      }}
    >
      <span className="ds-field-box__icon ds-search__lead">
        {loading ? <LoadingBubbles size="ultra-compact" color="neutral" label={loadingLabel} /> : <span aria-hidden="true" className="ds-search__glyph"><SearchIcon /></span>}
      </span>
      <input
        {...input}
        ref={setRef}
        type="search"
        aria-label={ariaLabel}
        placeholder={placeholder}
        disabled={disabled}
        value={controlled ? value : own}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="ds-field-box__input ds-search__input"
      />
      {hasValue && !disabled && (
        <IconAction className="ds-search__clear" size="md" surface="transparent" label={clearLabel} icon={<CloseIcon />} onClick={clear} />
      )}
      {showSubmit && (
        <button
          type="button"
          className="ds-search__submit"
          aria-label={submitLabel}
          disabled={!canSubmit}
          onClick={() => onSearch?.(current)}
        >
          <ArrowRightIcon />
        </button>
      )}
    </div>
  );
}
