import { useId, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Button } from '../../components/Button/Button';
import { Calendar } from '../Calendar/Calendar';
import { DateEntry } from '../DateEntry/DateEntry';
import { isUnavailable, type DateLimits, type IsoDate } from '../picker/dates';
import '../picker/picker.css';
import './CalendarPanel.css';

export interface DraftDates { start: IsoDate | null; end: IsoDate | null }

export interface CalendarLabels {
  selectDate?: string;
  selectDateRange?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  clearDate?: string;
  previousMonth?: string;
  nextMonth?: string;
  cancel?: string;
  apply?: string;
  /** Error: unfinished or impossible date. */
  invalidDate?: string;
  /** Error: outside min / max, or an unavailable day. */
  unavailableDate?: string;
  /** Error: the end is before the start. */
  endBeforeStart?: string;
}
export const defaultCalendarLabels: Required<CalendarLabels> = {
  selectDate: 'Select date', selectDateRange: 'Select date range', date: 'Date', startDate: 'Start date', endDate: 'End date',
  clearDate: 'Clear date', previousMonth: 'Previous month', nextMonth: 'Next month', cancel: 'Cancel', apply: 'Apply',
  invalidDate: 'Enter a valid date', unavailableDate: 'This date is not available', endBeforeStart: 'End date is before the start',
};

export interface CalendarPanelProps extends DateLimits {
  mode: 'single' | 'range';
  draft: DraftDates;
  onDraftChange: (draft: DraftDates) => void;
  onApply: () => void;
  onCancel: () => void;
  labels: Required<CalendarLabels>;
  /** titled: heading and labelled fields. compact: 32px fields without labels (integrated presets). none: calendar only. */
  entries?: 'titled' | 'compact' | 'none';
  /** Presets column (integrated layout). */
  presets?: ReactNode;
  /** Inside a modal the <dialog> has the role and name. */
  inModal?: boolean;
  titleId?: string;
  /** A new key shows the month of the end date again. */
  calendarKey?: number;
  locale: string;
  weekStartsOn: number;
  today?: IsoDate;
  id?: string;
  entryRef?: Ref<HTMLInputElement>;
  panelRef?: Ref<HTMLDivElement>;
}

/** Whether the draft can be applied. */
export function draftIsValid(mode: 'single' | 'range', { start, end }: DraftDates, limits: DateLimits) {
  if (!start || isUnavailable(start, limits)) return false;
  return mode === 'single' || (end != null && !isUnavailable(end, limits) && start <= end);
}

/** INTERNAL. Title, date fields, calendar and Cancel / Apply, in a popover or a modal. Holds no state of its own. */
export function CalendarPanel({
  mode, draft, onDraftChange, onApply, onCancel, labels: l, entries = 'titled', presets, inModal, titleId: titleIdProp, calendarKey, locale, weekStartsOn, today,
  id, entryRef, panelRef, min, max, isDateUnavailable,
}: CalendarPanelProps) {
  const auto = useId();
  const titleId = titleIdProp ?? `${auto}-title`;
  const limits = { min, max, isDateUnavailable };
  const { start, end } = draft;
  const title = mode === 'single' ? l.selectDate : l.selectDateRange;
  const valid = draftIsValid(mode, draft, limits);

  const pick = (d: IsoDate) => {
    if (mode === 'single') onDraftChange({ start: d, end: d });
    else if (start && !end) onDraftChange(d < start ? { start: d, end: start } : { start, end: d });
    else onDraftChange({ start: d, end: null });
  };
  const limitError = (d: IsoDate | null) => (d && isUnavailable(d, limits) ? l.unavailableDate : undefined);
  const titled = entries === 'titled';
  const entry = {
    locale, compact: !titled, required: titled, invalidMessage: l.invalidDate, clearLabel: titled ? l.clearDate : undefined,
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== 'Enter') return;
      e.preventDefault(); // never submits the form around the picker
      if (valid) onApply();
    },
  };
  const name = (text: string) => (titled ? { label: text } : { 'aria-label': text });

  return (
    <div
      ref={panelRef}
      id={id}
      tabIndex={-1}
      className="ds-calendar-panel ds-picker-surface"
      {...(inModal ? {} : { role: 'dialog', ...(titled ? { 'aria-labelledby': titleId } : { 'aria-label': title }) })}
    >
      <div className="ds-calendar-panel__main">
        {presets && <div className="ds-calendar-panel__presets">{presets}</div>}
        <div className="ds-calendar-panel__body" data-entries={entries}>
          {titled && <h2 id={titleId} className="ds-calendar-panel__title">{title}</h2>}
          {entries !== 'none' && (
            <div className="ds-calendar-panel__entries">
              {mode === 'single' ? (
                <DateEntry {...entry} {...name(l.date)} inputRef={entryRef} value={start} error={limitError(start)} onEntry={(d) => onDraftChange({ start: d, end: d })} />
              ) : (
                <>
                  <DateEntry {...entry} {...name(l.startDate)} inputRef={entryRef} value={start} error={limitError(start)} onEntry={(d) => onDraftChange({ start: d, end })} />
                  <span className="ds-calendar-panel__dash" aria-hidden="true">-</span>
                  <DateEntry {...entry} {...name(l.endDate)} value={end} error={limitError(end) ?? (start && end && end < start ? l.endBeforeStart : undefined)} onEntry={(d) => onDraftChange({ start, end: d })} />
                </>
              )}
            </div>
          )}
          <Calendar key={calendarKey} mode={mode} start={start} end={mode === 'range' ? end : null} onPick={pick} today={today} locale={locale} weekStartsOn={weekStartsOn} labels={l} {...limits} />
        </div>
      </div>
      <div className="ds-calendar-panel__footer">
        <Button variant="secondary-subtle" onClick={onCancel}>{l.cancel}</Button>
        <Button disabled={!valid} onClick={onApply}>{l.apply}</Button>
      </div>
    </div>
  );
}
