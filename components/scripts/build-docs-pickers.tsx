/**
 * Builds the review page for the Date Picker, Date Range Picker and Time Picker: docs/date-and-time-pickers.html.
 * Same approach as the other review pages (real components rendered to static HTML, token + component CSS inlined,
 * READMEs rendered), plus a small bundled client script for a live playground. Run: npm run build-docs:pickers
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSync } from 'esbuild';
import { Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { marked } from 'marked';
import { DatePicker } from '../src/components/DatePicker/DatePicker';
import { DateRangePicker, defaultDatePresets } from '../src/components/DateRangePicker/DateRangePicker';
import { DropdownPanel } from '../src/components/Dropdown/DropdownPanel';
import { TimePicker } from '../src/components/TimePicker/TimePicker';
import { CalendarPanel, defaultCalendarLabels, type CalendarPanelProps } from '../src/internal/CalendarPanel/CalendarPanel';
import { DateEntry } from '../src/internal/DateEntry/DateEntry';
import { DropdownItem } from '../src/internal/DropdownItem/DropdownItem';
import { PresetList } from '../src/internal/PresetList/PresetList';
import { TimeColumns } from '../src/internal/TimeColumns/TimeColumns';
import { emptyTime, type TimeParts } from '../src/internal/picker/time';

const root = resolve(process.cwd());
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const noop = () => {};
const today = '2025-01-18';

// ---- panels, always open ----
const panel = (p: Partial<CalendarPanelProps> & { start?: string; end?: string }) => {
  const { start = null, end = null, ...rest } = p;
  return (
    <CalendarPanel mode="single" draft={{ start, end }} onDraftChange={noop} onApply={noop} onCancel={noop} labels={defaultCalendarLabels}
      locale="en-US" weekStartsOn={1} today={today} {...rest} />
  );
};
const rows = (separate: boolean) => [
  ...defaultDatePresets.map(({ id, label }) => ({ id, label })),
  ...(separate ? [{ id: 'date', label: 'Specific date', expandable: true }] : []),
  { id: 'range', label: 'Custom range', expandable: true },
];
const presets = (selected: string | null, expanded?: string) => (
  <div className="ds-preset-panel ds-picker-surface"><PresetList role="menu" aria-label="Date presets" items={rows(true)} selected={selected} expanded={expanded} onSelect={noop} /></div>
);
const beside = (expanded: string, cal: ReactNode) => (
  <div style={{ display: 'flex', gap: 'var(--component-date-picker-panel-gap)', alignItems: 'flex-start' }}>
    {presets(null, expanded)}
    <div style={{ marginBlockStart: 'calc(5 * var(--component-dropdown-item-height) + var(--component-dropdown-list-padding-block))' }}>{cal}</div>
  </div>
);
const integrated = (selected: string, start: string, end: string, max?: string) =>
  panel({ mode: 'range', entries: 'compact', start, end, max, presets: <PresetList role="listbox" aria-label="Date presets" items={rows(false)} selected={selected} onSelect={noop} /> });
const inModal = (p: Parameters<typeof panel>[0]) => (
  <div style={{ background: 'var(--color-background-overlay)', padding: 'var(--space-inset-xl) var(--space-inset-lg)' }}>
    <div className="ds-picker-modal" style={{ margin: 0 }}>{panel({ ...p, inModal: true })}</div>
  </div>
);
const timeLabels = { hours: 'Hours', minutes: 'Minutes', period: 'AM/PM', apply: 'Apply', dialog: 'Conducted time', am: 'AM', pm: 'PM' };
const columns = (parts: TimeParts, hourCycle: 12 | 24 = 12) => (
  <TimeColumns parts={parts} onPartsChange={noop} onApply={noop} canApply={parts.hour != null && parts.minute != null && (hourCycle === 24 || parts.period != null)} hourCycle={hourCycle} minuteStep={1} labels={timeLabels} />
);
const timeList = (times: string[], active: string, selected?: string) => (
  <DropdownPanel><div role="listbox" aria-label="Times">{times.map((t) => <DropdownItem key={t} label={t} active={t === active} selected={t === selected} />)}</div></DropdownPanel>
);
const T24 = ['10:30', '10:45', '11:00', '11:15', '11:30', '11:45', '12:00'];
const T12 = ['10:30 AM', '10:45 AM', '11:00 AM', '11:15 AM', '11:30 AM', '11:45 AM', '12:00 PM'];

// ---- fields and trigger ----
const w = (node: ReactNode, width = 300) => <div style={{ width }}>{node}</div>;
const bday = { label: 'Birthdate', required: true, placeholder: 'Choose your birthday', today } as const;
const typing = (text: string) => w(<DateEntry label="Birthdate" required locale="en-US" value={null} onEntry={noop} invalidMessage="" forceState="focused" forceText={text || undefined} />);
const seven = { type: 'preset', preset: 'rolling-7', start: '2025-01-12', end: today } as const;
const trig = (p: Record<string, unknown> = {}) => <DateRangePicker aria-label="Reporting period" today={today} defaultValue={seven} {...p} />;

type Row = [ReactNode, ...ReactNode[]];
const triggerRows: Row[] = [
  [trig(), 'Enabled', 'Preset: "Past rolling 7 days"'],
  [trig({ 'data-force-state': 'hover' }), 'Hover', 'Preset'],
  [trig({ 'data-force-state': 'pressed' }), 'Pressed', 'Preset'],
  [trig({ 'data-force-state': 'focused' }), 'Focused', 'Preset'],
  [trig({ 'data-force-state': 'open' }), 'Open', 'Preset'],
  [trig({ disabled: true }), 'Disabled', 'Preset'],
  [trig({ defaultValue: null }), 'Enabled', 'Empty: "Select dates"'],
  [trig({ defaultValue: { type: 'range', start: '2025-01-08', end: '2025-01-19' } }), 'Enabled', 'Range: "Jan 8 - Jan 19"'],
];
const rangeRows: Row[] = [
  [presets('range'), 'Separate', 'Presets only', 'Custom range selected'],
  [beside('range', panel({ mode: 'range' })), 'Separate', 'Custom range', 'Empty'],
  [beside('date', panel({})), 'Separate', 'Specific date', 'Empty'],
  [integrated('rolling-7', '2025-01-12', today, today), 'Integrated', 'Preset', 'Jan 12 to 18; later days unavailable'],
  [integrated('range', '2025-01-08', '2025-01-19'), 'Integrated', 'Custom range', 'Jan 8 to 19'],
  [inModal({ mode: 'range', start: '2025-01-12', end: today, max: today }), 'Modal (small screens)', 'Custom range', 'Jan 12 to 18'],
];
const dateRows: Row[] = [
  [w(<DatePicker {...bday} />), 'Enabled', '—'],
  [typing(''), 'Focused', 'Format hint'],
  [typing('01 / 12 / '), 'Typing', '"01 / 12 / "'],
  [w(<DatePicker {...bday} defaultValue="2025-01-12" />), 'Applied', 'Jan 12, 2025'],
  [w(<DatePicker {...bday} error="Enter a valid date" />), 'Error', '—'],
  [w(<DatePicker {...bday} disabled defaultValue="2025-01-12" />), 'Disabled', 'Jan 12, 2025'],
  [w(<DatePicker {...bday} compact />), 'Enabled · Compact', '—'],
  [panel({ entries: 'none' }), 'Calendar popover', 'Empty'],
  [inModal({ start: '2025-01-12', end: '2025-01-12' }), 'Modal (small screens)', 'Jan 12, 2025'],
];
const tl = { label: 'Label', required: true, info: 'More about this time' } as const, tp = { label: 'Conducted time', required: true, type: 'precise' } as const;
const timeRows: Row[] = [
  [w(<TimePicker {...tl} />), 'List', 'Enabled', '12-hour'],
  [w(<TimePicker {...tl} defaultValue="10:30" />), 'List', 'Applied', '12-hour'],
  [timeList(T12, '10:45 AM', '10:30 AM'), 'List', 'Open, one selected', '12-hour'],
  [timeList(T24, '10:30'), 'List', 'Open, nothing selected', '24-hour'],
  [w(<TimePicker {...tp} />), 'Precise', 'Enabled', '12-hour'],
  [w(<TimePicker {...tp} defaultValue="17:05" />), 'Precise', 'Applied', '12-hour'],
  [columns(emptyTime), 'Precise', 'Open, empty', '12-hour'],
  [columns({ hour: 5, minute: 5, period: null }), 'Precise', 'Open, no AM / PM yet', '12-hour'],
  [columns({ hour: 5, minute: 5, period: 'pm' }), 'Precise', 'Open, complete', '12-hour'],
  [columns({ hour: 17, minute: 5, period: null }, 24), 'Precise', 'Open, complete', '24-hour'],
  [w(<TimePicker {...tl} error="Enter a valid time" />), 'List', 'Error', '12-hour'],
  [w(<TimePicker {...tl} disabled />), 'List', 'Disabled', '12-hour'],
];

const labelled = (node: ReactNode, title: ReactNode) => (
  <figure style={{ margin: 0, display: 'grid', gap: 'var(--space-stack-sm)', alignContent: 'start', justifyItems: 'start' }}>
    {node}
    <figcaption className="panel__sub">{title}</figcaption>
  </figure>
);
const wrap = (list: Row[]) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-stack-lg)', alignItems: 'flex-start' }}>
    {list.map((r, i) => <Fragment key={i}>{labelled(r[0], r.slice(1).filter((x) => x !== '—').map((x, j) => <Fragment key={j}>{j ? ' · ' : ''}{x}</Fragment>))}</Fragment>)}
  </div>
);

/** Fields first, then the open panels. */
const isField = (r: Row) => !r.slice(1).some((c) => /Open|popover|Modal/.test(String(c)));
const split = (list: Row[]) => [list.filter(isField), list.filter((r) => !isField(r))];

