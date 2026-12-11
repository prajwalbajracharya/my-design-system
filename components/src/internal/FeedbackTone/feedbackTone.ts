import './FeedbackTone.css';

/**
 * Figma property "Semantic" for Inline Alert (all six) and Toast (the first four).
 * Token roles behind them: info = core, error = danger, warning = pending, success = success, notice = support,
 * neutral = plain surface.
 */
export type FeedbackSemantic = 'info' | 'error' | 'warning' | 'success' | 'notice' | 'neutral';

export const FEEDBACK_SEMANTICS: FeedbackSemantic[] = ['info', 'error', 'warning', 'success', 'notice', 'neutral'];

export const FEEDBACK_LABEL: Record<FeedbackSemantic, string> = {
  info: 'Info', error: 'Error', warning: 'Warning', success: 'Success', notice: 'Notice', neutral: 'Neutral',
};

/** Class that sets the --ds-feedback-* variables for one semantic. Internal: not exported from the package. */
export const feedbackClass = (semantic: FeedbackSemantic) => `ds-feedback ds-feedback--${semantic}`;

/**
 * Default live-region role. Error interrupts (role="alert", assertive); everything else waits politely (role="status").
 * Warning stays polite: it asks for attention, not for the person to stop what they are doing. [needs input]
 */
export const defaultRole = (semantic: FeedbackSemantic) => (semantic === 'error' ? 'alert' : 'status');
