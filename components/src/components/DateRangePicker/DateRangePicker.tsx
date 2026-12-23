import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { CalendarIcon } from '../../icons/CalendarIcon';
import { ChevronDownIcon } from '../../icons/ChevronIcons';
import { CalendarPanel, defaultCalendarLabels, type CalendarLabels, type DraftDates } from '../../internal/CalendarPanel/CalendarPanel';
import { PresetList } from '../../internal/PresetList/PresetList';
import { addDays, formatMedium, formatShort, todayIso, type DateLimits, type IsoDate } from '../../internal/picker/dates';
import { PickerModal, PickerPopover, useControlled, useIsModal, useLeave, type PickerPresentation } from '../../internal/picker/picker';
import './DateRangePicker.css';

/** Where the presets go on desktop. */
export type PresetsLayout = 'separate' | 'integrated';

export interface DatePreset {
  id: string;
  label: string;
  /** Worked out when it is chosen, so "past 7 days" is always up to date. Both days are included. */
  range: (today: IsoDate) => { start: IsoDate; end: IsoDate };
}

export type DateRangeValue =
  | { type: 'preset'; preset: string; start: IsoDate; end: IsoDate }
  | { type: 'date'; start: IsoDate; end: IsoDate }
  | { type: 'range'; start: IsoDate; end: IsoDate };

/** A rolling preset that ends today: rollingDays(7) is today and the six days before it. */
export const rollingDays = (days: number, label = `Past rolling ${days} days`): DatePreset => ({
  id: `rolling-${days}`, label, range: (today) => ({ start: addDays(today, 1 - days), end: today }),
});
export const defaultDatePresets: DatePreset[] = [7, 30, 90, 180, 365].map((n) => rollingDays(n));

export interface DateRangePickerLabels extends CalendarLabels {
  /** Trigger text while nothing is chosen. */
  placeholder?: string;
  presets?: string;
  specificDate?: string;
  customRange?: string;
}

export interface DateRangePickerProps extends DateLimits {
  value?: DateRangeValue | null;
  defaultValue?: DateRangeValue | null;
  onValueChange?: (value: DateRangeValue) => void;
  /**
   * separate (default): a presets dropdown; Specific date and Custom range open the calendar next to it.
   * integrated: presets and calendar in one panel. Small screens always use separate, with the calendar in a modal.
   */
  presetsLayout?: PresetsLayout;
  presets?: DatePreset[];
  /** "Specific date" row, separate layout only. Default true. */
  specificDate?: boolean;
  /** "Custom range" row. Default true. */
  customRange?: boolean;
  /** Names the trigger, e.g. "Reporting period". The current value is announced after it. */
  'aria-label'?: string;
  disabled?: boolean;
  /** Which edge of the trigger the panel lines up with. Default "end", for a filter at the end of a toolbar. */
  align?: 'start' | 'end';
  presentation?: PickerPresentation;
  locale?: string;
  weekStartsOn?: number;
  today?: IsoDate;
  labels?: DateRangePickerLabels;
  id?: string;
  className?: string;
  style?: CSSProperties;
  /** Docs and stories only. */
  'data-force-state'?: 'hover' | 'pressed' | 'focused' | 'open';
}

const DATE = '$date', RANGE = '$range';
type View = 'closed' | 'presets' | 'date' | 'range' | 'integrated';

/** "Jan 8 - Jan 19"; the year shows only when it is not this year. */
export function formatDateRange(v: DateRangeValue, locale: string, today: IsoDate) {
  const f = v.start.slice(0, 4) === today.slice(0, 4) && v.end.slice(0, 4) === today.slice(0, 4) ? formatShort : formatMedium;
  return v.start === v.end ? f(v.start, locale) : `${f(v.start, locale)} - ${f(v.end, locale)}`;
}