function CanvasRow({ name, about, href, base, comps }: { name: string; about: string; href: string; base: Row[]; comps: Row[][] }) {
  return (
    <div className="canvas__row" style={{ marginBlockEnd: 'var(--space-layout-section)' }}>
      <div className="canvas__meta"><h3>{name}</h3><p>{about}</p><a href={href}>Documentation</a></div>
      <section className="panel" style={{ width: 780, flex: 'none' }}>
        <header className="panel__head"><h4>Base/hidden components</h4><span className="pill">INTERNAL</span></header>
        <div className="dashed">{wrap(base)}</div>
        <footer className="panel__foot">Not published • Base and hidden components</footer>
      </section>
      <section className="panel" style={{ width: 1160, flex: 'none' }}>
        <header className="panel__head"><h4>Components</h4><span className="pill pill--public">PUBLIC</span></header>
        <div className="dashed" style={{ display: 'grid', gap: 'var(--space-stack-xl)' }}>{comps.map((c, i) => <Fragment key={i}>{wrap(c)}</Fragment>)}</div>
        <footer className="panel__foot">Published • Main component and component sets</footer>
      </section>
    </div>
  );
}
const Canvas = ({ mode }: { mode: 'light' | 'dark' }) => (
  <div className="canvas" data-theme={mode}>
    <div className="canvas__mode">{mode === 'light' ? 'Light mode' : 'Dark mode'}</div>
    <CanvasRow name="Date Range Picker" about="Button for filters and reports: presets, a specific date or a custom range." href="#doc-daterangepicker"
      base={[[presets('rolling-7'), '.preset-list'], [panel({ mode: 'range', start: '2025-01-12', end: today, max: today }), '.calendar-panel, range']]} comps={[triggerRows, rangeRows]} />
    <CanvasRow name="Date Picker" about="Form field for one date: type it or pick it." href="#doc-datepicker"
      base={[[typing('01 / 12 / '), '.date-entry'], [panel({ start: '2025-01-12', end: '2025-01-12' }), '.calendar-panel, single']]} comps={split(dateRows)} />
    <CanvasRow name="Time Picker" about="Form field for one time: a 15-minute list or precise columns." href="#doc-timepicker"
      base={[[columns({ hour: 5, minute: 5, period: 'pm' }), '.time-columns'], [timeList(T24, '10:30'), 'Dropdown panel and rows']]} comps={split(timeRows)} />
  </div>
);

