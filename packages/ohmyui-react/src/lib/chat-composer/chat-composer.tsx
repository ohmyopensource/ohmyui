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
 * @file chat-composer.tsx
 * @description ChatComposer (`ohmyui-chat-composer`): the field where a message
 * is written, which grows with the text, sends with Enter, takes files from a
 * button, a paste or a drop, shows the reply or the edit in progress and counts
 * the characters near the limit, in eight colors and three sizes. It renders
 * the same HTML as ChatComposerComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  CircleExclamationPoint,
  Paperclip,
  Pencil,
  Reply,
  SendHorizontal,
  X,
} from 'lucide-react';
import {
  TypingWatch,
  canSendMessage,
  carriesFiles,
  composerCount,
  composerCountText,
  composerFiles,
  composerKey,
  fitField,
  followWidth,
  formatFileSize,
  interpolate,
  pastedFiles,
  type ChatComposerAttachment,
  type ChatComposerMessage,
  type ChatComposerRemoval,
  type ChatMessageReply,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { FileTypeIcon } from '../file-upload/file-type-icon.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiProgress } from '../progress/progress.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

export type {
  ChatComposerAttachment as OhmyuiChatComposerAttachment,
  ChatComposerMessage as OhmyuiChatComposerMessage,
  ChatComposerRemoval as OhmyuiChatComposerRemoval,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the send button, of the reply bar and of the focus. */
export type OhmyuiChatComposerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the field. */
export type OhmyuiChatComposerSize = 'sm' | 'md' | 'lg';

/** Props of ChatComposer. */
export interface OhmyuiChatComposerProps {
  /**
   * Text of the message, set by the application together with `onValueChange`.
   * Leave it out to let the field keep its text.
   */
  value?: string;
  /** Text at the start when `value` is left out. */
  defaultValue?: string;
  /** Text of the empty field; the text of the current language without it. */
  placeholder?: string;
  /** Name of the field; "Message" in the current language without it. */
  label?: string;
  /** Most characters of a message; null for no limit. */
  maxLength?: number | null;
  /** Lines after which the field scrolls instead of growing. */
  maxRows?: number;
  /** Whether the user can attach files. */
  attachable?: boolean;
  /** Files accepted, as the `accept` attribute: `image/*,.pdf`. */
  accept?: string;
  /** Whether more files can be chosen at once. */
  multiple?: boolean;
  /** Files attached to the message, with the state of their upload. */
  attachments?: readonly ChatComposerAttachment[];
  /** The message the user replies to. */
  replyTo?: ChatMessageReply | null;
  /** Whether the user is editing a message sent before. */
  editing?: boolean;
  /** Whether Enter sends; when false Ctrl+Enter or Cmd+Enter sends. */
  sendOnEnter?: boolean;
  /** Whether the field cannot be used. */
  disabled?: boolean;
  /** Pause after which the user stops writing, in milliseconds. */
  typingTimeout?: number;
  /** Color of the send button, of the bar and of the focus. */
  variant?: OhmyuiChatComposerVariant;
  /** Size of the field. */
  size?: OhmyuiChatComposerSize;
  /** Buttons next to the send button. */
  actions?: ReactNode;
  /** Called with the message when the user sends it. */
  onSent?: (message: ChatComposerMessage) => void;
  /** Called with the text as the user writes, and when the field empties. */
  onValueChange?: (value: string) => void;
  /** Called with the files chosen, pasted or dropped. */
  onFilesAdded?: (files: File[]) => void;
  /** Called with an attachment removed by the user. */
  onAttachmentRemoved?: (removal: ChatComposerRemoval) => void;
  /** Called when the user cancels the reply or the edit. */
  onCancelled?: () => void;
  /** Called when the user starts and stops writing. */
  onTypingChange?: (typing: boolean) => void;
  /** Native field. */
  ref?: Ref<HTMLTextAreaElement>;
}

/** Key of an attachment in the list. */
function keyOf({ id }: ChatComposerAttachment, index: number): string {
  return id === undefined ? `index-${index}` : `id-${id}`;
}

/**
 * The field where a message is written: a `textarea` that grows with the text
 * up to `maxRows` and then scrolls. Enter sends and Shift+Enter adds a line;
 * with `sendOnEnter` set to false Enter adds a line and Ctrl+Enter or Cmd+Enter
 * sends, as on phones. A button, a paste or a drop of files call
 * `onFilesAdded`; the application uploads them and shows them in `attachments`,
 * with their progress, which the user can remove. Above the field a bar shows
 * the message the user replies to (`replyTo`) or the edit in progress
 * (`editing`); Escape or its button call `onCancelled`. Near `maxLength` a
 * count shows the characters left, and past it the message cannot be sent.
 * `onSent` gives the text and the attachments and the field empties.
 * `onTypingChange` says when the user starts and stops writing.
 */
export function OhmyuiChatComposer({
  value,
  defaultValue = '',
  placeholder = '',
  label = '',
  maxLength = null,
  maxRows = 6,
  attachable = true,
  accept = '',
  multiple = true,
  attachments = [],
  replyTo = null,
  editing = false,
  sendOnEnter = true,
  disabled = false,
  typingTimeout = 3000,
  variant = 'primary',
  size = 'md',
  actions,
  onSent,
  onValueChange,
  onFilesAdded,
  onAttachmentRemoved,
  onCancelled,
  onTypingChange,
  ref,
}: OhmyuiChatComposerProps) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.chatComposer;
  const id = `ohmyui-chat-composer-${useId()}`;
  const field = useRef<HTMLTextAreaElement>(null);
  const fieldRef = useMemo(() => mergeRefs(field, ref), [ref]);
  const picker = useRef<HTMLInputElement>(null);
  const [text, setOwnText] = useFieldValue(value, defaultValue);

  useLayoutEffect(() => {
    if (field.current) fitField(field.current, maxRows);
  }, [text, maxRows, size]);
  useEffect(() => {
    const element = field.current;
    if (!element) return undefined;
    return followWidth(element, () => fitField(element, maxRows));
  }, [maxRows]);

  const changeTyping = useLatest(onTypingChange);
  const [typing] = useState(
    () => new TypingWatch((isTyping) => changeTyping.current?.(isTyping)),
  );
  useEffect(() => () => typing.dispose(), [typing]);

  /** Whether files are dragged over the field. */
  const [isDragging, setDragging] = useState(false);
  /** Number of elements of the composer that the drag is inside. */
  const dragDepth = useRef(0);

  const count = composerCount(text, maxLength);
  const canSend = !disabled && canSendMessage(text, attachments, maxLength);
  const takesFiles = attachable && !disabled;

  /** Sets the text and passes it to the application. */
  function commit(next: string): void {
    setOwnText(next);
    onValueChange?.(next);
  }

  /** Sends the message when it can be sent, then empties the field. */
  function send(): void {
    if (!canSend) return;
    onSent?.({ text: text.trim(), attachments });
    commit('');
    typing.stop();
  }

  /** Sends from the button, which turns off, and goes back to the field. */
  function handleSend(): void {
    send();
    field.current?.focus();
  }

  /** Takes the text written by the user. */
  function handleChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    const next = event.target.value;
    commit(next);
    if (next) typing.write(typingTimeout);
    else typing.stop();
  }

  /** Sends with Enter, or Ctrl+Enter; cancels the bar with Escape. */
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>): void {
    const cancellable = !!replyTo || editing;
    const action = composerKey(event.nativeEvent, sendOnEnter, cancellable);
    if (!action) return;
    event.preventDefault();
    if (action === 'send') {
      send();
      return;
    }
    event.stopPropagation();
    onCancelled?.();
  }

  /** Passes the files accepted to the application. */
  function addFiles(files: File[]): void {
    const chosen = composerFiles(files, accept, multiple);
    if (chosen.length > 0) onFilesAdded?.(chosen);
  }

  /** Takes the files pasted in the field. */
  function handlePaste(event: ClipboardEvent<HTMLTextAreaElement>): void {
    const files = pastedFiles(event.clipboardData);
    if (!takesFiles || files.length === 0) return;
    event.preventDefault();
    addFiles(files);
  }

  /** Takes the files chosen in the picker. */
  function handlePicked(event: ChangeEvent<HTMLInputElement>): void {
    addFiles(Array.from(event.target.files ?? []));
    // Clear the picker, so that choosing the same file again adds it.
    event.target.value = '';
  }

  /** Whether a drag carries files and the field takes them. */
  function takesDrag(event: DragEvent<HTMLElement>): boolean {
    return takesFiles && carriesFiles(event.dataTransfer);
  }

  /** Shows that the field takes the files dragged over it. */
  function handleDragEnter(event: DragEvent<HTMLElement>): void {
    if (!takesDrag(event)) return;
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }

  /** Lets the files dragged over the field be dropped. */
  function handleDragOver(event: DragEvent<HTMLElement>): void {
    if (!takesDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  /** Stops showing the drop when the files leave the field. */
  function handleDragLeave(event: DragEvent<HTMLElement>): void {
    if (!takesDrag(event)) return;
    dragDepth.current = Math.max(dragDepth.current - 1, 0);
    if (dragDepth.current === 0) setDragging(false);
  }

  /** Takes the files dropped on the field. */
  function handleDrop(event: DragEvent<HTMLElement>): void {
    if (!takesDrag(event)) return;
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  /** The bar of the reply or of the edit, or null. */
  function renderContext(): ReactNode {
    if (!editing && !replyTo) return null;
    const title = editing
      ? texts.editing
      : interpolate(texts.replyTo, { name: replyTo?.author ?? '' });
    return (
      <div className="ohmyui-chat-composer__context">
        <span className="ohmyui-chat-composer__context-icon" aria-hidden="true">
          {editing ? <Pencil /> : <Reply />}
        </span>
        <span className="ohmyui-chat-composer__context-text">
          <span className="ohmyui-chat-composer__context-title">{title}</span>{' '}
          <span className="ohmyui-chat-composer__context-quote">
            {editing ? '' : replyTo?.text}
          </span>
        </span>
        <button
          type="button"
          className="ohmyui-chat-composer__icon-button"
          aria-label={editing ? texts.cancelEdit : texts.cancelReply}
          onClick={() => {
            onCancelled?.();
            field.current?.focus();
          }}
        >
          <span className="ohmyui-chat-composer__icon" aria-hidden="true">
            <X />
          </span>
        </button>
      </div>
    );
  }

  /** An attachment, with its upload and the button that removes it. */
  function renderAttachment(
    attachment: ChatComposerAttachment,
    index: number,
  ): ReactNode {
    const { name, size: bytes, type = '', thumbnail, status } = attachment;
    const failed = status === 'error';
    let meta = '';
    if (failed) meta = attachment.error || texts.failed;
    else if (bytes !== undefined && Number.isFinite(bytes)) {
      meta = formatFileSize(bytes, locale);
    }
    return (
      <li
        key={keyOf(attachment, index)}
        className={classNames({
          'ohmyui-chat-composer__attachment': true,
          'ohmyui-chat-composer__attachment--error': failed,
        })}
      >
        {thumbnail && !failed ? (
          <img
            className="ohmyui-chat-composer__thumbnail"
            alt=""
            src={thumbnail}
          />
        ) : (
          <span className="ohmyui-chat-composer__file-icon" aria-hidden="true">
            {failed ? <CircleExclamationPoint /> : <FileTypeIcon type={type} />}
          </span>
        )}
        <span className="ohmyui-chat-composer__attachment-text">
          <span className="ohmyui-chat-composer__attachment-name">{name}</span>{' '}
          <span className="ohmyui-chat-composer__attachment-meta">{meta}</span>
          {status === 'uploading' ? (
            <OhmyuiProgress
              size="xs"
              value={attachment.progress ?? null}
              variant={variant}
              ariaLabel={interpolate(texts.uploading, { name })}
            />
          ) : null}
        </span>
        <button
          type="button"
          className="ohmyui-chat-composer__icon-button ohmyui-chat-composer__remove"
          aria-label={interpolate(texts.remove, { name })}
          onClick={() => {
            onAttachmentRemoved?.({ attachment, index });
            field.current?.focus();
          }}
        >
          <span className="ohmyui-chat-composer__icon" aria-hidden="true">
            <X />
          </span>
        </button>
      </li>
    );
  }

  const classes = classNames({
    'ohmyui-chat-composer': true,
    [`ohmyui-chat-composer--${variant}`]: true,
    [`ohmyui-chat-composer--${size}`]: true,
    'ohmyui-chat-composer--disabled': disabled,
    'ohmyui-chat-composer--dragging': isDragging,
    'ohmyui-chat-composer--invalid': count.tooLong,
  });
  return createElement(
    'ohmyui-chat-composer',
    {
      onDragEnter: handleDragEnter,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
    <div className={classes}>
      {renderContext()}
      <ul className="ohmyui-chat-composer__attachments">
        {attachments.map(renderAttachment)}
      </ul>
      <div className="ohmyui-chat-composer__row">
        {attachable ? (
          <>
            <button
              type="button"
              className="ohmyui-chat-composer__icon-button ohmyui-chat-composer__attach"
              aria-label={texts.attach}
              disabled={disabled}
              onClick={() => picker.current?.click()}
            >
              <span className="ohmyui-chat-composer__icon" aria-hidden="true">
                <Paperclip />
              </span>
            </button>
            <input
              ref={picker}
              type="file"
              hidden
              accept={accept}
              multiple={multiple}
              onChange={handlePicked}
            />
          </>
        ) : null}
        <textarea
          ref={fieldRef}
          className="ohmyui-chat-composer__field"
          rows={1}
          value={text}
          disabled={disabled}
          placeholder={placeholder || texts.placeholder}
          aria-label={label || texts.label}
          aria-describedby={`${id}-hint ${id}-count`}
          aria-invalid={count.tooLong || undefined}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
        <span className="ohmyui-chat-composer__actions">{actions}</span>
        <span className="ohmyui-chat-composer__count" aria-hidden="true">
          {count.visible ? count.remaining : ''}
        </span>
        <button
          type="button"
          className="ohmyui-chat-composer__send"
          aria-label={editing ? texts.save : texts.send}
          disabled={!canSend}
          onClick={handleSend}
        >
          <span className="ohmyui-chat-composer__icon" aria-hidden="true">
            <SendHorizontal />
          </span>
        </button>
      </div>
      <span className="ohmyui-chat-composer__hidden" id={`${id}-hint`}>
        {sendOnEnter ? texts.hint : texts.hintModifier}
      </span>
      <span className="ohmyui-chat-composer__hidden" id={`${id}-count`}>
        {composerCountText(count, texts)}
      </span>
      <div className="ohmyui-chat-composer__drop" aria-hidden="true">
        {texts.drop}
      </div>
    </div>,
  );
}
