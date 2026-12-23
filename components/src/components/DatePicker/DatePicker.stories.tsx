import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { DatePicker } from './DatePicker';

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Birthdate', placeholder: 'Choose your birthday', required: true, today: '2025-01-18', presentation: 'popover', onValueChange: fn() },
  decorators: [(Story) => <div style={{ maxWidth: 340, minHeight: 480 }}><Story /></div>],
} satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Closed, then open: pick a day in the calendar and Apply. */
export const Default: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox', { name: 'Birthdate' });
    await expect(input).toHaveAttribute('placeholder', 'Choose your birthday');
    await userEvent.click(input);
    await expect(input).toHaveAttribute('placeholder', 'MM / DD / YYYY');
    const dialog = canvas.getByRole('dialog', { name: 'Select date' });
    await expect(within(dialog).getByRole('button', { name: 'Apply' })).toBeDisabled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sunday, January 12, 2025' }));
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('2025-01-12');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(input).toHaveFocus();
  },
};

/** Typing adds the separators and moves the calendar. Enter applies. */
export const Typing: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    await userEvent.click(input);
    await userEvent.keyboard('0112');
    await expect(input).toHaveValue('01 / 12 / ');
    await userEvent.keyboard('{Backspace}');
    await expect(input).toHaveValue('01 / 1');
    await userEvent.keyboard('51998');
    await expect(input).toHaveValue('01 / 15 / 1998');
    await expect(canvas.getByRole('grid', { name: 'January 1998' })).toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith('1998-01-15');
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveValue('Jan 15, 1998'));
  },
};

/** Leaving with an unfinished date shows an error; a full typed date is kept. */
export const TypedThenLeft: Story = {
  args: { max: '2025-01-18', label: 'Birthdate' },
  render: (args) => <><DatePicker {...args} /><button type="button">Next field</button></>,
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    const next = canvas.getByRole('button', { name: 'Next field' });
    await userEvent.type(input, '02301998'); // Feb 30
    await userEvent.click(next);
    await expect(await canvas.findByText('Enter a valid date')).toBeVisible();
    await userEvent.clear(input);
    await userEvent.type(input, '03012030'); // after max
    await userEvent.click(next);
    await expect(await canvas.findByText('This date is not available')).toBeVisible();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await userEvent.clear(input);
    await userEvent.type(input, '3/1/1998');
    await userEvent.click(next);
    await expect(args.onValueChange).toHaveBeenCalledWith('1998-03-01');
    await expect(input).toHaveValue('Mar 1, 1998');
  },
};

/** Arrow keys, Page Up / Down and Home / End move by day, month and week. Escape cancels. */
export const Keyboard: Story = {
  args: { defaultValue: '2025-01-15', min: '2024-11-10' },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    const day = (name: string) => canvas.getByRole('button', { name });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await waitFor(() => expect(day('Wednesday, January 15, 2025')).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowLeft}');
    await waitFor(() => expect(day('Tuesday, January 21, 2025')).toHaveFocus());
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(day('Monday, January 20, 2025')).toHaveFocus());
    await userEvent.keyboard('{PageDown}');
    await waitFor(() => expect(day('Thursday, February 20, 2025')).toHaveFocus());
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}'); // clamped to min
    await waitFor(() => expect(day('Sunday, November 10, 2024')).toHaveFocus());
    await expect(canvas.getByRole('button', { name: 'Previous month' })).toBeDisabled();
    await userEvent.keyboard('{Enter}{Escape}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(input).toHaveFocus();
    await expect(input).toHaveValue('01 / 15 / 2025');
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

/** Small screens: the calendar opens in a modal with its own date field. */
export const Modal: Story = {
  args: { presentation: 'modal' },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Birthdate' }));
    const dialog = canvas.getByRole('dialog', { name: 'Select date' });
    const entry = within(dialog).getByRole('textbox', { name: 'Date' });
    await waitFor(() => expect(entry).toHaveFocus());
    await userEvent.keyboard('01122025');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apply' }));
    await expect(args.onValueChange).toHaveBeenCalledWith('2025-01-12');
    await expect(canvas.getByRole('combobox')).toHaveValue('Jan 12, 2025');
  },
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-lg)' }}>
      <DatePicker label="Start date" helperText="First working day." info="Used on the contract." />
      <DatePicker label="Compact" compact defaultValue="2025-01-12" />
      <DatePicker label="Error" error="Choose a start date" />
      <DatePicker label="Disabled" disabled defaultValue="2025-01-12" />
    </div>
  ),
};

/** The locale sets the typing order, month names and format; labels translate the rest. */
export const DayFirstLocale: Story = {
  args: { locale: 'en-GB', placeholder: undefined },
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('combobox');
    await expect(input).toHaveAttribute('placeholder', 'DD / MM / YYYY');
    await userEvent.type(input, '31122024{Enter}');
    await expect(args.onValueChange).toHaveBeenCalledWith('2024-12-31');
  },
};

/** Proves the token CSS loaded. */
export const CssCheck: Story = {
  args: { defaultValue: '2025-01-12' },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    const day = getComputedStyle(canvas.getByRole('button', { name: 'Sunday, January 12, 2025' }));
    await expect(day.width).toBe('40px');
    await expect(day.backgroundColor).toBe('rgb(0, 88, 219)');
  },
};
