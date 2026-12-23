/** Live playground for the date and time pickers review page. Bundled into docs/date-and-time-pickers.html. */
import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { DatePicker } from '../src/components/DatePicker/DatePicker';
import { DateRangePicker } from '../src/components/DateRangePicker/DateRangePicker';
import { TimePicker } from '../src/components/TimePicker/TimePicker';
import { Toggle } from '../src/components/Toggle/Toggle';
import { todayIso } from '../src/internal/picker/dates';

const Card = ({ title, note, children }: { title: string; note: string; children: ReactNode }) => (
  <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', alignContent: 'start', width: 300 }}>
    <strong className="summary">{title}</strong>
    {children}
    <span className="panel__sub">{note}</span>
  </div>
);

function Demo() {
  const [modal, setModal] = useState(false);
  const [h24, setH24] = useState(false);
  const presentation = modal ? 'modal' : 'auto';
  const cycle = h24 ? 24 : 12;
  const today = todayIso();
  return (
    <div style={{ display: 'grid', gap: 'var(--space-stack-lg)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-inline-xl)', flexWrap: 'wrap' }}>
        <Toggle label="Small screen (modal)" checked={modal} onChange={(e) => setModal(e.currentTarget.checked)} />
        <Toggle label="24-hour time" checked={h24} onChange={(e) => setH24(e.currentTarget.checked)} />
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-layout-section)', flexWrap: 'wrap' }}>
        <Card title="Date Range Picker, separate presets" note="presetsLayout separate. Presets apply at once; Specific date and Custom range open the calendar.">
          <DateRangePicker aria-label="Reporting period" align="start" max={today} presentation={presentation} />
        </Card>
        <Card title="Date Range Picker, integrated presets" note="presetsLayout integrated. Presets and calendar in one panel; everything waits for Apply.">
          <DateRangePicker aria-label="Reporting period" presetsLayout="integrated" align="start" max={today} presentation={presentation} />
        </Card>
        <Card title="Date Picker" note="Type the date or pick it. Try 1/2/1998.">
          <DatePicker label="Birthdate" required placeholder="Choose your birthday" max={today} presentation={presentation} />
        </Card>
        <Card title="Time Picker, list" note="Every 15 minutes. Applies at once.">
          <TimePicker label="Start time" required info="Shown in your own time zone." hourCycle={cycle} />
        </Card>
        <Card title="Time Picker, precise" note="Any minute. Type 5:05 pm or use the columns, then Apply.">
          <TimePicker type="precise" label="Conducted time" required hourCycle={cycle} />
        </Card>
      </div>
    </div>
  );
}

createRoot(document.querySelector('[data-pickers-demo]')!).render(<Demo />);

// Static instances: centre the selected rows like the live component does.
for (const col of document.querySelectorAll<HTMLElement>('main .ds-time-columns__column')) {
  const row = col.querySelector<HTMLElement>('[aria-selected="true"]');
  if (row) col.scrollTop = row.offsetTop - (col.clientHeight - row.offsetHeight) / 2;
}
