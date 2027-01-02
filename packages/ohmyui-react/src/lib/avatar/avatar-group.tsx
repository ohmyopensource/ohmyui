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
 * @file avatar-group.tsx
 * @description AvatarGroup (`ohmyui-avatar-group`): a row of overlapping
 * avatars with a ring of the surface color, which shows up to `max` avatars
 * and a "+N" counter for the others. It renders the same HTML as
 * AvatarGroupComponent of the Angular library.
 */

'use client';

import { createElement } from 'react';
import { interpolate } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import {
  OhmyuiAvatar,
  type OhmyuiAvatarShape,
  type OhmyuiAvatarSize,
  type OhmyuiAvatarVariant,
} from './avatar.js';

/** An avatar of the group. */
export interface OhmyuiAvatarGroupItem {
  /** Full name, which gives the initials and the accessible name. */
  name?: string;
  /** Address of the picture. */
  src?: string;
  /** Text alternative of the picture, in place of the name. */
  alt?: string;
  /** Color of the initials and of the icon. */
  variant?: OhmyuiAvatarVariant;
}

/** Props of AvatarGroup. */
export interface OhmyuiAvatarGroupProps {
  /** Avatars of the group, in order. */
  avatars?: OhmyuiAvatarGroupItem[];
  /** Number of avatars shown; the others are counted in "+N". */
  max?: number;
  /** Size of the avatars and of the counter. */
  size?: OhmyuiAvatarSize;
  /** Shape of the avatars and of the counter. */
  shape?: OhmyuiAvatarShape;
  /** Name of the list for screen readers, such as "Team members". */
  ariaLabel?: string;
}

/**
 * Group of avatars, such as the members of a team or the people working on a
 * document. Screen readers read it as a list of avatars, with the number of
 * the hidden ones as its last item.
 */
export function OhmyuiAvatarGroup({
  avatars = [],
  max = 4,
  size = 'md',
  shape = 'circle',
  ariaLabel = '',
}: OhmyuiAvatarGroupProps) {
  const texts = useOhmyuiI18n().messages.avatarGroup;
  const shown = avatars.slice(0, Math.max(0, max));
  const hiddenCount = avatars.length - shown.length;
  return createElement(
    'ohmyui-avatar-group',
    null,
    <div
      className={`ohmyui-avatar-group ohmyui-avatar-group--${size} ohmyui-avatar-group--${shape}`}
      role="list"
      aria-label={ariaLabel || undefined}
    >
      {shown.map((avatar, index) => (
        <span key={index} className="ohmyui-avatar-group__item" role="listitem">
          <OhmyuiAvatar
            name={avatar.name}
            src={avatar.src}
            alt={avatar.alt}
            variant={avatar.variant}
            size={size}
            shape={shape}
          />
        </span>
      ))}
      {hiddenCount > 0 ? (
        <span className="ohmyui-avatar-group__item" role="listitem">
          <span className="ohmyui-avatar-group__more">
            <span aria-hidden="true">{`+${hiddenCount}`}</span>
            <span className="ohmyui-avatar-group__label">
              {interpolate(texts.more, { count: hiddenCount })}
            </span>
          </span>
        </span>
      ) : null}
    </div>,
  );
}
