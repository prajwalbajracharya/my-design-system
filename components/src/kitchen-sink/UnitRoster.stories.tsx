import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { useState } from 'react';
import { ActionBar } from '../components/ActionBar/ActionBar';
import { Avatar } from '../components/Avatar/Avatar';
import { Button } from '../components/Button/Button';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { Counter } from '../components/Counter/Counter';
import { Skeleton } from '../components/Skeleton/Skeleton';
import { StatusIndicator } from '../components/StatusIndicator/StatusIndicator';
import { CheckIcon } from '../icons/CheckIcon';
import { ChevronDownIcon, ChevronRightIcon } from '../icons/ChevronIcons';
import { ChevronDownIcon as SortDownIcon, ChevronUpIcon as SortUpIcon } from '../icons/PriorityIcons';
import { ClockIcon } from '../icons/ClockIcon';
import { MoreIcon } from '../icons/MoreIcon';
import { Example } from '../storybook/Example';
import { useFakeRequest, useSelection } from '../storybook/hooks';
import { MenuButton } from '../storybook/MenuButton';

interface Person { id: string; name: string; unit: string; onLeave: boolean; tasks: number }
const DIVISIONS: Record<string, string[]> = { Operations: ['North unit', 'South unit'], Support: ['Help desk'] };
const UNITS = Object.values(DIVISIONS).flat();
const PEOPLE: Person[] = [
  { id: 'p1', name: 'Ana Bell', unit: 'North unit', onLeave: false, tasks: 4 },
  { id: 'p2', name: 'Dana Ruiz', unit: 'North unit', onLeave: false, tasks: 9 },
  { id: 'p3', name: 'Ben Okafor', unit: 'South unit', onLeave: true, tasks: 0 },
  { id: 'p4', name: 'Chen Li', unit: 'South unit', onLeave: false, tasks: 6 },
  { id: 'p5', name: 'Eli Stone', unit: 'Help desk', onLeave: false, tasks: 2 },
];
type SortKey = 'name' | 'tasks';
interface Row { id: string; name: string; level: 1 | 2 | 3; people: Person[]; person?: Person }

