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
 * @file conversation-item.tsx
 * @description ConversationItem (`ohmyui-conversation-item`): a conversation in
 * a list of chats, as a link or a button, with the avatar and its presence, the
 * name, the time of the last message, a preview of it or who is writing, the
 * count of the unread messages and the muted state, in eight colors and three
 * sizes. It renders the same HTML as ConversationItemComponent of the Angular
 * library.
 */

'use client';

import { createElement, type MouseEvent, type Ref } from 'react';
import { BellOff } from 'lucide-react';
import {
  conversationTime,
  formatInstant,
  messageCount,
  parseTime,
  unreadText,
  type RelativeTimeValue,
} from '@ohmyopensource/ohmyui-core-js';
import {
  OhmyuiAvatar,
  type OhmyuiAvatarDotStatus,
  type OhmyuiAvatarSize,
} from '../avatar/avatar.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { classNames } from '../utils/class-names.js';
import { useInBrowser } from '../utils/in-browser.js';

/** Color of the count, of the conversation open and of the focus. */
export type OhmyuiConversationItemVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the row. */
export type OhmyuiConversationItemSize = 'sm' | 'md' | 'lg';

/** Props of ConversationItem. */
export interface OhmyuiConversationItemProps {
  /** Name of the person or of the group. */
  name?: string;
  /** Address of the picture; the initials of the name without it. */
  avatar?: string;
  /** Presence of the person, shown on the avatar. */
  presence?: OhmyuiAvatarDotStatus;
  /** Text of the last message. */
  preview?: string;
  /** Author of the last message, written before it in a group. */
  previewAuthor?: string;
  /** Whether the current user wrote the last message: "You" before it. */
  outgoing?: boolean;
  /** When the last message was written. */
  time?: RelativeTimeValue | null;
  /** Number of the unread messages. */
  unread?: number;
  /** Whether the conversation is muted. */
  muted?: boolean;
  /** Whether someone is writing: shown in place of the last message. */
  typing?: boolean;
  /** Whether the conversation is the open one. */
  active?: boolean;
  /**
   * Destination: a path of the application, which opens with the router of
   * OhmyuiRouterProvider when there is one, or an address with `external`.
   */
  href?: string;
  /** Whether `href` is an address outside the application. */
  external?: boolean;
  /** Color of the count, of the open conversation and of the focus. */
  variant?: OhmyuiConversationItemVariant;
  /** Size of the row. */
  size?: OhmyuiConversationItemSize;
  /** Called when the row is clicked. */
  onClicked?: (event: MouseEvent<HTMLElement>) => void;
  /** Native button, or link with `href`. */
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

/** Size of the avatar for each size of the row. */
const AVATAR_SIZES: Record<OhmyuiConversationItemSize, OhmyuiAvatarSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
};

/**
 * A conversation in a list of chats: the avatar with its presence, the name
 * and, on the other side, the time of the last message (the hour today,
 * "Yesterday", the weekday in the last week, then the date); under them a line
 * with the last message, introduced by its author or "You", or who is writing,
 * the muted icon and the count of the unread messages, which makes the name
 * bold. With `href` the row is a link; without it a button that calls
 * `onClicked`. The open conversation is `active` (`aria-current`). Screen
 * readers read the row as one text: the name, the presence, the time, the
 * message and the count. Put the rows in a list. A server writes only the
 * instant of the time: its text comes in the browser.
 */
export function OhmyuiConversationItem({
  name = '',
  avatar = '',
  presence = 'none',
  preview = '',
  previewAuthor = '',
  outgoing = false,
  time = null,
  unread = 0,
  muted = false,
  typing = false,
  active = false,
  href = '',
  external = false,
  variant = 'primary',
  size = 'md',
  onClicked,
  ref,
}: OhmyuiConversationItemProps) {
  const router = useOhmyuiRouter();
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.conversationItem;
  const inBrowser = useInBrowser();

  const timestamp = parseTime(time);
  const shownTime = inBrowser ? timestamp : null;
  const count = Math.max(Math.floor(unread), 0);
  const author = outgoing ? texts.you : previewAuthor;

  /** Calls `onClicked`, then opens a path with the router, if there is one. */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    onClicked?.(event);
    if (href && !external && router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(href);
    }
  }

  const content = (
    <>
      <span className="ohmyui-conversation-item__avatar" aria-hidden="true">
        <OhmyuiAvatar
          src={avatar}
          name={name}
          size={AVATAR_SIZES[size]}
          dotStatus={presence}
        />
      </span>
      <span className="ohmyui-conversation-item__body">
        <span className="ohmyui-conversation-item__top">
          <span className="ohmyui-conversation-item__name">{name}</span>{' '}
          <span className="ohmyui-conversation-item__hidden">
            {presence === 'none' ? '' : messages.avatar[presence]}
          </span>{' '}
          <time
            className="ohmyui-conversation-item__time"
            dateTime={
              timestamp === null ? undefined : new Date(timestamp).toISOString()
            }
            title={
              shownTime === null
                ? undefined
                : formatInstant(shownTime, locale, {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })
            }
          >
            {shownTime === null
              ? ''
              : conversationTime(shownTime, Date.now(), texts, locale)}
          </time>
        </span>{' '}
        <span className="ohmyui-conversation-item__bottom">
          <span className="ohmyui-conversation-item__line">
            <span className="ohmyui-conversation-item__author">
              {typing || !author ? '' : `${author}:`}
            </span>{' '}
            <span className="ohmyui-conversation-item__text">
              {typing ? texts.typing : preview || texts.empty}
            </span>
          </span>{' '}
          <span className="ohmyui-conversation-item__muted" aria-hidden="true">
            {muted ? <BellOff /> : null}
          </span>
          <span className="ohmyui-conversation-item__hidden">
            {muted ? texts.muted : ''}
          </span>{' '}
          <span className="ohmyui-conversation-item__count" aria-hidden="true">
            {count > 0 ? messageCount(count) : ''}
          </span>{' '}
          <span className="ohmyui-conversation-item__hidden">
            {unreadText(count, texts)}
          </span>
        </span>
      </span>
    </>
  );
  const classes = classNames({
    'ohmyui-conversation-item': true,
    [`ohmyui-conversation-item--${variant}`]: true,
    [`ohmyui-conversation-item--${size}`]: true,
    'ohmyui-conversation-item--active': active,
    'ohmyui-conversation-item--unread': count > 0,
    'ohmyui-conversation-item--muted': muted,
    'ohmyui-conversation-item--typing': typing,
  });

  return createElement(
    'ohmyui-conversation-item',
    null,
    href ? (
      <a
        ref={ref as Ref<HTMLAnchorElement> | undefined}
        className={classes}
        href={href}
        aria-current={active ? 'page' : undefined}
        onClick={handleClick}
      >
        {content}
      </a>
    ) : (
      <button
        ref={ref as Ref<HTMLButtonElement> | undefined}
        type="button"
        className={classes}
        aria-current={active || undefined}
        onClick={handleClick}
      >
        {content}
      </button>
    ),
  );
}
