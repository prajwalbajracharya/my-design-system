import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { CalendarIcon } from '../../icons/CalendarIcon';
import { ChevronDownIcon } from '../../icons/ChevronIcons';
import { CalendarPanel, defaultCalendarLabels, draftIsValid, type CalendarLabels, type DraftDates } from '../../internal/CalendarPanel/CalendarPanel';
import { DateEntry } from '../../internal/DateEntry/DateEntry';
import { FormField } from '../../internal/FormField/FormField';
import { formatMedium, isUnavailable, type DateLimits, type IsoDate } from '../../internal/picker/dates';
import { PickerModal, PickerPopover, useControlled, useIsModal, useLeave, type PickerPresentation } from '../../internal/picker/picker';

export type { IsoDate, PickerPresentation };

export interface DatePickerLabels extends CalendarLabels {
  /** Accessible name of the chevron. */
  openCalendar?: string;
}

export interface DatePickerProps extends DateLimits {
  /** "YYYY-MM-DD", or null when empty. */
  value?: IsoDate | null;
  defaultValue?: IsoDate | null;
  /** Called on Apply, on Enter, or when the person leaves after typing a full date. */
  onValueChange?: (value: IsoDate | null) => void;
  label?: ReactNode;
  /** Names the field when there is no visible label. */
  'aria-label'?: string;
  required?: boolean;
  info?: string;
  helperText?: ReactNode;
  error?: boolean | ReactNode;
  /** Shown while empty and not focused. Default: the date format, e.g. MM / DD / YYYY. */
  placeholder?: string;
  /** 32px field instead of 40px. */
  compact?: boolean;
  disabled?: boolean;
  /** auto (default): calendar popover on desktop, modal on small screens. */
  presentation?: PickerPresentation;
  /** Sets month names, typing order and date format. Default "en-US". */
  locale?: string;
  /** 0 = Sunday, 1 = Monday (default). */
  weekStartsOn?: number;
  /** Overrides today (tests, server time). */
  today?: IsoDate;
  /** Submits the date with a form as "YYYY-MM-DD". */
  name?: string;
  id?: string;
  labels?: DatePickerLabels;
  className?: string;
  style?: CSSProperties;
}

type Source = 'none' | 'calendar' | 'typed';

