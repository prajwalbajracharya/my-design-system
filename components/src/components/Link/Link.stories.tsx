import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Fragment, type CSSProperties } from 'react';
import { Link, type LinkSize, type LinkVariant } from './Link';

const meta = {
  title: 'Components/Link',
  component: Link,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: { children: 'Learn more', href: '#', variant: 'standalone', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['standalone', 'inline'] },
    size: { control: 'inline-radio', options: ['lg', 'md', 'sm'] },
  },
} satisfies Meta<typeof Link>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Learn more' })).toHaveAttribute('href', '#');
  },
};

/** Proves the token CSS loaded: rest colour is color-text-link (core-500), inline is underlined. */
export const CssCheck: Story = {
  args: { variant: 'inline' },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Learn more' });
    await expect(getComputedStyle(link).color).toBe('rgb(0, 88, 219)');
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline');
  },
};

/** target="_blank" always gets rel="noopener noreferrer". */
export const NewTab: Story = {
  args: { href: 'https://example.com', target: '_blank', children: 'Open guide (new tab)' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link')).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

const VARIANTS: [LinkVariant, string][] = [
  ['standalone', 'Standalone'],
  ['inline', 'Inline'],
];
const SIZES: [LinkSize, string][] = [
  ['lg', 'LG'],
  ['md', 'MD'],
  ['sm', 'SM'],
];
const STATES = ['Rest', 'Hover', 'Focused'] as const;
const force = { Rest: undefined, Hover: 'hover', Focused: 'focused' } as const;

const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: `max-content repeat(${STATES.length}, max-content)`,
  alignItems: 'center',
  columnGap: 'var(--space-layout-gutter)',
  rowGap: 'var(--space-stack-md)',
  font: 'var(--text-style-label-sm-font)',
  color: 'var(--color-text-subtle)',
};

/** The full component set: states as columns, style × size as rows. Hover and Focused are forced for display. */
export const ComponentSet: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid}>
      <span />
      {STATES.map((s) => (
        <span key={s}>{s}</span>
      ))}
      {VARIANTS.map(([v, vl]) =>
        SIZES.map(([s, sl]) => (
          <Fragment key={`${v}-${s}`}>
            <span style={{ color: 'var(--color-text-default)' }}>
              {s === 'lg' ? <strong>{vl}</strong> : null}
              {s === 'lg' ? <br /> : null}
              {sl}
            </span>
            {STATES.map((st) => (
              <span key={st}>
                <Link href="#" variant={v} size={s} data-force-state={force[st]}>
                  Learn more
                </Link>
              </span>
            ))}
          </Fragment>
        )),
      )}
    </div>
  ),
};

/** Inline links take the size of the paragraph they sit in: text-md paragraph, MD link. */
export const InParagraph: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <p className="type-text-md" style={{ maxWidth: '60ch', margin: 0 }}>
      Invoices are sent on the first of each month. You can change the billing contact in{' '}
      <Link href="#" variant="inline" size="md">account settings</Link>, or{' '}
      <Link href="#" variant="inline" size="md">read how billing works</Link>.
    </p>
  ),
};

/** Standalone links at the end of a card or section. */
export const AfterContent: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-stack-sm)', maxWidth: '40ch' }}>
      <span className="type-label-lg-strong">Usage reports</span>
      <span className="type-text-md">See how your team used the workspace this month.</span>
      <Link href="#" size="md">View reports</Link>
    </div>
  ),
};
