import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Fragment, useEffect, useState, type CSSProperties } from 'react';
import { ProgressBar, type ProgressBarLabelLayout, type ProgressBarSemantic, type ProgressBarSize } from './ProgressBar';
import { EXAMPLES } from './examples';

const pad: CSSProperties = { padding: 'var(--space-inset-xl)', maxWidth: 360 };

const meta = {
  title: 'Components/Progress Bar',
  component: ProgressBar,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    label: 'Document upload',
    value: 70,
    semantic: 'info',
    size: 'standard',
    labelLayout: 'top',
    helperText: '1 minute remaining',
  },
  argTypes: {
    semantic: { control: 'inline-radio', options: ['info', 'warning', 'error', 'success'] },
    size: { control: 'inline-radio', options: ['standard', 'compact'] },
    labelLayout: { control: 'inline-radio', options: ['top', 'bottom', 'big-number'] },
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    action: { control: false },
  },
  decorators: [(Story) => <div style={pad}><Story /></div>],
} satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Document upload' });
    await expect(bar).toHaveAttribute('aria-valuenow', '70');
    await expect(bar).toHaveAttribute('aria-valuemin', '0');
    await expect(bar).toHaveAttribute('aria-valuemax', '100');
    await expect(bar).toHaveAccessibleDescription('1 minute remaining');
    await expect(canvas.getByText('70% complete')).toBeInTheDocument();
  },
};

/** Proves the token CSS loaded: Info fill is the core role (core-500), track is 8px. */
export const CssCheck: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar');
    await expect(getComputedStyle(bar).height).toBe('8px');
    await expect(getComputedStyle(bar.firstElementChild as Element).backgroundColor).toBe('rgb(0, 88, 219)');
  },
};

/** Error with a Retry action. Retry is a real button. */
export const ErrorWithRetry: Story = {
  args: { semantic: 'error', helperText: 'TB_test.pdf failed to upload.', action: { label: 'Retry', onClick: fn() } },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Retry' }));
    await expect(args.action?.onClick).toHaveBeenCalledTimes(1);
  },
};

/** Big Number: value is clamped and rounded; custom valueText is used for screen readers too. */
export const BigNumberCustomValue: Story = {
  args: { labelLayout: 'big-number', value: 3, max: 5, valueText: '3 of 5', helperText: '2 files left' },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Document upload' });
    await expect(bar).toHaveAttribute('aria-valuetext', '3 of 5');
    await expect(bar).toHaveAttribute('aria-valuemax', '5');
  },
};

/** Unknown length: a short fill slides along the track; no value is shown or announced. */
export const Indeterminate: Story = {
  args: { indeterminate: true, value: undefined, helperText: 'Preparing files…' },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Document upload' });
    await expect(bar).not.toHaveAttribute('aria-valuenow');
    await expect(canvas.queryByText(/complete/)).toBeNull();
  },
};

/** Fills over time. The fill animates (motion-duration-moderate) unless reduced motion is on. */
export const Live: Story = {
  parameters: { controls: { disable: true } },
  render: function Render() {
    const [v, setV] = useState(0);
    useEffect(() => {
      const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 10)), 700);
      return () => clearInterval(t);
    }, []);
    const done = v >= 100;
    return (
      <ProgressBar
        label="Document upload"
        value={v}
        semantic={done ? 'success' : 'info'}
        helperText={done ? 'All documents uploaded' : `${Math.ceil((100 - v) / 10)} seconds remaining`}
      />
    );
  },
};

const SEMANTICS: [ProgressBarSemantic, string][] = [['info', 'Info'], ['warning', 'Warning'], ['error', 'Error'], ['success', 'Success']];
const LAYOUTS: [ProgressBarLabelLayout, string][] = [['top', 'Label Top'], ['bottom', 'Label Bottom'], ['big-number', 'Big Number']];
const SIZES: [ProgressBarSize, string][] = [['standard', 'Standard'], ['compact', 'Compact']];

const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'max-content repeat(2, 280px)',
  alignItems: 'start',
  columnGap: 'var(--space-layout-gutter)',
  rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)',
  color: 'var(--color-text-subtle)',
};

/** The full component set as in Figma: semantic × label layout as rows, size as columns. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  decorators: [(Story) => <div style={{ padding: 'var(--space-inset-xl)' }}><Story /></div>],
  render: () => (
    <div style={grid}>
      <span />
      {SIZES.map(([, l]) => <span key={l}>{l}</span>)}
      {SEMANTICS.map(([s, sl]) => (
        <Fragment key={s}>
          <strong style={{ gridColumn: '1 / -1', color: 'var(--color-text-default)' }}>{sl}</strong>
          {LAYOUTS.map(([l, ll]) => (
            <Fragment key={l}>
              <span>{ll}</span>
              {SIZES.map(([z]) => (
                <ProgressBar
                  key={z}
                  label="Document upload"
                  value={EXAMPLES[s].value}
                  semantic={s}
                  size={z}
                  labelLayout={l}
                  helperText={EXAMPLES[s].helperText}
                  action={EXAMPLES[s].action ? { label: EXAMPLES[s].action!, onClick: () => {} } : undefined}
                />
              ))}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </div>
  ),
};
