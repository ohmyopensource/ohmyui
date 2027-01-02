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
 * @file skeleton-stat.tsx
 * @description SkeletonStat (`ohmyui-skeleton-stat`): a loading placeholder in
 * the shape of a statistic card, with an icon tile, a large value line and a
 * label line. It renders the same HTML as SkeletonStatComponent of the Angular
 * library.
 */

'use client';

import { createElement } from 'react';
import { OhmyuiCard, type OhmyuiCardProps } from '../card/card.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiSkeleton } from './skeleton.js';

/** Props of SkeletonStat: the ones of Card for its look, and the message. */
export interface OhmyuiSkeletonStatProps extends Pick<
  OhmyuiCardProps,
  'padding' | 'shadow' | 'bordered' | 'ref'
> {
  /** Loading message for screen readers, in place of the default one. */
  ariaLabel?: string;
}

/** Loading placeholder in the shape of a statistic card. */
export function OhmyuiSkeletonStat({
  ariaLabel = '',
  ...card
}: OhmyuiSkeletonStatProps) {
  const texts = useOhmyuiI18n().messages.skeleton;
  return createElement(
    'ohmyui-skeleton-stat',
    null,
    <OhmyuiCard {...card}>
      <div className="ohmyui-skeleton-stat" role="status">
        <span className="ohmyui-skeleton-stat__label">
          {ariaLabel || texts.label}
        </span>
        <OhmyuiSkeleton
          variant="rect"
          width="var(--ohmyui-skeleton-stat-icon-box)"
          height="var(--ohmyui-skeleton-stat-icon-box)"
          rounded="md"
          ariaHidden
        />
        <OhmyuiSkeleton
          variant="text"
          width="50%"
          height="var(--ohmyui-skeleton-stat-value-height)"
          ariaHidden
        />
        <OhmyuiSkeleton variant="text" size="sm" width="65%" ariaHidden />
      </div>
    </OhmyuiCard>,
  );
}
