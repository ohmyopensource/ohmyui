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
 * @file skeleton-list-item.tsx
 * @description SkeletonListItem (`ohmyui-skeleton-list-item`): a loading
 * placeholder in the shape of a row of a list, with an avatar circle, a title
 * line and a shorter subtitle line. It renders the same HTML as
 * SkeletonListItemComponent of the Angular library.
 */

'use client';

import { createElement, type Ref } from 'react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiSkeleton } from './skeleton.js';

/** Size of the avatar circle of a list item placeholder. */
export type OhmyuiSkeletonListItemAvatarSize = 'sm' | 'md' | 'lg';

/** Props of SkeletonListItem. */
export interface OhmyuiSkeletonListItemProps {
  /** Size of the avatar circle. */
  avatarSize?: OhmyuiSkeletonListItemAvatarSize;
  /** Loading message for screen readers, in place of the default one. */
  ariaLabel?: string;
  /** Row inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/** Loading placeholder in the shape of a row of a list with an avatar. */
export function OhmyuiSkeletonListItem({
  avatarSize = 'md',
  ariaLabel = '',
  ref,
}: OhmyuiSkeletonListItemProps) {
  const texts = useOhmyuiI18n().messages.skeleton;
  return createElement(
    'ohmyui-skeleton-list-item',
    null,
    <div ref={ref} className="ohmyui-skeleton-list-item" role="status">
      <span className="ohmyui-skeleton-list-item__label">
        {ariaLabel || texts.label}
      </span>
      <OhmyuiSkeleton variant="circle" size={avatarSize} ariaHidden />
      <div className="ohmyui-skeleton-list-item__text">
        <OhmyuiSkeleton variant="text" width="45%" ariaHidden />
        <OhmyuiSkeleton variant="text" size="sm" width="70%" ariaHidden />
      </div>
    </div>,
  );
}
