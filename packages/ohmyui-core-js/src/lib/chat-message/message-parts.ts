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
 * @file message-parts.ts
 * @description Parts of a message of a conversation: its place in the group of
 * its author, the message it replies to and its attachments, split between the
 * images with a preview and the other files. It also writes the number of
 * messages in a badge.
 */

/** Who wrote the message: someone else, or the current user. */
export type ChatMessageDirection = 'incoming' | 'outgoing';

/**
 * Place of the message among the messages of the same author in a row: alone,
 * first, in the middle or last.
 */
export type ChatMessageGroupPosition = 'single' | 'first' | 'middle' | 'last';

/** State of delivery of an outgoing message. */
export type ChatMessageStatus =
  'sending' | 'sent' | 'delivered' | 'read' | 'failed';

/** The message quoted by a reply. */
export interface ChatMessageReply {
  /** Author of the quoted message. */
  author: string;
  /** Text of the quoted message. */
  text: string;
  /** Key of the quoted message: with it the quote is a button. */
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

/** An attachment with its place in the message. */
export interface ChatAttachmentEntry {
  /** The attachment. */
  attachment: ChatAttachment;
  /** Index of the attachment in the message. */
  index: number;
}

/**
 * Whether a message starts a group, where the name of the author is shown.
 *
 * @param position Place of the message in its group.
 */
export function startsChatGroup(position: ChatMessageGroupPosition): boolean {
  return position === 'single' || position === 'first';
}

/**
 * Whether a message ends a group, where the avatar of the author is shown.
 *
 * @param position Place of the message in its group.
 */
export function endsChatGroup(position: ChatMessageGroupPosition): boolean {
  return position === 'single' || position === 'last';
}

/**
 * Address of the preview of an image, or an empty text.
 *
 * @param attachment The image.
 */
export function attachmentPreview({ thumbnail, url }: ChatAttachment): string {
  return thumbnail || url || '';
}

/** Whether an attachment is an image with a preview. */
function isImage(attachment: ChatAttachment): boolean {
  const type = attachment.type?.toLowerCase() ?? '';
  const image = !!attachment.thumbnail || type.startsWith('image/');
  return image && !!attachmentPreview(attachment);
}

/**
 * Splits the attachments of a message between the images with a preview and the
 * other files.
 *
 * @param attachments The attachments, in order.
 */
export function splitAttachments(attachments: readonly ChatAttachment[]): {
  images: ChatAttachmentEntry[];
  files: ChatAttachmentEntry[];
} {
  const images: ChatAttachmentEntry[] = [];
  const files: ChatAttachmentEntry[] = [];
  attachments.forEach((attachment, index) => {
    (isImage(attachment) ? images : files).push({ attachment, index });
  });
  return { images, files };
}

/**
 * Number of messages in a badge: "99+" when there are more.
 *
 * @param count Number of messages.
 */
export function messageCount(count: number): string {
  return count > 99 ? '99+' : String(count);
}
