import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { CloseIcon } from '../../icons/CloseIcon';
import { FormField } from '../FormField/FormField';
import { IconAction } from '../IconAction/IconAction';
import { datePlaceholder, formatMedium, formatNumeric, maskDate, parseDate, type IsoDate } from '../picker/dates';
import '../FieldBox/FieldBox.css';
import './DateEntry.css';

export interface DateEntryProps {
  value: IsoDate | null;
  /** Typed or cleared. A complete real date gives the ISO date, anything else null; `text` tells empty from unfinished. */
  onEntry: (value: IsoDate | null, text: string) => void;
  locale: string;
  label?: ReactNode;
  'aria-label'?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  info?: string;
  helperText?: ReactNode;
  /** Error from the owner (out of range, server side). Wins over the "not a real date" message. */
  error?: boolean | ReactNode;
  /** Shown when the person leaves an unfinished or impossible date. */
  invalidMessage: string;
  /** Shown at rest. While focused the format hint (MM / DD / YYYY) replaces it. */
  placeholder?: string;
  compact?: boolean;
  leadingIcon?: ReactNode;
  trailing?: ReactNode;
  /** Shows a clear X once there is a date and the field is not being typed in. */
  clearLabel?: string;
  /** Bump to throw away what was typed and show `value` again. */
  revision?: number;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  onClick?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  boxRef?: Ref<HTMLDivElement>;
  inputProps?: Record<string, unknown>;
  forceState?: 'hover' | 'focused';
  /** Docs only: show this typed text. */
  forceText?: string;
}

/** INTERNAL date text field: "Jan 12, 2025" at rest, "01 / 12 / 2025" with automatic separators while typing. */
export function DateEntry({
  value, onEntry, locale, label, 'aria-label': ariaLabel, required, disabled, id, name, info, helperText, error, invalidMessage, placeholder,
  compact, leadingIcon, trailing, clearLabel, revision = 0, onKeyDown, onClick, inputRef, boxRef, inputProps, forceState, forceText,
}: DateEntryProps) {
  const [text, setText] = useState<string | null>(forceText ?? null); // null = show the formatted value
  const [focused, setFocused] = useState(false);
  const [left, setLeft] = useState(false); // left with something unfinished in it
  const input = useRef<HTMLInputElement | null>(null);
  const caret = useRef<number | null>(null);
  const hint = datePlaceholder(locale);

  const first = useRef(true);
  const lastRevision = useRef(revision);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const forced = lastRevision.current !== revision;
    lastRevision.current = revision;
    const typing = document.activeElement === input.current;
    if (forced || !typing || (text !== null && parseDate(text, locale) !== value)) {
      setText(typing ? (value ? formatNumeric(value, locale) : '') : null);
      setLeft(false);
    }
  }, [value, revision]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (caret.current == null) return;
    input.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  });

  const change = (el: HTMLInputElement) => {
    const raw = el.value, prev = text ?? '';
    const at = el.selectionStart ?? raw.length;
    const midway = at < raw.length;
    // Deleting inside the text leaves the rest alone until the gap is filled again.
    const next = midway && raw.length < prev.length ? raw : maskDate(raw, prev, locale);
    if (midway) {
      const before = raw.slice(0, at).replace(/\D/g, '').length;
      let i = 0;
      for (let n = 0; i < next.length && n < before; i++) if (/\d/.test(next[i])) n++;
      caret.current = i;
    }
    setText(next);
    setLeft(false);
    onEntry(parseDate(next, locale), next);
  };

  const blur = (e: FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    if (text === null) return;
    if (text === '' || parseDate(text, locale)) { setText(null); return; }
    const to = e.relatedTarget as Element | null;
    // Moving on to the calendar or its buttons: they will pick another way, so no error (it would also move the
    // calendar down under the pointer).
    if (to?.closest('.ds-calendar, .ds-calendar-panel__footer, .ds-preset-list')) setText(null);
    else if (to || !e.currentTarget.closest('.ds-calendar-panel')) setLeft(true);
  };

  const shown = text ?? (value ? formatMedium(value, locale) : '');
  const invalid = left && !focused;
  const hasError = invalid || (error != null && error !== false);
  return (
    <FormField
      className="ds-date-entry" id={id} label={label} required={required} info={info} helperText={helperText} disabled={disabled}
      error={error != null && error !== false ? error : invalid ? invalidMessage : undefined}
    >
      {(a11y) => (
        <div
          ref={boxRef}
          className={['ds-field-box', compact && 'ds-field-box--compact', hasError && 'ds-field-box--error', disabled && 'ds-field-box--disabled'].filter(Boolean).join(' ')}
          data-field-state={forceState}
          onClick={disabled ? undefined : (e) => {
            if ((e.target as Element).closest('button')) return;
            input.current?.focus();
            onClick?.();
          }}
        >
          {leadingIcon && <span className="ds-field-box__icon" aria-hidden="true">{leadingIcon}</span>}
          <input
            {...inputProps}
            {...a11y}
            ref={(el) => {
              input.current = el;
              if (typeof inputRef === 'function') inputRef(el);
              else if (inputRef) (inputRef as { current: HTMLInputElement | null }).current = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="ds-field-box__input"
            aria-label={ariaLabel}
            disabled={disabled}
            placeholder={focused || forceState === 'focused' || !placeholder ? hint : placeholder}
            value={shown}
            onFocus={() => { setFocused(true); if (text === null) setText(value ? formatNumeric(value, locale) : ''); }}
            onBlur={blur}
            onChange={(e) => change(e.currentTarget)}
            onKeyDown={onKeyDown}
          />
          {clearLabel && value && !disabled && (
            // Pointer shortcut; by keyboard, delete the text. Hidden while typing (as drawn).
            <IconAction className="ds-date-entry__clear" size="md" label={clearLabel} icon={<CloseIcon />} tabIndex={-1} onClick={() => { setText(null); onEntry(null, ''); }} />
          )}
          {trailing}
          {name && <input type="hidden" name={name} value={value ?? ''} />}
        </div>
      )}
    </FormField>
  );
}
