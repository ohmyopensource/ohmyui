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
 * @file composer-message.ts
 * @description Message being written in a composer: its attachments, the count
 * of its characters near the limit, whether it can be sent, the keys that send
 * it or cancel the reply, and the files that it takes from the picker, a paste
 * or a drop.
 */

import { acceptsFile } from '../file-upload/file-check.js';
import type { OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';

/** A file attached to the message being written. */
export interface ChatComposerAttachment {
  /** Key of the attachment. */
  id?: string | number;
  /** Name of the file. */
  name: string;
  /** Size of the file, in bytes. */
  size?: number;
  /** MIME type of the file. */
  type?: string;
  /** Address of a preview of an image. */
  thumbnail?: string;
  /** State of the upload, given by the page. */
  status?: 'uploading' | 'done' | 'error';
  /** Progress of the upload, from 0 to 100. */
  progress?: number;
  /** Message of a failed upload. */
  error?: string;
}

/** A message sent by the user. */
export interface ChatComposerMessage {
  /** Text of the message, without spaces and empty lines at its ends. */
  text: string;
  /** Files attached to the message. */
  attachments: readonly ChatComposerAttachment[];
}

/** An attachment removed by the user. */
export interface ChatComposerRemoval {
  /** The attachment. */
  attachment: ChatComposerAttachment;
  /** Its index. */
  index: number;
}

/** Characters of a message against its limit. */
export interface ComposerCount {
  /** Whether the count shows: near the limit and past it. */
  visible: boolean;
  /** Characters left, negative past the limit. */
  remaining: number;
  /** Whether the message is longer than the limit. */
  tooLong: boolean;
}

/** Share of the limit after which the count of characters shows. */
const COUNT_FROM = 0.8;

/**
 * Counts the characters of a message against its limit.
 *
 * @param value Text of the message.
 * @param maxLength Most characters of a message, or null for no limit.
 */
export function composerCount(
  value: string,
  maxLength: number | null,
): ComposerCount {
  if (maxLength === null) {
    return { visible: false, remaining: 0, tooLong: false };
  }
  // By code points, so that an emoji is not two characters.
  const length = Array.from(value).length;
  return {
    visible: maxLength > 0 && length >= maxLength * COUNT_FROM,
    remaining: maxLength - length,
    tooLong: length > maxLength,
  };
}

/**
 * Words of the count of characters, read by screen readers; empty while the
 * count does not show.
 *
 * @param count The count.
 * @param texts Texts of the current language.
 */
export function composerCountText(
  { visible, remaining, tooLong }: ComposerCount,
  texts: OhmyuiMessages['chatComposer'],
): string {
  if (!visible) return '';
  const count = Math.abs(remaining);
  if (count === 1) {
    return tooLong ? texts.charactersOverOne : texts.charactersLeftOne;
  }
  return interpolate(tooLong ? texts.charactersOver : texts.charactersLeft, {
    count,
  });
}

/**
 * Whether a message can be sent: it has a text or a file, it is not longer than
 * the limit and no file is still uploading.
 *
 * @param value Text of the message.
 * @param attachments Files attached to the message.
 * @param maxLength Most characters of a message, or null for no limit.
 */
export function canSendMessage(
  value: string,
  attachments: readonly ChatComposerAttachment[],
  maxLength: number | null,
): boolean {
  const content = value.trim() !== '' || attachments.length > 0;
  const uploading = attachments.some(({ status }) => status === 'uploading');
  return content && !uploading && !composerCount(value, maxLength).tooLong;
}

/**
 * What a key does in the field of a message: Enter sends, or Ctrl+Enter and
 * Cmd+Enter only without `sendOnEnter`, and Escape cancels the reply or the
 * edit. The keys of a writing system that composes characters do nothing.
 *
 * @param event Key event.
 * @param sendOnEnter Whether Enter alone sends.
 * @param cancellable Whether there is a reply or an edit to cancel.
 */
export function composerKey(
  event: KeyboardEvent,
  sendOnEnter: boolean,
  cancellable: boolean,
): 'send' | 'cancel' | null {
  // Safari ends the composition before the key: its code is 229.
  if (event.isComposing || event.keyCode === 229) return null;
  if (event.key === 'Escape') return cancellable ? 'cancel' : null;
  if (event.key !== 'Enter') return null;
  if (event.ctrlKey || event.metaKey) return 'send';
  return sendOnEnter && !event.shiftKey && !event.altKey ? 'send' : null;
}

/**
 * Files that a message takes from the chosen ones.
 *
 * @param files The files.
 * @param accept Files accepted, as the `accept` attribute.
 * @param multiple Whether more files can be added at once.
 */
export function composerFiles(
  files: readonly File[],
  accept: string,
  multiple: boolean,
): File[] {
  const accepted = files.filter((file) => acceptsFile(file, accept));
  return multiple ? accepted : accepted.slice(0, 1);
}

/**
 * Files of a paste. The cells of a spreadsheet and the text of a word processor
 * come with a picture of themselves: they are pasted as text.
 *
 * @param data What is pasted.
 */
export function pastedFiles(data: DataTransfer | null): File[] {
  const types = Array.from(data?.types ?? []);
  if (types.includes('text/plain') && types.includes('text/html')) return [];
  return Array.from(data?.files ?? []);
}

/**
 * Whether a drag carries files, and not text or a link.
 *
 * @param data What is dragged.
 */
export function carriesFiles(data: DataTransfer | null): boolean {
  return Array.from(data?.types ?? []).includes('Files');
}
