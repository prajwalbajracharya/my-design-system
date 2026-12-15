import type { ComponentPropsWithRef } from 'react';
import './RiskIndicator.css';

/** Figma property "Risk". */
export type RiskLevel = 'high' | 'moderate' | 'low' | 'na';
/** Figma property "Type". */
export type RiskVariant = 'subtle' | 'prominent';
/** Figma property "Size". */
export type RiskSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
export const RISK_LEVELS: RiskLevel[] = ['high', 'moderate', 'low', 'na'];
export const RISK_VARIANTS: RiskVariant[] = ['subtle', 'prominent'];
export const RISK_SIZES: RiskSize[] = ['sm', 'md', 'lg', 'xl', '2xl'];

const LETTER: Record<RiskLevel, string> = { high: 'H', moderate: 'M', low: 'L', na: 'NA' };
const LABEL: Record<RiskLevel, string> = { high: 'High risk', moderate: 'Moderate risk', low: 'Low risk', na: 'Risk not available' };

export interface RiskIndicatorProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Figma "Risk". */
  risk: RiskLevel;
  /** Figma "Type". Default `subtle`. */
  variant?: RiskVariant;
  /** Figma "Size". Default `md`. */
  size?: RiskSize;
  /** Letter(s) in the circle. Default H / M / L / NA; override to translate. Keep to 1 or 2 characters. */
  abbreviation?: string;
  /** Full meaning for screen readers and the tooltip. Default "High risk" etc. */
  label?: string;
}

/** Risk Indicator: a risk level as a letter in a coloured circle. Non-interactive. */
export function RiskIndicator({
  risk, variant = 'subtle', size = 'md', abbreviation, label, className, title, ...rest
}: RiskIndicatorProps) {
  const text = label ?? LABEL[risk];
  return (
    <span
      role="img"
      aria-label={text}
      title={title ?? text}
      {...rest}
      className={['ds-risk', `ds-risk--${variant}`, `ds-risk--${risk}`, `ds-risk--${size}`, className].filter(Boolean).join(' ')}
    >
      <span className="ds-risk__letter" aria-hidden="true">{abbreviation ?? LETTER[risk]}</span>
    </span>
  );
}
