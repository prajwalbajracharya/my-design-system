import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Button } from '../Button/Button';
import { CloseIcon } from '../../icons/CloseIcon';
import { ErrorFilledIcon, InfoFilledIcon } from '../../icons/FeedbackIcons';
import { StatusSuccessIcon, StatusWarningIcon } from '../../icons/StatusIcons';
import { defaultRole, feedbackClass } from '../../internal/FeedbackTone/feedbackTone';
import './Toast.css';

/** Figma property "Semantic". Toast has four (no Notice or Neutral in the Figma set). */
export type ToastSemantic = 'success' | 'warning' | 'error' | 'info';
export const TOAST_SEMANTICS: ToastSemantic[] = ['success', 'warning', 'error', 'info'];

const ICONS: Record<ToastSemantic, () => ReactNode> = {
  success: StatusSuccessIcon,
  warning: StatusWarningIcon,
  error: ErrorFilledIcon,
  info: InfoFilledIcon,
};

export interface ToastProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Figma "Semantic". Default `info`. */
  semantic?: ToastSemantic;
  /** The message: one or two lines. */
  children: ReactNode;
  /** Action slot, usually one compact Secondary Subtle Button ("Undo", "Retry"). Omit for none. */
  action?: ReactNode;
  /** Called by the close button. Omit to hide the close button (only for toasts that dismiss themselves). */
  onClose?: () => void;
  /** Accessible name of the close button. Default "Dismiss". */
  closeLabel?: string;
  /** Live-region role. Default: `alert` for error, `status` for the rest. */
  role?: 'alert' | 'status';
}

/**
 * Toast: a short, temporary message about something the app just did, shown above the page.
 * Left accent bar, filled status icon, message, optional action, close button.
 * Positioning, stacking and auto-dismiss belong to the app's toast region, not to this component.
 */
export function Toast({
  semantic = 'info',
  children,
  action,
  onClose,
  closeLabel = 'Dismiss',
  role,
  className,
  ...rest
}: ToastProps) {
  const Icon = ICONS[semantic];
  return (
    <div
      {...rest}
      role={role ?? defaultRole(semantic)}
      aria-atomic="true"
      className={['ds-toast', feedbackClass(semantic), className].filter(Boolean).join(' ')}
    >
      <span className="ds-feedback__icon ds-toast__icon" aria-hidden="true">
        <Icon />
      </span>
      <p className="ds-toast__text">{children}</p>
      {action || onClose ? (
        <div className="ds-toast__actions">
          {action ? <div className="ds-feedback__action ds-toast__action">{action}</div> : null}
          {onClose ? (
            <Button
              variant="tertiary-subtle"
              size="compact"
              icon={<CloseIcon />}
              iconLayout="only"
              title={closeLabel}
              onClick={onClose}
              className="ds-toast__close"
            >
              {closeLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
