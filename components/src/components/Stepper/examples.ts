import type { StepperStep } from './Stepper';

/** The screenshot's step labels. Shared by stories and the review page. */
export const STEP_LABELS = ['Program details', 'Program settings', 'Competency settings', 'Add competencies', 'Review and activate', 'Additional step'];
export const stepsOf = (n: number): StepperStep[] => STEP_LABELS.slice(0, n).map((label) => ({ label }));
