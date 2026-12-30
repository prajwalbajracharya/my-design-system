import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useState } from 'react';
import { Button } from '../components/Button/Button';
import { InputChip } from '../components/InputChip/InputChip';
import { StatusIndicator, type StatusSemantic } from '../components/StatusIndicator/StatusIndicator';
import { Example } from '../storybook/Example';
import { MenuButton } from '../storybook/MenuButton';

const STATUS: Record<string, StatusSemantic> = { Open: 'in-progress', Blocked: 'danger', Done: 'success' };
const REQUESTS = [
  ['New laptop', 'Open'], ['Badge replacement', 'Done'], ['Desk move', 'Blocked'], ['Software licence', 'Open'], ['Parking permit', 'Done'],
];

function FilterMenuExample() {
  const [filters, setFilters] = useState<string[]>(['Open']);
  const rows = REQUESTS.filter(([, s]) => !filters.length || filters.includes(s));
  return (
    <Example
      title="Filter Menu"
      intro="Choices are staged in the Dropdown and applied together. Each applied filter becomes a chip, so people see what narrows the list and can remove one without reopening the menu."
      uses={['Button', 'Dropdown', 'Input Chip', 'Status Indicator']}
    >
      <section className="ex-card" aria-label="Requests">
        <div className="ex-row">
          <MenuButton dropdown={{ type: 'checkbox', 'aria-label': 'Status', options: Object.keys(STATUS).map((s) => ({ value: s, label: s })), value: filters, onValueChange: setFilters }}>
            Status
          </MenuButton>
          {filters.map((f) => <InputChip key={f} icon={null} onRemove={() => setFilters(filters.filter((x) => x !== f))}>{f}</InputChip>)}
          {filters.length > 1 && <Button variant="tertiary-prominent" size="compact" onClick={() => setFilters([])}>Clear all</Button>}
        </div>
        <p className="type-text-sm ex-subtle" role="status">{rows.length} of {REQUESTS.length} requests</p>
        <ul className="ex-list">
          {rows.map(([name, s]) => (
            <li key={name}><span className="ex-grow type-text-md">{name}</span><StatusIndicator semantic={STATUS[s]}>{s}</StatusIndicator></li>
          ))}
        </ul>
      </section>
    </Example>
  );
}

const meta = { title: 'Patterns/Filter Menu', component: FilterMenuExample } satisfies Meta<typeof FilterMenuExample>;
export default meta;

export const FilterMenu: StoryObj<typeof meta> = {};

/** Interaction test. Hidden from the sidebar, so the example above opens in its starting state. */
export const Behavior: StoryObj<typeof meta> = {
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('2 of 5 requests');
    await userEvent.click(canvas.getByRole('button', { name: 'Status' }));
    await userEvent.click(canvas.getByRole('option', { name: 'Blocked' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('3 of 5 requests');
    await expect(canvas.getByRole('button', { name: 'Status' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Open' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('1 of 5 requests');
  },
};
