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
 * @file link.tsx
 * @description Link (`ohmyui-link`): an inline link, internal or external,
 * in four color variants and three sizes, with an optional trailing icon for
 * external links. It renders the same HTML as LinkComponent of the Angular
 * library.
 */

'use client';

import { createElement, type MouseEvent, type Ref } from 'react';
import { Link as LinkIcon } from 'lucide-react';
import { interpolate } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { classNames } from '../utils/class-names.js';

/**
 * Kind of link: a link to a path of the application (`internal`) or to
 * another site (`external`).
 */
export type OhmyuiLinkMode = 'internal' | 'external';
/** Color variant of a link. */
export type OhmyuiLinkVariant = 'primary' | 'secondary' | 'neutral' | 'ghost';
/** Size of a link. */
export type OhmyuiLinkSize = 'sm' | 'md' | 'lg';

/** Props of Link. */
export interface OhmyuiLinkProps {
  /**
   * Destination of the link: the path of the application, with an optional
   * query string and fragment, when `mode` is `internal`, or the URL when
   * `mode` is `external`. Internal links open with the router of
   * OhmyuiRouterProvider when there is one.
   */
  href: string;
  /** Text of the link. */
  label?: string;
  /** Kind of link. */
  mode?: OhmyuiLinkMode;
  /** Browsing context of an external link. */
  target?: '_self' | '_blank';
  /** Color variant. */
  variant?: OhmyuiLinkVariant;
  /** Size of the text and the icon. */
  size?: OhmyuiLinkSize;
  /**
   * Whether an external link shows the trailing icon. Internal links never
   * show it.
   */
  showExternalIcon?: boolean;
  /** Link element inside the host element. */
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * Inline link, on its own or inside body text.
 *
 * Internal links open with the router of OhmyuiRouterProvider, or load the
 * page as plain links do when there is no provider.
 */
export function OhmyuiLink({
  href,
  label = '',
  mode = 'internal',
  target = '_blank',
  variant = 'primary',
  size = 'md',
  showExternalIcon = true,
  ref,
}: OhmyuiLinkProps) {
  const router = useOhmyuiRouter();
  const texts = useOhmyuiI18n().messages.link;

  const classes = classNames({
    'ohmyui-inline-link': true,
    [`ohmyui-inline-link--${variant}`]: true,
    [`ohmyui-inline-link--${size}`]: true,
  });
  const text = <span className="ohmyui-inline-link__text">{label}</span>;

  /** Opens an internal link with the router on a plain click, if there is one. */
  function handleClick(event: MouseEvent<HTMLAnchorElement>): void {
    if (router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(href);
    }
  }

  if (mode === 'internal') {
    return createElement(
      'ohmyui-link',
      null,
      <a ref={ref} href={href} className={classes} onClick={handleClick}>
        {text}
      </a>,
    );
  }

  /**
   * Accessible label of an external link that opens a new tab: the label
   * followed by a note about the new tab, in the current language.
   */
  const accessibleLabel =
    target === '_blank'
      ? interpolate(texts.opensInNewTab, { label })
      : undefined;
  return createElement(
    'ohmyui-link',
    null,
    <a
      ref={ref}
      href={href}
      target={target}
      rel={target === '_blank' ? 'noopener noreferrer' : undefined}
      className={classes}
      aria-label={accessibleLabel}
    >
      {text}
      {showExternalIcon && (
        <span className="ohmyui-inline-link__icon" aria-hidden="true">
          <LinkIcon />
        </span>
      )}
    </a>,
  );
}
