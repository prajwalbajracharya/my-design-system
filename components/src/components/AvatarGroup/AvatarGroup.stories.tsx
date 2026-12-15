import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { AvatarGroup, AVATAR_GROUP_SIZES } from './AvatarGroup';

const three = [{ name: 'Ana Bell' }, { name: 'Ben Okafor' }, { name: 'Chen Li' }];
const five = [...three, { name: 'Dana Ruiz' }, { name: 'Eli Stone' }];

const meta = {
  title: 'Components/Avatar Group',
  component: AvatarGroup,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { people: five, size: 'md', max: 3 },
  argTypes: { size: { control: 'inline-radio', options: AVATAR_GROUP_SIZES } },
} satisfies Meta<typeof AvatarGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: '5 people' })).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: '3 more: Chen Li, Dana Ruiz, Eli Stone' })).toHaveTextContent('+3');
  },
};

/** The full set as in Figma: Size as rows, Overflow False / True as columns. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: 'var(--space-stack-lg) var(--space-inline-xl)' }}>
      {AVATAR_GROUP_SIZES.flatMap((s) => [
        <AvatarGroup key={s + 'f'} people={three} size={s} />,
        <AvatarGroup key={s + 't'} people={five} size={s} />,
      ])}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const items = [...canvasElement.querySelectorAll('.ds-avatar-group--sm .ds-avatar-group__item')].slice(0, 2);
    const [a, b] = items.map((e) => e.getBoundingClientRect().left);
    await expect(b - a).toBe(24); // 28px avatar - 4px overlap
  },
};
