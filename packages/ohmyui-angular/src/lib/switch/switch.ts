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
 * @file switch.ts
 * @description SwitchComponent (`ohmyui-switch`): an on/off switch with a
 * label, an optional text for each state, a hint and error or success
 * messages, in eight colors and four sizes, with the label on either side.
 * It works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

/** Color of the switch when it is on. */
export type SwitchVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the switch and of its label. */
export type SwitchSize = 'xs' | 'sm' | 'md' | 'lg';

/** Side of the switch where the label sits. */
export type SwitchLabelPosition = 'left' | 'right';

/** Validation state of a switch, set by its messages. */
export type SwitchStatus = 'default' | 'success' | 'error';

let nextSwitchId = 0;

/**
 * On/off switch built on a native `<input type="checkbox" role="switch">`,
 * so Space, screen readers and form submission work natively. It works with
 * Angular forms (`ngModel`, `formControl`) and with `[(checked)]`.
 */
@Component({
  selector: 'ohmyui-switch',
  standalone: true,
  templateUrl: './switch.html',
  styleUrl: './switch.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SwitchComponent),
      multi: true,
    },
  ],
})
export class SwitchComponent implements ControlValueAccessor {
  private readonly cdr = inject(ChangeDetectorRef);

  /** Id of the native input, unique on the page. */
  readonly inputId = `ohmyui-switch-${++nextSwitchId}`;

  /** Name of the setting, next to the switch. */
  @Input() label = '';
  /** Text next to the label while the switch is on, such as "On". */
  @Input() labelOn = '';
  /** Text next to the label while the switch is off, such as "Off". */
  @Input() labelOff = '';
  /** Accessible name of the switch when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the switch. */
  @Input() hint = '';
  /** Error message below the switch; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the switch; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the switch when it is on. */
  @Input() variant: SwitchVariant = 'primary';
  /** Size of the switch and of its label. */
  @Input() size: SwitchSize = 'md';
  /** Side of the switch where the label sits. */
  @Input() labelPosition: SwitchLabelPosition = 'right';
  /** Whether the switch is disabled. */
  @Input() disabled = false;
  /** `name` of the native input. */
  @Input() name = '';
  /** Whether the switch is on. */
  @Input() checked = false;

  /** Emits when the user turns the switch on or off. */
  @Output() checkedChange = new EventEmitter<boolean>();

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (checked: boolean) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): SwitchStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Text of the current state, or an empty string. */
  get stateText(): string {
    return this.checked ? this.labelOn : this.labelOff;
  }

  /**
   * Whether screen readers skip the text of the state: the switch already
   * says whether it is on. It is read only when it is the only name.
   */
  get stateHidden(): boolean {
    return !!(this.label || this.ariaLabel);
  }

  /** Id of the message below the switch, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.inputId}-hint`
      : null;
  }

  /** Classes of the switch. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-switch--${this.variant}`]: true,
      [`ohmyui-switch--${this.size}`]: true,
      'ohmyui-switch--label-left': this.labelPosition === 'left',
      'ohmyui-switch--checked': this.checked,
      'ohmyui-switch--invalid': this.status === 'error',
      'ohmyui-switch--valid': this.status === 'success',
      'ohmyui-switch--disabled': this.disabled,
    };
  }

  /** Updates `checked` and emits it when the user toggles the input. */
  onInputChange(event: Event): void {
    this.checked = (event.target as HTMLInputElement).checked;
    this.onChange(this.checked);
    this.checkedChange.emit(this.checked);
  }

  /** Marks the control as touched when the input loses focus. */
  onInputBlur(): void {
    this.onTouched();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(checked: boolean | null): void {
    this.checked = !!checked;
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (checked: boolean) => void): void {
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
