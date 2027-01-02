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
 * @file card-nav.tsx
 * @description CardNav (`ohmyui-card-nav`): a navigation card with an icon
 * tile, a title, a subtitle and an arrow that moves on hover. It is always
 * interactive: a button, an internal link or an external link. It renders the
 * same HTML as CardNavComponent of the Angular library.
 */

import { createElement, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';
import { CardIcon } from './card-icon.js';

/** Props of CardNav: the ones of Card that apply to it, and the texts. */
export interface OhmyuiCardNavProps extends Pick<
  OhmyuiCardProps,
  | 'variant'
  | 'padding'
  | 'shadow'
  | 'bordered'
  | 'stretchHeight'
  | 'mode'
  | 'href'
  | 'target'
  | 'ariaLabel'
  | 'onClicked'
  | 'ref'
> {
  /** Title of the card. */
  title?: string;
  /** Text below the title. */
  subtitle?: string;
  /** Icon shown in the tile before the text, such as `<Settings />`. */
  icon?: ReactNode;
}

/**
 * Navigation card with an icon tile, a title, a subtitle and an arrow: a
 * button that calls `onClicked`, or a link when `mode` is a link.
 */
export function OhmyuiCardNav({
  title = '',
  subtitle = '',
  icon = null,
  variant = 'default',
  mode = 'default',
  ...card
}: OhmyuiCardNavProps) {
  return createElement(
    'ohmyui-card-nav',
    null,
    <OhmyuiCard
      {...card}
      variant={variant}
      mode={mode}
      clickable={mode === 'default'}
      hoverable
    >
      <div className="ohmyui-card-nav">
        <div className="ohmyui-card-nav__main">
          {icon ? <CardIcon icon={icon} variant={variant} /> : null}
          <div className="ohmyui-card-nav__text">
            <span className="ohmyui-card-nav__title">{title}</span>
            {subtitle ? (
              <span className="ohmyui-card-nav__subtitle">{subtitle}</span>
            ) : null}
          </div>
        </div>
        <span className="ohmyui-card-nav__arrow" aria-hidden="true">
          <ArrowRight />
        </span>
      </div>
    </OhmyuiCard>,
  );
}
