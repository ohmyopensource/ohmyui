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
 * @file otp.ts
 * @description OtpComponent (`ohmyui-otp`): a field for a one-time code,
 * such as the code of a text message or of an authenticator app, shown as
 * one box per character. A single native input holds the code, so that
 * screen readers, pasting and the code suggested by the phone work as in a
 * text field. Seven colors, three appearances and five sizes; it works with
 * Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import {
  cleanOtp,
  deleteOtpBackward,
  deleteOtpForward,
  otpBoxes,
  pasteOtp,
  type OhmyuiMessages,
  type OtpBox,
  type OtpEdit,
  type OtpMode,
} from '@ohmyopensource/ohmyui-core-js';
import { FieldValueDirective } from '../field/field-value';

export type { OtpBox, OtpMode } from '@ohmyopensource/ohmyui-core-js';

/** Color of the box with the focus. */
export type OtpVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the boxes: a border, a filled background, or neither until hover. */
export type OtpAppearance = 'outline' | 'filled' | 'ghost';

/** Size of the boxes. */
export type OtpSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of the code, set by its messages. */
export type OtpStatus = 'default' | 'success' | 'error';

let nextOtpId = 0;

/**
 * Field for a one-time code, one box per character. The code lives in one
 * native input over the boxes: screen readers read a text field named by
 * the label and described by the length of the code, `autocomplete` is
 * `one-time-code`, and pasting a code fills every box. The box with the
 * focus takes the next character; the arrows, Home and End move between
 * the boxes, and Backspace clears the box and goes back. `completed` emits
 * the code when its last character is typed. It works with Angular forms
 * (`ngModel`, `formControl`) and with `[(value)]`; an empty code is `''`.
 */