function UnitRosterScreen() {
  const [people, setPeople] = useState(PEOPLE);
  const [closed, setClosed] = useState<string[]>([]);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const refresh = useFakeRequest();
  const sel = useSelection(people.map((p) => p.id));

  const total = (list: Person[]) => list.reduce((n, p) => n + p.tasks, 0);
  // Sorting keeps the hierarchy: each level is sorted within its parent.
  const sorted = (rows: Row[]) => [...rows].sort((a, b) => sort.dir * (sort.key === 'name' ? a.name.localeCompare(b.name) : total(a.people) - total(b.people)));
  const children = (row: Row, rows: Row[]): Row[] => [row, ...(closed.includes(row.id) ? [] : rows)];
  const inUnits = (units: string[]) => people.filter((p) => units.includes(p.unit));
  const rows = sorted(Object.entries(DIVISIONS).map(([d, units]) => ({ id: d, name: d, level: 1, people: inUnits(units) }))).flatMap((d) =>
    children(d, sorted(DIVISIONS[d.id].map((u) => ({ id: u, name: u, level: 2, people: inUnits([u]) }))).flatMap((u) =>
      children(u, sorted(u.people.map((p) => ({ id: p.id, name: p.name, level: 3, people: [p], person: p })))))));

  const setLeave = (onLeave: boolean) => { setPeople(people.map((p) => (sel.selected.includes(p.id) ? { ...p, onLeave } : p))); sel.clear(); };
  const sortHeader = (key: SortKey, label: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
      <Button
        variant="tertiary-subtle" size="compact" iconLayout={sort.key === key ? 'end' : 'none'} icon={sort.dir === 1 ? <SortUpIcon /> : <SortDownIcon />}
        onClick={() => setSort({ key, dir: sort.key === key && sort.dir === 1 ? -1 : 1 })}
      >
        {label}
      </Button>
    </th>
  );

  return (
    <Example
      title="Unit Roster"
      intro="Three levels of rows with selection, sorting, row actions and a loading state. Use the menu on a person's row to move them to another unit."
      uses={['Checkbox', 'Button', 'Avatar', 'Status Indicator', 'Counter', 'Dropdown', 'Action Bar', 'Skeleton']}
      missing="there is no Data Table yet, so this is a plain HTML table styled with tokens. Dragging rows to reorganise waits for that component."
    >
      <section className="ex-card" aria-labelledby="roster-title">
        <div className="ex-row ex-row--between ex-toolbar">
          <h2 id="roster-title" className="type-titling-title-sm">Roster</h2>
          {sel.selected.length > 0 ? (
            <ActionBar
              count={sel.selected.length}
              onClose={sel.clear}
              actions={[
                { id: 'active', label: 'Mark active', icon: <CheckIcon />, onClick: () => setLeave(false) },
                { id: 'leave', label: 'Mark on leave', icon: <ClockIcon />, onClick: () => setLeave(true) },
              ]}
            />
          ) : (
            <Button variant="secondary-subtle" loading={refresh.pending} onClick={() => refresh.start()}>Refresh</Button>
          )}
        </div>
        <div className="ex-table-wrap" tabIndex={0} role="region" aria-label="Roster table" aria-busy={refresh.pending}>
          <table className="ex-table">
            <thead>
              <tr>
                <td><span className="ex-row"><Checkbox aria-label="Select everyone" {...sel.checkbox(people.map((p) => p.id))} /></span></td>
                {sortHeader('name', 'Name')}
                <th scope="col">Status</th>
                {sortHeader('tasks', 'Open tasks')}
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {refresh.pending
                ? rows.map((r) => <tr key={r.id}><td colSpan={5}><div className="ex-table__name"><Skeleton shape="text" /></div></td></tr>)
                : rows.map((r) => (
                  <tr key={r.id} data-selected={r.person && sel.selected.includes(r.id)}>
                    <td><span className="ex-row"><Checkbox aria-label={`Select ${r.name}`} {...sel.checkbox(r.people.map((p) => p.id))} /></span></td>
                    <th scope="row">
                      <div className="ex-table__name" data-level={r.level}>
                        {r.person ? <Avatar name={r.name} size="xs" decorative /> : (
                          <Button
                            variant="tertiary-subtle" size="ultra-compact" iconLayout="only" icon={closed.includes(r.id) ? <ChevronRightIcon /> : <ChevronDownIcon />}
                            aria-expanded={!closed.includes(r.id)} onClick={() => setClosed((c) => (c.includes(r.id) ? c.filter((x) => x !== r.id) : [...c, r.id]))}
                          >
                            {r.name}
                          </Button>
                        )}
                        <span className={r.person ? undefined : 'type-text-md-strong'}>{r.name}</span>
                      </div>
                    </th>
                    <td>{r.person
                      ? <StatusIndicator semantic={r.person.onLeave ? 'neutral' : 'success'}>{r.person.onLeave ? 'On leave' : 'Active'}</StatusIndicator>
                      : <span className="ex-subtle">{r.people.length} {r.people.length === 1 ? 'person' : 'people'}</span>}
                    </td>
                    <td><Counter count={total(r.people)} label={(n) => `${n} open tasks`} semantic={r.person && r.person.tasks > 8 ? 'warning' : 'neutral'} /></td>
                    <td>
                      {r.person && (
                        <MenuButton
                          align="end"
                          button={{ variant: 'tertiary-subtle', size: 'compact', iconLayout: 'only', icon: <MoreIcon /> }}
                          dropdown={{
                            type: 'single', 'aria-label': `Move ${r.name} to`, value: r.person.unit,
                            options: UNITS.map((u) => ({ value: u, label: u })),
                            onValueChange: (unit) => unit && setPeople(people.map((p) => (p.id === r.id ? { ...p, unit } : p))),
                          }}
                        >
                          {`Move ${r.name}`}
                        </MenuButton>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </Example>
  );
}

const meta = { title: 'Kitchen Sink/Scenarios/Unit Roster', component: UnitRosterScreen } satisfies Meta<typeof UnitRosterScreen>;
export default meta;

export const UnitRoster: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    const box = (name: string) => canvas.getByRole('checkbox', { name });
    await userEvent.click(box('Select Ana Bell'));
    await expect(box('Select North unit')).toBePartiallyChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Mark on leave' }));
    await expect(canvas.getAllByText('On leave')).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Move Ana Bell' }));
    await userEvent.click(canvas.getByRole('option', { name: 'Help desk' }));
    await waitFor(() => expect(canvas.getByRole('row', { name: /Help desk 2 people/ })).toBeVisible());
    await userEvent.click(canvas.getByRole('button', { name: 'Open tasks' }));
    await expect(canvas.getByRole('columnheader', { name: 'Open tasks' })).toHaveAttribute('aria-sort', 'ascending');
  },
};
