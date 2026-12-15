import type { ComponentPropsWithRef, ReactNode } from 'react';
import {
  StatusSuccessIcon,
  StatusWarningIcon,
  StatusDangerIcon,
  StatusInProgressIcon,
  StatusNeutralIcon,
} from '../../icons/StatusIcons';
import './StatusIndicator.css';

/** Figma property "Semantic" (Figma names). */
export type StatusSemantic = 'success' | 'warning' | 'danger' | 'in-progress' | 'neutral';
/** Figma property "Type". */
export type StatusType = 'dot' | 'icon';
/** Figma property "Size". */
export type StatusSize = 'standard' | 'compact';

export const STATUS_SEMANTICS: StatusSemantic[] = ['success', 'warning', 'danger', 'in-progress', 'neutral'];

const ICONS: Record<StatusSemantic, () => ReactNode> = {
  success: StatusSuccessIcon,
  warning: StatusWarningIcon,
  danger: StatusDangerIcon,
  'in-progress': StatusInProgressIcon,
  neutral: StatusNeutralIcon,
};

export interface StatusIndicatorProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** The status in words ("Active", "Failed", "Syncing"). Required: colour and shape only support it. */
  children: ReactNode;
  /** Figma "Semantic". Default `neutral`. */
  semantic?: StatusSemantic;
  /** Figma "Type": a coloured dot or a status icon. Default `dot`. */
  type?: StatusType;
  /** Figma "Size". Default `standard`. */
  size?: StatusSize;
  /** Figma "has bg": grey pill behind the indicator. Figma only has it at Compact size. Default `false`. */
  background?: boolean;
}

/**
 * Status Indicator: the state of an item (a job, a service, a record) as a coloured dot or icon plus a label.
 * Non-interactive. Text stays in the default text colour; only the dot/icon carries the semantic colour.
 */
export function StatusIndicator({
  children,
  semantic = 'neutral',
  type = 'dot',
  size = 'standard',
  background = false,
  className,
  ...rest
}: StatusIndicatorProps) {
  const Icon = ICONS[semantic];
  return (
    <span
      {...rest}
      className={[
        'ds-status',
        `ds-status--${size}`,
        `ds-status--${semantic}`,
        background ? 'ds-status--bg' : null,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {type === 'dot' ? (
        <span className="ds-status__dot" aria-hidden="true" />
      ) : (
        <span className="ds-status__icon" aria-hidden="true"><Icon /></span>
      )}
      <span className="ds-status__label">{children}</span>
    </span>
  );
}
