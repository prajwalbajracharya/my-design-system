import type { HTMLAttributes } from 'react';
import { ProgressTrack } from '../../internal/ProgressTrack/ProgressTrack';
import { StepIndicator, type StepStatus } from '../../internal/StepIndicator/StepIndicator';
import './Stepper.css';

export interface StepperStep {
  /** Short step name, e.g. "Program details". */
  label: string;
}

export interface StepperStatusLabels {
  complete: string;
  current: string;
  upcoming: string;
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** 3 to 6 steps (Figma property "# of steps"). */
  steps: StepperStep[];
  /**
   * 0-based index of the step the person is on. Earlier steps are complete, later ones upcoming.
   * Pass `steps.length` when every step is complete.
   */
  currentStep: number;
  /** How much of the current step's segment is filled, 0 to 100. Default 30, as in the design. */
  currentStepProgress?: number;
  /** Accessible name of the stepper. Default "Progress". */
  'aria-label'?: string;
  /** Screen-reader status words, for localisation. */
  statusLabels?: StepperStatusLabels;
}

const defaultStatus: StepperStatusLabels = { complete: 'completed', current: 'current step', upcoming: 'not started' };

export function Stepper({
  steps,
  currentStep,
  currentStepProgress = 30,
  statusLabels = defaultStatus,
  className,
  style,
  'aria-label': ariaLabel = 'Progress',
  ...rest
}: StepperProps) {
  if (steps.length < 3 || steps.length > 6) {
    console.warn(`Stepper: designed for 3 to 6 steps, got ${steps.length}.`);
  }

  return (
    <nav {...rest} aria-label={ariaLabel} className={['ds-stepper', className].filter(Boolean).join(' ')} style={style}>
      <ol className="ds-stepper__list" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, i) => {
          const status: StepStatus = i < currentStep ? 'complete' : i === currentStep ? 'current' : 'upcoming';
          const fill = status === 'complete' ? 100 : status === 'current' ? currentStepProgress : 0;
          return (
            <li
              key={`${i}-${step.label}`}
              className={`ds-stepper__step ds-stepper__step--${status}`}
              aria-current={status === 'current' ? 'step' : undefined}
            >
              <ProgressTrack percent={fill} tone="stepper" thickness="segment" emphasis={status === 'current'} aria-hidden="true" />
              <span className="ds-stepper__row">
                <StepIndicator status={status} number={i + 1} />
                <span className="ds-stepper__label">
                  {step.label}
                  <span className="ds-stepper__sr">, {statusLabels[status]}</span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
