import type { ComponentPropsWithRef } from 'react';
import { Button } from '../Button/Button';
import './Dropdown.css';

export type DropdownFooterLayout = 'inline' | 'stacked';

export interface DropdownFooterProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Inline (default): Save as default left, Clear + Apply right. Stacked (97px, 284px wide): Save as default on its own row above. */
  layout?: DropdownFooterLayout;
  /** Shows "Save as default" (Tertiary Prominent) when given. */
  onSaveAsDefault?: () => void;
  /** Shows "Clear" (Tertiary Subtle) when given. */
  onClear?: () => void;
  /** "Apply" (Primary). Always shown. */
  onApply?: () => void;
  /** Disables every button (Figma: Empty state). */
  disabled?: boolean;
  /** Button labels (text overrides, for localisation). */
  labels?: { saveAsDefault?: string; clear?: string; apply?: string };
}

/**
 * Dropdown footer (Figma: .dropdown-footer). Pinned under the list; 57px inline, 97px stacked. Buttons are Compact
 * (32px). Which buttons appear follows the handlers you pass: 3, 2 (Clear + Apply) or 1 (Apply).
 */
export function DropdownFooter({ layout = 'inline', onSaveAsDefault, onClear, onApply, disabled = false, labels, className, ...rest }: DropdownFooterProps) {
  return (
    <div {...rest} className={['ds-dropdown-footer', `ds-dropdown-footer--${layout}`, className].filter(Boolean).join(' ')}>
      <div className="ds-dropdown-footer__leading">
        {onSaveAsDefault && (
          <Button variant="tertiary-prominent" size="compact" disabled={disabled} onClick={onSaveAsDefault}>
            {labels?.saveAsDefault ?? 'Save as default'}
          </Button>
        )}
      </div>
      <div className="ds-dropdown-footer__actions">
        {onClear && (
          <Button variant="tertiary-subtle" size="compact" disabled={disabled} onClick={onClear}>
            {labels?.clear ?? 'Clear'}
          </Button>
        )}
        <Button variant="primary" size="compact" disabled={disabled} onClick={onApply}>
          {labels?.apply ?? 'Apply'}
        </Button>
      </div>
    </div>
  );
}
