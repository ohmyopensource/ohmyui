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
 * @file rating.ts
 * @description RatingComponent (`ohmyui-rating`): a rating with stars, or
 * another icon, chosen with the pointer or the keyboard, with half values, a
 * text for each value, a label and messages; or shown read-only with any
 * fraction, such as an average. Eight colors and five sizes; it works with
 * Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideDynamicIcon, LucideIconData, LucideStar } from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Color of the filled icons. */
export type RatingVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the icons. */
export type RatingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a rating, set by its messages. */
export type RatingStatus = 'default' | 'success' | 'error';

/** A value that the user can choose, with its radio button. */
export interface RatingOption {
  /** The value. */
  value: number;
  /** Id of the radio button. */
  id: string;
  /** Whether the value covers only the first half of its icon. */
  half: boolean;
}

/** An icon of the rating and how much of it is filled. */
export interface RatingItem {
  /** Position of the icon, from 0. */
  index: number;
  /** Share of the icon that is filled, from 0 to 100. */
  fill: number;
  /** The values of the icon: the half and the whole, or only the whole. */
  options: RatingOption[];
}

let nextRatingId = 0;

/**
 * Rating with stars, or another icon set with `icon`. Each value is a native
 * radio button, hidden behind its icon, so the arrow keys, screen readers
 * and form submission work as in a radio group; with `allowHalf` the first
 * half of each icon is a value too. The icons fill under the pointer before
 * the click, and with `clearable` a click on the chosen value, or Space,
 * clears it. `labels` gives a text to each value ("Poor" to "Excellent").
 * With `readonly` the rating is an image with any fraction of an icon, for
 * an average. It works with Angular forms (`ngModel`, `formControl`) and
 * with `[(value)]`; no rating is `null`.
 */
@Component({
  selector: 'ohmyui-rating',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './rating.html',
  styleUrl: './rating.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingComponent),
      multi: true,
    },
  ],
  host: { '(focusout)': 'onFocusOut($event)' },
})
export class RatingComponent implements ControlValueAccessor {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Id of the rating, unique on the page. */
  readonly ratingId = `ohmyui-rating-${++nextRatingId}`;

  /** The rating, or `null` without a rating. */
  @Input()
  set value(value: number | null | undefined) {
    this.current.set(typeof value === 'number' ? value : null);
  }
  get value(): number | null {
    return this.current();
  }

  /** Number of icons, which is the highest rating. */
  @Input()
  set max(max: number) {
    this.count.set(Math.max(1, Math.floor(max) || 1));
  }
  get max(): number {
    return this.count();
  }

  /** Whether the first half of each icon is a value, as 3.5. */
  @Input()
  set allowHalf(allowHalf: boolean) {
    this.half.set(allowHalf);
  }
  get allowHalf(): boolean {
    return this.half();
  }

  /** Icon of the rating; a star when not set. */
  @Input() icon: LucideIconData | null = null;
  /**
   * Texts of the values, from the first icon to the last ("Poor" to
   * "Excellent"), shown next to the icons and read by screen readers with
   * the value. A half value takes the text of its icon.
   */
  @Input() labels: string[] = [];
  /** Whether the value is shown as a number next to the icons. */
  @Input() showValue = false;
  /** Whether a click on the chosen value, or Space, clears the rating. */
  @Input() clearable = true;
  /** Whether the rating is only shown, as an image, and cannot change. */
  @Input() readonly = false;
  /** Label above the icons. */
  @Input() label = '';
  /** Accessible name of the rating when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the icons. */
  @Input() hint = '';
  /** Error message below the icons; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the icons; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the filled icons. */
  @Input() variant: RatingVariant = 'warning';
  /** Size of the icons. */
  @Input() size: RatingSize = 'md';
  /** Whether a rating is required; it adds a mark to the label. */
  @Input() required = false;
  /** Whether the rating cannot change. */
  @Input() disabled = false;
  /** `name` of the native inputs. A unique name when empty. */
  @Input() name = '';

  /** Emits the rating when the user changes it; `null` when cleared. */
  @Output() valueChange = new EventEmitter<number | null>();

  /** Value under the pointer, shown in place of the rating. */
  readonly hovered = signal<number | null>(null);
  /** Value whose radio button has the keyboard focus. */
  readonly focused = signal<number | null>(null);

