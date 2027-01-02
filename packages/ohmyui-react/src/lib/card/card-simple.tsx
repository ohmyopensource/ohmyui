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
 * @file card-simple.tsx
 * @description CardSimple (`ohmyui-card-simple`): a card with an icon tile, a
 * title, a body text and more content, stacked vertically. It renders the
 * same HTML as CardSimpleComponent of the Angular library.
 */

import { createElement, type ReactNode } from 'react';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';
import { CardIcon } from './card-icon.js';

/** Props of CardSimple: the ones of Card, without `radius`, and the texts. */
export interface OhmyuiCardSimpleProps extends Omit<OhmyuiCardProps, 'radius'> {
  /** Icon shown in the tile above the title, such as `<Bell />`. */
  icon?: ReactNode;
  /** Title of the card. */
  title?: string;
  /** Text below the title. */
  body?: string;
}

/** Card with an icon tile, a title, a body text and more content. */
export function OhmyuiCardSimple({
  icon = null,
  title = '',
  body = '',
  variant = 'default',
  children,
  ...card
}: OhmyuiCardSimpleProps) {
  return createElement(
    'ohmyui-card-simple',
    null,
    <OhmyuiCard {...card} variant={variant}>
      <div className="ohmyui-card-simple">
        {icon ? <CardIcon icon={icon} variant={variant} /> : null}
        {title ? <h3 className="ohmyui-card-simple__title">{title}</h3> : null}
        {body ? <p className="ohmyui-card-simple__body">{body}</p> : null}
        {children}
      </div>
    </OhmyuiCard>,
  );
}
