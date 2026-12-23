import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { TimePicker } from './TimePicker';

const meta = {
  title: 'Components/TimePicker',
  component: TimePicker,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Conducted time', required: true, onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 300, minHeight: 420 }}><Story /></div>],
} satisfies Meta<typeof TimePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Times every 15 minutes. A click applies at once. */
export const List: Story = {
  args: { defaultValue: '10:30' },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox', { name: 'Conducted time' });
    await userEvent.click(input);
    await expect(canvas.getAllByRole('option')).toHaveLength(96);
    await expect(canvas.getByRole('option', { name: '10:30 AM' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvas.getByRole('option', { name: '11:15 AM' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('11:15');
    await expect(input).toHaveValue('11:15 AM');
    await expect(canvas.queryByRole('listbox')).toBeNull();
  },
};

/** Type to jump, arrows to move, Enter to pick. 24-hour display, office hours only. */
export const ListKeyboard24h: Story = {
  args: { hourCycle: 24, min: '08:00', max: '18:00' },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.type(input, '14');
    await expect(input).toHaveAttribute('aria-activedescendant', canvas.getByRole('option', { name: '14:00' }).id);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith('14:15');
    await userEvent.clear(input);
    await userEvent.type(input, '14:20{Enter}');
    await expect(canvas.getByText('This time is not available')).toBeVisible();
  },
};

/** Any minute: choose hour, minute and AM / PM, then Apply. */
export const Precise: Story = {
  args: { type: 'precise' },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox', { name: 'Conducted time' });
    await expect(input).toHaveAttribute('placeholder', 'hh:mm AM');
    await userEvent.click(input);
    const pick = (list: string, name: string) => userEvent.click(Array.from(canvas.getByRole('listbox', { name: list }).querySelectorAll<HTMLElement>('[role=option]')).find((o) => o.textContent === name)!);
    await pick('Hours', '05');
    await expect(input).toHaveValue('5:');
    await pick('Minutes', '05');
    await expect(canvas.getByRole('button', { name: 'Apply' })).toBeDisabled();
    await pick('AM/PM', 'PM');
    await expect(input).toHaveValue('5:05 PM');
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('17:05');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear time' }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);
  },
};

/** Typing moves the columns; unfinished times are flagged on leaving. */
export const PreciseTyping: Story = {
  args: { type: 'precise' },
  render: (args) => <><TimePicker {...args} /><button type="button">Next field</button></>,
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    const next = canvas.getByRole('button', { name: 'Next field' });
    await userEvent.type(input, '5:05');
    await expect(canvas.getByRole('listbox', { name: 'Hours' }).querySelector('[aria-selected=true]')).toHaveTextContent('05');
    await userEvent.click(next);
    await expect(await canvas.findByText('Enter a valid time')).toBeVisible();
    await userEvent.type(input, ' pm');
    await expect(canvas.queryByText('Enter a valid time')).toBeNull();
    await userEvent.click(next);
    await expect(args.onValueChange).toHaveBeenCalledWith('17:05');
    await expect(input).toHaveValue('5:05 PM');
  },
};

/** Arrow keys change a column and move between columns. Escape cancels. */
export const PreciseKeyboard: Story = {
  args: { type: 'precise', defaultValue: '17:05' },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await waitFor(() => expect(canvas.getByRole('listbox', { name: 'Hours' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowUp}{ArrowRight}{Home}');
    await expect(input).toHaveValue('6:04 AM');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('5:05 PM');
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-lg)' }}>
      <TimePicker label="Start time" info="In your own time zone." helperText="We open at 8:00 AM." />
      <TimePicker label="Compact" compact defaultValue="10:30" />
      <TimePicker label="Precise" type="precise" defaultValue="17:05" />
      <TimePicker label="Error" error="Choose a start time" />
      <TimePicker label="Disabled" disabled defaultValue="10:30" />
    </div>
  ),
};
