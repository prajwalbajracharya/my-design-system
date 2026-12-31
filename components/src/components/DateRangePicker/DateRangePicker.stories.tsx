import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { DateRangePicker } from './DateRangePicker';

const meta = {
  title: 'Molecules/Date Range Picker',
  component: DateRangePicker,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: {
    'aria-label': 'Reporting period', today: '2025-01-18', max: '2025-01-18', presentation: 'popover', align: 'start', onValueChange: fn(),
    defaultValue: { type: 'preset', preset: 'rolling-7', start: '2025-01-12', end: '2025-01-18' },
  },
  decorators: [(Story) => <div style={{ minHeight: 560 }}><Story /></div>],
} satisfies Meta<typeof DateRangePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Presets in their own dropdown. A preset applies at once. */
export const SeparatePresets: Story = {
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Reporting period: Past rolling 7 days' });
    await userEvent.click(trigger);
    const menu = canvas.getByRole('menu', { name: 'Date presets' });
    await waitFor(() => expect(within(menu).getByRole('menuitemradio', { name: 'Past rolling 7 days' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith({ type: 'preset', preset: 'rolling-30', start: '2024-12-20', end: '2025-01-18' });
    await expect(canvas.queryByRole('menu')).toBeNull();
    await expect(trigger).toHaveFocus();
  },
};

/** Custom range opens the calendar beside the presets. Days can be picked in either order. */
export const CustomRange: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button'));
    await userEvent.click(canvas.getByRole('menuitemradio', { name: 'Custom range' }));
    const dialog = canvas.getByRole('dialog', { name: 'Select date range' });
    const apply = within(dialog).getByRole('button', { name: 'Apply' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Thursday, January 16, 2025' }));
    await expect(apply).toBeDisabled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Wednesday, January 8, 2025' }));
    await expect(within(dialog).getByRole('textbox', { name: 'Start date' })).toHaveValue('Jan 8, 2025');
    await expect(within(dialog).getByRole('textbox', { name: 'End date' })).toHaveValue('Jan 16, 2025');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sunday, January 19, 2025' })); // after max: ignored
    await userEvent.click(apply);
    await expect(args.onValueChange).toHaveBeenCalledWith({ type: 'range', start: '2025-01-08', end: '2025-01-16' });
    await expect(canvas.getByRole('button', { name: 'Reporting period: Jan 8 - Jan 16' })).toHaveFocus();
  },
};

/** Specific date starts in its field. Escape goes back to the presets, then closes. */
export const SpecificDate: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button'));
    const row = canvas.getByRole('menuitemradio', { name: 'Specific date' });
    await userEvent.click(row);
    await waitFor(() => expect(canvas.getByRole('textbox', { name: 'Date' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(row).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(canvas.getByRole('textbox', { name: 'Date' })).toHaveFocus());
    await userEvent.keyboard('01/03/2025{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith({ type: 'date', start: '2025-01-03', end: '2025-01-03' });
  },
};

/** An end before the start is flagged and cannot be applied. */
export const EndBeforeStart: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    await userEvent.click(canvas.getByRole('menuitemradio', { name: 'Custom range' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Start date' }), '01102025');
    await userEvent.type(canvas.getByRole('textbox', { name: 'End date' }), '01052025');
    await expect(canvas.getByText('End date is before the start')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Apply' })).toBeDisabled();
  },
};

/** Presets and calendar in one panel. Everything waits for Apply; touching the calendar switches to Custom range. */
export const IntegratedPresets: Story = {
  args: { presetsLayout: 'integrated' },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button'));
    const option = (name: string) => canvas.getByRole('option', { name });
    await expect(option('Past rolling 7 days')).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('textbox', { name: 'Start date' })).toHaveValue('Jan 12, 2025');
    await userEvent.click(option('Past rolling 30 days'));
    await expect(canvas.getByRole('textbox', { name: 'Start date' })).toHaveValue('Dec 20, 2024');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Wednesday, January 8, 2025' }));
    await expect(option('Custom range')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Friday, January 17, 2025' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledWith({ type: 'range', start: '2025-01-08', end: '2025-01-17' });
  },
};

/** Small screens: presets stay a dropdown, the calendar opens in a modal on top. */
export const Modal: Story = {
  args: { presentation: 'modal', presetsLayout: 'integrated', align: 'end' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button'));
    await userEvent.click(canvas.getByRole('menuitemradio', { name: 'Custom range' }));
    const dialog = canvas.getByRole('dialog', { name: 'Select date range' });
    await expect(dialog.tagName).toBe('DIALOG');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(canvas.getByRole('menuitemradio', { name: 'Custom range' })).toHaveFocus());
  },
};

export const TriggerStates: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-inline-lg)' }}>
      <DateRangePicker aria-label="Empty" />
      <DateRangePicker aria-label="Hover" data-force-state="hover" />
      <DateRangePicker aria-label="Pressed" data-force-state="pressed" />
      <DateRangePicker aria-label="Focused" data-force-state="focused" />
      <DateRangePicker aria-label="Disabled" disabled />
      <DateRangePicker aria-label="Other year" today="2026-02-01" defaultValue={{ type: 'range', start: '2025-01-08', end: '2025-01-19' }} />
    </div>
  ),
};
