import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { useState } from 'react';
import { InputChip } from './InputChip';

const meta = {
  title: 'Components/Input Chip',
  component: InputChip,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { children: 'Label', onRemove: fn() },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof InputChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas, args }) => {
    const x = canvas.getByRole('button', { name: 'Remove Label' });
    await userEvent.click(x);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    x.focus();
    await userEvent.keyboard('{Backspace}');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
  },
};

/** Proves the token CSS loaded: 24px tall pill, 16px remove circle. */
export const CssCheck: Story = {
  args: { 'data-testid': 'chip' } as never,
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('chip').getBoundingClientRect().height).toBe(24);
    await expect(canvas.getByRole('button').getBoundingClientRect().width).toBe(16);
  },
};

export const WithoutIcon: Story = { args: { icon: null, children: 'design-tokens' } };
export const ReadOnly: Story = { args: { onRemove: undefined, children: 'Read only' } };

/** Figma states as columns. Hover, Pressed and Focused live on the X. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-layout-gutter)', alignItems: 'center' }}>
      {['enabled', 'hover', 'pressed', 'focused'].map((s) => (
        <div key={s} style={{ display: 'grid', gap: 'var(--space-stack-xs)', justifyItems: 'center', font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)' }}>
          <span>{s[0].toUpperCase() + s.slice(1)}</span>
          <InputChip data-force-state={s === 'enabled' ? undefined : s} onRemove={() => {}}>Label</InputChip>
        </div>
      ))}
    </div>
  ),
};

/** Typical use: recipients in a field. Remove with the X, or focus the X and press Delete/Backspace. */
export const InAField: Story = {
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [items, setItems] = useState(['Ana Silva', 'Ben Okafor', 'Chen Wei']);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-inline-xs)', padding: 'var(--space-inset-xs) var(--space-inset-sm)', border: 'var(--border-width-standard) solid var(--color-border-input-default)', borderRadius: 'var(--corner-radius-200)', maxWidth: '420px', background: 'var(--color-background-input-default)' }}>
        {items.map((n) => <InputChip key={n} onRemove={() => setItems(items.filter((i) => i !== n))}>{n}</InputChip>)}
      </div>
    );
  },
};