  private readonly current = signal<number | null>(null);
  private readonly count = signal(5);
  private readonly half = signal(false);

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: number | null) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** Value shown by the icons: the one under the pointer, or the rating. */
  readonly shown = computed(() => this.hovered() ?? this.current());

  /** The icons, with their fill and their values. */
  readonly items = computed<RatingItem[]>(() => {
    const shown = this.shown() ?? 0;
    const half = this.half();
    return Array.from({ length: this.count() }, (_, index) => ({
      index,
      fill: Math.round(Math.min(1, Math.max(0, shown - index)) * 1000) / 10,
      options: half
        ? [this.option(index + 0.5, true), this.option(index + 1, false)]
        : [this.option(index + 1, false)],
    }));
  });

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['rating'] {
    return this.i18n.messages().rating;
  }

  /** The icon shown. */
  get iconData(): LucideIconData {
    return this.icon ?? LucideStar.icon;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): RatingStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** `name` of the native inputs. */
  get groupName(): string {
    return this.name || this.ratingId;
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.ratingId}-label`;
  }

  /** Id of the message below the icons. */
  get hintId(): string {
    return `${this.ratingId}-hint`;
  }

  /** Id of the message below the icons, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? this.hintId
      : null;
  }

  /** Accessible name of the group when it has no label, otherwise null. */
  get groupLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.texts.label;
  }

  /** Text of the read-only rating for screen readers ("Rated 4.5 out of 5"). */
  get readonlyLabel(): string {
    const value = this.current();
    const text =
      value === null
        ? this.texts.notRated
        : interpolate(this.texts.rated, {
            value: this.formatNumber(Math.min(value, this.count())),
            max: this.formatNumber(this.count()),
          });
    const name = this.label ? '' : this.ariaLabel;
    return name ? `${name}, ${text}` : text;
  }

  /** Number shown next to the icons, or an empty text. */
  get numberText(): string {
    const shown = this.shown();
    return this.showValue && shown !== null ? this.formatNumber(shown) : '';
  }

  /** Text of the value shown next to the icons, or an empty text. */
  get labelText(): string {
    const shown = this.shown();
    return shown === null ? '' : this.labelOf(shown);
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-rating--${this.variant}`]: true,
      [`ohmyui-rating--${this.size}`]: true,
      'ohmyui-rating--readonly': this.readonly,
      'ohmyui-rating--invalid': this.status === 'error',
      'ohmyui-rating--valid': this.status === 'success',
      'ohmyui-rating--disabled': this.disabled,
    };
  }

  /**
   * Accessible name of a value: "3 stars", or "3 out of 5" with another
   * icon, followed by its text when `labels` has one.
   *
   * @param value The value.
   */
  optionLabel(value: number): string {
    const number = this.formatNumber(value);
    const name = this.icon
      ? interpolate(this.texts.outOf, {
          value: number,
          max: this.formatNumber(this.count()),
        })
      : interpolate(value === 1 ? this.texts.star : this.texts.stars, {
          value: number,
        });
    const label = this.labelOf(value);
    return label ? `${name}, ${label}` : name;
  }

  /**
   * Whether a value is the rating.
   *
   * @param value The value.
   */
  isChecked(value: number): boolean {
    return this.current() === value;
  }

  /**
   * Whether an icon is under the pointer.
   *
   * @param item The icon.
   */
  isHovered(item: RatingItem): boolean {
    const hovered = this.hovered();
    return hovered !== null && Math.ceil(hovered) === item.index + 1;
  }

  /**
   * Whether the radio button of a value of an icon has the keyboard focus.
   *
   * @param item The icon.
   */
  isFocused(item: RatingItem): boolean {
    const focused = this.focused();
    return focused !== null && Math.ceil(focused) === item.index + 1;
  }

  /** Sets the rating when the user checks the radio button of a value. */
  choose(value: number): void {
    if (this.disabled) return;
    this.setValue(value);
  }

  /**
   * Clears the rating when the user clicks the chosen value. A click on
   * another value checks it first and changes the rating in `change`, which
   * comes after the click.
   */
  onInputClick(event: MouseEvent, value: number): void {
    if (!this.canClear(value)) return;
    (event.target as HTMLInputElement).checked = false;
    this.setValue(null);
  }

  /**
   * Clears the rating when the user presses Space on the chosen value:
   * browsers fire no click for Space on a checked radio button.
   */
  onInputKeydown(event: KeyboardEvent, value: number): void {
    if (event.key !== ' ' || !this.canClear(value)) return;
    event.preventDefault();
    (event.target as HTMLInputElement).checked = false;
    this.setValue(null);
  }

  /** Shows a value under the pointer. */
  onPointerEnter(value: number): void {
    if (this.disabled) return;
    this.hovered.set(value);
  }

  /** Shows the rating again when the pointer leaves the icons. */
  onPointerLeave(): void {
    this.hovered.set(null);
  }

  /** Marks the icon of a value focused with the keyboard. */
  onInputFocus(event: FocusEvent, value: number): void {
    const input = event.target as HTMLInputElement;
    this.focused.set(input.matches(':focus-visible') ? value : null);
  }

  /** Clears the focus mark. */
  onInputBlur(): void {
    this.focused.set(null);
  }

  /** Marks the control as touched when the focus leaves the rating. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: number | null): void {
    this.current.set(typeof value === 'number' ? value : null);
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

  /** Whether the rating can be cleared from a value: it is the rating. */
  private canClear(value: number): boolean {
    return !this.disabled && this.clearable && this.current() === value;
  }

  /** Sets the rating and emits it. */
  private setValue(value: number | null): void {
    if (value === this.current()) return;
    this.current.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /** A value of an icon and the id of its radio button. */
  private option(value: number, half: boolean): RatingOption {
    return { value, half, id: `${this.ratingId}-${value * 2}` };
  }

  /** Text of a value from `labels`: a half value takes its icon's text. */
  private labelOf(value: number): string {
    return value > 0 ? (this.labels[Math.ceil(value) - 1] ?? '') : '';
  }

  /** A number in the current language, with at most one decimal. */
  private formatNumber(value: number): string {
    return new Intl.NumberFormat(this.i18n.locale(), {
      maximumFractionDigits: 1,
    }).format(value);
  }
}
