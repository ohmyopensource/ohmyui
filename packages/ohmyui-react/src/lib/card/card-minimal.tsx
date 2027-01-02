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
 * @file card-minimal.tsx
 * @description CardMinimal (`ohmyui-card-minimal`): a compact card with an
 * icon tile next to a title, a subtitle and more content, for dense layouts.
 * It renders the same HTML as CardMinimalComponent of the Angular library.
 */

import { createElement, type ReactNode } from 'react';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';
import { CardIcon } from './card-icon.js';

/**
 * Props of CardMinimal: the ones of Card, without `radius` and `accentBar`,
 * and the texts.
 */
export interface OhmyuiCardMinimalProps extends Omit<
  OhmyuiCardProps,
  'radius' | 'accentBar'
> {
  /** Icon shown in the tile before the text, such as `<Mail />`. */
  icon?: ReactNode;
  /** Title of the card. */
  title?: string;
  /** Text below the title. */
  subtitle?: string;
}

/** Compact card with an icon tile next to a title and a subtitle. */
export function OhmyuiCardMinimal({
  icon = null,
  title = '',
  subtitle = '',
  variant = 'default',
  children,
  ...card
}: OhmyuiCardMinimalProps) {
  return createElement(
    'ohmyui-card-minimal',
    null,
    <OhmyuiCard {...card} variant={variant}>
      <div className="ohmyui-card-minimal">
        {icon ? <CardIcon icon={icon} variant={variant} /> : null}
        <div className="ohmyui-card-minimal__text">
          {title ? (
            <span className="ohmyui-card-minimal__title">{title}</span>
          ) : null}
          {subtitle ? (
            <span className="ohmyui-card-minimal__subtitle">{subtitle}</span>
          ) : null}
          {children}
        </div>
      </div>
    </OhmyuiCard>,
  );
}
