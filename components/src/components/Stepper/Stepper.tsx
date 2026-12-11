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
  /**
   * How much of the current step is done, 0 to 100, e.g. the share of its required fields filled in.
   * The current segment fills to this. Default 0.
   */
  currentStepProgress?: number;
  /**
   * Makes completed steps clickable (to go back and edit them). Called with the step's 0-based index.
   * Current and upcoming steps are never clickable.
   */
  onStepClick?: (index: number) => void;
  /** Accessible name of the stepper. Default "Progress". */
  'aria-label'?: string;
  /** Screen-reader status words, for localisation. */
  statusLabels?: StepperStatusLabels;
}

const defaultStatus: StepperStatusLabels = { complete: 'completed', current: 'current step', upcoming: 'not started' };

export function Stepper({
  steps,
  currentStep,
  currentStepProgress = 0,
  onStepClick,
  statusLabels = defaultStatus,
  className,
  style,
  'aria-label': ariaLabel = 'Progress',
  ...rest
}: StepperProps) {
  if (steps.length < 3 || steps.length > 6) {
    console.warn(`Stepper: designed for 3 to 6 steps, got ${steps.length}.`);
  }

  const content = (step: StepperStep, status: StepStatus, fill: number, i: number) => (
    <>
      <ProgressTrack percent={fill} tone="stepper" thickness="segment" emphasis={status === 'current'} aria-hidden="true" />
      <span className="ds-stepper__row">
        <StepIndicator status={status} number={i + 1} />
        <span className="ds-stepper__label">
          {step.label}
          <span className="ds-stepper__sr">, {statusLabels[status]}</span>
        </span>
      </span>
    </>
  );

  return (
    <nav {...rest} aria-label={ariaLabel} className={['ds-stepper', className].filter(Boolean).join(' ')} style={style}>
      <ol className="ds-stepper__list" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, i) => {
          const status: StepStatus = i < currentStep ? 'complete' : i === currentStep ? 'current' : 'upcoming';
          const fill = status === 'complete' ? 100 : status === 'current' ? currentStepProgress : 0;
          return (
            <li
              key={`${i}-${step.label}`}
              className={`ds-stepper__step ds-stepper__step--${status}${onStepClick && status === 'complete' ? ' ds-stepper__step--clickable' : ''}`}
              aria-current={status === 'current' ? 'step' : undefined}
            >
              {onStepClick && status === 'complete' ? (
                <button type="button" className="ds-stepper__button" onClick={() => onStepClick(i)}>
                  {content(step, status, fill, i)}
                </button>
              ) : (
                content(step, status, fill, i)
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
