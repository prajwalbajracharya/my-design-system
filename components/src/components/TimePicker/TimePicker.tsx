import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronDownIcon } from '../../icons/ChevronIcons';
import { ClockIcon } from '../../icons/ClockIcon';
import { CloseCircleIcon } from '../../icons/CloseCircleIcon';
import { DropdownItem } from '../../internal/DropdownItem/DropdownItem';
import { FormField } from '../../internal/FormField/FormField';
import { IconAction } from '../../internal/IconAction/IconAction';
import { TimeColumns } from '../../internal/TimeColumns/TimeColumns';
import { PickerPopover, useControlled, useLeave } from '../../internal/picker/picker';
import {
  emptyTime, formatParts, fromParts, nowTime, parseTime, timeList, toParts, type HourCycle, type TimeParts, type TimeValue,
} from '../../internal/picker/time';
import { DropdownPanel } from '../Dropdown/DropdownPanel';
import '../../internal/FieldBox/FieldBox.css';
import './TimePicker.css';

export type { HourCycle, TimeValue };

export interface TimePickerLabels {
  am?: string;
  pm?: string;
  openList?: string;
  times?: string;
  clear?: string;
  hours?: string;
  minutes?: string;
  period?: string;
  apply?: string;
  /** Error: not a time. */
  invalidTime?: string;
  /** Error: outside min / max, or (list) not one of the times. */
  unavailableTime?: string;
}

export interface TimePickerProps {
  /** list (default): pick from times at a fixed interval, applies at once. precise: any minute, from columns, with Apply. */
  type?: 'list' | 'precise';
  /** 24-hour "HH:mm", whatever the display. null when empty. */
  value?: TimeValue | null;
  defaultValue?: TimeValue | null;
  onValueChange?: (value: TimeValue | null) => void;
  /** Minutes between times. Default 15 for list, 1 for precise. */
  step?: number;
  /** 12 (default) shows "5:05 PM", 24 shows "17:05". */
  hourCycle?: HourCycle;
  /** Earliest and latest time, "HH:mm". */
  min?: TimeValue;
  max?: TimeValue;
  label?: ReactNode;
  'aria-label'?: string;
  required?: boolean;
  info?: string;
  helperText?: ReactNode;
  error?: boolean | ReactNode;
  /** Default: "Select a time" for list, the format (hh:mm AM) for precise. */
  placeholder?: string;
  /** 32px field instead of 40px. */
  compact?: boolean;
  disabled?: boolean;
  name?: string;
  id?: string;
  labels?: TimePickerLabels;
  className?: string;
  style?: CSSProperties;
}

const defaults = {
  am: 'AM', pm: 'PM', openList: 'Show times', times: 'Times', clear: 'Clear time', hours: 'Hours', minutes: 'Minutes', period: 'AM/PM', apply: 'Apply',
  invalidTime: 'Enter a valid time', unavailableTime: 'This time is not available',
};

