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
 * @file card-icon.tsx
 * @description CardIcon (`ohmyui-card-icon`): the tile with a decorative icon
 * in the colors of a variant, shared by the card variants. Not part of the
 * public API.
 */

import { createElement, type ReactNode } from 'react';
import type { OhmyuiCardVariant } from './card.js';

/** Props of CardIcon. */
interface CardIconProps {
  /** Icon shown in the tile. */
  icon: ReactNode;
  /** Variant of the card: `default` uses the primary colors. */
  variant: OhmyuiCardVariant;
  /** CSS class of the host element, for the layout of the card. */
  className?: string;
}

/** Tile with a decorative icon in the colors of a card variant. */
export function CardIcon({ icon, variant, className }: CardIconProps) {
  const tone = variant === 'default' ? 'primary' : variant;
  return createElement(
    'ohmyui-card-icon',
    className ? { className } : null,
    <span
      className={`ohmyui-card-icon ohmyui-card-icon--${tone}`}
      aria-hidden="true"
    >
      {icon}
    </span>,
  );
}
