import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Badge, type BadgeSize } from './Badge';
import { BADGE_SEMANTICS } from '../../internal/BadgeTone/badgeTone';
import { StarIcon } from '../../icons/StarIcon';
import { CheckIcon } from '../../icons/CheckIcon';

const SEMANTIC_LABEL: Record<string, string> = {
  positive: 'Positive', critical: 'Critical', support: 'Support', core: 'Core',
  success: 'Success', warning: 'Warning', neutral: 'Neutral', ai: 'AI',
};
const SIZES: [BadgeSize, string][] = [['standard', 'Standard'], ['compact', 'Compact']];

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { children: 'Label', semantic: 'positive', size: 'standard', icon: <StarIcon /> },
  argTypes: {
    semantic: { control: 'select', options: BADGE_SEMANTICS },
    size: { control: 'inline-radio', options: ['standard', 'compact'] },
    icon: { control: false },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Label')).toBeInTheDocument();
  },
};

/** Proves the token CSS loaded: Standard is 26px tall, Compact 20px; positive text uses color-text-info. */
export const CssCheck: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--space-inline-md)', alignItems: 'center' }}>
      <Badge {...args} data-testid="std">Label</Badge>
      <Badge {...args} size="compact" data-testid="cmp">Label</Badge>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId('std').getBoundingClientRect().height).toBe(26);
    await expect(canvas.getByTestId('cmp').getBoundingClientRect().height).toBe(20);
    await expect(getComputedStyle(canvas.getByTestId('std')).borderTopWidth).toBe('1px');
  },
};

/** The AI semantic adds the trailing sparkle by itself. */
export const AI: Story = {
  args: { semantic: 'ai', children: 'AI generated' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.ds-badge__ai svg').length).toBe(1);
  },
};

export const WithoutIcon: Story = { args: { icon: undefined, semantic: 'success', children: 'Paid' } };

const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: `max-content repeat(${BADGE_SEMANTICS.length}, max-content)`,
  alignItems: 'center',
  justifyItems: 'center',
  columnGap: 'var(--space-layout-gutter)',
  rowGap: 'var(--space-stack-lg)',
  font: 'var(--text-style-label-sm-font)',
  color: 'var(--color-text-subtle)',
};

/** The full component set as in Figma: semantics as columns, sizes as rows. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {BADGE_SEMANTICS.map((s) => <span key={s}>{SEMANTIC_LABEL[s]}</span>)}
      {SIZES.map(([size, sl]) => (
        <Fragment key={size}>
          <span style={{ justifySelf: 'start', color: 'var(--color-text-default)' }}>{sl}</span>
          {BADGE_SEMANTICS.map((s) => <Badge key={s} semantic={s} size={size} icon={<StarIcon />}>Label</Badge>)}
        </Fragment>
      ))}
    </div>
  ),
};

/** Typical use: status in a table row or list item. */
export const InContext: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', maxWidth: '44ch', font: 'var(--text-style-text-md-font)', color: 'var(--color-text-default)' }}>
      {[
        ['Invoice #1042', <Badge key="a" semantic="success" size="compact" icon={<CheckIcon />}>Paid</Badge>],
        ['Invoice #1043', <Badge key="b" semantic="warning" size="compact">Overdue</Badge>],
        ['Invoice #1044', <Badge key="c" semantic="neutral" size="compact">Draft</Badge>],
        ['Summary', <Badge key="d" semantic="ai" size="compact">AI generated</Badge>],
      ].map(([t, b]) => (
        <div key={t as string} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{t}</span>{b}
        </div>
      ))}
    </div>
  ),
};
