import type { ComponentPropsWithRef, ReactNode } from 'react';
import { DoubleChevronUpIcon, ChevronUpIcon, ChevronDownIcon } from '../../icons/PriorityIcons';
import './PriorityIndicator.css';

/** Figma property "Priority". */
export type PriorityLevel = 'high' | 'medium' | 'low';
export const PRIORITY_LEVELS: PriorityLevel[] = ['high', 'medium', 'low'];

const ICON: Record<PriorityLevel, () => ReactNode> = { high: DoubleChevronUpIcon, medium: ChevronUpIcon, low: ChevronDownIcon };
const LABEL: Record<PriorityLevel, string> = { high: 'High', medium: 'Medium', low: 'Low' };

export interface PriorityIndicatorProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Figma "Priority". */
  priority: PriorityLevel;
  /** Visible text. Default "High" / "Medium" / "Low"; override to translate. */
  children?: ReactNode;
}

/** Priority Indicator: a task or ticket's priority as a coloured chevron plus a word. Non-interactive. */
export function PriorityIndicator({ priority, children, className, ...rest }: PriorityIndicatorProps) {
  const Icon = ICON[priority];
  return (
    <span {...rest} className={['ds-priority', `ds-priority--${priority}`, className].filter(Boolean).join(' ')}>
      <span className="ds-priority__icon" aria-hidden="true"><Icon /></span>
      <span className="ds-priority__label">{children ?? LABEL[priority]}</span>
    </span>
  );
}
