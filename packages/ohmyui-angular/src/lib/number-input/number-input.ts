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
 * @file number-input.ts
 * @description NumberInputComponent (`ohmyui-number-input`): a field for a
 * number with buttons that decrease and increase it, limits, a step, a prefix
 * and a suffix, a hint and error or success messages, in seven colors, three
 * appearances and five sizes. It works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideDynamicIcon,
  LucideIconData,
  LucideMinus,
  LucidePlus,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';

/** Color of the focused field. */
export type NumberInputVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type NumberInputAppearance = 'outline' | 'filled' | 'ghost';

/** Size of the field. */
export type NumberInputSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Place of the buttons: one on each side of the number, both at the end, or
 * none.
 */
export type NumberInputControls = 'sides' | 'end' | 'none';

/** Validation state of a number field, set by its messages. */
export type NumberInputStatus = 'default' | 'success' | 'error';

/** Delay in milliseconds before a held button starts repeating. */
const REPEAT_DELAY = 400;

/** Interval in milliseconds between the steps of a held button. */
const REPEAT_INTERVAL = 60;

let nextNumberInputId = 0;

/**
 * Number field with the spin button pattern: Arrow Up and Arrow Down change
 * the value by one step, Page Up and Page Down by ten steps, Home and End go
 * to the limits. The value is read when the field loses focus or on Enter, so
 * the user can type freely; a value outside the limits moves to the nearest
 * limit. It works with Angular forms (`ngModel`, `formControl`) and with
 * `[(value)]`.
 */
