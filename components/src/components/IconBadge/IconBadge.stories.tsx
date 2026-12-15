import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { IconBadge, type IconBadgeSize } from './IconBadge';
import { BADGE_SEMANTICS } from '../../internal/BadgeTone/badgeTone';
import { StarIcon } from '../../icons/StarIcon';

const SEMANTIC_LABEL: Record<string, string> = {
  positive: 'Positive', critical: 'Critical', support: 'Support', core: 'Core',
  success: 'Success', warning: 'Warning', neutral: 'Neutral', ai: 'AI',
};
const SIZES: [IconBadgeSize, string][] = [['standard', 'Standard'], ['compact', 'Compact'], ['ultra-compact', 'Ultra Compact']];

const meta = {
  title: 'Components/Icon Badge',
  component: IconBadge,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { semantic: 'positive', size: 'standard', icon: <StarIcon />, label: 'Featured' },
  argTypes: {
    semantic: { control: 'select', options: BADGE_SEMANTICS },
    size: { control: 'inline-radio', options: ['standard', 'compact', 'ultra-compact'] },
    icon: { control: false },
  },
} satisfies Meta<typeof IconBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Featured' })).toBeInTheDocument();
  },
};

/** Proves the token CSS loaded: 36 / 32 / 24px circles. */
export const CssCheck: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--space-inline-md)', alignItems: 'center' }}>
      <IconBadge {...args} label="Standard" />
      <IconBadge {...args} size="compact" label="Compact" />
      <IconBadge {...args} size="ultra-compact" label="Ultra compact" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Standard' }).getBoundingClientRect().width).toBe(36);
    await expect(canvas.getByRole('img', { name: 'Compact' }).getBoundingClientRect().width).toBe(32);
    await expect(canvas.getByRole('img', { name: 'Ultra compact' }).getBoundingClientRect().height).toBe(24);
  },
};

/** AI shows the gradient sparkle when no icon is passed. */
export const AI: Story = {
  args: { semantic: 'ai', icon: undefined, label: 'AI generated' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('linearGradient').length).toBe(1);
  },
};

/** Without a label the badge is decorative and hidden from screen readers. */
export const Decorative: Story = {
  args: { label: undefined },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.ds-icon-badge')).toHaveAttribute('aria-hidden', 'true');
  },
};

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

/** The full component set as in Figma: semantics as columns, sizes as rows. AI uses the sparkle. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {BADGE_SEMANTICS.map((s) => <span key={s}>{SEMANTIC_LABEL[s]}</span>)}
      {SIZES.map(([size, sl]) => (
        <Fragment key={size}>
          <span style={{ justifySelf: 'start', color: 'var(--color-text-default)' }}>{sl}</span>
          {BADGE_SEMANTICS.map((s) => (
            <IconBadge key={s} semantic={s} size={size} icon={s === 'ai' ? undefined : <StarIcon />} label={SEMANTIC_LABEL[s]} />
          ))}
        </Fragment>
      ))}
    </div>
  ),
};
