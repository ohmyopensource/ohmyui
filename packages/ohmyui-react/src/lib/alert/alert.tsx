/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file alert.tsx
 * @description Alert (`ohmyui-alert`): a message inside the page, in eight
 * colors and three appearances, with an accent bar, an icon tile, an optional
 * title, content and actions, and an optional dismiss button. It renders the
 * same HTML as AlertComponent of the Angular library.
 */

'use client';

import { createElement, type ReactNode } from 'react';
import {
  CircleCheck,
  CircleX,
  Info,
  TriangleExclamationPoint,
  X,
} from 'lucide-react';
import { CardIcon } from '../card/card-icon.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Color of the alert, which tells the kind of message. */
export type OhmyuiAlertVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/**
 * Style of the alert: a tinted surface, a bordered surface or a solid color.
 */
export type OhmyuiAlertAppearance = 'soft' | 'outline' | 'filled';
/**
 * How screen readers announce the alert when it appears: `assertive` at once,
 * `polite` when they are idle, `off` not at all. `auto` is assertive for
 * errors and warnings and polite for the other variants.
 */
export type OhmyuiAlertLive = 'auto' | 'assertive' | 'polite' | 'off';

/** Props of Alert. */
export interface OhmyuiAlertProps {
  /** Color of the alert, which tells the kind of message. */
  variant?: OhmyuiAlertVariant;
  /** Style of the alert. */
  appearance?: OhmyuiAlertAppearance;
  /** Title above the content. Empty for an alert without a title. */
  title?: string;
  /**
   * Icon of the tile, such as `<Rocket />` from lucide-react. Without it the
   * icon of the variant is used.
   */
  icon?: ReactNode;
  /** Whether the icon tile is hidden. */
  hideIcon?: boolean;
  /** Whether the alert has a dismiss button. */
  dismissible?: boolean;
  /**
   * Whether the alert is shown, set by the application together with
   * `onVisibleChange`. Leave it out to let the alert hide itself when it is
   * dismissed.
   */
  visible?: boolean;
  /** How screen readers announce the alert when it appears. */
  live?: OhmyuiAlertLive;
  /** Label of the dismiss button, in place of the default one. */
  closeLabel?: string;
  /** Buttons or links below the content. */
  actions?: ReactNode;
  /** Text of the alert. */
  children?: ReactNode;
  /** Called with the new visibility when the alert is dismissed. */
  onVisibleChange?: (visible: boolean) => void;
  /** Called when the dismiss button is clicked. */
  onDismissed?: () => void;
}

/** Message inside the page, with its text in the content. */
export function OhmyuiAlert({
  variant = 'info',
  appearance = 'soft',
  title = '',
  icon = null,
  hideIcon = false,
  dismissible = false,
  visible,
  live = 'auto',
  closeLabel = '',
  actions = null,
  children,
  onVisibleChange,
  onDismissed,
}: OhmyuiAlertProps) {
  const texts = useOhmyuiI18n().messages.alert;
  const [shown, setOwnVisible] = useFieldValue(visible, true);
  if (!shown) return createElement('ohmyui-alert');

  /** Kind of message read by screen readers before the title and the text. */
  let kind = texts.note;
  let variantIcon = <Info />;
  switch (variant) {
    case 'success':
      kind = texts.success;
      variantIcon = <CircleCheck />;
      break;
    case 'warning':
      kind = texts.warning;
      variantIcon = <TriangleExclamationPoint />;
      break;
    case 'error':
      kind = texts.error;
      variantIcon = <CircleX />;
      break;
    case 'info':
      kind = texts.info;
      break;
  }

  /** Live region: `alert` is read at once, `status` when idle. */
  let role: 'alert' | 'status' | undefined;
  if (live === 'auto') {
    role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';
  } else if (live !== 'off') {
    role = live === 'assertive' ? 'alert' : 'status';
  }

  /** Hides the alert and calls `onVisibleChange` and `onDismissed`. */
  function dismiss(): void {
    setOwnVisible(false);
    onVisibleChange?.(false);
    onDismissed?.();
  }

  const classes = classNames({
    'ohmyui-alert': true,
    [`ohmyui-alert--${variant}`]: true,
    [`ohmyui-alert--${appearance}`]: true,
    'ohmyui-alert--dismissible': dismissible,
  });
  return createElement(
    'ohmyui-alert',
    null,
    <div className={classes} role={role}>
      {hideIcon ? null : (
        <CardIcon
          className="ohmyui-alert__icon"
          icon={icon ?? variantIcon}
          variant={variant}
        />
      )}
      <div className="ohmyui-alert__body">
        <span className="ohmyui-alert__kind">{`${kind}: `}</span>
        {title ? <p className="ohmyui-alert__title">{title}</p> : null}
        <div className="ohmyui-alert__message">{children}</div>
        {actions ? (
          <div className="ohmyui-alert__actions">{actions}</div>
        ) : null}
      </div>
      {dismissible ? (
        <button
          className="ohmyui-alert__close"
          type="button"
          aria-label={closeLabel || texts.close}
          onClick={dismiss}
        >
          <X aria-hidden="true" />
        </button>
      ) : null}
    </div>,
  );
}