/** Date Picker: a form field for one date. Type it, or pick it from the calendar and Apply. */
export function DatePicker({
  value: valueProp, defaultValue = null, onValueChange, label, 'aria-label': ariaLabel, required, info, helperText, error, placeholder, compact,
  disabled, presentation = 'auto', locale = 'en-US', weekStartsOn = 1, today, name, id: idProp, labels, className, style, min, max, isDateUnavailable,
}: DatePickerProps) {
  const l = { ...defaultCalendarLabels, openCalendar: 'Open calendar', ...labels };
  const limits = { min, max, isDateUnavailable };
  const auto = useId();
  const id = idProp ?? `${auto}-date`;
  const panelId = `${auto}-panel`;
  const [value, setValue] = useControlled<IsoDate | null>(valueProp, defaultValue, onValueChange);
  const modal = useIsModal(presentation);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DraftDates>({ start: null, end: null });
  const [source, setSource] = useState<Source>('none');
  const [typedText, setTypedText] = useState('');
  const [rejected, setRejected] = useState<IsoDate | null>(null); // a real date that is not available: stays visible with its error
  const [revision, setRevision] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const entry = useRef<HTMLInputElement>(null);
  const refocus = useRef(false);

  // After the panel is gone: while a modal is open the page behind it cannot take focus.
  useEffect(() => {
    if (open && modal) entry.current?.focus();
    if (!open && refocus.current) input.current?.focus();
    refocus.current = false;
  }, [open, modal]);

  const show = () => {
    if (disabled || open) return;
    const d = rejected ?? value;
    setDraft({ start: d, end: d });
    setSource('none');
    setRejected(null);
    setOpen(true);
  };
  const commit = (d: IsoDate | null) => {
    setRejected(null);
    if (d !== value) setValue(d);
    setOpen(false);
  };
  const cancel = () => {
    setOpen(false);
    setRevision((r) => r + 1);
    refocus.current = true;
  };
  const apply = () => { commit(draft.start); refocus.current = true; };
  // Leaving the field keeps what was typed (like any form field) but not a day only clicked in the calendar: that needs Apply.
  const leave = () => {
    if (source !== 'typed') return setOpen(false);
    if (typedText === '' && !required) return commit(null);
    if (draftIsValid('single', draft, limits)) return commit(draft.start);
    if (draft.start) setRejected(draft.start);
    setOpen(false);
  };
  const leaveProps = useLeave(root, open && !modal, leave);

  const shown = open && !modal ? draft.start : rejected ?? value;
  const limitError = shown && isUnavailable(shown, limits) && (open || rejected) ? l.unavailableDate : undefined;

  const onRootKeyDown = (e: KeyboardEvent) => {
    if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
  };
  const panel = { mode: 'single' as const, draft, onApply: apply, onCancel: cancel, labels: l, locale, weekStartsOn, today, ...limits };
  const pick = (d: DraftDates) => { setDraft(d); setSource('calendar'); };
  const field = { id, label, required, info, helperText, disabled };

  return (
    <div ref={root} className={['ds-picker', 'ds-date-picker', className].filter(Boolean).join(' ')} style={style} {...leaveProps} onKeyDown={onRootKeyDown}>
      {modal ? (
        <FormField {...field} error={error}>
          {(a11y) => (
            <div
              className={['ds-field-box', compact && 'ds-field-box--compact', error != null && error !== false && 'ds-field-box--error', disabled && 'ds-field-box--disabled'].filter(Boolean).join(' ')}
              onClick={show}
            >
              <span className="ds-field-box__icon" aria-hidden="true"><CalendarIcon /></span>
              <input
                {...a11y}
                ref={input}
                readOnly
                role="combobox"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-label={ariaLabel}
                className="ds-field-box__input"
                disabled={disabled}
                placeholder={placeholder ?? l.selectDate}
                value={value ? formatMedium(value, locale) : ''}
                onKeyDown={(e) => { if (['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); show(); } }}
              />
              {name && <input type="hidden" name={name} value={value ?? ''} />}
            </div>
          )}
        </FormField>
      ) : (
        <DateEntry
          {...field}
          name={name}
          aria-label={ariaLabel}
          error={limitError ?? error}
          invalidMessage={l.invalidDate}
          placeholder={placeholder}
          compact={compact}
          locale={locale}
          value={shown}
          revision={revision}
          inputRef={input}
          boxRef={box}
          leadingIcon={<CalendarIcon />}
          inputProps={{ role: 'combobox', 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': open ? panelId : undefined }}
          onClick={show}
          onEntry={(d, text) => { show(); setDraft({ start: d, end: d }); setSource('typed'); setTypedText(text); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              if (open) root.current?.querySelector<HTMLElement>('.ds-calendar__day[tabindex="0"]')?.focus();
              else show();
            } else if (e.key === 'Enter' && open) {
              e.preventDefault();
              if (draftIsValid('single', draft, limits)) commit(draft.start);
              else if (source === 'typed' && typedText === '' && !required) commit(null);
            }
          }}
          trailing={
            <button type="button" tabIndex={-1} className="ds-picker-toggle" aria-label={l.openCalendar} aria-expanded={open} disabled={disabled}
              onClick={() => { if (open) leave(); else show(); input.current?.focus(); }}>
              <ChevronDownIcon />
            </button>
          }
        />
      )}
      {open && !modal && (
        <PickerPopover anchor={box}>
          <CalendarPanel {...panel} id={panelId} entries="none" onDraftChange={pick} />
        </PickerPopover>
      )}
      {open && modal && (
        <PickerModal aria-labelledby={`${auto}-title`} onDismiss={cancel}>
          <CalendarPanel {...panel} inModal titleId={`${auto}-title`} onDraftChange={pick} entryRef={entry} />
        </PickerModal>
      )}
    </div>
  );
}
