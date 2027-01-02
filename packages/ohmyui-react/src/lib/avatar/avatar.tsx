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
 * @file avatar.tsx
 * @description Avatar (`ohmyui-avatar`): an image of a person or an entity,
 * with the initials of the name or a user icon when there is no image, in six
 * sizes, three shapes and eight colors, with an optional ring, a presence dot
 * and a button mode. It renders the same HTML as AvatarComponent of the
 * Angular library.
 */

'use client';

import {
  createElement,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { UserRound } from 'lucide-react';
import { initialsOf, interpolate } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { buttonKeyDown, buttonKeyUp } from '../utils/button-keys.js';
import { classNames } from '../utils/class-names.js';
import { useMissedImageEvents } from '../utils/image-events.js';

/** Size of an avatar. */
export type OhmyuiAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
/** Shape of an avatar. */
export type OhmyuiAvatarShape = 'circle' | 'rounded' | 'square';
/** Color of the initials and icon fallback, and of the ring. */
export type OhmyuiAvatarVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Presence shown by the dot. */
export type OhmyuiAvatarDotStatus =
  'online' | 'offline' | 'busy' | 'away' | 'none';
/** Thickness of the ring. */
export type OhmyuiAvatarRingSize = 'sm' | 'md' | 'lg';

/** Props of Avatar. */
export interface OhmyuiAvatarProps {
  /** URL of the image. */
  src?: string;
  /** Text alternative of the image. `ariaLabel` wins when both are set. */
  alt?: string;
  /** Name of the person or entity: the source of the initials and the label. */
  name?: string;
  /** Size. */
  size?: OhmyuiAvatarSize;
  /** Shape. */
  shape?: OhmyuiAvatarShape;
  /** Color of the initials and icon fallback, and of the ring. */
  variant?: OhmyuiAvatarVariant;
  /** Whether the avatar has a ring around it. */
  showRing?: boolean;
  /** Thickness of the ring. */
  ringSize?: OhmyuiAvatarRingSize;
  /** CSS color of the ring, in place of the color of the variant. */
  ringColor?: string;
  /** Whether a gap in the color of the surface separates the ring. */
  ringGap?: boolean;
  /** Presence shown by the dot and added to the accessible label. */
  dotStatus?: OhmyuiAvatarDotStatus;
  /** Whether the avatar acts as a button and calls `onClicked`. */
  clickable?: boolean;
  /** Accessible label, in place of `alt` and `name`. */
  ariaLabel?: string;
  /**
   * Whether screen readers skip the avatar, because the text next to it says
   * the same. A clickable avatar is never hidden.
   */
  ariaHidden?: boolean;
  /** Called on click and on Enter or Space when the avatar is clickable. */
  onClicked?: (event: MouseEvent<HTMLElement>) => void;
  /** Avatar element inside the host element. */
  ref?: Ref<HTMLSpanElement>;
}

/**
 * Image of a person or an entity, with the initials or a user icon when there
 * is no image or it fails to load.
 */
export function OhmyuiAvatar({
  src = '',
  alt = '',
  name = '',
  size = 'md',
  shape = 'circle',
  variant = 'primary',
  showRing = false,
  ringSize = 'md',
  ringColor = '',
  ringGap = true,
  dotStatus = 'none',
  clickable = false,
  ariaLabel = '',
  ariaHidden = false,
  onClicked,
  ref,
}: OhmyuiAvatarProps) {
  const texts = useOhmyuiI18n().messages.avatar;
  const image = useRef<HTMLImageElement>(null);
  useMissedImageEvents(image);
  const [imageError, setImageError] = useState(false);

  // Try a new image again after an error.
  const [lastSrc, setLastSrc] = useState(src);
  if (src !== lastSrc) {
    setLastSrc(src);
    setImageError(false);
  }

  const initials = initialsOf(name);
  let content: ReactNode;
  if (src && !imageError) {
    content = (
      <img
        ref={image}
        className="ohmyui-avatar__img"
        src={src}
        alt=""
        draggable={false}
        onError={() => setImageError(true)}
      />
    );
  } else if (initials) {
    content = (
      <span className="ohmyui-avatar__initials" data-initials={initials} />
    );
  } else {
    content = (
      <span className="ohmyui-avatar__icon">
        <UserRound />
      </span>
    );
  }

  // Accessible label: the label, followed by the presence when shown.
  let accessibleLabel = ariaLabel || alt || name || texts.label;
  if (dotStatus !== 'none') {
    accessibleLabel = interpolate(texts.labelWithStatus, {
      label: accessibleLabel,
      status: texts[dotStatus],
    });
  }

  const classes = classNames({
    'ohmyui-avatar': true,
    [`ohmyui-avatar--${size}`]: true,
    [`ohmyui-avatar--${shape}`]: true,
    [`ohmyui-avatar--${variant}`]: true,
    [`ohmyui-avatar--ring-${ringSize}`]: showRing,
    'ohmyui-avatar--ring-gap': showRing && ringGap,
    'ohmyui-avatar--clickable': clickable,
  });
  const style = ringColor
    ? ({ '--ohmyui-avatar-ring-color': ringColor } as CSSProperties)
    : undefined;

  const face = (
    <span className="ohmyui-avatar__face">
      {content}
      {dotStatus !== 'none' && (
        <span
          className={`ohmyui-avatar__dot ohmyui-avatar__dot--${dotStatus}`}
        />
      )}
    </span>
  );

  return createElement(
    'ohmyui-avatar',
    ariaHidden && !clickable ? { 'aria-hidden': 'true' } : null,
    clickable ? (
      <span
        ref={ref}
        className={classes}
        style={style}
        role="button"
        tabIndex={0}
        aria-label={accessibleLabel}
        onClick={onClicked}
        onKeyDown={buttonKeyDown}
        onKeyUp={buttonKeyUp}
      >
        {face}
      </span>
    ) : (
      <span
        ref={ref}
        className={classes}
        style={style}
        role="img"
        aria-label={accessibleLabel}
      >
        {face}
      </span>
    ),
  );
}