@Component({
  selector: 'ohmyui-number-input',
  standalone: true,
  imports: [LucideDynamicIcon, FieldValueDirective],
  templateUrl: './number-input.html',
  styleUrl: './number-input.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberInputComponent),
      multi: true,
    },
  ],
})
export class NumberInputComponent implements ControlValueAccessor, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly i18n = inject(OhmyuiI18n);

  /** Icon of the button that decreases the value. */
  readonly decreaseIcon: LucideIconData = LucideMinus.icon;
  /** Icon of the button that increases the value. */
  readonly increaseIcon: LucideIconData = LucidePlus.icon;

  /** Text above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text shown while the field is empty. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field. */
  @Input() variant: NumberInputVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: NumberInputAppearance = 'outline';
  /** Size of the field. */
  @Input() size: NumberInputSize = 'md';
  /** Place of the buttons that decrease and increase the value. */
  @Input() controls: NumberInputControls = 'sides';
  /** Lowest value, or null for none. */
  @Input() min: number | null = null;
  /** Highest value, or null for none. */
  @Input() max: number | null = null;
  /** Amount added or removed by the buttons and the arrow keys. */
  @Input() step = 1;
  /**
   * Number of decimals: the value is rounded to it and always shown with it.
   * Null keeps the typed decimals and shows at least those of `step`.
   */
  @Input() precision: number | null = null;
  /** Text before the number, such as a currency. */
  @Input() prefix = '';
  /** Text after the number, such as a unit. */
  @Input() suffix = '';
  /** Whether the field is disabled. */
  @Input() disabled = false;
  /** Whether the value can be read but not changed. */
  @Input() readonly = false;
  /** Whether the field must have a value. */
  @Input() required = false;
  /** `name` of the native input. */
  @Input() name = '';
  /** Id of the native input, unique on the page. */
  @Input() inputId = `ohmyui-number-input-${++nextNumberInputId}`;
  /** Current value, or null when the field is empty. */
  @Input() value: number | null = null;

  /** Emitted when the value changes. */
  @Output() valueChange = new EventEmitter<number | null>();

  /** Text typed by the user and not read yet, or null. */
  draft: string | null = null;

  @ViewChild('field', { static: true })
  private field?: ElementRef<HTMLInputElement>;

  private repeatTimer: ReturnType<typeof setTimeout> | null = null;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: number | null) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): NumberInputStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Id of the message below the field, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.inputId}-hint`
      : null;
  }

  /** Text in the field: the typed text, or the value in the current language. */
  get displayText(): string {
    return this.draft ?? this.format(this.value);
  }

  /** Number of characters in the field, or of the placeholder when empty. */
  get textLength(): number {
    return Math.max(this.displayText.length || this.placeholder.length, 1);
  }

  /** Text of the value read by screen readers, with the prefix and suffix. */
  get valueText(): string | null {
    if (this.value === null || !(this.prefix || this.suffix)) return null;
    return [this.prefix, this.format(this.value), this.suffix]
      .filter(Boolean)
      .join(' ');
  }

  /** Keyboard shown on touch devices. */
  get inputMode(): 'numeric' | 'decimal' {
    const integer =
      this.precision === 0 ||
      (this.precision === null && this.decimalsOf(this.step) === 0);
    return integer && this.min !== null && this.min >= 0
      ? 'numeric'
      : 'decimal';
  }

  /** Label of the button that decreases the value. */
  get decreaseLabel(): string {
    return this.i18n.messages().numberInput.decrease;
  }

  /** Label of the button that increases the value. */
  get increaseLabel(): string {
    return this.i18n.messages().numberInput.increase;
  }

  /** Classes of the number field. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-number-input--${this.variant}`]: true,
      [`ohmyui-number-input--${this.appearance}`]: true,
      [`ohmyui-number-input--${this.size}`]: true,
      [`ohmyui-number-input--controls-${this.controls}`]: true,
      'ohmyui-number-input--invalid': this.status === 'error',
      'ohmyui-number-input--valid': this.status === 'success',
      'ohmyui-number-input--readonly': this.readonly,
      'ohmyui-number-input--disabled': this.disabled,
    };
  }

  /** Whether a button can change the value in a direction. */
  canStep(direction: 1 | -1): boolean {
    if (this.disabled || this.readonly) return false;
    if (this.value === null) return true;
    if (direction < 0) return this.min === null || this.value > this.min;
    return this.max === null || this.value < this.max;
  }

  /** Keeps the typed text until the field reads it. */
  onInput(event: Event): void {
    this.draft = (event.target as HTMLInputElement).value;
  }

  /** Reads the typed text and marks the control as touched. */
  onBlur(): void {
    this.commit();
    this.onTouched();
  }

  /** Moves the focus to the input when the user presses around the number. */
  onValueMouseDown(event: MouseEvent): void {
    const field = this.field?.nativeElement;
    if (!field || event.target === field || this.disabled) return;
    event.preventDefault();
    field.focus();
  }

  /** Handles the keys of the spin button pattern and Enter. */
  onKeydown(event: KeyboardEvent): void {
    if (this.readonly) return;
    switch (event.key) {
      case 'ArrowUp':
        this.stepBy(1);
        break;
      case 'ArrowDown':
        this.stepBy(-1);
        break;
      case 'PageUp':
        this.stepBy(10);
        break;
      case 'PageDown':
        this.stepBy(-10);
        break;
      case 'Home':
        if (this.min === null) return;
        this.setValue(this.min);
        break;
      case 'End':
        if (this.max === null) return;
        this.setValue(this.max);
        break;
      case 'Enter':
        this.commit();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  /**
   * Changes the value by one step when a button is pressed, then repeats
   * while it stays pressed. The focus stays where it is.
   */
  onStepPointerDown(event: PointerEvent, direction: 1 | -1): void {
    if (event.button !== 0 || !this.canStep(direction)) return;
    event.preventDefault();
    this.stopRepeat();
    this.stepBy(direction);
    const repeat = (delay: number): void => {
      this.repeatTimer = setTimeout(() => {
        if (!this.canStep(direction)) {
          this.stopRepeat();
          return;
        }
        this.stepBy(direction);
        repeat(REPEAT_INTERVAL);
      }, delay);
    };
    repeat(REPEAT_DELAY);
  }

  /** Changes the value when a button is activated without a pointer. */
  onStepClick(event: MouseEvent, direction: 1 | -1): void {
    // Pointers already changed the value on pointerdown.
    if (event.detail === 0 && this.canStep(direction)) this.stepBy(direction);
  }

  /** Stops the repeat of a held button. */
  stopRepeat(): void {
    if (this.repeatTimer !== null) {
      clearTimeout(this.repeatTimer);
      this.repeatTimer = null;
    }
  }

  ngOnDestroy(): void {
    this.stopRepeat();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: number | null): void {
    this.value = typeof value === 'number' && !isNaN(value) ? value : null;
    this.draft = null;
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: number | null) => void): void {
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

  /** Reads the typed text; text that is not a number restores the value. */
  private commit(): void {
    if (this.draft === null) return;
    const parsed = this.parse(this.draft);
    this.draft = null;
    if (parsed !== undefined) this.setValue(parsed);
    this.showValue();
  }

  /**
   * Adds a number of steps to the value. An empty field starts from 0, or
   * from the nearest limit.
   */
  private stepBy(steps: number): void {
    this.commit();
    if (this.value === null) {
      this.setValue(0);
      return;
    }
    const decimals = Math.max(
      this.decimalsOf(this.value),
      this.decimalsOf(this.step),
    );
    this.setValue(Number((this.value + steps * this.step).toFixed(decimals)));
  }

  /**
   * Sets the value, rounded to `precision` and inside the limits, and emits
   * it when it changes.
   */
  private setValue(value: number | null): void {
    let next = value;
    if (next !== null) {
      if (this.precision !== null) {
        next = Number(next.toFixed(this.precision));
      }
      if (this.min !== null) next = Math.max(next, this.min);
      if (this.max !== null) next = Math.min(next, this.max);
    }
    this.draft = null;
    if (next !== this.value) {
      this.value = next;
      this.onChange(next);
      this.valueChange.emit(next);
    }
    this.showValue();
    this.cdr.markForCheck();
  }

  /**
   * Writes the value in the native input, also when its text binding does not
   * change: a rejected or corrected text must not stay in the field.
   */
  private showValue(): void {
    const field = this.field?.nativeElement;
    const text = this.format(this.value);
    if (field && field.value !== text) field.value = text;
  }

  /**
   * Number in a typed text, null for an empty text, or undefined for text
   * that is not a number. The last `.` or `,` is the decimal separator.
   */
  private parse(text: string): number | null | undefined {
    const compact = text.trim().replace(/\s+/g, '');
    if (!compact) return null;
    const last = Math.max(compact.lastIndexOf('.'), compact.lastIndexOf(','));
    const normalized =
      last < 0
        ? compact
        : `${compact.slice(0, last).replace(/[.,]/g, '')}.${compact.slice(
            last + 1,
          )}`;
    if (!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return undefined;
    const number = Number(normalized);
    return Number.isFinite(number) ? number : undefined;
  }

  /** Text of a value in the current language. */
  private format(value: number | null): string {
    if (value === null) return '';
    const decimals =
      this.precision ??
      Math.max(this.decimalsOf(value), this.decimalsOf(this.step));
    const text = value.toFixed(decimals);
    return this.i18n.locale() === 'it' ? text.replace('.', ',') : text;
  }

  /** Number of decimals of a number. */
  private decimalsOf(value: number): number {
    return (String(value).split('.')[1] ?? '').length;
  }
}
