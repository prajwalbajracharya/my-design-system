import './BadgeTone.css';

/**
 * Figma property "Semantic", shared by Badge and Icon Badge.
 * Figma names are kept in the API. Token roles behind them: positive = info, warning = pending
 * (the alias tokens renamed these roles; see tokens/ALIAS-CHANGELOG.md).
 */
export type BadgeSemantic =
  | 'positive'
  | 'critical'
  | 'support'
  | 'core'
  | 'success'
  | 'warning'
  | 'neutral'
  | 'ai';

export const BADGE_SEMANTICS: BadgeSemantic[] = [
  'positive',
  'critical',
  'support',
  'core',
  'success',
  'warning',
  'neutral',
  'ai',
];

/** Class that sets the tone variables (--ds-tone-*) for one semantic. Internal: not exported from the package. */
export const toneClass = (semantic: BadgeSemantic) => `ds-tone ds-tone--${semantic}`;
