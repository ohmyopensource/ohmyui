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
 * @file chat-message.tsx
 * @description ChatMessage (`ohmyui-chat-message`): a message of a conversation
 * in a bubble, incoming or outgoing, grouped with the messages around it, with
 * the name and the avatar of the author, a quoted reply, attachments, the time,
 * the state of delivery, reactions and actions, in eight colors and three
 * sizes. It renders the same HTML as ChatMessageComponent of the Angular
 * library.
 */

'use client';

import {
  createElement,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  Ban,
  Check,
  CheckCheck,
  CircleExclamationPoint,
  Clock,
  type LucideIcon,
} from 'lucide-react';
import {
  attachmentPreview,
  endsChatGroup,
  formatFileSize,
  formatInstant,
  parseTime,
  splitAttachments,
  startsChatGroup,
  type ChatAttachment,
  type ChatAttachmentEntry,
  type ChatMessageDirection,
  type ChatMessageGroupPosition,
  type ChatMessageReply,
  type ChatMessageStatus,
  type RelativeTimeValue,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiAvatar, type OhmyuiAvatarSize } from '../avatar/avatar.js';
import { FileTypeIcon } from '../file-upload/file-type-icon.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useInBrowser } from '../utils/in-browser.js';

export type {
  ChatAttachment as OhmyuiChatAttachment,
  ChatMessageDirection as OhmyuiChatMessageDirection,
  ChatMessageGroupPosition as OhmyuiChatMessageGroupPosition,
  ChatMessageReply as OhmyuiChatMessageReply,
  ChatMessageStatus as OhmyuiChatMessageStatus,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the outgoing bubbles, of the quotes and of the focus. */
export type OhmyuiChatMessageVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the text and of the bubble. */
export type OhmyuiChatMessageSize = 'sm' | 'md' | 'lg';

/** A click on an attachment. */
export interface OhmyuiChatAttachmentEvent {
  /** The attachment. */
  attachment: ChatAttachment;
  /** Index of the attachment in the message. */
  index: number;
  /** The click: `preventDefault()` keeps a link from opening. */
  event: MouseEvent<HTMLElement>;
}

/** Props of ChatMessage. */
export interface OhmyuiChatMessageProps {
  /** Text of the message; its line breaks are kept. */
  text?: string;
  /** Who wrote the message. */
  direction?: ChatMessageDirection;
  /** Name of the author. */
  author?: string;
  /** Address of the picture of the author; the initials without it. */
  avatar?: string;
  /** Whether incoming messages have a column for the avatar. */
  showAvatar?: boolean;
  /** When the message was written: an ISO 8601 text, milliseconds or a Date. */
  time?: RelativeTimeValue | null;
  /** State of delivery, shown on outgoing messages. */
  status?: ChatMessageStatus | null;
  /** Whether the message was edited. */
  edited?: boolean;
  /** Whether the message was deleted: only a note and the time remain. */
  deleted?: boolean;
  /** The message this one replies to. */
  reply?: ChatMessageReply | null;
  /** Files attached to the message. */
  attachments?: readonly ChatAttachment[];
  /** Place of the message among the messages of its author in a row. */
  groupPosition?: ChatMessageGroupPosition;
  /** Whether the message is highlighted, as after a jump to it. */
  highlighted?: boolean;
  /** Color of the outgoing bubbles, of the quotes and of the focus. */
  variant?: OhmyuiChatMessageVariant;
  /** Size of the text and of the bubble. */
  size?: OhmyuiChatMessageSize;
  /** Reactions under the bubble, such as Reactions. */
  reactions?: ReactNode;
  /** Buttons beside the bubble, shown on hover and focus. */
  actions?: ReactNode;
  /** Called when the user asks to send a failed message again. */
  onRetried?: () => void;
  /** Called with the key of the quoted message when the quote is clicked. */
  onReplyClicked?: (id: string | number) => void;
  /** Called when an attachment is clicked. */
  onAttachmentClicked?: (click: OhmyuiChatAttachmentEvent) => void;
  /** Other content of the bubble, after the text. */
  children?: ReactNode;
  /** Element that holds the message. */
  ref?: Ref<HTMLDivElement>;
}

/** Icons of the states of delivery shown next to the time. */
const STATUS_ICONS: Record<Exclude<ChatMessageStatus, 'failed'>, LucideIcon> = {
  sending: Clock,
  sent: Check,
  delivered: CheckCheck,
  read: CheckCheck,
};

/** Size of the avatar for each size of the message. */
const AVATAR_SIZES: Record<OhmyuiChatMessageSize, OhmyuiAvatarSize> = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

/** Icon, name and size of a file attached to a message. */
function FileContent({
  attachment: { name, type = '', size },
}: {
  attachment: ChatAttachment;
}) {
  const { locale } = useOhmyuiI18n();
  return (
    <>
      <span className="ohmyui-chat-message__file-icon" aria-hidden="true">
        <FileTypeIcon type={type} />
      </span>
      <span className="ohmyui-chat-message__file-text">
        <span className="ohmyui-chat-message__file-name">{name}</span>{' '}
        <span className="ohmyui-chat-message__file-size">
          {size === undefined || !Number.isFinite(size)
            ? ''
            : formatFileSize(size, locale)}
        </span>
      </span>
    </>
  );
}

/**
 * A message in a bubble: incoming messages are on the start side with the
 * avatar and the name of the author, outgoing ones on the end side in the
 * gradient of the color. Messages of the same author in a row share the name
 * and the avatar (`groupPosition`) and their bubbles join. The bubble holds the
 * quoted reply, the attachments (previews of the images, then the other files),
 * the text with its line breaks, `children`, and the time with "edited" and the
 * state of delivery, which screen readers read as words. `reactions` go under
 * the bubble and `actions` beside it, shown on hover and focus. The component
 * does not send anything: `onRetried`, `onReplyClicked` and
 * `onAttachmentClicked` tell the application what the user did. A server writes
 * only the instant of the time: its text comes in the browser.
 */
export function OhmyuiChatMessage({
  text = '',
  direction = 'incoming',
  author = '',
  avatar = '',
  showAvatar = true,
  time = null,
  status = null,
  edited = false,
  deleted = false,
  reply = null,
  attachments = [],
  groupPosition = 'single',
  highlighted = false,
  variant = 'primary',
  size = 'md',
  reactions,
  actions,
  onRetried,
  onReplyClicked,
  onAttachmentClicked,
  children,
  ref,
}: OhmyuiChatMessageProps) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.chatMessage;
  const inBrowser = useInBrowser();

  const outgoing = direction === 'outgoing';
  const nameVisible = !outgoing && startsChatGroup(groupPosition) && !!author;
  const hasAvatarColumn = !outgoing && showAvatar;
  const { images, files } = splitAttachments(deleted ? [] : attachments);
  const shownStatus = outgoing && !deleted ? status : null;
  const timestamp = parseTime(time);

  /** The time in the language of the page, or an empty text. */
  const instant = (options: Intl.DateTimeFormatOptions) =>
    inBrowser && timestamp !== null
      ? formatInstant(timestamp, locale, options)
      : '';

  /** The quoted message, a button when it has a key. */
  function renderReply({ author: name, text: words, id }: ChatMessageReply) {
    const quote = (
      <>
        <span className="ohmyui-chat-message__hidden">{texts.inReplyTo}</span>{' '}
        <span className="ohmyui-chat-message__reply-author">{name}</span>{' '}
        <span className="ohmyui-chat-message__reply-text">{words}</span>
      </>
    );
    if (id === undefined) {
      return <div className="ohmyui-chat-message__reply">{quote}</div>;
    }
    return (
      <button
        type="button"
        className="ohmyui-chat-message__reply"
        onClick={() => onReplyClicked?.(id)}
      >
        {quote}
      </button>
    );
  }

  /** An attachment: a link when it has an address, or else a button. */
  function renderAttachment(
    { attachment, index }: ChatAttachmentEntry,
    className: string,
    content: ReactNode,
  ) {
    const handleClick = (event: MouseEvent<HTMLElement>) =>
      onAttachmentClicked?.({ attachment, index, event });
    if (!attachment.url) {
      return (
        <button type="button" className={className} onClick={handleClick}>
          {content}
        </button>
      );
    }
    return (
      <a
        className={className}
        target="_blank"
        rel="noopener"
        href={attachment.url}
        onClick={handleClick}
      >
        {content}{' '}
        <span className="ohmyui-chat-message__hidden">{texts.newTab}</span>
      </a>
    );
  }

  /** Icon of the state of delivery, read as a word. */
  function renderStatus() {
    if (!shownStatus || shownStatus === 'failed') return null;
    const Icon = STATUS_ICONS[shownStatus];
    return (
      <>
        <span
          className={classNames({
            'ohmyui-chat-message__status-icon': true,
            'ohmyui-chat-message__status-icon--read': shownStatus === 'read',
          })}
          aria-hidden="true"
          title={texts[shownStatus]}
        >
          <Icon />
        </span>
        <span className="ohmyui-chat-message__hidden">
          {texts[shownStatus]}
        </span>
      </>
    );
  }

  const classes = classNames({
    'ohmyui-chat-message': true,
    [`ohmyui-chat-message--${direction}`]: true,
    [`ohmyui-chat-message--${groupPosition}`]: true,
    [`ohmyui-chat-message--${variant}`]: true,
    [`ohmyui-chat-message--${size}`]: true,
    'ohmyui-chat-message--with-avatar': hasAvatarColumn,
    'ohmyui-chat-message--deleted': deleted,
    'ohmyui-chat-message--highlighted': highlighted,
  });
  // The stylesheet hides the parts without content, which stay in the page.
  return createElement(
    'ohmyui-chat-message',
    null,
    <div ref={ref} className={classes}>
      {hasAvatarColumn ? (
        <span className="ohmyui-chat-message__avatar" aria-hidden="true">
          {endsChatGroup(groupPosition) ? (
            <OhmyuiAvatar
              src={avatar}
              name={author}
              size={AVATAR_SIZES[size]}
            />
          ) : null}
        </span>
      ) : null}
      <span
        className={classNames({
          'ohmyui-chat-message__author': true,
          'ohmyui-chat-message__author--hidden': !nameVisible,
        })}
      >
        {outgoing ? texts.you : author}
      </span>{' '}
      <div className="ohmyui-chat-message__row">
        <div className="ohmyui-chat-message__bubble">
          {reply && !deleted ? renderReply(reply) : null}
          <div className="ohmyui-chat-message__images">
            {images.map((entry) => (
              <div key={entry.index} className="ohmyui-chat-message__image">
                {renderAttachment(
                  entry,
                  'ohmyui-chat-message__media',
                  <img
                    src={attachmentPreview(entry.attachment)}
                    alt={entry.attachment.alt || entry.attachment.name}
                  />,
                )}
              </div>
            ))}
          </div>
          <div className="ohmyui-chat-message__files">
            {files.map((entry) => (
              <div key={entry.index} className="ohmyui-chat-message__file-item">
                {renderAttachment(
                  entry,
                  'ohmyui-chat-message__file',
                  <FileContent attachment={entry.attachment} />,
                )}
              </div>
            ))}
          </div>
          <div className="ohmyui-chat-message__footer">
            <div className="ohmyui-chat-message__text">
              {deleted ? (
                <span className="ohmyui-chat-message__deleted">
                  <span
                    className="ohmyui-chat-message__deleted-icon"
                    aria-hidden="true"
                  >
                    <Ban />
                  </span>
                  <span>{texts.deleted}</span>
                </span>
              ) : (
                <>
                  <span className="ohmyui-chat-message__words">{text}</span>
                  {children}
                </>
              )}
            </div>{' '}
            <span className="ohmyui-chat-message__meta">
              <span className="ohmyui-chat-message__edited">
                {edited && !deleted ? texts.edited : ''}
              </span>{' '}
              <time
                className="ohmyui-chat-message__time"
                dateTime={
                  timestamp === null
                    ? undefined
                    : new Date(timestamp).toISOString()
                }
                title={
                  instant({ dateStyle: 'full', timeStyle: 'short' }) ||
                  undefined
                }
              >
                {instant({ timeStyle: 'short' })}
              </time>{' '}
              <span className="ohmyui-chat-message__status">
                {renderStatus()}
              </span>
            </span>
          </div>
        </div>
        <div className="ohmyui-chat-message__actions">{actions}</div>
      </div>
      <div className="ohmyui-chat-message__failure">
        {shownStatus === 'failed' ? (
          <>
            <span
              className="ohmyui-chat-message__failure-icon"
              aria-hidden="true"
            >
              <CircleExclamationPoint />
            </span>
            <span>{texts.failed}</span>{' '}
            <button
              type="button"
              className="ohmyui-chat-message__retry"
              onClick={() => onRetried?.()}
            >
              {texts.retry}
            </button>
          </>
        ) : null}
      </div>
      <div className="ohmyui-chat-message__reactions">{reactions}</div>
    </div>,
  );
}
