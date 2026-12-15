import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Skeleton, SKELETON_SHAPES, SKELETON_TEXT_SIZES } from './Skeleton';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { shape: 'rectangle', size: 'md', lines: 1 },
  argTypes: {
    shape: { control: 'inline-radio', options: SKELETON_SHAPES },
    size: { control: 'inline-radio', options: SKELETON_TEXT_SIZES },
    lines: { control: { type: 'number', min: 1, max: 6 } },
    width: { control: 'text' },
    height: { control: 'text' },
  },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Proves the token CSS loaded: rectangle 80x40, circle 24, text bars 12/14/16 tall and 20px apart; all aria-hidden. */
export const CssCheck: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-inline-lg)' }}>
      <Skeleton data-testid="rect" />
      <Skeleton shape="circle" data-testid="circle" />
      <div style={{ width: 'var(--size-1000)' }}>
        <Skeleton shape="text" size="sm" data-testid="sm" />
      </div>
      <div style={{ width: 'var(--size-1000)' }}>
        <Skeleton shape="text" size="lg" lines={3} data-testid="lg" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const box = (id: string) => canvas.getByTestId(id).getBoundingClientRect();
    await expect([box('rect').width, box('rect').height]).toEqual([80, 40]);
    await expect([box('circle').width, box('circle').height]).toEqual([24, 24]);
    await expect(box('sm').height).toBe(12);
    const bars = [...canvas.getByTestId('lg').children].map((b) => b.getBoundingClientRect());
    await expect(bars.map((b) => b.height)).toEqual([16, 16, 16]);
    await expect(bars[1].top - bars[0].bottom).toBe(20);
    await expect(bars[2].width).toBeLessThan(bars[0].width);
    for (const id of ['rect', 'circle', 'sm', 'lg']) await expect(canvas.getByTestId(id).getAttribute('aria-hidden')).toBe('true');
  },
};

/** As in Figma: Rectangle, Circle and Text (SM, MD, LG). */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, max-content)', columnGap: 'var(--space-layout-gutter, var(--space-2))', rowGap: 'var(--space-stack-sm)', font: 'var(--text-style-label-sm-regular-font)', color: 'var(--color-text-subtle)' }}>
      <span>Rectangle</span><span>Circle</span><span>Text (SM · MD · LG)</span>
      <Skeleton />
      <Skeleton shape="circle" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--component-skeleton-text-gap)', width: 'var(--size-1000)' }}>
        {SKELETON_TEXT_SIZES.map((z) => <Skeleton key={z} shape="text" size={z} />)}
      </div>
    </div>
  ),
};

/** Typical use: the loading region sets aria-busy and announces itself; the skeletons are hidden from assistive tech. */
export const CardPlaceholder: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div aria-busy="true" aria-label="Loading profile" role="group"
      style={{ display: 'flex', gap: 'var(--space-inline-md)', alignItems: 'flex-start', width: 'calc(var(--size-1100) * 2)', padding: 'var(--space-inset-lg)', background: 'var(--color-background-surface-default)', borderRadius: 'var(--corner-radius-400)' }}>
      <Skeleton shape="circle" width="var(--size-700)" />
      <div style={{ flex: 1, display: 'grid', gap: 'var(--space-stack-sm)' }}>
        <Skeleton shape="text" size="lg" width="60%" />
        <Skeleton shape="text" size="sm" lines={3} />
      </div>
    </div>
  ),
};
