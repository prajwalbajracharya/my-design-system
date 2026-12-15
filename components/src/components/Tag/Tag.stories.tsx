import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Tag } from './Tag';

const meta = {
  title: 'Components/Tag',
  component: Tag,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { children: 'Label', onRemove: fn(), disabled: false },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas, args }) => {
    const b = canvas.getByRole('button', { name: 'Remove Label' });
    await userEvent.click(b);
    await expect(args.onRemove).toHaveBeenCalledTimes(1);
    b.focus();
    await userEvent.keyboard('{Delete}');
    await expect(args.onRemove).toHaveBeenCalledTimes(2);
  },
};

/** Proves the token CSS loaded: 24px tall, 1px border. Disabled does not call onRemove. */
export const CssCheck: Story = {
  args: { 'data-testid': 'tag', disabled: true } as never,
  play: async ({ canvas, args }) => {
    const t = canvas.getByTestId('tag');
    await expect(t.getBoundingClientRect().height).toBe(24);
    await expect(getComputedStyle(t).borderTopWidth).toBe('1px');
    await expect(canvas.getByRole('button')).toBeDisabled();
    await expect(args.onRemove).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true } };
export const Static: Story = { args: { onRemove: undefined, children: 'No remove' } };

/** Figma states as columns. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-layout-gutter)', alignItems: 'center' }}>
      {['enabled', 'hover', 'pressed', 'focused', 'disabled'].map((s) => (
        <div key={s} style={{ display: 'grid', gap: 'var(--space-stack-xs)', justifyItems: 'center', font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)' }}>
          <span>{s[0].toUpperCase() + s.slice(1)}</span>
          <Tag data-force-state={['hover', 'pressed', 'focused'].includes(s) ? s : undefined} disabled={s === 'disabled'} onRemove={() => {}}>Label</Tag>
        </div>
      ))}
    </div>
  ),
};
