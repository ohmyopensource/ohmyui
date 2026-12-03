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
 * @file slider.ts
 * @description SliderComponent (`ohmyui-slider`): a value or a range picked
 * along a track, with a label, the current value, marks, a hint and error or
 * success messages, in eight colors and four sizes. It works with Angular
 * forms.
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
  ViewChild,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OhmyuiI18n } from '../i18n/i18n';

/** Value of a slider: one number, or the start and the end of a range. */
export type SliderValue = number | [number, number];

/** Color of the filled part of the track and of the thumbs. */
export type SliderVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the track and of the thumbs. */
export type SliderSize = 'xs' | 'sm' | 'md' | 'lg';

/** Validation state of a slider, set by its messages. */
export type SliderStatus = 'default' | 'success' | 'error';

/** Mark on the track, with an optional text below it. */
export interface SliderMark {
  /** Value where the mark sits. */
  value: number;
  /** Text below the mark. */
  label?: string;
}

/** Mark placed on the track. */
interface SliderMarkPosition extends SliderMark {
  /** Position along the track, from 0 to 100. */
  percent: number;
  /** Whether the mark is inside the filled part of the track. */
  active: boolean;
}

let nextSliderId = 0;

/**
 * Slider built on native `<input type="range">` elements, so the keyboard
 * (arrows, Page Up, Page Down, Home, End), screen readers and form submission
 * work natively. With `range` it has two thumbs for a start and an end. It
 * works with Angular forms (`ngModel`, `formControl`) and with `[(value)]`.
 */
@Component({
  selector: 'ohmyui-slider',
  standalone: true,
  templateUrl: './slider.html',
  styleUrl: './slider.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SliderComponent),
      multi: true,
    },
  ],
})
export class SliderComponent implements ControlValueAccessor, OnChanges {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly i18n = inject(OhmyuiI18n);

  /** Id of the native input, unique on the page. */
  readonly inputId = `ohmyui-slider-${++nextSliderId}`;

  /** Name of the value, above the track. */
  @Input() label = '';
  /** Accessible name of the slider when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the slider. */
  @Input() hint = '';
  /** Error message below the slider; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the slider; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the filled part of the track and of the thumbs. */
  @Input() variant: SliderVariant = 'primary';
  /** Size of the track and of the thumbs. */
  @Input() size: SliderSize = 'md';
  /** Lowest value. */
  @Input() min = 0;
  /** Highest value. */
  @Input() max = 100;
  /** Distance between two values the slider can take. */
  @Input() step = 1;
  /** Whether the slider has two thumbs, for the start and the end of a range. */
  @Input() range = false;
  /**
   * Current value: a number, or `[start, end]` with `range`. A value outside
   * the limits or between two steps moves to the nearest allowed value.
   */
  @Input() value: SliderValue = 0;
  /** Marks on the track, with an optional text below each one. */
  @Input() marks: SliderMark[] = [];
  /** Whether the current value appears above the track, next to the label. */
  @Input() showValue = false;
  /**
   * Text of a value, such as `(value) => value + ' €'`. It is shown with
   * `showValue` and read by screen readers.
   */
  @Input() formatValue: ((value: number) => string) | null = null;
  /** Whether the slider is disabled. */
  @Input() disabled = false;
  /**
   * `name` of the native input; with `range`, the inputs are named
   * `<name>-start` and `<name>-end`.
   */
  @Input() name = '';

  /** Emitted while the user moves a thumb. */
  @Output() valueChange = new EventEmitter<SliderValue>();
  /** Emitted when the user releases a thumb or changes the value with a key. */
  @Output() committed = new EventEmitter<SliderValue>();

  @ViewChild('rail', { static: true }) private rail?: ElementRef<HTMLElement>;

  /** Values of the thumbs: one, or the start and the end of the range. */
  thumbs: number[] = [0];

