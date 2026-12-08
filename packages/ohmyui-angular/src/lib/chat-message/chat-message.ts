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
 * @file chat-message.ts
 * @description ChatMessageComponent (`ohmyui-chat-message`): a message of a
 * conversation in a bubble, incoming or outgoing, grouped with the messages
 * around it, with the name and the avatar of the author, a quoted reply,
 * attachments, the time, the state of delivery, reactions and actions, in
 * eight colors and three sizes.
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
import {
  LucideBan,
  LucideCheck,
  LucideCheckCheck,
  LucideCircleExclamationPoint,
  LucideClock,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { AvatarComponent } from '../avatar/avatar';
import type { AvatarSize } from '../avatar/avatar';
import { fileTypeIcon, formatFileSize } from '../file-upload/files';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '../i18n/messages';
import type { LucideIconClass } from '../icon/lucide-icon-class';
import { formatInstant, parseTime } from '../relative-time/relative-format';
import type { RelativeTimeValue } from '../relative-time/relative-format';

/** Who wrote the message: someone else, or the current user. */
export type ChatMessageDirection = 'incoming' | 'outgoing';

/**
 * Place of the message among the messages of the same author in a row:
 * alone, first, in the middle or last.
 */
export type ChatMessageGroupPosition = 'single' | 'first' | 'middle' | 'last';

/** State of delivery of an outgoing message. */
export type ChatMessageStatus =
  'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/** Color of the outgoing bubbles, of the quotes and of the focus. */
export type ChatMessageVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the text and of the bubble. */
export type ChatMessageSize = 'sm' | 'md' | 'lg';

/** The message quoted by a reply. */
export interface ChatMessageReply {
  /** Author of the quoted message. */
  author: string;
  /** Text of the quoted message. */
  text: string;
  /** Key of the quoted message: with it the quote emits `replyClicked`. */
  id?: string | number;
}

/** A file attached to a message. */
export interface ChatAttachment {
  /** Name of the file. */
  name: string;
  /** Address of the file: with it the attachment is a link. */
  url?: string;
  /** MIME type of the file; images show a preview. */
  type?: string;
  /** Size of the file, in bytes. */
  size?: number;
  /** Address of a small preview of an image. */
  thumbnail?: string;
  /** Text of an image for screen readers; the name without it. */
  alt?: string;
}

/** A click on an attachment. */
export interface ChatAttachmentEvent {
  /** The attachment. */
  attachment: ChatAttachment;
  /** Index of the attachment in the message. */
  index: number;
  /** The click: `preventDefault()` keeps a link from opening. */
  event: MouseEvent;
}

/** Icons of the states of delivery, as classes (see `LucideIconClass`). */
const STATUS_ICONS: Record<ChatMessageStatus, LucideIconClass> = {
  sending: LucideClock,
  sent: LucideCheck,
  delivered: LucideCheckCheck,
  read: LucideCheckCheck,
  failed: LucideCircleExclamationPoint,
};

/** Size of the avatar for each size of the message. */
const AVATAR_SIZES: Record<ChatMessageSize, AvatarSize> = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

/**
 * A message in a bubble: incoming messages are on the start side with the
 * avatar and the name of the author, outgoing ones on the end side in the
 * gradient of the color. Messages of the same author in a row share the
 * name and the avatar (`groupPosition`) and their bubbles join. The bubble
 * holds the quoted reply, the attachments (previews of the images, then
 * the other files), the text with its line breaks, any projected content,
 * and the time with "edited" and the state of delivery, which screen
 * readers read as words. Reactions (`ohmyui-reactions`) go under the
 * bubble and actions (`[ohmyuiChatMessageActions]`) beside it, shown on
 * hover and focus. The component does not send anything: `retried`,
 * `replyClicked` and `attachmentClicked` tell the page what the user did.
 */
@Component({
  selector: 'ohmyui-chat-message',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, LucideDynamicIcon, AvatarComponent],
  templateUrl: './chat-message.html',
  styleUrl: './chat-message.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatMessageComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Text of the message; its line breaks are kept. */
  @Input() text = '';
  /** Who wrote the message. */
  @Input() direction: ChatMessageDirection = 'incoming';
  /** Name of the author. */
  @Input() author = '';
  /** Address of the picture of the author; the initials without it. */
  @Input() avatar = '';
  /** Whether incoming messages have a column for the avatar. */
  @Input() showAvatar = true;
  /** When the message was written: an ISO 8601 text, milliseconds or a Date. */
  @Input() time: RelativeTimeValue | null = null;
  /** State of delivery, shown on outgoing messages. */
  @Input() status: ChatMessageStatus | null = null;
  /** Whether the message was edited. */
  @Input() edited = false;
  /** Whether the message was deleted: only a note and the time remain. */
  @Input() deleted = false;
  /** The message this one replies to. */
  @Input() reply: ChatMessageReply | null = null;
  /** Files attached to the message. */
  @Input() attachments: readonly ChatAttachment[] = [];
  /** Place of the message among the messages of its author in a row. */
  @Input() groupPosition: ChatMessageGroupPosition = 'single';
  /** Whether the message is highlighted, as after a jump to it. */
  @Input() highlighted = false;
  /** Color of the outgoing bubbles, of the quotes and of the focus. */
  @Input() variant: ChatMessageVariant = 'primary';
  /** Size of the text and of the bubble. */
  @Input() size: ChatMessageSize = 'md';

  /** Emitted when the user asks to send a failed message again. */
  @Output() retried = new EventEmitter<void>();
  /** Emitted with the key of the quoted message when the quote is clicked. */
  @Output() replyClicked = new EventEmitter<string | number>();
  /** Emitted when an attachment is clicked. */
  @Output() attachmentClicked = new EventEmitter<ChatAttachmentEvent>();

  /** Icon of a deleted message. */
  readonly deletedIcon: LucideIconData = LucideBan.icon;
  /** Icon of a failed message. */
  readonly failedIcon: LucideIconData = LucideCircleExclamationPoint.icon;

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['chatMessage'] {
    return this.i18n.messages().chatMessage;
  }

  /** Whether the current user wrote the message. */
  get outgoing(): boolean {
    return this.direction === 'outgoing';
  }

  /** Name of the author read by screen readers: "You" when outgoing. */
  get authorText(): string {
    return this.outgoing ? this.messages.you : this.author;
  }

  /** Whether the name is shown above the bubble. */
  get nameVisible(): boolean {
    const starts =
      this.groupPosition === 'single' || this.groupPosition === 'first';
    return !this.outgoing && starts && !!this.author;
  }

  /** Whether the message has a column for the avatar. */
  get hasAvatarColumn(): boolean {
    return !this.outgoing && this.showAvatar;
  }

  /** Whether the avatar is drawn: on the last message of a group. */
  get avatarVisible(): boolean {
    const ends =
      this.groupPosition === 'single' || this.groupPosition === 'last';
    return this.hasAvatarColumn && ends;
  }

  /** Size of the avatar. */
  get avatarSize(): AvatarSize {
    return AVATAR_SIZES[this.size];
  }

  /** "edited" when the message was edited, or an empty text. */
  get editedText(): string {
    return this.edited && !this.deleted ? this.messages.edited : '';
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

  /** The time of the day, in the language of the page. */
  get timeText(): string {
    const time = this.timestamp;
    if (time === null) return '';
    return formatInstant(time, this.i18n.locale(), { timeStyle: 'short' });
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

  /** State of delivery shown, only on outgoing messages. */
  get shownStatus(): ChatMessageStatus | null {
    return this.outgoing && !this.deleted ? this.status : null;
  }

  /** Icon of the state of delivery. */
  get statusIcon(): LucideIconData | null {
    const status = this.shownStatus;
    return status ? STATUS_ICONS[status].icon : null;
  }

  /** Words of the state of delivery. */
  get statusText(): string {
    const status = this.shownStatus;
    return status ? this.messages[status] : '';
  }

  /** Attachments that are images with a preview. */
  get images(): { attachment: ChatAttachment; index: number }[] {
    return this.indexed().filter(({ attachment }) => this.isImage(attachment));
  }

  /** Attachments shown as files. */
  get files(): { attachment: ChatAttachment; index: number }[] {
    return this.indexed().filter(({ attachment }) => !this.isImage(attachment));
  }

  /** CSS classes of the message. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-chat-message--${this.direction}`]: true,
      [`ohmyui-chat-message--${this.groupPosition}`]: true,
      [`ohmyui-chat-message--${this.variant}`]: true,
      [`ohmyui-chat-message--${this.size}`]: true,
      'ohmyui-chat-message--with-avatar': this.hasAvatarColumn,
      'ohmyui-chat-message--deleted': this.deleted,
      'ohmyui-chat-message--highlighted': this.highlighted,
    };
  }

  /** Address of the preview of an image. */
  previewOf(attachment: ChatAttachment): string {
    return attachment.thumbnail || attachment.url || '';
  }

  /** Icon of a file. */
  fileIcon(attachment: ChatAttachment): LucideIconData {
    return fileTypeIcon(attachment.type ?? '');
  }

  /** Size of a file in the language of the page, or an empty text. */
  fileSize(attachment: ChatAttachment): string {
    const size = attachment.size;
    if (size === undefined || !Number.isFinite(size)) return '';
    return formatFileSize(size, this.i18n.locale());
  }

  /** Emits a click on an attachment. */
  openAttachment(index: number, event: MouseEvent): void {
    const attachment = this.attachments[index];
    if (attachment) this.attachmentClicked.emit({ attachment, index, event });
  }

  /** Emits a click on the quote. */
  openReply(): void {
    const id = this.reply?.id;
    if (id !== undefined) this.replyClicked.emit(id);
  }

  /** Attachments with their index. */
  private indexed(): { attachment: ChatAttachment; index: number }[] {
    if (this.deleted) return [];
    return this.attachments.map((attachment, index) => ({
      attachment,
      index,
    }));
  }

  /** Whether an attachment is an image with a preview. */
  private isImage(attachment: ChatAttachment): boolean {
    const image =
      !!attachment.thumbnail ||
      (attachment.type ?? '').toLowerCase().startsWith('image/');
    return image && !!this.previewOf(attachment);
  }
}
