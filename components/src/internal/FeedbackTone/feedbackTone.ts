import './FeedbackTone.css';

/**
 * Figma property "Semantic" for Inline Alert (all six) and Toast (four). Values are the token role names, so the
 * prop, the CSS class and the colour tokens all read the same (PJ, 2026-12-11).
 * Figma names: core = Info, danger = Error, pending = Warning, success = Success, support = Notice, neutral = Neutral.
 */
export type FeedbackSemantic = 'core' | 'danger' | 'pending' | 'success' | 'support' | 'neutral';

export const FEEDBACK_SEMANTICS: FeedbackSemantic[] = ['core', 'danger', 'pending', 'success', 'support', 'neutral'];

export const FEEDBACK_LABEL: Record<FeedbackSemantic, string> = {
  core: 'Core', danger: 'Danger', pending: 'Pending', success: 'Success', support: 'Support', neutral: 'Neutral',
};

/** The Figma layer name for each semantic, for docs. */
export const FEEDBACK_FIGMA_NAME: Record<FeedbackSemantic, string> = {
  core: 'Info', danger: 'Error', pending: 'Warning', success: 'Success', support: 'Notice', neutral: 'Neutral',
};

/** Class that sets the --ds-feedback-* variables for one semantic. Internal: not exported from the package. */
export const feedbackClass = (semantic: FeedbackSemantic) => `ds-feedback ds-feedback--${semantic}`;

/**
 * Default live-region role. Danger interrupts (role="alert", assertive); everything else waits politely
 * (role="status"). Pending stays polite: it asks for attention, not for the person to stop. [needs input]
 */
export const defaultRole = (semantic: FeedbackSemantic) => (semantic === 'danger' ? 'alert' : 'status');
