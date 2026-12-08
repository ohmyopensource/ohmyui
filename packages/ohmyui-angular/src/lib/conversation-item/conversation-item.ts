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
 * @file conversation-item.ts
 * @description ConversationItemComponent (`ohmyui-conversation-item`): a
 * conversation in a list of chats, as a link or a button, with the avatar
 * and its presence, the name, the time of the last message, a preview of
 * it or who is writing, the count of the unread messages and the muted
 * state, in eight colors and three sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideBellOff,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { AvatarComponent } from '../avatar/avatar';
import type { AvatarDotStatus, AvatarSize } from '../avatar/avatar';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '../i18n/messages';
import {
  DAY_MS,
  formatDay,
  formatInstant,
  parseTime,
} from '../relative-time/relative-format';
import type { RelativeTimeValue } from '../relative-time/relative-format';
import { splitHref, type RouterTarget } from '../router/split-href';

/** Color of the count, of the conversation open and of the focus. */
export type ConversationItemVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the row. */
export type ConversationItemSize = 'sm' | 'md' | 'lg';

/** Size of the avatar for each size of the row. */
const AVATAR_SIZES: Record<ConversationItemSize, AvatarSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
};

/** Days of the date of the device, as a number, for "yesterday". */
function dayNumber(time: number): number {
  const date = new Date(time);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

/**
 * A conversation in a list of chats: the avatar with its presence, the name
 * and, on the other side, the time of the last message (the hour today,
 * "Yesterday", the weekday in the last week, then the date); under them a
 * line with the last message, introduced by its author or "You", or who is
 * writing, the muted icon and the count of the unread messages, which makes
 * the name bold. With `href` the row is a router link, or with `external`
 * a plain link; without it a button that emits `clicked`. The open
 * conversation is `active` (`aria-current`). Screen readers read the row as
 * one text: the name, the presence, the time, the message and the count.
 * Put the rows in a list.
 */
@Component({
  selector: 'ohmyui-conversation-item',
  standalone: true,
  imports: [
    NgClass,
    NgTemplateOutlet,
    RouterLink,
    LucideDynamicIcon,
    AvatarComponent,
  ],
  templateUrl: './conversation-item.html',
  styleUrl: './conversation-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class ConversationItemComponent {
  private readonly i18n = inject(OhmyuiI18n);
  private routerTarget: RouterTarget | null = null;
  private routerHref = '';

  /** Name of the person or of the group. */
  @Input() name = '';
  /** Address of the picture; the initials of the name without it. */
  @Input() avatar = '';
  /** Presence of the person, shown on the avatar. */
  @Input() presence: AvatarDotStatus = 'none';
  /** Text of the last message. */
  @Input() preview = '';
  /** Author of the last message, written before it in a group. */
  @Input() previewAuthor = '';
  /** Whether the current user wrote the last message: "You" before it. */
  @Input() outgoing = false;
  /** When the last message was written. */
  @Input() time: RelativeTimeValue | null = null;
  /** Number of the unread messages. */
  @Input() unread = 0;
  /** Whether the conversation is muted. */
  @Input() muted = false;
  /** Whether someone is writing: shown in place of the last message. */
  @Input() typing = false;
  /** Whether the conversation is the open one. */
  @Input() active = false;
  /** Destination: a router path, or an address with `external`. */
  @Input() href = '';
  /** Whether `href` is an address outside the router. */
  @Input() external = false;
  /** Color of the count, of the open conversation and of the focus. */
  @Input() variant: ConversationItemVariant = 'primary';
  /** Size of the row. */
  @Input() size: ConversationItemSize = 'md';

  /** Emitted when the row is clicked. */
  @Output() clicked = new EventEmitter<MouseEvent>();

  /** Icon of a muted conversation. */
  readonly mutedIcon: LucideIconData = LucideBellOff.icon;

  /** Texts of the component in the current language. */
  get texts(): OhmyuiMessages['conversationItem'] {
    return this.i18n.messages().conversationItem;
  }

  /** Size of the avatar. */
  get avatarSize(): AvatarSize {
    return AVATAR_SIZES[this.size];
  }

  /** Presence read by screen readers, or an empty text. */
  get presenceText(): string {
    if (this.presence === 'none') return '';
    return this.i18n.messages().avatar[this.presence];
  }

  /** Author written before the last message, or an empty text. */
  get authorText(): string {
    return this.outgoing ? this.texts.you : this.previewAuthor;
  }

  /** Text of the second line. */
  get line(): string {
    if (this.typing) return this.texts.typing;
    return this.preview || this.texts.empty;
  }

  /** The time in milliseconds, or null. */
  get timestamp(): number | null {
    return parseTime(this.time);
  }

  /** The time in ISO 8601, for the `datetime` attribute. */
  get iso(): string | null {
    const time = this.timestamp;
    return time === null ? null : new Date(time).toISOString();
  }

  /** The time of the last message, shorter as it gets older. */
  get timeText(): string {
    const time = this.timestamp;
    if (time === null) return '';
    const locale = this.i18n.locale();
    const now = Date.now();
    const days = dayNumber(now) - dayNumber(time);
    if (days <= 0) return formatInstant(time, locale, { timeStyle: 'short' });
    if (days === 1) return this.texts.yesterday;
    if (days < 7) return formatInstant(time, locale, { weekday: 'short' });
    return formatDay(time, now, locale);
  }

  /** The full date and time, shown on hover. */
  get fullTime(): string | null {
    const time = this.timestamp;
    if (time === null) return null;
    return formatInstant(time, this.i18n.locale(), {
      dateStyle: 'full',
      timeStyle: 'short',
    });
  }

  /** Number of the unread messages, as shown. */
  get count(): number {
    return Math.max(Math.floor(this.unread), 0);
  }

  /** Count shown on the badge. */
  get countText(): string {
    return this.count > 99 ? '99+' : String(this.count);
  }

  /** Count read by screen readers. */
  get unreadText(): string {
    if (this.count === 0) return '';
    if (this.count === 1) return this.texts.unreadOne;
    return interpolate(this.texts.unreadMany, { count: this.count });
  }

  /** Path, query params and fragment of the router link. */
  get target(): RouterTarget {
    if (!this.routerTarget || this.routerHref !== this.href) {
      this.routerHref = this.href;
      this.routerTarget = splitHref(this.href);
    }
    return this.routerTarget;
  }

  /** CSS classes of the row. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-conversation-item--${this.variant}`]: true,
      [`ohmyui-conversation-item--${this.size}`]: true,
      'ohmyui-conversation-item--active': this.active,
      'ohmyui-conversation-item--unread': this.count > 0,
      'ohmyui-conversation-item--muted': this.muted,
      'ohmyui-conversation-item--typing': this.typing,
    };
  }
}