/** Time Picker: a field for one time of day, with a list at a fixed interval or precise hour and minute columns. */
export function TimePicker({
  type = 'list', value: valueProp, defaultValue = null, onValueChange, step: stepProp, hourCycle = 12, min, max, label, 'aria-label': ariaLabel, required,
  info, helperText, error, placeholder, compact, disabled, name, id: idProp, labels, className, style,
}: TimePickerProps) {
  const l = { ...defaults, ...labels };
  const precise = type === 'precise';
  const step = stepProp ?? (precise ? 1 : 15);
  const auto = useId();
  const id = idProp ?? `${auto}-time`;
  const panelId = `${auto}-panel`;
  const [value, setValue] = useControlled<TimeValue | null>(valueProp, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState<string | null>(null); // null = show the value
  const [parts, setParts] = useState<TimeParts>(emptyTime); // precise: what the columns show
  const [active, setActive] = useState(-1); // list: highlighted row
  const [keyboard, setKeyboard] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);

  const display = (v: TimeValue) => formatParts(toParts(v, hourCycle), hourCycle, l);
  const times = precise ? [] : timeList(step, min, max);
  const allowed = (v: TimeValue) =>
    precise ? (!min || v >= min) && (!max || v <= max) && Number(v.slice(3)) % step === 0 : times.includes(v);
  const draft = fromParts(parts, hourCycle);

  // A value set from outside replaces unfinished text.
  const seen = useRef(value);
  useEffect(() => {
    if (seen.current === value) return;
    seen.current = value;
    setText(null);
    setProblem(null);
    setParts(toParts(value, hourCycle));
  }, [value, hourCycle]);

  const show = () => {
    if (disabled || open) return;
    if (text === null) setParts(toParts(value, hourCycle));
    // Nothing chosen yet: start the list at the next time from now, not at midnight.
    const from = value ?? nowTime();
    const i = times.findIndex((t) => t >= from);
    setActive(i < 0 ? 0 : i);
    setKeyboard(false);
    setOpen(true);
  };
  const commit = (v: TimeValue | null) => {
    seen.current = v;
    if (v !== value) setValue(v);
    setText(null);
    setProblem(null);
    setParts(toParts(v, hourCycle));
    setOpen(false);
  };
  const cancel = () => {
    setText(null);
    setProblem(null);
    setParts(toParts(value, hourCycle));
    setOpen(false);
    input.current?.focus();
  };

  const typed = (next: string) => {
    show();
    setText(next);
    setProblem(null);
    const p = parseTime(next, hourCycle, l);
    setParts(p ?? emptyTime);
    if (precise || !p || p.hour == null) return;
    // List: highlight the first time that starts with what was typed.
    const i = times.findIndex((t) => {
      const o = toParts(t, hourCycle);
      return o.hour === p.hour && (p.minute == null || o.minute === p.minute) && (!p.period || o.period === p.period);
    });
    if (i >= 0) setActive(i);
  };
  const chooseParts = (p: TimeParts) => { setParts(p); setText(null); setProblem(null); };

  // Leaving keeps a full typed time and flags an unfinished one. A time only picked in the columns needs Apply.
  const leave = () => {
    setOpen(false);
    if (text === null) return setParts(toParts(value, hourCycle));
    if (text.trim() === '' && !required) return commit(null);
    if (text.trim() === '') return cancelText();
    if (!draft) return setProblem(l.invalidTime);
    if (!allowed(draft)) return setProblem(l.unavailableTime);
    commit(draft);
  };
  const cancelText = () => { setText(null); setParts(toParts(value, hourCycle)); };
  const leaveProps = useLeave(root, open, leave);

  // Keep the highlighted time in view: at the top when the list opens, then only as far as needed.
  const opened = useRef(false);
  useLayoutEffect(() => {
    const el = body.current, row = el?.querySelector<HTMLElement>('[data-active]');
    if (!open || precise) { opened.current = false; return; }
    if (!el || !row) return;
    const top = row.offsetTop - el.offsetTop, bottom = top + row.offsetHeight;
    if (!opened.current) el.scrollTop = top - parseFloat(getComputedStyle(el).paddingTop);
    else if (top < el.scrollTop) el.scrollTop = top;
    else if (bottom > el.scrollTop + el.clientHeight) el.scrollTop = bottom - el.clientHeight;
    opened.current = true;
  }, [open, precise, active]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return show();
      if (precise) return root.current?.querySelector<HTMLElement>('[role="listbox"]')?.focus();
      setKeyboard(true);
      setActive((i) => Math.max(0, Math.min(times.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (!precise && !(draft && text !== null)) {
        if (text !== null && text.trim() === '' && !required && !keyboard) commit(null);
        else if (text !== null && text.trim() !== '' && parts.hour == null) setProblem(l.invalidTime);
        else if (times[active]) commit(times[active]);
      } else if (draft && allowed(draft)) commit(draft);
      else if (text) setProblem(draft ? l.unavailableTime : l.invalidTime);
    }
  };

  const limit = precise && open && draft && !allowed(draft) ? l.unavailableTime : null;
  const ownError = problem ?? limit;
  const hasError = ownError != null || (error != null && error !== false);
  const shown = text ?? (open && precise ? formatParts(parts, hourCycle, l) : value ? display(value) : '');
  const format = hourCycle === 12 ? `hh:mm ${l.am}` : 'hh:mm';

  return (
    <div
      ref={root}
      className={['ds-picker', 'ds-time-picker', className].filter(Boolean).join(' ')}
      style={style}
      {...leaveProps}
      onKeyDown={(e) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); } }}
    >
      <FormField id={id} label={label} required={required} info={info} helperText={helperText} error={ownError ?? error} disabled={disabled}>
        {(a11y) => (
          <div
            ref={box}
            className={['ds-field-box', compact && 'ds-field-box--compact', hasError && 'ds-field-box--error', disabled && 'ds-field-box--disabled'].filter(Boolean).join(' ')}
            onClick={(e) => {
              if (disabled || (e.target as Element).closest('button')) return;
              input.current?.focus();
              show();
            }}
          >
            <span className="ds-field-box__icon" aria-hidden="true"><ClockIcon /></span>
            <input
              {...a11y}
              ref={input}
              type="text"
              autoComplete="off"
              role="combobox"
              aria-label={ariaLabel}
              aria-haspopup={precise ? 'dialog' : 'listbox'}
              aria-expanded={open}
              aria-controls={open ? panelId : undefined}
              aria-autocomplete={precise ? undefined : 'none'}
              aria-activedescendant={open && !precise && active >= 0 ? `${panelId}-${active}` : undefined}
              className="ds-field-box__input"
              disabled={disabled}
              placeholder={placeholder ?? (precise ? format : 'Select a time')}
              value={shown}
              onChange={(e) => typed(e.currentTarget.value)}
              onKeyDown={onKeyDown}
            />
            {precise && shown !== '' && !disabled && (
              <IconAction
                className="ds-time-picker__clear" size="md" label={l.clear} icon={<CloseCircleIcon />}
                onClick={() => { if (open) typed(''); else commit(null); input.current?.focus(); }}
              />
            )}
            {!precise && (
              <button
                type="button" tabIndex={-1} className="ds-picker-toggle ds-picker-toggle--divided" aria-label={l.openList} aria-expanded={open} disabled={disabled}
                onClick={() => { if (open) leave(); else show(); input.current?.focus(); }}
              >
                <ChevronDownIcon />
              </button>
            )}
            {name && <input type="hidden" name={name} value={value ?? ''} />}
          </div>
        )}
      </FormField>

      {open && precise && (
        <PickerPopover anchor={box}>
          <TimeColumns
            id={panelId} parts={parts} onPartsChange={chooseParts} hourCycle={hourCycle} minuteStep={step}
            canApply={draft != null && allowed(draft)} onApply={() => { commit(draft); input.current?.focus(); }}
            labels={{ ...l, dialog: typeof label === 'string' ? label : ariaLabel ?? l.times }}
          />
        </PickerPopover>
      )}
      {open && !precise && (
        <PickerPopover anchor={box} align="end">
          <DropdownPanel bodyRef={body} data-keyboard={keyboard ? '' : undefined}>
            <div id={panelId} role="listbox" tabIndex={-1} aria-label={typeof label === 'string' ? label : ariaLabel ?? l.times}>
              {times.map((t, i) => (
                <DropdownItem
                  key={t} id={`${panelId}-${i}`} label={display(t)} selected={t === value} active={i === active}
                  onPointerMove={() => { setKeyboard(false); if (i !== active) setActive(i); }}
                  onMouseDown={(e) => e.preventDefault() /* keep focus in the field */}
                  onClick={() => { commit(t); input.current?.focus(); }}
                />
              ))}
            </div>
          </DropdownPanel>
        </PickerPopover>
      )}
    </div>
  );
}
