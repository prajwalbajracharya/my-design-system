import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRightIcon } from '../../icons/ArrowRightIcon';
import { Button } from '../../components/Button/Button';
import {
  addDays, addMonths, daysInMonth, formatFull, formatMonth, isUnavailable, monthOf, monthWeeks, shiftMonth, todayIso, weekday, weekdayNames,
  type DateLimits, type IsoDate,
} from '../picker/dates';
import './Calendar.css';

export interface CalendarProps extends DateLimits {
  /** single: one day. range: a start and an end with a band between them. */
  mode?: 'single' | 'range';
  start: IsoDate | null;
  end?: IsoDate | null;
  onPick?: (date: IsoDate) => void;
  /** Overrides "today" (tests, docs, server time). */
  today?: IsoDate;
  locale?: string;
  /** 0 = Sunday, 1 = Monday (default, as drawn). */
  weekStartsOn?: number;
  labels?: { previousMonth?: string; nextMonth?: string };
}

/** INTERNAL month grid with previous / next arrows. No month or year menu, as drawn. */
export function Calendar({
  mode = 'single', start, end = null, onPick, today = todayIso(), locale = 'en-US', weekStartsOn = 1, labels, min, max, isDateUnavailable,
}: CalendarProps) {
  const limits = { min, max, isDateUnavailable };
  const clamp = (d: IsoDate) => (min && d < min ? min : max && d > max ? max : d);
  const [cursor, setCursor] = useState<IsoDate>(() => end ?? start ?? clamp(today)); // the one day in the Tab order
  const month = monthOf(cursor);
  const [hovered, setHovered] = useState<IsoDate | null>(null);
  const grid = useRef<HTMLTableElement>(null);
  const moveFocus = useRef(false);

  // Follow a date that was typed or came from a preset.
  const seen = useRef({ start, end });
  useEffect(() => {
    const changed = end !== seen.current.end ? end : start !== seen.current.start ? start : null;
    seen.current = { start, end };
    if (changed) setCursor(changed);
  }, [start, end]);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-date="${cursor}"]`)?.focus();
  }, [cursor]);

  const go = (d: IsoDate) => { moveFocus.current = true; setCursor(clamp(d)); };
  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1;
    const inWeek = (weekday(cursor) - weekStartsOn + 7) % 7;
    const next: Record<string, () => IsoDate> = {
      ArrowLeft: () => addDays(cursor, -rtl),
      ArrowRight: () => addDays(cursor, rtl),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => addDays(cursor, -inWeek),
      End: () => addDays(cursor, 6 - inWeek),
      PageUp: () => shiftMonth(cursor, e.shiftKey ? -12 : -1),
      PageDown: () => shiftMonth(cursor, e.shiftKey ? 12 : 1),
    };
    if (!next[e.key]) return;
    e.preventDefault();
    go(next[e.key]());
  };

  const prev = addMonths(month, -1), next = addMonths(month, 1);
  const noPrev = min != null && prev < monthOf(min);
  const noNext = max != null && next > monthOf(max);
  const page = (n: number) => { setHovered(null); setCursor(clamp(shiftMonth(cursor, n))); };

  // While choosing the end, preview the band up to the day under the pointer.
  const other = end ?? (start ? hovered : null);
  const [from, to] = mode === 'range' && start && other ? (start <= other ? [start, other] : [other, start]) : [null, null];
  const inBand = (d: IsoDate) => from != null && to != null && from !== to && d >= from && d <= to;
  const selected = (d: IsoDate) => d === start || (mode === 'range' && d === end);
  const long = weekdayNames(locale, weekStartsOn, 'long');
  const last = `${month}-${daysInMonth(month)}`;

  return (
    <div className="ds-calendar">
      <div className="ds-calendar__header">
        <Button className="ds-calendar__prev" variant="tertiary-subtle" size="compact" iconLayout="only" icon={<ArrowRightIcon />} disabled={noPrev} onClick={() => page(-1)}>
          {labels?.previousMonth ?? 'Previous month'}
        </Button>
        <span className="ds-calendar__month" aria-live="polite">{formatMonth(month, locale)}</span>
        <Button className="ds-calendar__next" variant="tertiary-subtle" size="compact" iconLayout="only" icon={<ArrowRightIcon />} disabled={noNext} onClick={() => page(1)}>
          {labels?.nextMonth ?? 'Next month'}
        </Button>
      </div>
      <table ref={grid} role="grid" className="ds-calendar__grid" aria-label={formatMonth(month, locale)} aria-multiselectable={mode === 'range' || undefined} onKeyDown={onKeyDown} onPointerLeave={() => setHovered(null)}>
        <thead>
          <tr>
            {weekdayNames(locale, weekStartsOn, 'short').map((d, i) => <th key={d} scope="col" abbr={long[i]}>{d}</th>)}
          </tr>
        </thead>
        <tbody>
          {monthWeeks(month, weekStartsOn).map((week, w) => (
            <tr key={w}>
              {week.map((d, i) => {
                if (!d) return <td key={i} />;
                const off = isUnavailable(d, limits);
                return (
                  <td
                    key={i}
                    aria-selected={selected(d) || (mode === 'range' && end != null && inBand(d))}
                    data-band={inBand(d) ? (d === from ? 'start' : d === to ? 'end' : 'middle') : undefined}
                    data-band-first={i === 0 || d === `${month}-01` || undefined}
                    data-band-last={i === 6 || d === last || undefined}
                  >
                    <button
                      type="button"
                      className="ds-calendar__day"
                      data-date={d}
                      data-selected={selected(d) || undefined}
                      tabIndex={d === cursor ? 0 : -1}
                      aria-label={formatFull(d, locale)}
                      aria-current={d === today ? 'date' : undefined}
                      aria-disabled={off || undefined}
                      onPointerEnter={() => mode === 'range' && start && !end && !off && setHovered(d)}
                      onFocus={() => mode === 'range' && start && !end && !off && setHovered(d)}
                      onClick={() => { if (off) return; setCursor(d); setHovered(null); onPick?.(d); }}
                    >
                      {Number(d.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