const both = (node: ReactNode) => (
  <div className="inst">
    {(['light', 'dark'] as const).map((m) => <div key={m} className="inst__m" data-theme={m} style={{ justifyContent: 'flex-start', alignItems: 'flex-start', color: 'var(--color-text-default)' }}>{node}</div>)}
  </div>
);
const Table = ({ title, summary, note, head, rows: list }: { title: string; summary: string; note: string; head: string[]; rows: Row[] }) => (
  <>
    <h3>{title}</h3>
    <p className="summary">{summary}</p>
    <p className="note">{note}</p>
    <div className="scroll">
      <table className="vt">
        <thead><tr><th>Instance (light · dark)</th>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{list.map((r, i) => <tr key={i}><td>{both(r[0])}</td>{r.slice(1).map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </>
);

const names = [['DateRangePicker', 'Date Range Picker'], ['DatePicker', 'Date Picker'], ['TimePicker', 'Time Picker']] as const;
const doc = (file: string, name: string) =>
  `<div id="doc-${file.toLowerCase()}">` + (marked.parse(read(`src/components/${file}/README.md`).replace(/^# .*\n/, `## ${name}\n`).replace(/^## (?=\d\d|Variants|Before)/gm, '### '), { async: false }) as string) + '</div>';

const body = renderToStaticMarkup(
  <>
    <header className="top">
      <p className="eyebrow">Inputs &amp; Forms</p>
      <h1>Date and time pickers</h1>
      <p className="lede">Date Range Picker for filters, Date Picker and Time Picker for forms. Built from PJ&apos;s screenshots with design tokens only. Guesses are marked in the documentation.</p>
      <nav className="tabs" aria-label="Sections">
        <a href="#try">Try it</a><a href="#canvas">Canvas</a><a href="#variants">Variants</a>
        {names.map(([f, n]) => <a key={f} href={`#doc-${f.toLowerCase()}`}>{n} docs</a>)}
      </nav>
    </header>
    <section id="try" className="sec">
      <h2>Try it</h2>
      <p className="note">Live components. On a narrow window the calendars open as a modal by themselves; the switch forces it.</p>
      <div data-pickers-demo="" style={{ minHeight: 420 }} />
    </section>
    <section id="canvas" className="sec">
      <h2>Canvas</h2>
      <p className="note">Name and description on the left, internal parts in the middle, the published component on the right.</p>
      <div className="scroll"><Canvas mode="light" /><Canvas mode="dark" /></div>
    </section>
    <section id="variants" className="sec">
      <h2>Variants</h2>
      <Table title="Date Range Picker · trigger" summary={`${triggerRows.length} instances · 6 states · 32px high`} note="The text follows the value: preset name, one date, or start and end." head={['State', 'Value']} rows={triggerRows} />
      <Table title="Date Range Picker · panels" summary={`${rangeRows.length} instances · presets layout Separate (default) or Integrated · modal on small screens`} note="Shown open. January 18, 2025 is today in every example." head={['Presets layout', 'View', 'Value']} rows={rangeRows} />
      <Table title="Date Picker" summary={`${dateRows.length} instances · default size 40px, Compact 32px`} note="Field states first, then the calendar on desktop and on small screens." head={['State', 'Value']} rows={dateRows} />
      <Table title="Time Picker" summary={`${timeRows.length} instances · types List (default) and Precise · 12-hour (default) or 24-hour`} note="Panels are shown open, below their fields." head={['Type', 'State', 'Hour cycle']} rows={timeRows} />
    </section>
    <section className="sec doc">
      <h2>Documentation</h2>
      {names.map(([f, n]) => <div key={f} dangerouslySetInnerHTML={{ __html: doc(f, n) }} />)}
    </section>
  </>,
);

const client = buildSync({
  entryPoints: [resolve(root, 'scripts/pickers-demo.client.tsx')],
  bundle: true, minify: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic',
  loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning',
}).outputFiles[0].text;

const tokenCss = ['tokens.css', 'theme.css', 'alias.css', 'semantic.css'].map((f) => readFileSync(resolve(root, '../tokens', f), 'utf8')).join('\n');
const compCss = [
  'src/internal/ButtonContent/ButtonContent.css', 'src/components/Button/Button.css', 'src/internal/IconAction/IconAction.css',
  'src/internal/FormField/FormField.css', 'src/internal/FieldBox/FieldBox.css',
  'src/internal/SelectionControl/SelectionControl.css', 'src/internal/ToggleSwitch/ToggleSwitch.css', 'src/internal/ChoiceField/ChoiceField.css',
  'src/internal/DropdownItem/DropdownItem.css', 'src/components/Dropdown/Dropdown.css',
  'src/internal/picker/picker.css', 'src/internal/Calendar/Calendar.css', 'src/internal/DateEntry/DateEntry.css',
  'src/internal/CalendarPanel/CalendarPanel.css', 'src/internal/PresetList/PresetList.css', 'src/internal/TimeColumns/TimeColumns.css',
  'src/components/DateRangePicker/DateRangePicker.css', 'src/components/TimePicker/TimePicker.css',
].map(read).join('\n');

const html = `<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Date and time pickers</title>
<meta name="claude:search" content="Review page for the design system Date Picker, Date Range Picker and Time Picker: calendar with presets dropdown or integrated presets, custom range, specific date, mobile modal, 15-minute time list and precise time columns. Live playground, canvas in light and dark mode, variant tables and full documentation.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;600&family=Roboto+Mono:wght@400&display=swap" rel="stylesheet">
<style>
${tokenCss}
${compCss}
${read('scripts/docs-page.css')}
</style>
<main>${body}</main>
<script>${client.replace(/<\/script/gi, '<\\/script')}</script>
`;
mkdirSync(resolve(root, 'docs'), { recursive: true });
writeFileSync(resolve(root, 'docs/date-and-time-pickers.html'), html);
console.log('docs/date-and-time-pickers.html', (html.length / 1024).toFixed(0) + 'KB');
