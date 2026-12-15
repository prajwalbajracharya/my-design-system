import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Button } from '../Button/Button';
import { CloseIcon } from '../../icons/CloseIcon';
import { ErrorFilledIcon, InfoFilledIcon } from '../../icons/FeedbackIcons';
import { StatusSuccessIcon, StatusWarningIcon } from '../../icons/StatusIcons';
import { defaultRole, feedbackClass } from '../../internal/FeedbackTone/feedbackTone';
import './Toast.css';

/**
 * Figma property "Semantic", named by token role: success, pending (Warning), danger (Error), core (Info).
 * Toast has four (no Notice/support or Neutral in the Figma set).
 */
export type ToastSemantic = 'success' | 'pending' | 'danger' | 'core';
export const TOAST_SEMANTICS: ToastSemantic[] = ['success', 'pending', 'danger', 'core'];

const ICONS: Record<ToastSemantic, () => ReactNode> = {
  success: StatusSuccessIcon,
  pending: StatusWarningIcon,
  danger: ErrorFilledIcon,
  core: InfoFilledIcon,
};

export interface ToastProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Figma "Semantic". Default `core`. */
  semantic?: ToastSemantic;
  /** The message: one or two lines. */
  children: ReactNode;
  /** Action slot, usually one compact Secondary Subtle Button ("Undo", "Retry"). Omit for none. */
  action?: ReactNode;
  /** Called by the close button. Omit to hide the close button (only for toasts that dismiss themselves). */
  onClose?: () => void;
  /** Accessible name of the close button. Default "Dismiss". */
  closeLabel?: string;
  /** Live-region role. Default: `alert` for danger, `status` for the rest. */
  role?: 'alert' | 'status';
}

/**
 * Toast: a short, temporary message about something the app just did, shown above the page.
 * Left accent bar, filled status icon, message, optional action, close button.
 * Place toasts in a ToastRegion (top right). Auto-dismiss timing belongs to the app.
 */
export function Toast({
  semantic = 'core',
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

export interface ToastRegionProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** The toasts, newest first (newest at the top). */
  children?: ReactNode;
  /** Accessible name of the region landmark. Default "Notifications". */
  'aria-label'?: string;
  /** `fixed` (default): pinned to the top right of the viewport (top end in right-to-left). `static`: in the flow, for docs. */
  position?: 'fixed' | 'static';
}

/**
 * Toast Region: the always-present container toasts appear in, at the top right of the screen. Render it once,
 * empty, when the app starts, so screen readers already know the live region when a toast is added.
 * Stacks toasts newest first with a fixed gap; every toast is the region's width (max 480px).
 */
export function ToastRegion({
  children,
  'aria-label': ariaLabel = 'Notifications',
  position = 'fixed',
  className,
  ...rest
}: ToastRegionProps) {
  return (
    <section
      {...rest}
      aria-label={ariaLabel}
      className={['ds-toast-region', position === 'fixed' ? 'ds-toast-region--fixed' : null, className].filter(Boolean).join(' ')}
    >
      {children}
    </section>
  );
}
