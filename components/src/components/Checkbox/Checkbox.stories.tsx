import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Fragment, useState, type CSSProperties } from 'react';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Checkbox Item', description: 'Secondary text', disabled: false, indeterminate: false },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'Checkbox Item' });
    await expect(box).toHaveAccessibleDescription('Secondary text');
    await expect(box).not.toBeChecked();
    await userEvent.click(canvas.getByText('Checkbox Item'));
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
  },
};

/** Proves the token CSS loaded: selected fill is control-selected (core-500), box is 20px. */
export const CssCheck: Story = {
  args: { defaultChecked: true },
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('.ds-checkbox-box__box') as HTMLElement;
    await expect(getComputedStyle(box).backgroundColor).toBe('rgb(0, 88, 219)');
    await expect(getComputedStyle(box).width).toBe('20px');
  },
};

/** indeterminate is a DOM property: the input reports it, so screen readers announce "mixed". */
export const Indeterminate: Story = {
  args: { indeterminate: true },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox') as HTMLInputElement;
    await expect(box.indeterminate).toBe(true);
    await expect(box).toBePartiallyChecked();
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultChecked: true },
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox');
    await expect(box).toBeDisabled();
    await userEvent.click(canvas.getByText('Checkbox Item'), { pointerEventsCheck: 0 });
    await expect(box).toBeChecked();
  },
};

/** Without visible text, name it with aria-label. */
export const NoLabel: Story = {
  args: { label: undefined, description: undefined, 'aria-label': 'Select row 1' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Select row 1' })).toBeInTheDocument();
  },
};

const COLS = [
  ['Unselected', {}],
  ['Selected', { defaultChecked: true }],
  ['Indeterminate', { indeterminate: true }],
] as const;
const ROWS = [
  ['Enabled', {}],
  ['Hover', { 'data-force-state': 'hover' }],
  ['Pressed', { 'data-force-state': 'pressed' }],
  ['Focused', { 'data-force-state': 'focused' }],
  ['Disabled', { disabled: true }],
] as const;
const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'max-content repeat(3, max-content)', alignItems: 'center',
  columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
};

/** The full set as in Figma: states as rows, Unselected / Selected / Indeterminate as columns. States are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {COLS.map(([c]) => <span key={c}>{c}</span>)}
      {ROWS.map(([r, rp]) => (
        <Fragment key={r}>
          <span>{r}</span>
          {COLS.map(([c, cp]) => (
            <Checkbox key={c} label="Checkbox Item" description="Secondary text" tabIndex={-1} {...cp} {...rp} />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};

/** Parent checkbox with children: indeterminate when some children are selected. */
export const SelectAll: Story = {
  parameters: { controls: { disable: true } },
  render: function SelectAllStory() {
    const [items, setItems] = useState([true, false, false]);
    const all = items.every(Boolean);
    const some = items.some(Boolean) && !all;
    return (
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 'var(--space-stack-sm)' }}>
        <legend className="type-label-md-strong" style={{ marginBottom: 'var(--space-stack-sm)' }}>Notifications</legend>
        <Checkbox label="All channels" checked={all} indeterminate={some} onChange={() => setItems(items.map(() => !all))} />
        <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', paddingInlineStart: 'var(--space-inset-xl)' }}>
          {['Email', 'Push', 'SMS'].map((n, i) => (
            <Checkbox key={n} label={n} checked={items[i]} onChange={() => setItems(items.map((v, j) => (j === i ? !v : v)))} />
          ))}
        </div>
      </fieldset>
    );
  },
  play: async ({ canvas }) => {
    const parent = canvas.getByRole('checkbox', { name: 'All channels' });
    await expect(parent).toBePartiallyChecked();
    await userEvent.click(parent);
    await expect(canvas.getByRole('checkbox', { name: 'SMS' })).toBeChecked();
  },
};
