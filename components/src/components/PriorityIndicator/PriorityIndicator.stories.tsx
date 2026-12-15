import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { PriorityIndicator, PRIORITY_LEVELS } from './PriorityIndicator';

const meta = {
  title: 'Components/Priority Indicator',
  component: PriorityIndicator,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { priority: 'high' },
  argTypes: { priority: { control: 'inline-radio', options: PRIORITY_LEVELS } },
} satisfies Meta<typeof PriorityIndicator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('High')).toBeInTheDocument();
  },
};

/** The full set as in Figma. The word always shows, so priority never depends on colour alone. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-md)', justifyItems: 'start' }}>
      {PRIORITY_LEVELS.map((p) => <PriorityIndicator key={p} priority={p} />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.ds-priority__icon')!.getBoundingClientRect().width).toBe(16);
  },
};
