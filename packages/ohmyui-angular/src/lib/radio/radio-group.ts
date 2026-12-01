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
 * @file radio-group.ts
 * @description RadioGroupComponent (`ohmyui-radio-group`): a group of radio
 * buttons with a legend, a description for each option, a hint and error or
 * success messages, in eight colors and four sizes, vertical or horizontal,
 * as plain options or as cards. It works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/** Value of a radio option. */
export type RadioValue = string | number;

/** Option of a radio group. */
export interface RadioOption {
  /** Text of the option. */
  label: string;
  /** Value of the option, emitted with its type. */
  value: RadioValue;
  /** Help text below the label of the option. */
  description?: string;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
}

/** Color of the chosen option. */
export type RadioVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the radio buttons and of their labels. */
export type RadioSize = 'xs' | 'sm' | 'md' | 'lg';

/** Direction of the options. */
export type RadioOrientation = 'vertical' | 'horizontal';

/** Look of the options: plain, or cards with a border. */
export type RadioAppearance = 'default' | 'card';

/** Side of the radio button where the label sits. */
export type RadioLabelPosition = 'left' | 'right';

/** Validation state of a radio group, set by its messages. */
export type RadioStatus = 'default' | 'success' | 'error';

let nextRadioGroupId = 0;

/**
 * Group of radio buttons built on native `<input type="radio">` inside a
 * `<fieldset>`, so the arrow keys, screen readers and form submission work
 * natively. It works with Angular forms (`ngModel`, `formControl`) and with
 * `[(value)]`; values keep their type and nothing chosen is `null`.
 */
@Component({
  selector: 'ohmyui-radio-group',
  standalone: true,
  templateUrl: './radio-group.html',
  styleUrl: './radio-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RadioGroupComponent),
      multi: true,
    },
  ],
  host: { '(focusout)': 'onFocusOut($event)' },
})
export class RadioGroupComponent implements ControlValueAccessor {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Id of the group, unique on the page. */
  readonly groupId = `ohmyui-radio-group-${++nextRadioGroupId}`;

  /** Options, in order. */
  @Input() options: RadioOption[] = [];

  /** Chosen value, or `null` when nothing is chosen. */
  @Input()
  set value(value: RadioValue | null | undefined) {
    this.selected.set(value ?? null);
  }
  get value(): RadioValue | null {
    return this.selected();
  }

  /** Name of the group, shown in the legend. */
  @Input() label = '';
  /** Accessible name of the group when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the options. */
  @Input() hint = '';
  /** Error message below the options; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the options; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the chosen option. */
  @Input() variant: RadioVariant = 'primary';
  /** Size of the radio buttons and of their labels. */
  @Input() size: RadioSize = 'md';
  /** Direction of the options. */
  @Input() orientation: RadioOrientation = 'vertical';
  /** Look of the options. */
  @Input() appearance: RadioAppearance = 'default';
  /** Side of the radio button where the label sits. */
  @Input() labelPosition: RadioLabelPosition = 'right';
  /** Whether a choice is required; it adds a mark to the legend. */
  @Input() required = false;
  /** Whether every option is disabled. */
  @Input() disabled = false;
  /** `name` of the native inputs. A unique name when empty. */
  @Input() name = '';

  /** Emits the value when the user chooses an option. */
  @Output() valueChange = new EventEmitter<RadioValue>();

  private readonly selected = signal<RadioValue | null>(null);

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: RadioValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): RadioStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** `name` of the native inputs. */
  get groupName(): string {
    return this.name || this.groupId;
  }

  /** Id of the message below the options, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.groupId}-hint`
      : null;
  }

  /** Classes of the group. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-radio-group--${this.variant}`]: true,
      [`ohmyui-radio-group--${this.size}`]: true,
      [`ohmyui-radio-group--${this.orientation}`]: true,
      'ohmyui-radio-group--card': this.appearance === 'card',
      'ohmyui-radio-group--label-left': this.labelPosition === 'left',
      'ohmyui-radio-group--invalid': this.status === 'error',
      'ohmyui-radio-group--valid': this.status === 'success',
      'ohmyui-radio-group--disabled': this.disabled,
    };
  }

  /**
   * Id of the input of an option.
   *
   * @param index Index of the option.
   */
  optionId(index: number): string {
    return `${this.groupId}-option-${index}`;
  }

  /**
   * Whether an option is chosen.
   *
   * @param option The option.
   */
  isChecked(option: RadioOption): boolean {
    return this.selected() === option.value;
  }

  /**
   * Chooses an option when the user checks its input.
   *
   * @param option The option.
   */
  choose(option: RadioOption): void {
    if (this.disabled || option.disabled) return;
    this.selected.set(option.value);
    this.onChange(option.value);
    this.valueChange.emit(option.value);
  }

  /** Marks the control as touched when the focus leaves the group. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: RadioValue | null): void {
    this.selected.set(value ?? null);
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: RadioValue) => void): void {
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
}
