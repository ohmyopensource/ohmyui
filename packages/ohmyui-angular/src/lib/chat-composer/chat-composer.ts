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
  NgZone,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  forwardRef,
  inject,
} from '@angular/core';
import { NgClass } from '@angular/common';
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
import { fileTypeIcon } from '../file-upload/files';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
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
  pastedFiles,
} from '@ohmyopensource/ohmyui-core-js';
import type {
  ChatComposerAttachment,
  ChatComposerMessage,
  ChatComposerRemoval,
  ComposerCount,
  OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';
import { ProgressComponent } from '../progress/progress';

export type {
  ChatComposerAttachment,
  ChatComposerMessage,
  ChatComposerRemoval,
} from '@ohmyopensource/ohmyui-core-js';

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
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);
  private readonly typing = new TypingWatch((typing) =>
    this.typingChange.emit(typing),
  );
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
    let stop: (() => void) | undefined;
    afterNextRender(() => {
      this.resize();
      stop = this.zone.runOutsideAngular(() =>
        followWidth(this.fieldRef.nativeElement, () => this.resize()),
      );
    });
    inject(DestroyRef).onDestroy(() => {
      stop?.();
      this.typing.dispose();
    });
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

  /** Characters of the message against its limit. */
  get count(): ComposerCount {
    return composerCount(this.value, this.maxLength);
  }

  /** Words of the count of characters, read by screen readers. */
  get countText(): string {
    return composerCountText(this.count, this.texts);
  }

  /** Whether the message can be sent now. */
  get canSend(): boolean {
    const { value, attachments, maxLength, disabled } = this;
    return !disabled && canSendMessage(value, attachments, maxLength);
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
      'ohmyui-chat-composer--invalid': this.count.tooLong,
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
    this.typing.stop();
  }

  /** Sends from the button, which turns off, and goes back to the field. */
  onSend(): void {
    this.send();
    this.focus();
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
    if (text) this.typing.write(this.typingTimeout);
    else this.typing.stop();
  }

  /** Sends with Enter, or Ctrl+Enter; cancels the bar with Escape. */
  onKeydown(event: KeyboardEvent): void {
    const cancellable = !!this.replyTo || this.editing;
    const action = composerKey(event, this.sendOnEnter, cancellable);
    if (!action) return;
    event.preventDefault();
    if (action === 'send') {
      this.send();
      return;
    }
    event.stopPropagation();
    this.cancelled.emit();
  }

  /** Marks the field as touched. */
  onBlur(): void {
    this.onTouched();
  }

  /** Takes the files pasted in the field. */
  onPaste(event: ClipboardEvent): void {
    const files = pastedFiles(event.clipboardData);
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
    const chosen = composerFiles(files, this.accept, this.multiple);
    if (chosen.length) this.filesAdded.emit(chosen);
  }

  /** Whether a drag carries files and the field takes them. */
  private hasFiles(event: DragEvent): boolean {
    return (
      this.attachable && !this.disabled && carriesFiles(event.dataTransfer)
    );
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
    fitField(this.fieldRef.nativeElement, this.maxRows);
  }
}
