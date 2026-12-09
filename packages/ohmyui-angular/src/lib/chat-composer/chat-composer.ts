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
 * @file chat-composer.ts
 * @description ChatComposerComponent (`ohmyui-chat-composer`): the field
 * where a message is written, which grows with the text, sends with Enter,
 * takes files from a button, a paste or a drop, shows the reply or the edit
 * in progress and counts the characters near the limit, in eight colors
 * and three sizes.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  forwardRef,
  inject,
} from '@angular/core';
import { DOCUMENT, NgClass } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideIconData,
  LucidePaperclip,
  LucidePencil,
  LucideReply,
  LucideSendHorizontal,
  LucideX,
} from '@lucide/angular';
import type { ChatMessageReply } from '../chat-message/chat-message';
import { FieldValueDirective } from '../field/field-value';
import {
  acceptsFile,
  fileTypeIcon,
  formatFileSize,
} from '../file-upload/files';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { ProgressComponent } from '../progress/progress';

/** Color of the send button, of the reply bar and of the focus. */
export type ChatComposerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the field. */
export type ChatComposerSize = 'sm' | 'md' | 'lg';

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

/** Share of `maxLength` after which the count of characters shows. */
const COUNT_FROM = 0.8;

let nextComposerId = 0;

/**
 * The field where a message is written: a `textarea` that grows with the
 * text up to `maxRows` and then scrolls. Enter sends and Shift+Enter adds a
 * line; with `sendOnEnter` set to false Enter adds a line and Ctrl+Enter or
 * Cmd+Enter sends, as on phones. A button, a paste or a drop of files emit
 * `filesAdded`; the page uploads them and shows them in `attachments`, with
 * their progress, which the user can remove. Above the field a bar shows
 * the message the user replies to (`replyTo`) or the edit in progress
 * (`editing`); Escape or its button emit `cancelled`. Near `maxLength` a
 * count shows the characters left, and past it the message cannot be
 * sent. `sent` gives the text and the attachments and the field empties.
 * `typingChange` says when the user starts and stops writing. The value
 * works with `[(value)]` and with Angular forms.
 */
@Component({
  selector: 'ohmyui-chat-composer',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon, FieldValueDirective, ProgressComponent],
  templateUrl: './chat-composer.html',
  styleUrl: './chat-composer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ChatComposerComponent),
      multi: true,
    },
  ],
})
export class ChatComposerComponent implements OnChanges, ControlValueAccessor {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private typingTimer: ReturnType<typeof setTimeout> | null = null;
  private typing = false;
  private dragDepth = 0;

  /** Text of the message. */
  @Input() value = '';
  /** Text of the empty field; the text of the current language without it. */
  @Input() placeholder = '';
  /** Name of the field; "Message" in the current language without it. */
  @Input() label = '';
  /** Most characters of a message; null for no limit. */
  @Input() maxLength: number | null = null;
  /** Lines after which the field scrolls instead of growing. */
  @Input() maxRows = 6;
  /** Whether the user can attach files. */
  @Input() attachable = true;
  /** Files accepted, as the `accept` attribute: `image/*,.pdf`. */
  @Input() accept = '';
  /** Whether more files can be chosen at once. */
  @Input() multiple = true;
  /** Files attached to the message, with the state of their upload. */
  @Input() attachments: readonly ChatComposerAttachment[] = [];
  /** The message the user replies to. */
  @Input() replyTo: ChatMessageReply | null = null;
  /** Whether the user is editing a message sent before. */
  @Input() editing = false;
  /** Whether Enter sends; when false Ctrl+Enter or Cmd+Enter sends. */
  @Input() sendOnEnter = true;
  /** Whether the field cannot be used. */
  @Input() disabled = false;
  /** Pause after which the user stops writing, in milliseconds. */
  @Input() typingTimeout = 3000;
  /** Color of the send button, of the bar and of the focus. */
  @Input() variant: ChatComposerVariant = 'primary';
  /** Size of the field. */
  @Input() size: ChatComposerSize = 'md';

  /** Emitted with the message when the user sends it. */
  @Output() sent = new EventEmitter<ChatComposerMessage>();
  /** Emitted with the text as the user writes. */
  @Output() valueChange = new EventEmitter<string>();
  /** Emitted with the files chosen, pasted or dropped. */
  @Output() filesAdded = new EventEmitter<File[]>();
  /** Emitted with an attachment removed by the user. */
  @Output() attachmentRemoved = new EventEmitter<ChatComposerRemoval>();
  /** Emitted when the user cancels the reply or the edit. */
  @Output() cancelled = new EventEmitter<void>();
  /** Emitted when the user starts and stops writing. */
  @Output() typingChange = new EventEmitter<boolean>();

