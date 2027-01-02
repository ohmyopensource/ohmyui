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
 * @file badge.tsx
 * @description Badge (`ohmyui-badge`): a short label, a counter or a status
 * dot, with an optional icon and remove button, in eleven variants, four
 * sizes and three shapes. It renders the same HTML as BadgeComponent of the
 * Angular library.
 */

'use client';

import {
  createElement,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { X } from 'lucide-react';
import { interpolate } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Color variant of a badge. */
export type OhmyuiBadgeVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'ghost'
  | 'outline'
  | 'flat'
  | 'neutral';
/** Size of a badge. */
export type OhmyuiBadgeSize = 'xs' | 'sm' | 'md' | 'lg';
/** Shape of a badge. */
export type OhmyuiBadgeShape = 'pill' | 'rounded' | 'square';
/** Side of the text where the icon sits. */
export type OhmyuiBadgeIconPosition = 'left' | 'right';

/** Props of Badge. */
export interface OhmyuiBadgeProps {
  /** Text of the badge. */
  label?: string;
  /** Counter shown instead of the label when greater than 0. */
  count?: number;
  /** Highest counter shown: a higher one is shown as `maxCount+`. */
  maxCount?: number;
  /** Color variant. */
  variant?: OhmyuiBadgeVariant;
  /** Size of the badge. */
  size?: OhmyuiBadgeSize;
  /** Shape of the badge. */
  shape?: OhmyuiBadgeShape;
  /** Icon shown next to the label: a lucide-react icon, such as `<Star />`. */
  icon?: ReactNode;
  /** Side of the label where the icon sits. */
  iconPosition?: OhmyuiBadgeIconPosition;
  /**
   * Whether the badge shows a status dot. Without a label and a counter the
   * badge is only the dot: set `ariaLabel` too.
   */
  dot?: boolean;
  /** Whether the badge has a button that removes it. */
  removable?: boolean;
  /**
   * Accessible label. When set, the badge is an image named by it, or a
   * status when it is removable.
   */
  ariaLabel?: string;
  /** Called when the remove button is clicked. */
  onRemoved?: () => void;
  /** Element of the badge inside the host element. */
  ref?: Ref<HTMLSpanElement>;
}

/** Short label, counter or status dot. */
export function OhmyuiBadge({
  label = '',
  count = 0,
  maxCount = 99,
  variant = 'primary',
  size = 'md',
  shape = 'pill',
  icon,
  iconPosition = 'left',
  dot = false,
  removable = false,
  ariaLabel = '',
  onRemoved,
  ref,
}: OhmyuiBadgeProps) {
  const texts = useOhmyuiI18n().messages.badge;

  const isCountMode = count > 0;
  const isDotOnly = dot && !label && !isCountMode;
  const hasIcon = Boolean(icon);
  const showsIcon = hasIcon && !isCountMode;
  const displayCount = count > maxCount ? `${maxCount}+` : `${count}`;
  const removeLabel = label
    ? interpolate(texts.remove, { label })
    : texts.removeUnlabeled;

  /**
   * Role of the badge: a status when removable, so that its removal is
   * announced, an image named by `ariaLabel` when set, otherwise none.
   */
  let role: 'status' | 'img' | undefined;
  if (removable) role = 'status';
  else if (ariaLabel) role = 'img';

  const classes = classNames({
    'ohmyui-badge': true,
    [`ohmyui-badge--${variant}`]: true,
    [`ohmyui-badge--${size}`]: true,
    [`ohmyui-badge--${shape}`]: true,
    'ohmyui-badge--dot-only': isDotOnly,
    'ohmyui-badge--count': isCountMode && !dot,
    'ohmyui-badge--removable': removable,
    'ohmyui-badge--icon-right': hasIcon && iconPosition === 'right',
  });

  /** Calls `onRemoved`, without passing the click to the elements around. */
  function handleRemove(event: MouseEvent<HTMLButtonElement>): void {
    event.stopPropagation();
    onRemoved?.();
  }

  return createElement(
    'ohmyui-badge',
    null,
    <span
      ref={ref}
      className={classes}
      role={role}
      aria-label={role ? ariaLabel || label || undefined : undefined}
    >
      {dot && <span className="ohmyui-badge__dot" aria-hidden="true" />}
      {showsIcon && iconPosition === 'left' && (
        <span
          className="ohmyui-badge__icon ohmyui-badge__icon--left"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      {isCountMode && (
        <span className="ohmyui-badge__count">{displayCount}</span>
      )}
      {!isDotOnly && !isCountMode && (
        <span className="ohmyui-badge__label">{label}</span>
      )}
      {showsIcon && iconPosition === 'right' && (
        <span
          className="ohmyui-badge__icon ohmyui-badge__icon--right"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      {removable && (
        <button
          className="ohmyui-badge__remove"
          type="button"
          aria-label={removeLabel}
          onClick={handleRemove}
        >
          <X />
        </button>
      )}
    </span>,
  );
}