@Component({
  selector: 'ohmyui-otp',
  standalone: true,
  imports: [FieldValueDirective],
  templateUrl: './otp.html',
  styleUrl: './otp.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => OtpComponent),
      multi: true,
    },
  ],
})
export class OtpComponent implements ControlValueAccessor, OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);

  /** The code typed so far. */
  @Input()
  set value(value: string | null | undefined) {
    this.current.set(this.clean(value ?? ''));
  }
  get value(): string {
    return this.current();
  }

  /** Number of characters of the code. */
  @Input()
  set length(length: number) {
    this.codeLength.set(Math.max(1, Math.floor(length) || 1));
  }
  get length(): number {
    return this.codeLength();
  }

  /**
   * Number of boxes in a group, with a dash between the groups (3 shows
   * `123-456`); 0 for no groups.
   */
  @Input()
  set groupSize(size: number) {
    this.groups.set(Math.max(0, Math.floor(size) || 0));
  }
  get groupSize(): number {
    return this.groups();
  }

  /** Characters that the code accepts. */
  @Input() mode: OtpMode = 'numeric';
  /** Whether the characters are hidden, as in a password. */
  @Input() masked = false;
  /** Label above the boxes. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the boxes. */
  @Input() hint = '';
  /** Error message below the boxes; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the boxes; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the box with the focus. */
  @Input() variant: OtpVariant = 'primary';
  /** Look of the boxes. */
  @Input() appearance: OtpAppearance = 'outline';
  /** Size of the boxes. */
  @Input() size: OtpSize = 'md';
  /** Whether the field is disabled. */
  @Input() disabled = false;
  /** Whether a code is required; it adds a mark to the label. */
  @Input() required = false;
  /** Id of the native input, for the label and the messages. */
  @Input() inputId = `ohmyui-otp-${++nextOtpId}`;

  /** Emits the code when the user changes it. */
  @Output() valueChange = new EventEmitter<string>();
  /** Emits the code when its last character is typed or pasted. */
  @Output() completed = new EventEmitter<string>();

  @ViewChild('input', { static: true })
  private input?: ElementRef<HTMLInputElement>;
  @ViewChild('boxList', { static: true })
  private boxList?: ElementRef<HTMLElement>;

  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Position of the caret in the code, from 0 to its length. */
  readonly caret = signal(0);

  private readonly current = signal('');
  private readonly codeLength = signal(6);
  private readonly groups = signal(0);

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: string) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** The boxes, with their characters and the dashes between the groups. */
  readonly boxes = computed<OtpBox[]>(() =>
    otpBoxes(this.current(), this.codeLength(), this.groups()),
  );

  /** Index of the box that takes the next character. */
  readonly activeIndex = computed(() =>
    Math.min(this.caret(), this.codeLength() - 1),
  );

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['otp'] {
    return this.i18n.messages().otp;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): OtpStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Length and kind of the code, for screen readers ("6-digit code"). */
  get description(): string {
    const pattern =
      this.mode === 'numeric' ? this.texts.digits : this.texts.characters;
    return interpolate(pattern, { length: this.codeLength() });
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.texts.label;
  }

  /** Keyboard that phones show for the field. */
  get inputMode(): string {
    return this.mode === 'numeric' ? 'numeric' : 'text';
  }

  /** Id of the length of the code, for screen readers. */
  get descriptionId(): string {
    return `${this.inputId}-description`;
  }

  /** Id of the message below the boxes. */
  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  /** Ids of the length of the code and of the message below the boxes. */
  get describedById(): string {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.descriptionId} ${this.hintId}`
      : this.descriptionId;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-otp--${this.size}`]: true,
      [`ohmyui-otp--${this.variant}`]: true,
      [`ohmyui-otp--${this.appearance}`]: true,
      'ohmyui-otp--focused': this.isFocused(),
      'ohmyui-otp--invalid': this.status === 'error',
      'ohmyui-otp--valid': this.status === 'success',
      'ohmyui-otp--disabled': this.disabled,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['mode'] || changes['length']) {
      this.current.set(this.clean(this.current()));
    }
    if (changes['value'] || changes['mode'] || changes['length']) {
      this.writeText();
      this.setCaret(Math.min(this.caret(), this.current().length));
    }
  }

  /** Moves the focus to the first empty box. */
  focus(): void {
    this.input?.nativeElement.focus({ preventScroll: true });
    this.setCaret(this.current().length);
  }

  /** Clears the code and moves the focus to the first box. */
  clear(): void {
    this.setValue('');
    this.writeText();
    this.focus();
  }

  /** Puts the caret on the first empty box when the field takes the focus. */
  onFocus(): void {
    this.isFocused.set(true);
    this.setCaret(this.current().length);
  }

  /** Marks the field as not focused and as touched. */
  onBlur(): void {
    this.isFocused.set(false);
    this.onTouched();
  }

  /** Moves the caret to the box under the pointer. */
  onClick(event: MouseEvent): void {
    const boxes = Array.from(
      this.boxList?.nativeElement.querySelectorAll<HTMLElement>(
        '.ohmyui-otp__box',
      ) ?? [],
    );
    if (!boxes.length) return;
    const index = boxes.findIndex(
      (box) => event.clientX <= box.getBoundingClientRect().right,
    );
    const box = index === -1 ? boxes.length - 1 : index;
    this.setCaret(Math.min(box, this.current().length));
  }

  /** Arrows, Home and End move between the boxes. */
  onKeydown(event: KeyboardEvent): void {
    const from = this.activeIndex();
    const length = this.current().length;
    let to: number;
    switch (event.key) {
      case 'ArrowLeft':
        to = Math.max(0, from - 1);
        break;
      case 'ArrowRight':
        to = Math.min(length, from + 1);
        break;
      case 'Home':
        to = 0;
        break;
      case 'End':
        to = length;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.setCaret(to);
  }

  /**
   * Ignores a typed character that the code does not accept, so that it
   * does not replace the character of the box with the focus. Deletes
   * characters as boxes do: Backspace clears the box with the focus, or the
   * one before an empty box, and goes back; Delete clears the box with the
   * focus.
   */
  onBeforeInput(event: InputEvent): void {
    if (event.inputType === 'insertText') {
      if (!this.clean(event.data ?? '')) event.preventDefault();
    } else if (event.inputType === 'deleteContentBackward') {
      event.preventDefault();
      this.apply(deleteOtpBackward(this.current(), this.caret()));
    } else if (event.inputType === 'deleteContentForward') {
      event.preventDefault();
      this.apply(deleteOtpForward(this.current(), this.caret()));
    }
  }

  /** Keeps the accepted characters of the text and moves to the next box. */
  onInput(): void {
    const field = this.input?.nativeElement;
    if (!field) return;
    const position = field.selectionStart ?? field.value.length;
    const before = this.clean(field.value.slice(0, position));
    this.apply({ code: this.clean(field.value), caret: before.length });
  }

  /**
   * Pastes a code: a whole code replaces the boxes, a part fills them from
   * the box with the focus. Spaces and dashes of the pasted text are left
   * out.
   */
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = this.clean(event.clipboardData?.getData('text') ?? '');
    if (!pasted) return;
    this.apply(
      pasteOtp(this.current(), this.caret(), pasted, this.codeLength()),
    );
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: string | null): void {
    this.current.set(this.clean(value ?? ''));
    this.writeText();
    this.setCaret(Math.min(this.caret(), this.current().length));
    this.cdr.markForCheck();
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

  /** The characters of a text that the code accepts, up to its length. */
  private clean(text: string): string {
    return cleanOtp(text, this.mode, this.codeLength());
  }

  /** Sets the code and the caret after an edit; null changes nothing. */
  private apply(edit: OtpEdit | null): void {
    if (!edit) return;
    this.setValue(edit.code);
    this.writeText();
    this.setCaret(edit.caret);
  }

  /** Sets the code, emits it and emits `completed` when it is full. */
  private setValue(code: string): void {
    if (code === this.current()) return;
    this.current.set(code);
    this.onChange(code);
    this.valueChange.emit(code);
    if (code.length === this.codeLength()) this.completed.emit(code);
  }

  /**
   * Moves the caret and selects the character of the box with the focus,
   * so that the next key replaces it.
   */
  private setCaret(position: number): void {
    const length = this.current().length;
    const caret = Math.max(0, Math.min(position, length));
    this.caret.set(caret);
    const field = this.input?.nativeElement;
    if (!field || field.ownerDocument.activeElement !== field) return;
    const end = caret < length ? caret + 1 : caret;
    field.setSelectionRange(caret, end);
  }

  /**
   * Writes the code in the input at once, so that a key pressed before the
   * next render edits the new code.
   */
  private writeText(): void {
    const field = this.input?.nativeElement;
    const code = this.current();
    if (field && field.value !== code) field.value = code;
  }
}