  /** The field. */
  @ViewChild('field', { static: true })
  fieldRef!: ElementRef<HTMLTextAreaElement>;
  /** The file picker. */
  @ViewChild('picker') pickerRef?: ElementRef<HTMLInputElement>;

  /** Id of the description of the field. */
  readonly id = `ohmyui-chat-composer-${nextComposerId++}`;
  readonly attachIcon: LucideIconData = LucidePaperclip.icon;
  readonly sendIcon: LucideIconData = LucideSendHorizontal.icon;
  readonly closeIcon: LucideIconData = LucideX.icon;
  readonly replyIcon: LucideIconData = LucideReply.icon;
  readonly editIcon: LucideIconData = LucidePencil.icon;
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Whether files are dragged over the field. */
  dragging = false;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: string) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  constructor() {
    afterNextRender(() => this.resize());
    inject(DestroyRef).onDestroy(() => this.clearTypingTimer());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] || changes['maxRows'] || changes['size']) {
      afterNextRender(() => this.resize(), { injector: this.injector });
    }
  }

  /** Texts of the component in the current language. */
  get texts(): OhmyuiMessages['chatComposer'] {
    return this.i18n.messages().chatComposer;
  }

  /** Number of characters of the message. */
  get length(): number {
    return Array.from(this.value).length;
  }

  /** Whether the count of characters shows. */
  get countVisible(): boolean {
    const max = this.maxLength;
    return max !== null && max > 0 && this.length >= max * COUNT_FROM;
  }

  /** Characters left, negative past the limit. */
  get remaining(): number {
    return (this.maxLength ?? 0) - this.length;
  }

  /** Whether the message is longer than `maxLength`. */
  get tooLong(): boolean {
    return this.maxLength !== null && this.remaining < 0;
  }

  /** Words of the count of characters, read by screen readers. */
  get countText(): string {
    if (!this.countVisible) return '';
    const count = Math.abs(this.remaining);
    const text = this.tooLong
      ? this.texts.charactersOver
      : this.texts.charactersLeft;
    return interpolate(text, { count });
  }

  /** Whether some attachment is still uploading. */
  get uploading(): boolean {
    return this.attachments.some((file) => file.status === 'uploading');
  }

  /** Whether the message can be sent now. */
  get canSend(): boolean {
    const content = this.value.trim() !== '' || this.attachments.length > 0;
    return !this.disabled && content && !this.tooLong && !this.uploading;
  }

  /** Name of the send button. */
  get sendLabel(): string {
    return this.editing ? this.texts.save : this.texts.send;
  }

  /** Text of the bar above the field, or an empty text. */
  get contextTitle(): string {
    if (this.editing) return this.texts.editing;
    if (this.replyTo) {
      return interpolate(this.texts.replyTo, { name: this.replyTo.author });
    }
    return '';
  }

  /** Text of the message the user replies to, or an empty text. */
  get quote(): string {
    return this.editing ? '' : (this.replyTo?.text ?? '');
  }

  /** CSS classes of the composer. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-chat-composer--${this.variant}`]: true,
      [`ohmyui-chat-composer--${this.size}`]: true,
      'ohmyui-chat-composer--disabled': this.disabled,
      'ohmyui-chat-composer--dragging': this.dragging,
      'ohmyui-chat-composer--invalid': this.tooLong,
    };
  }

  /** Icon of an attachment. */
  fileIcon(file: ChatComposerAttachment): LucideIconData {
    return file.status === 'error'
      ? this.errorIcon
      : fileTypeIcon(file.type ?? '');
  }

  /** Size of an attachment in the language of the page, or an empty text. */
  fileSize(file: ChatComposerAttachment): string {
    if (file.size === undefined || !Number.isFinite(file.size)) return '';
    return formatFileSize(file.size, this.i18n.locale());
  }

  /** Name of the button that removes an attachment. */
  removeLabel(file: ChatComposerAttachment): string {
    return interpolate(this.texts.remove, { name: file.name });
  }

  /** Name of the progress of an upload. */
  uploadLabel(file: ChatComposerAttachment): string {
    return interpolate(this.texts.uploading, { name: file.name });
  }

  /** Gives the focus to the field. */
  focus(): void {
    this.fieldRef.nativeElement.focus();
  }

  /** Sends the message when it can be sent, then empties the field. */
  send(): void {
    if (!this.canSend) return;
    const text = this.value.trim();
    this.sent.emit({ text, attachments: this.attachments });
    this.setValue('');
    this.stopTyping();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: string | null): void {
    this.value = value ?? '';
    this.cdr.markForCheck();
    afterNextRender(() => this.resize(), { injector: this.injector });
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.cdr.markForCheck();
  }

  /** Takes the text written by the user. */
  onInput(event: Event): void {
    const text = (event.target as HTMLTextAreaElement).value;
    this.value = text;
    this.onChange(text);
    this.valueChange.emit(text);
    this.resize();
    if (text) this.startTyping();
    else this.stopTyping();
  }

  /** Sends with Enter, or Ctrl+Enter; cancels the bar with Escape. */
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && (this.replyTo || this.editing)) {
      event.preventDefault();
      event.stopPropagation();
      this.cancelled.emit();
      return;
    }
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) {
      return;
    }
    const modifier = event.ctrlKey || event.metaKey;
    const plain = !event.shiftKey && !event.altKey && !modifier;
    if (modifier || (this.sendOnEnter && plain)) {
      event.preventDefault();
      this.send();
    }
  }

  /** Marks the field as touched. */
  onBlur(): void {
    this.onTouched();
  }

  /** Takes the files pasted in the field. */
  onPaste(event: ClipboardEvent): void {
    const files = Array.from(event.clipboardData?.files ?? []);
    if (!this.attachable || this.disabled || files.length === 0) return;
    event.preventDefault();
    this.addFiles(files);
  }

  /** Shows that the field takes the files dragged over it. */
  onDragEnter(event: DragEvent): void {
    if (!this.hasFiles(event)) return;
    event.preventDefault();
    this.dragDepth++;
    this.dragging = true;
  }

  /** Lets the files dragged over the field be dropped. */
  onDragOver(event: DragEvent): void {
    if (!this.hasFiles(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }

  /** Stops showing the drop when the files leave the field. */
  onDragLeave(event: DragEvent): void {
    if (!this.hasFiles(event)) return;
    this.dragDepth = Math.max(this.dragDepth - 1, 0);
    if (this.dragDepth === 0) this.dragging = false;
  }

  /** Takes the files dropped on the field. */
  onDrop(event: DragEvent): void {
    if (!this.hasFiles(event)) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.dragging = false;
    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  /** Opens the file picker. */
  openPicker(): void {
    this.pickerRef?.nativeElement.click();
  }

  /** Takes the files chosen in the picker. */
  onPicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  /** Emits an attachment removed by the user and keeps the focus. */
  remove(attachment: ChatComposerAttachment, index: number): void {
    this.attachmentRemoved.emit({ attachment, index });
    this.focus();
  }

  /** Emits the cancel of the bar and gives the focus back to the field. */
  cancel(): void {
    this.cancelled.emit();
    this.focus();
  }

  /** Emits the files accepted. */
  private addFiles(files: File[]): void {
    const accepted = files.filter((file) => acceptsFile(file, this.accept));
    const chosen = this.multiple ? accepted : accepted.slice(0, 1);
    if (chosen.length) this.filesAdded.emit(chosen);
  }

  /** Whether a drag carries files and the field takes them. */
  private hasFiles(event: DragEvent): boolean {
    const types = Array.from(event.dataTransfer?.types ?? []);
    return this.attachable && !this.disabled && types.includes('Files');
  }

  /** Changes the value and tells the forms. */
  private setValue(text: string): void {
    this.value = text;
    this.fieldRef.nativeElement.value = text;
    this.onChange(text);
    this.valueChange.emit(text);
    this.resize();
    this.cdr.markForCheck();
  }

  /** Grows the field with the text, up to `maxRows` lines. */
  private resize(): void {
    const field = this.fieldRef.nativeElement;
    const view = this.document.defaultView;
    if (!view) return;
    const style = view.getComputedStyle(field);
    const line = parseFloat(style.lineHeight);
    const border =
      (parseFloat(style.borderTopWidth) || 0) +
      (parseFloat(style.borderBottomWidth) || 0);
    const padding =
      (parseFloat(style.paddingTop) || 0) +
      (parseFloat(style.paddingBottom) || 0);
    field.style.height = 'auto';
    // Without a layout (jsdom, a hidden field) the field keeps its rows.
    if (!line || !field.scrollHeight) {
      field.style.height = '';
      return;
    }
    const content = field.scrollHeight + border;
    const max = line * Math.max(this.maxRows, 1) + padding + border;
    field.style.height = `${Math.min(content, max)}px`;
    field.style.overflowY = content > max ? 'auto' : 'hidden';
  }

  /** Says that the user writes, and stops after a pause. */
  private startTyping(): void {
    if (!this.typing) {
      this.typing = true;
      this.typingChange.emit(true);
    }
    this.clearTypingTimer();
    this.typingTimer = setTimeout(() => this.stopTyping(), this.typingTimeout);
  }

  /** Says that the user stopped writing. */
  private stopTyping(): void {
    this.clearTypingTimer();
    if (this.typing) {
      this.typing = false;
      this.typingChange.emit(false);
    }
  }

  /** Stops the timer of the pause. */
  private clearTypingTimer(): void {
    if (this.typingTimer !== null) clearTimeout(this.typingTimer);
    this.typingTimer = null;
  }
}