  private lastThumb = 1;
  private dragging: number | null = null;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: SliderValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): SliderStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Id of the message below the slider, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.inputId}-hint`
      : null;
  }

  /** Text of the current value, above the track. */
  get valueText(): string {
    return this.thumbs.map((value) => this.text(value)).join(' – ');
  }

  /** Start of the filled part of the track, from 0 to 100. */
  get startPercent(): number {
    return this.range ? this.percent(this.thumbs[0]) : 0;
  }

  /** End of the filled part of the track, from 0 to 100. */
  get endPercent(): number {
    return this.percent(this.thumbs[this.thumbs.length - 1]);
  }

  /** Index of the thumb drawn above the other one. */
  get topThumb(): number {
    const [start, end] = this.thumbs;
    if (this.range && start === end) {
      // Let the thumb that can still move come first.
      return start >= (this.min + this.max) / 2 ? 0 : 1;
    }
    return this.lastThumb;
  }

  /** Marks inside the limits, with their position. */
  get markPositions(): SliderMarkPosition[] {
    const [start, end] = this.range ? this.thumbs : [this.min, this.thumbs[0]];
    return this.marks
      .filter((mark) => mark.value >= this.min && mark.value <= this.max)
      .map((mark) => ({
        ...mark,
        percent: this.percent(mark.value),
        active: mark.value >= start && mark.value <= end,
      }));
  }

  /** Classes of the slider. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-slider--${this.variant}`]: true,
      [`ohmyui-slider--${this.size}`]: true,
      'ohmyui-slider--range': this.range,
      'ohmyui-slider--invalid': this.status === 'error',
      'ohmyui-slider--valid': this.status === 'success',
      'ohmyui-slider--disabled': this.disabled,
    };
  }

  /** Id of the native input of a thumb. */
  thumbId(index: number): string {
    if (!this.range) return this.inputId;
    return `${this.inputId}-${index === 0 ? 'start' : 'end'}`;
  }

  /** `name` of the native input of a thumb, or null without a name. */
  thumbName(index: number): string | null {
    if (!this.name) return null;
    if (!this.range) return this.name;
    return `${this.name}-${index === 0 ? 'start' : 'end'}`;
  }

  /** Accessible name of a thumb, or null when the label names it. */
  thumbLabel(index: number): string | null {
    if (!this.range) return this.label ? null : this.ariaLabel || null;
    const messages = this.i18n.messages().slider;
    const part = index === 0 ? messages.start : messages.end;
    const name = this.label || this.ariaLabel;
    return name ? `${name}, ${part}` : part;
  }

  /** Text of a value read by screen readers, or null for the number. */
  thumbValueText(value: number): string | null {
    return this.formatValue ? this.formatValue(value) : null;
  }

  ngOnChanges(): void {
    this.thumbs = this.normalize(this.value);
  }

  /** Moves a thumb while the user drags it or presses a key. */
  onThumbInput(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = this.setThumb(index, Number(input.value));
    // Keep the start before the end, also in the native input.
    if (Number(input.value) !== value) input.value = String(value);
  }

  /** Emits the value when the user releases a thumb. */
  onThumbChange(): void {
    this.committed.emit(this.currentValue);
  }

  /** Brings the thumb that the user is using above the other one. */
  onThumbFocus(index: number): void {
    this.lastThumb = index;
  }

  /** Marks the control as touched when a thumb loses focus. */
  onThumbBlur(): void {
    this.onTouched();
  }

  /**
   * Moves the nearest thumb of a range to a pointer pressed on the track, and
   * lets the user drag it from there.
   */
  onTrackPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement;
    if (
      !this.range ||
      this.disabled ||
      event.button !== 0 ||
      target.tagName === 'INPUT'
    ) {
      return;
    }
    event.preventDefault();
    const value = this.valueAt(event.clientX);
    const [start, end] = this.thumbs;
    let index = value - start <= end - value ? 0 : 1;
    if (value < start) index = 0;
    if (value > end) index = 1;
    this.dragging = index;
    this.lastThumb = index;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.setThumb(index, value);
    const inputs = (
      event.currentTarget as HTMLElement
    ).querySelectorAll<HTMLInputElement>('input');
    inputs[index]?.focus({ preventScroll: true });
  }

  /** Moves the dragged thumb of a range. */
  onTrackPointerMove(event: PointerEvent): void {
    if (this.dragging === null) return;
    this.setThumb(this.dragging, this.valueAt(event.clientX));
  }

  /** Ends the drag of a thumb of a range. */
  onTrackPointerUp(): void {
    if (this.dragging === null) return;
    this.dragging = null;
    this.committed.emit(this.currentValue);
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: SliderValue | null): void {
    this.value = value ?? (this.range ? [this.min, this.max] : this.min);
    this.thumbs = this.normalize(this.value);
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: SliderValue) => void): void {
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

  /** Value of the slider for the thumbs as they are now. */
  private get currentValue(): SliderValue {
    return this.range ? [this.thumbs[0], this.thumbs[1]] : this.thumbs[0];
  }

  /**
   * Sets the value of a thumb, kept on a step, inside the limits and on its
   * side of the other thumb, and emits the new value when it changes.
   */
  private setThumb(index: number, raw: number): number {
    let value = this.snap(raw);
    if (this.range) {
      value =
        index === 0
          ? Math.min(value, this.thumbs[1])
          : Math.max(value, this.thumbs[0]);
    }
    if (value !== this.thumbs[index]) {
      const thumbs = [...this.thumbs];
      thumbs[index] = value;
      this.thumbs = thumbs;
      this.value = this.currentValue;
      this.onChange(this.value);
      this.valueChange.emit(this.value);
      this.cdr.markForCheck();
    }
    return value;
  }

  /** Thumbs for a value, kept on a step and inside the limits. */
  private normalize(value: SliderValue | null): number[] {
    if (this.range) {
      const pair = Array.isArray(value) ? value : [this.min, value ?? this.max];
      const start = this.snap(pair[0]);
      const end = this.snap(pair[1]);
      return start <= end ? [start, end] : [end, start];
    }
    const single = Array.isArray(value) ? value[1] : value;
    return [this.snap(single ?? this.min)];
  }

  /** Nearest value on a step, inside the limits. */
  private snap(value: number): number {
    const max = Math.max(this.min, this.max);
    const step = this.step > 0 ? this.step : 1;
    const steps = Math.round((value - this.min) / step);
    const decimals = (String(step).split('.')[1] ?? '').length;
    const snapped = Number((this.min + steps * step).toFixed(decimals));
    // As in native sliders, a max that is not on a step is out of reach.
    const last = this.min + Math.floor((max - this.min) / step) * step;
    return Math.min(
      Math.max(snapped, this.min),
      Number(last.toFixed(decimals)),
    );
  }

  /** Position of a value along the track, from 0 to 100. */
  private percent(value: number): number {
    const span = this.max - this.min;
    return span > 0 ? ((value - this.min) / span) * 100 : 0;
  }

  /** Value under a horizontal position of the pointer. */
  private valueAt(clientX: number): number {
    const box = this.rail?.nativeElement.getBoundingClientRect();
    if (!box || box.width === 0) return this.min;
    const ratio = Math.min(Math.max((clientX - box.left) / box.width, 0), 1);
    return this.min + ratio * (this.max - this.min);
  }

  /** Text of a value. */
  private text(value: number): string {
    return this.formatValue ? this.formatValue(value) : String(value);
  }
}
