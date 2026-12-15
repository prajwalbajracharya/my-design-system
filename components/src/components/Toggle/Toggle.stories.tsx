import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Toggle } from './Toggle';

const meta = {
  title: 'Components/Toggle',
  component: Toggle,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Toggle Item', description: 'Secondary text', labelPosition: 'right', disabled: false },
  argTypes: { labelPosition: { control: 'inline-radio', options: ['right', 'left'] } },
} satisfies Meta<typeof Toggle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const sw = canvas.getByRole('switch', { name: 'Toggle Item' });
    await expect(sw).toHaveAccessibleDescription('Secondary text');
    await expect(sw).not.toBeChecked();
    await userEvent.click(canvas.getByText('Toggle Item'));
    await expect(sw).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(sw).not.toBeChecked();
  },
};

/** Proves the token CSS loaded: On track is control-selected (core-500), 36×20. */
export const CssCheck: Story = {
  args: { defaultChecked: true },
  play: async ({ canvasElement }) => {
    const track = canvasElement.querySelector('.ds-toggle-switch__track') as HTMLElement;
    await expect(getComputedStyle(track).backgroundColor).toBe('rgb(0, 88, 219)');
    await expect(getComputedStyle(track).width).toBe('36px');
    await expect(getComputedStyle(track).height).toBe('20px');
  },
};

export const LabelLeft: Story = { args: { labelPosition: 'left', description: undefined } };

const COLS = [
  ['Enabled', {}],
  ['Hover', { 'data-force-state': 'hover' }],
  ['Pressed', { 'data-force-state': 'pressed' }],
  ['Focused', { 'data-force-state': 'focused' }],
  ['Disabled', { disabled: true }],
] as const;
const ROWS = [
  ['right', 'Off', {}],
  ['right', 'On', { defaultChecked: true }],
  ['left', 'Off', {}],
  ['left', 'On', { defaultChecked: true }],
] as const;
const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'max-content repeat(5, max-content)', alignItems: 'center',
  columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
};

/** The full set as in Figma: states as columns, Label Right / Left × Off / On as rows. States are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {COLS.map(([c]) => <span key={c}>{c}</span>)}
      {ROWS.map(([pos, r, rp]) => (
        <Fragment key={pos + r}>
          <span>Label {pos === 'right' ? 'Right' : 'Left'} · {r}</span>
          {COLS.map(([c, cp]) => (
            <Toggle key={c} label="Toggle Item" description={pos === 'right' ? 'Secondary text' : undefined} labelPosition={pos} tabIndex={-1} {...rp} {...cp} />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};

/** A settings list: Label Left, full-width rows. */
export const SettingsList: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-md)', maxWidth: '40ch' }}>
      <Toggle labelPosition="left" label="Dark mode" style={{ justifyContent: 'space-between', width: '100%' }} />
      <Toggle labelPosition="left" label="Email digest" defaultChecked style={{ justifyContent: 'space-between', width: '100%' }} />
      <Toggle labelPosition="left" label="Beta features" disabled style={{ justifyContent: 'space-between', width: '100%' }} />
    </div>
  ),
};