/** Date Range Picker: a compact button for filters and reports, with presets, a specific date or a custom range. */
export function DateRangePicker({
  value: valueProp, defaultValue = null, onValueChange, presetsLayout = 'separate', presets = defaultDatePresets, specificDate = true, customRange = true,
  'aria-label': ariaLabel, disabled, align = 'end', presentation = 'auto', locale = 'en-US', weekStartsOn = 1, today: todayProp, labels, id, className, style,
  min, max, isDateUnavailable, 'data-force-state': forceState,
}: DateRangePickerProps) {
  const l = { ...defaultCalendarLabels, placeholder: 'Select dates', presets: 'Date presets', specificDate: 'Specific date', customRange: 'Custom range', ...labels };
  const limits = { min, max, isDateUnavailable };
  const today = todayProp ?? todayIso();
  const auto = useId();
  const [value, setValue] = useControlled<DateRangeValue | null>(valueProp, defaultValue, onValueChange as (v: DateRangeValue | null) => void);
  const modal = useIsModal(presentation);
  const [view, setView] = useState<View>('closed');
  const [draft, setDraft] = useState<DraftDates>({ start: null, end: null });
  const [draftRow, setDraftRow] = useState<string | null>(null); // integrated layout: the row that matches the draft
  const [presetPick, setPresetPick] = useState(0); // integrated layout: restarts the calendar at the end of a chosen preset
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const presetPanel = useRef<HTMLDivElement>(null);
  const firstExpandable = useRef<HTMLDivElement>(null);
  const calendar = useRef<HTMLDivElement>(null);
  const entry = useRef<HTMLInputElement>(null);
  const refocus = useRef<(() => HTMLElement | null | undefined) | null>(null);

  const open = view !== 'closed';
  const integrated = presetsLayout === 'integrated' && !modal;
  const calendarOpen = view === 'date' || view === 'range';
  const selectedRow = !value ? null : value.type === 'preset' ? value.preset : value.type === 'date' ? DATE : RANGE;
  const rowLabel = value?.type === 'preset' ? presets.find((p) => p.id === value.preset)?.label : undefined;
  const text = value ? rowLabel ?? formatDateRange(value, locale, today) : l.placeholder;

  const close = (focusTrigger = true) => { setView('closed'); if (focusTrigger) refocus.current = () => trigger.current; };
  const toggle = () => {
    if (open) return close();
    if (!integrated) return setView('presets');
    setDraft({ start: value?.start ?? null, end: value?.end ?? null });
    setDraftRow(selectedRow === DATE ? RANGE : selectedRow);
    setView('integrated');
  };
  // From the calendar, Cancel and Escape go back to the presets list; a second Escape closes it.
  const back = () => {
    if (!calendarOpen) return close();
    const row = view === 'date' ? DATE : RANGE;
    setView('presets');
    refocus.current = () => presetPanel.current?.querySelector<HTMLElement>(`[data-preset="${row}"]`);
  };
  const leaveProps = useLeave(root, open, () => close(false));

  // Specific date starts in its field, Custom range on the panel (as drawn). Going back happens after the panel is gone:
  // while a modal is open the page behind it cannot take focus.
  useEffect(() => {
    refocus.current?.()?.focus({ preventScroll: true });
    refocus.current = null;
    if (view === 'date') entry.current?.focus({ preventScroll: true });
    if (view === 'range' || view === 'integrated') calendar.current?.focus({ preventScroll: true });
  }, [view]);

  const choose = (row: string) => {
    const preset = presets.find((p) => p.id === row);
    if (preset) {
      const r = preset.range(today);
      setValue({ type: 'preset', preset: row, ...r });
      return close();
    }
    const same = row === selectedRow && value;
    setDraft(same ? { start: value.start, end: value.end } : { start: null, end: null });
    setView(row === DATE ? 'date' : 'range');
  };
  const chooseIntegrated = (row: string) => {
    setDraftRow(row);
    const preset = presets.find((p) => p.id === row);
    if (!preset) return;
    setDraft(preset.range(today));
    setPresetPick((n) => n + 1);
  };
  const apply = () => {
    const { start, end } = draft;
    if (!start || !end) return;
    const preset = view === 'integrated' && draftRow !== RANGE ? draftRow : null;
    setValue(preset ? { type: 'preset', preset, start, end } : { type: view === 'date' ? 'date' : 'range', start, end });
    close();
  };

  const rows = [
    ...presets.map(({ id: pid, label }) => ({ id: pid, label })),
    ...(specificDate && presetsLayout === 'separate' ? [{ id: DATE, label: l.specificDate, expandable: true }] : []),
    ...(customRange ? [{ id: RANGE, label: l.customRange, expandable: true }] : []),
  ];
  const panel = { draft, onApply: apply, onCancel: back, labels: l, locale, weekStartsOn, today, panelRef: calendar, entryRef: entry, ...limits };
  const calendarPanel = (
    <CalendarPanel {...panel} key={view} mode={view === 'date' ? 'single' : 'range'} inModal={modal} titleId={`${auto}-title`} onDraftChange={setDraft} />
  );

  return (
    <div
      ref={root}
      className={['ds-picker', 'ds-date-range-picker', className].filter(Boolean).join(' ')}
      style={style}
      {...leaveProps}
      onKeyDown={(e: KeyboardEvent) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); back(); } }}
    >
      <button
        ref={trigger}
        id={id}
        type="button"
        className="ds-date-range-picker__trigger"
        aria-label={ariaLabel ? `${ariaLabel}: ${text}` : undefined}
        aria-haspopup={integrated ? 'dialog' : 'menu'}
        aria-expanded={open}
        disabled={disabled}
        data-force-state={forceState}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }}
      >
        <span className="ds-date-range-picker__icon" aria-hidden="true"><CalendarIcon /></span>
        <span className="ds-date-range-picker__text">{text}</span>
        <span className="ds-date-range-picker__icon" aria-hidden="true"><ChevronDownIcon /></span>
      </button>

      {(view === 'presets' || calendarOpen) && (
        <PickerPopover anchor={trigger} align={align}>
          <div ref={presetPanel} className="ds-preset-panel ds-picker-surface">
            <PresetList
              role="menu" autoFocus aria-label={l.presets} items={rows} selected={selectedRow}
              expanded={view === 'date' ? DATE : view === 'range' ? RANGE : null}
              expandableRef={firstExpandable} onSelect={choose}
            />
          </div>
        </PickerPopover>
      )}
      {calendarOpen && !modal && (
        <PickerPopover anchor={presetPanel} side="beside" alignTop={firstExpandable}>{calendarPanel}</PickerPopover>
      )}
      {calendarOpen && modal && (
        <PickerModal aria-labelledby={`${auto}-title`} onDismiss={back}>{calendarPanel}</PickerModal>
      )}
      {view === 'integrated' && (
        <PickerPopover anchor={trigger} align={align}>
          <CalendarPanel
            {...panel}
            mode="range"
            entries="compact"
            calendarKey={presetPick}
            onDraftChange={(d) => { setDraft(d); setDraftRow(RANGE); }}
            // A preset is the product's own range, so it may start before min; only custom dates are checked against it.
            {...(draftRow && draftRow !== RANGE ? { min: undefined, isDateUnavailable: undefined } : {})}
            presets={<PresetList role="listbox" aria-label={l.presets} items={rows} selected={draftRow} onSelect={chooseIntegrated} />}
          />
        </PickerPopover>
      )}
    </div>
  );
}
