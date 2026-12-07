import type { Meta, StoryObj } from '@storybook/react-vite';
import { Fragment, type CSSProperties } from 'react';
import { ButtonContent, ButtonLoader, type ButtonSize, type ContentColor } from './ButtonContent';
import { StarIcon } from '../../icons/StarIcon';

/** INTERNAL building block. Shown in Storybook for reference only; not exported from the package. */
const meta = {
  title: 'Internal/Button content',
  component: ButtonContent,
  tags: ['!autodocs', 'internal'],
  args: { label: 'Label' },
} satisfies Meta<typeof ButtonContent>;
export default meta;
type Story = StoryObj<typeof meta>;

const COLORS: ContentColor[] = ['inverse', 'subtle', 'prominent', 'danger', 'disabled'];
const SIZES: ButtonSize[] = ['standard', 'compact', 'ultra-compact'];

const cell = (color: ContentColor): CSSProperties => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 'var(--space-stack-md)',
  padding: 'var(--space-inset-lg) var(--space-inset-xl)',
  border: 'var(--border-width-standard) dashed var(--color-border-support-strong)',
  borderRadius: 'var(--corner-radius-200)',
  background: color === 'inverse' ? 'var(--color-background-neutral-strong)' : 'var(--color-background-surface-default)',
});

export const AllCombinations: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'max-content repeat(4, max-content)',
        gap: 'var(--space-layout-gutter)',
        alignItems: 'center',
        font: 'var(--text-style-label-md-font)',
        color: 'var(--color-text-support)',
      }}
    >
      <span />
      {COLORS.map((c) => (
        <span key={c} style={{ textAlign: 'center', textTransform: 'capitalize' }}>{c}</span>
      ))}
      {SIZES.map((s) => (
        <Fragment key={s}>
          <span style={{ textTransform: 'capitalize' }}>{s.replace('-', ' ')}</span>
          {COLORS.map((c) => (
            <div key={s + c} style={cell(c)}>
              <ButtonContent label="Label" size={s} color={c} />
              <ButtonContent label="Label" size={s} color={c} icon={<StarIcon />} iconLayout="start" />
              <ButtonContent label="Label" size={s} color={c} icon={<StarIcon />} iconLayout="end" />
              <ButtonContent label="Label" size={s} color={c} icon={<StarIcon />} iconLayout="only" />
              {c !== 'disabled' && <ButtonLoader size={s} color={c} />}
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  ),
};
