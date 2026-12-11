import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, fn } from 'storybook/test';
import { Toast, ToastRegion, TOAST_SEMANTICS } from './Toast';
import { Button } from '../Button/Button';

const action = (label: string) => <Button variant="secondary-subtle" size="compact">{label}</Button>;

const meta = {
  title: 'Components/Toast',
  component: Toast,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    semantic: 'success',
    children: 'Enter a description no longer than 1-2 lines.',
    action: action('Undo'),
    onClose: fn(),
    closeLabel: 'Dismiss',
  },
  argTypes: {
    semantic: { control: 'select', options: TOAST_SEMANTICS },
    action: { control: false },
  },
} satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Proves the token CSS loaded: 480px max width, 64px tall with one line, 4px accent bar, no shadow. */
export const CssCheck: Story = {
  args: { 'data-testid': 't' } as never,
  play: async ({ canvas }) => {
    const t = canvas.getByTestId('t');
    await expect(t.getBoundingClientRect().width).toBe(480);
    await expect(t.getBoundingClientRect().height).toBe(64);
    await expect(getComputedStyle(t).borderInlineStartWidth).toBe('4px');
    await expect(getComputedStyle(t).boxShadow).toBe('none');
  },
};

/** Danger uses role="alert", the rest role="status"; the close button is named and calls onClose. */
export const CloseAndRoles: Story = {
  args: { semantic: 'danger', action: action('Retry'), 'data-testid': 't' } as never,
  play: async ({ canvas, args }) => {
    await expect(canvas.getByTestId('t')).toHaveAttribute('role', 'alert');
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

export const TwoLines: Story = {
  args: { semantic: 'core', children: 'Your export is ready. We also emailed you a link that stays valid for seven days.' },
};

export const WithoutAction: Story = { args: { action: undefined } };

/** The full component set as in Figma. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-xl)', padding: 'var(--space-inset-lg)' }}>
      {TOAST_SEMANTICS.map((s) => (
        <Toast key={s} semantic={s} action={action(s === 'danger' ? 'Retry' : 'Undo')} onClose={() => {}}>
          Enter a description no longer than 1-2 lines.
        </Toast>
      ))}
    </div>
  ),
};

/** Toasts appear in a ToastRegion at the top right of the screen, newest first. */
export const Region: Story = {
  parameters: { controls: { disable: true }, layout: 'fullscreen' },
  render: () => (
    <div style={{ minHeight: 'calc(var(--size-1100) * 3)' }}>
      <ToastRegion data-testid="region">
        <Toast semantic="success" action={action('Undo')} onClose={() => {}}>Message sent.</Toast>
        <Toast semantic="danger" action={action('Retry')} onClose={() => {}}>Upload failed. Check your connection.</Toast>
      </ToastRegion>
    </div>
  ),
  play: async ({ canvas }) => {
    const r = canvas.getByTestId('region');
    await expect(r).toHaveAccessibleName('Notifications');
    await expect(getComputedStyle(r).position).toBe('fixed');
    const box = r.getBoundingClientRect();
    await expect(Math.round(window.innerWidth - box.right)).toBe(24);
    await expect(Math.round(box.top)).toBe(24);
  },
};
