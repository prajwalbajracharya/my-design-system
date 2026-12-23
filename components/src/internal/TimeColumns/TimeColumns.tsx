import { useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { DropdownFooter } from '../../components/Dropdown/DropdownFooter';
import { pad2, type HourCycle, type Period, type PeriodNames, type TimeParts } from '../picker/time';
import '../picker/picker.css';
import './TimeColumns.css';

interface ColumnProps<T extends string | number> {
  name: string;
  options: { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T) => void;
}

/** One scrolling column. The selected row settles in the middle, so the three choices read as one line. */
function Column<T extends string | number>({ name, options, selected, onSelect }: ColumnProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const index = options.findIndex((o) => o.value === selected);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    const el = ref.current, row = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && row) {
      const smooth = mounted.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollTo({ top: row.offsetTop - (el.clientHeight - row.offsetHeight) / 2, behavior: smooth ? 'smooth' : 'auto' });
    }
    mounted.current = true;
  }, [index]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const last = options.length - 1;
    const to: Record<string, number> = {
      ArrowDown: index < last ? index + 1 : 0, ArrowUp: index > 0 ? index - 1 : last,
      Home: 0, End: last, PageDown: Math.min(last, index + 5), PageUp: Math.max(0, index - 5),
    };
    if (e.key in to) onSelect(options[to[e.key]].value);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const forward = (e.key === 'ArrowRight') !== (getComputedStyle(e.currentTarget).direction === 'rtl');
      ((forward ? e.currentTarget.nextElementSibling : e.currentTarget.previousElementSibling) as HTMLElement | null)?.focus();
    } else return;
    e.preventDefault();
  };

  return (
    <div
      ref={ref} role="listbox" aria-label={name} tabIndex={0} className="ds-time-columns__column"
      aria-activedescendant={index >= 0 ? `${id}-${index}` : undefined} onKeyDown={onKeyDown}
    >
      <div className="ds-time-columns__name" aria-hidden="true">{name}</div>
      {options.map((o, i) => (
        <div key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === index} className="ds-time-columns__item" onClick={() => onSelect(o.value)}>
          {o.label}
        </div>
      ))}
    </div>
  );
}

export interface TimeColumnsProps {
  parts: TimeParts;
  onPartsChange: (parts: TimeParts) => void;
  onApply: () => void;
  canApply: boolean;
  hourCycle: HourCycle;
  minuteStep: number;
  labels: { hours: string; minutes: string; period: string; apply: string; dialog: string } & PeriodNames;
  id?: string;
}

/** INTERNAL. Panel of the precise Time Picker: hours, minutes and AM / PM columns with an Apply footer. */
export function TimeColumns({ parts, onPartsChange, onApply, canApply, hourCycle, minuteStep, labels: l, id }: TimeColumnsProps) {
  const hours = hourCycle === 12 ? Array.from({ length: 12 }, (_, i) => i + 1) : Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => i * minuteStep);
  const two = (n: number) => ({ value: n, label: pad2(n) });
  return (
    <div id={id} role="dialog" aria-label={l.dialog} className="ds-time-columns ds-picker-surface">
      <div className="ds-time-columns__columns">
        <Column name={l.hours} options={hours.map(two)} selected={parts.hour} onSelect={(hour) => onPartsChange({ ...parts, hour })} />
        <Column name={l.minutes} options={minutes.map(two)} selected={parts.minute} onSelect={(minute) => onPartsChange({ ...parts, minute })} />
        {hourCycle === 12 && (
          <Column<Period>
            name={l.period} options={[{ value: 'am', label: l.am }, { value: 'pm', label: l.pm }]}
            selected={parts.period} onSelect={(period) => onPartsChange({ ...parts, period })}
          />
        )}
      </div>
      <DropdownFooter className="ds-time-columns__footer" labels={{ apply: l.apply }} onApply={onApply} disabled={!canApply} />
    </div>
  );
}
