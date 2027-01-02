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
 * @file email.tsx
 * @description Email (`ohmyui-email`): a mailto link with an optional
 * envelope icon and prefilled subject and body, in four color variants and
 * three sizes. It renders the same HTML as EmailComponent of the Angular
 * library.
 */

'use client';

import { createElement, type Ref } from 'react';
import { Mail } from 'lucide-react';
import { interpolate, mailtoUrl } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Color variant of an email link. */
export type OhmyuiEmailVariant = 'primary' | 'secondary' | 'neutral' | 'ghost';
/** Size of an email link. */
export type OhmyuiEmailSize = 'sm' | 'md' | 'lg';

/** Props of Email. */
export interface OhmyuiEmailProps {
  /** Email address of the link, also shown when `label` is empty. */
  email: string;
  /** Text shown instead of the address. */
  label?: string;
  /** Subject prefilled in the email. */
  subject?: string;
  /** Body prefilled in the email. */
  body?: string;
  /** Color variant. */
  variant?: OhmyuiEmailVariant;
  /** Size of the text and the icon. */
  size?: OhmyuiEmailSize;
  /** Whether the envelope icon is shown. */
  showIcon?: boolean;
  /** Whether the text is underlined on hover. */
  underline?: boolean;
  /** Link element inside the host element. */
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * Mailto link. Its accessible label always contains the full address; with a
 * custom label, it starts with that label.
 */
export function OhmyuiEmail({
  email,
  label = '',
  subject = '',
  body = '',
  variant = 'primary',
  size = 'md',
  showIcon = true,
  underline = true,
  ref,
}: OhmyuiEmailProps) {
  const texts = useOhmyuiI18n().messages.email;

  /** Visible text: the label, or the address. */
  const displayLabel = label || email;
  /**
   * Accessible label with the full address, in the current language, after
   * the custom label when it is set.
   */
  const accessibleLabel = label
    ? interpolate(texts.sendLabeled, { label, email })
    : interpolate(texts.send, { email });

  const classes = classNames({
    'ohmyui-email-link': true,
    [`ohmyui-email-link--${variant}`]: true,
    [`ohmyui-email-link--${size}`]: true,
    'ohmyui-email-link--underline': underline,
  });

  return createElement(
    'ohmyui-email',
    null,
    <a
      ref={ref}
      href={mailtoUrl(email, { subject, body })}
      className={classes}
      aria-label={accessibleLabel}
    >
      {showIcon && (
        <span className="ohmyui-email-link__icon" aria-hidden="true">
          <Mail />
        </span>
      )}
      <span className="ohmyui-email-link__text">{displayLabel}</span>
    </a>,
  );
}
