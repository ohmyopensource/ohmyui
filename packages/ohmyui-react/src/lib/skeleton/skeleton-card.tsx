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
 * @file skeleton-card.tsx
 * @description SkeletonCard (`ohmyui-skeleton-card`): a loading placeholder in
 * the shape of a simple card, with an icon tile, a title line and two lines of
 * text. It renders the same HTML as SkeletonCardComponent of the Angular
 * library.
 */

'use client';

import { createElement } from 'react';
import { OhmyuiCard, type OhmyuiCardProps } from '../card/card.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiSkeleton } from './skeleton.js';

/** Props of SkeletonCard: the ones of Card for its look, and the content. */
export interface OhmyuiSkeletonCardProps extends Pick<
  OhmyuiCardProps,
  'padding' | 'shadow' | 'bordered' | 'ref'
> {
  /** Whether the placeholder has an icon tile above the lines. */
  withIcon?: boolean;
  /** Loading message for screen readers, in place of the default one. */
  ariaLabel?: string;
}

/** Loading placeholder in the shape of a simple card. */
export function OhmyuiSkeletonCard({
  withIcon = true,
  ariaLabel = '',
  ...card
}: OhmyuiSkeletonCardProps) {
  const texts = useOhmyuiI18n().messages.skeleton;
  return createElement(
    'ohmyui-skeleton-card',
    null,
    <OhmyuiCard {...card}>
      <div className="ohmyui-skeleton-card" role="status">
        <span className="ohmyui-skeleton-card__label">
          {ariaLabel || texts.label}
        </span>
        {withIcon ? (
          <OhmyuiSkeleton
            variant="rect"
            width="var(--ohmyui-skeleton-card-icon-box)"
            height="var(--ohmyui-skeleton-card-icon-box)"
            rounded="md"
            ariaHidden
          />
        ) : null}
        <OhmyuiSkeleton variant="text" size="lg" width="60%" ariaHidden />
        <OhmyuiSkeleton variant="text" count={2} ariaHidden />
      </div>
    </OhmyuiCard>,
  );
}
