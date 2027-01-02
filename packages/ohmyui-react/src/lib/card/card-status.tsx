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
 * @file card-status.tsx
 * @description CardStatus (`ohmyui-card-status`): a card for a state or an
 * outcome (success, warning, error, information or neutral), with an accent
 * bar, an icon tile, a title, a description and more content. It renders the
 * same HTML as CardStatusComponent of the Angular library.
 */

import { createElement, type ReactNode } from 'react';
import {
  CircleCheck,
  CircleX,
  Info,
  TriangleExclamationPoint,
} from 'lucide-react';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';
import { CardIcon } from './card-icon.js';

/** State shown by a status card. */
export type OhmyuiCardStatusVariant =
  'success' | 'warning' | 'error' | 'info' | 'neutral';

/** Props of CardStatus: the ones of Card that apply to it, and the texts. */
export interface OhmyuiCardStatusProps extends Pick<
  OhmyuiCardProps,
  | 'padding'
  | 'shadow'
  | 'bordered'
  | 'stretchHeight'
  | 'hoverable'
  | 'clickable'
  | 'ariaLabel'
  | 'onClicked'
  | 'children'
  | 'ref'
> {
  /** State: the colors of the card, of the accent bar and of the icon. */
  variant?: OhmyuiCardStatusVariant;
  /** Icon of the tile, such as `<Bell />`. Without it, the one of the state. */
  icon?: ReactNode;
  /** Title of the card. */
  title?: string;
  /** Text below the title. */
  description?: string;
}

/** Icons shown when no icon is set, one for each state. */
const DEFAULT_ICONS: Record<OhmyuiCardStatusVariant, ReactNode> = {
  success: <CircleCheck />,
  warning: <TriangleExclamationPoint />,
  error: <CircleX />,
  info: <Info />,
  neutral: <Info />,
};

/** Card for a state or an outcome, with an accent bar and an icon tile. */
export function OhmyuiCardStatus({
  variant = 'success',
  icon = null,
  title = '',
  description = '',
  children,
  ...card
}: OhmyuiCardStatusProps) {
  return createElement(
    'ohmyui-card-status',
    null,
    <OhmyuiCard {...card} variant={variant} accentBar>
      <div className="ohmyui-card-status">
        <CardIcon
          className="ohmyui-card-status__icon"
          icon={icon ?? DEFAULT_ICONS[variant]}
          variant={variant}
        />
        <div className="ohmyui-card-status__content">
          {title ? (
            <span className="ohmyui-card-status__title">{title}</span>
          ) : null}
          {description ? (
            <span className="ohmyui-card-status__description">
              {description}
            </span>
          ) : null}
          {children}
        </div>
      </div>
    </OhmyuiCard>,
  );
}
