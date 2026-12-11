import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar, AVATAR_SIZES, AVATAR_PX } from './Avatar';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { name: 'Ana Bell', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: AVATAR_SIZES } },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Ana Bell' })).toHaveTextContent('AB');
  },
};

/** Every size, XS to 4XL. XS shows one initial. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-inline-xl)', alignItems: 'flex-start' }}>
      {AVATAR_SIZES.map((s) => <Avatar key={s} name="Ana Bell" size={s} />)}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const w = [...canvasElement.querySelectorAll('.ds-avatar')].map((e) => e.getBoundingClientRect().width);
    await expect(w).toEqual(AVATAR_SIZES.map((s) => AVATAR_PX[s]));
    await expect(canvasElement.querySelector('.ds-avatar--xs')!.textContent).toBe('A');
  },
};

/** A photo, with initials as the fallback when it fails to load. [needs input: image avatars are not in the screenshot] */
export const WithPhotoFallback: Story = {
  args: { name: 'Ben Okafor', src: 'data:image/png;base64,invalid', size: 'xl' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('BO')).toBeInTheDocument();
  },
};
