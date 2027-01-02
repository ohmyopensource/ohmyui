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
 * @file card.tsx
 * @description Card (`ohmyui-card`): a surface for grouped content, static,
 * clickable, or a link to a path of the application or an external URL, in
 * nine color variants with padding, shadow, radius, border and accent bar
 * options. A link that opens a new tab says so to screen readers. It renders
 * the same HTML as CardComponent of the Angular library.
 */

'use client';

import {
  createElement,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { buttonKeyDown, buttonKeyUp } from '../utils/button-keys.js';
import { classNames } from '../utils/class-names.js';

/** Color variant of a card. */
export type OhmyuiCardVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Inner padding of a card. */
export type OhmyuiCardPadding = 'none' | 'sm' | 'md' | 'lg';
/** Elevation of a card. */
export type OhmyuiCardShadow = 'none' | 'sm' | 'md' | 'lg';
/** Corner radius of a card. */
export type OhmyuiCardRadius = 'sm' | 'md' | 'lg';
/** Element rendered by a card: a container, an internal or external link. */
export type OhmyuiCardMode = 'default' | 'link-internal' | 'link-external';

/** Props of Card. */
export interface OhmyuiCardProps {
  /** Color variant: background, border and accent bar. */
  variant?: OhmyuiCardVariant;
  /** Inner padding. */
  padding?: OhmyuiCardPadding;
  /** Elevation. */
  shadow?: OhmyuiCardShadow;
  /** Corner radius. */
  radius?: OhmyuiCardRadius;
  /** Whether the card fills the height of its container. */
  stretchHeight?: boolean;
  /** Whether the card has a border. */
  bordered?: boolean;
  /** Whether the card has a bar in the accent color on its leading edge. */
  accentBar?: boolean;
  /** Element rendered: a container, an internal or an external link. */
  mode?: OhmyuiCardMode;
  /**
   * Whether the card acts as a button and calls `onClicked`, when `mode` is
   * `default`. Its accessible name is the text of its content.
   */
  clickable?: boolean;
  /** Whether the card rises on hover even when it is not interactive. */
  hoverable?: boolean;
  /**
   * Destination of the link: the path of the application, with an optional
   * query string and fragment, when `mode` is `link-internal`, or the URL
   * when `mode` is `link-external`. Internal links open with the router of
   * OhmyuiRouterProvider when there is one.
   */
  href?: string;
  /** Browsing context of an external link. */
  target?: '_self' | '_blank';
  /**
   * Accessible label of a clickable card or a link whose content has no text.
   * It takes the place of the content for screen readers: when the content
   * has text, the label must contain it.
   */
  ariaLabel?: string;
  /** Called on click and on Enter or Space when the card is clickable. */
  onClicked?: (event: MouseEvent<HTMLElement>) => void;
  /** Content of the card. */
  children?: ReactNode;
  /** Card element inside the host element. */
  ref?: Ref<HTMLElement>;
}

/**
 * Surface for grouped content: a container, an internal link or an external
 * link with the same look.
 */
export function OhmyuiCard({
  variant = 'default',
  padding = 'md',
  shadow = 'md',
  radius = 'md',
  stretchHeight = false,
  bordered = true,
  accentBar = false,
  mode = 'default',
  clickable = false,
  hoverable = false,
  href = '',
  target = '_self',
  ariaLabel = '',
  onClicked,
  children,
  ref,
}: OhmyuiCardProps) {
  const router = useOhmyuiRouter();
  const texts = useOhmyuiI18n().messages.card;

  /** Whether the card is clickable or a link. */
  const isInteractive = clickable || mode !== 'default';
  const classes = classNames({
    'ohmyui-card': true,
    [`ohmyui-card--${variant}`]: true,
    [`ohmyui-card--pad-${padding}`]: true,
    [`ohmyui-card--shadow-${shadow}`]: true,
    [`ohmyui-card--radius-${radius}`]: true,
    'ohmyui-card--bordered': bordered,
    'ohmyui-card--accent-bar': accentBar,
    'ohmyui-card--clickable': isInteractive,
    'ohmyui-card--hoverable': hoverable || isInteractive,
    'ohmyui-card--stretch': stretchHeight,
  });

  /** Opens an internal link with the router on a plain click, if there is one. */
  function handleLinkClick(event: MouseEvent<HTMLElement>): void {
    if (router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(href);
    }
  }

  let card: ReactNode;
  if (mode === 'link-internal') {
    card = (
      <a
        ref={ref as Ref<HTMLAnchorElement> | undefined}
        href={href}
        className={classes}
        aria-label={ariaLabel || undefined}
        onClick={handleLinkClick}
      >
        {children}
      </a>
    );
  } else if (mode === 'link-external') {
    card = (
      <a
        ref={ref as Ref<HTMLAnchorElement> | undefined}
        href={href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        className={classes}
        aria-label={ariaLabel || undefined}
      >
        {children}
        {target === '_blank' && (
          <span className="ohmyui-card__hint">{texts.newTab}</span>
        )}
      </a>
    );
  } else if (clickable) {
    card = (
      <div
        ref={ref as Ref<HTMLDivElement> | undefined}
        className={classes}
        role="button"
        tabIndex={0}
        aria-label={ariaLabel || undefined}
        onClick={onClicked}
        onKeyDown={buttonKeyDown}
        onKeyUp={buttonKeyUp}
      >
        {children}
      </div>
    );
  } else {
    card = (
      <div ref={ref as Ref<HTMLDivElement> | undefined} className={classes}>
        {children}
      </div>
    );
  }
  return createElement('ohmyui-card', null, card);
}
