import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { StatusIndicator, STATUS_SEMANTICS, type StatusSize, type StatusType } from './StatusIndicator';

const SEM: Record<string, string> = { success: 'Success', warning: 'Warning', danger: 'Danger', 'in-progress': 'In Progress', neutral: 'Neutral' };
const ROWS: [StatusType, StatusSize, boolean, string][] = [
  ['dot', 'standard', false, 'Dot · Standard / no bg'],
  ['dot', 'compact', false, 'Dot · Compact / no bg'],
  ['dot', 'compact', true, 'Dot · Compact / has bg'],
  ['icon', 'standard', false, 'Icon · Standard / no bg'],
  ['icon', 'compact', false, 'Icon · Compact / no bg'],
  ['icon', 'compact', true, 'Icon · Compact / has bg'],
];

const meta = {
  title: 'Components/Status Indicator',
  component: StatusIndicator,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { children: 'Label', semantic: 'success', type: 'dot', size: 'standard', background: false },
  argTypes: {
    semantic: { control: 'select', options: STATUS_SEMANTICS },
    type: { control: 'inline-radio', options: ['dot', 'icon'] },
    size: { control: 'inline-radio', options: ['standard', 'compact'] },
  },
} satisfies Meta<typeof StatusIndicator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Proves the token CSS loaded: dot 6px; standard icon 18px; compact icon 12px; compact pill 16px tall. */
export const CssCheck: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-inline-lg)' }}>
      <StatusIndicator semantic="success" data-testid="dot">Label</StatusIndicator>
      <StatusIndicator semantic="success" type="icon" data-testid="icon">Label</StatusIndicator>
      <StatusIndicator semantic="success" type="icon" size="compact" background data-testid="pill">Label</StatusIndicator>
    </div>
  ),
  play: async ({ canvas }) => {
    const dot = canvas.getByTestId('dot').querySelector('.ds-status__dot')!;
    await expect(getComputedStyle(dot, '::before').width).toBe('6px');
    await expect(canvas.getByTestId('icon').querySelector('.ds-status__icon')!.getBoundingClientRect().width).toBe(18);
    await expect(canvas.getByTestId('pill').getBoundingClientRect().height).toBe(16);
    await expect(canvas.getByTestId('pill').querySelector('.ds-status__icon')!.getBoundingClientRect().width).toBe(12);
  },
};

const grid: CSSProperties = {
  display: 'grid', gridTemplateColumns: `max-content repeat(${STATUS_SEMANTICS.length}, max-content)`, alignItems: 'center',
  justifyItems: 'start', columnGap: 'var(--space-layout-gutter)', rowGap: 'var(--space-stack-md)', font: 'var(--text-style-label-sm-font)', color: 'var(--color-text-subtle)',
};

/** The full component set as in Figma: semantics as columns; type, size and background as rows. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {STATUS_SEMANTICS.map((s) => <span key={s}>{SEM[s]}</span>)}
      {ROWS.map(([t, z, bg, l]) => (
        <Fragment key={l}>
          <span>{l}</span>
          {STATUS_SEMANTICS.map((s) => <StatusIndicator key={s} semantic={s} type={t} size={z} background={bg}>Label</StatusIndicator>)}
        </Fragment>
      ))}
    </div>
  ),
};
