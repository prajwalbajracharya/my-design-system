import { CheckIcon } from '../../icons/CheckIcon';
import './StepIndicator.css';

export type StepStatus = 'complete' | 'current' | 'upcoming';

export interface StepIndicatorProps {
  status: StepStatus;
  /** 1-based step number, shown for current and upcoming steps. */
  number: number;
}

/**
 * INTERNAL base component (not exported): the 20px circle before a step label.
 * Complete = filled core circle with a check; Current = light core circle with the number;
 * Upcoming = grey circle with the number. Decorative: the Stepper gives the status in text.
 */
export function StepIndicator({ status, number }: StepIndicatorProps) {
  return (
    <span className={`ds-step-indicator ds-step-indicator--${status}`} aria-hidden="true">
      {status === 'complete' ? <CheckIcon /> : number}
    </span>
  );
}
