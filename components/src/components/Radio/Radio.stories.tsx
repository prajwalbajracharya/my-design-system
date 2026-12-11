import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Radio } from './Radio';

const meta = {
  title: 'Components/Radio',
  component: Radio,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Radio Item', description: 'Secondary text', name: 'playground', disabled: false },
} satisfies Meta<typeof Radio>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const radio = canvas.getByRole('radio', { name: 'Radio Item' });
    await expect(radio).toHaveAccessibleDescription('Secondary text');
    await userEvent.click(canvas.getByText('Radio Item'));
    await expect(radio).toBeChecked();
  },
};

/** Proves the token CSS loaded: the selected ring is control-selected (core-500), 20px. */
export const CssCheck: Story = {
  args: { defaultChecked: true },
  play: async ({ canvasElement }) => {
    const ring = canvasElement.querySelector('.ds-radio-dot__ring') as HTMLElement;
    await expect(getComputedStyle(ring).borderTopColor).toBe('rgb(0, 88, 219)');
    await expect(getComputedStyle(ring).width).toBe('20px');
  },
};

/** A group: fieldset + legend, same name. Arrow keys move the selection, as with native radios. */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 'var(--space-stack-sm)' }}>
      <legend className="type-label-md-strong" style={{ marginBottom: 'var(--space-stack-sm)' }}>Delivery</legend>
      <Radio name="delivery" value="standard" label="Standard" description="3 to 5 working days" defaultChecked />
      <Radio name="delivery" value="express" label="Express" description="Next working day" />
      <Radio name="delivery" value="pickup" label="Pick up" description="Not available in your area" disabled />
    </fieldset>
  ),
  play: async ({ canvas }) => {
    const standard = canvas.getByRole('radio', { name: 'Standard' });
    await userEvent.click(standard);
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Express' })).toBeChecked();
    await expect(standard).not.toBeChecked();
  },
};

const COLS = [['No', {}], ['Yes', { defaultChecked: true }]] as const;
const ROWS = [
  ['Enabled', {}],
  ['Hover', { 'data-force-state': 'hover' }],
  ['Pressed', { 'data-force-state': 'pressed' }],
  ['Focused', { 'data-force-state': 'focused' }],
  ['Disabled', { disabled: true }],
] as const;
const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'max-content repeat(2, max-content)', alignItems: 'center',
  columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
};

/** The full set: states as rows, Selected No / Yes as columns. States are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {COLS.map(([c]) => <span key={c}>Selected: {c}</span>)}
      {ROWS.map(([r, rp]) => (
        <Fragment key={r}>
          <span>{r}</span>
          {COLS.map(([c, cp]) => (
            <Radio key={c} name={`set-${r}-${c}`} label="Radio Item" description="Secondary text" tabIndex={-1} {...cp} {...rp} />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};
