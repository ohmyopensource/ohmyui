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
 * @file toggle-group.ts
 * @description ToggleGroupComponent (`ohmyui-toggle-group`): a row of
 * toggle buttons joined together, as a segmented control, where one option
 * or several are chosen, with text, icons or both, a label and messages.
 * Eight colors, three appearances and four sizes; it works with Angular
 * forms.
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
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';

/** Value of an option of a toggle group. */
export type ToggleGroupValue = string | number;

/** Option of a toggle group. */
export interface ToggleGroupOption {
  /** Text of the option; with `iconOnly`, read only by screen readers. */
  label: string;
  /** Value of the option, emitted with its type. */
  value: ToggleGroupValue;
  /** Icon before the text. */
  icon?: LucideIconData | null;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
}

/** Color of the chosen options. */
export type ToggleGroupVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/**
 * Look of the group: the options on a track, joined inside a border, or
 * apart without a border.
 */
export type ToggleGroupAppearance = 'filled' | 'outline' | 'ghost';

/** Size of the options. */
export type ToggleGroupSize = 'xs' | 'sm' | 'md' | 'lg';

/** Validation state of a toggle group, set by its messages. */
export type ToggleGroupStatus = 'default' | 'success' | 'error';

let nextToggleGroupId = 0;

/**
 * Row of toggle buttons joined together, as a segmented control. Without
 * `multiple` one option is chosen, as in a radio group (a view, a period,
 * an alignment); with `multiple` each option is on or off, as a checkbox
 * (the styles of a text). Each option is a native radio button or checkbox
 * behind its button, so Tab, the arrow keys, Space, screen readers and form
 * submission work natively. It works with Angular forms (`ngModel`,
 * `formControl`) and with `[(value)]`: a value or `null` without
 * `multiple`, a list of values in the order of the options with it.
 */
@Component({
  selector: 'ohmyui-toggle-group',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './toggle-group.html',
  styleUrl: './toggle-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ToggleGroupComponent),
      multi: true,
    },
  ],
  host: { '(focusout)': 'onFocusOut($event)' },
})
export class ToggleGroupComponent implements ControlValueAccessor {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Id of the group, unique on the page. */
  readonly groupId = `ohmyui-toggle-group-${++nextToggleGroupId}`;

  /** Options, in order. */
  @Input() options: ToggleGroupOption[] = [];

  /**
   * Chosen option: its value, or `null` when none is chosen; with
   * `multiple`, the list of the chosen values.
   */
  @Input()
  set value(value: ToggleGroupValue | ToggleGroupValue[] | null | undefined) {
    this.selected.set(this.toList(value));
  }
  get value(): ToggleGroupValue | ToggleGroupValue[] | null {
    const selected = this.selected();
    return this.multiple ? [...selected] : (selected[0] ?? null);
  }

  /** Whether several options can be chosen, each on or off. */
  @Input() multiple = false;
  /**
   * Whether the options show only their icons; screen readers still read
   * their text.
   */
  @Input() iconOnly = false;
  /** Whether the options share the whole width of the container. */
  @Input() fullWidth = false;
  /** Name of the group, shown above the options. */
  @Input() label = '';
  /** Accessible name of the group when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the options. */
  @Input() hint = '';
  /** Error message below the options; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the options; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the chosen options. */
  @Input() variant: ToggleGroupVariant = 'primary';
  /** Look of the group. */
  @Input() appearance: ToggleGroupAppearance = 'filled';
  /** Size of the options. */
  @Input() size: ToggleGroupSize = 'md';
  /** Whether a choice is required; it adds a mark to the label. */
  @Input() required = false;
  /** Whether every option is disabled. */
  @Input() disabled = false;
  /** `name` of the native inputs. A unique name when empty. */
  @Input() name = '';

  /** Emits the value when the user chooses an option or turns one off. */
  @Output() valueChange = new EventEmitter<
    ToggleGroupValue | ToggleGroupValue[] | null
  >();

  private readonly selected = signal<ToggleGroupValue[]>([]);

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  private onChange: (
    value: ToggleGroupValue | ToggleGroupValue[] | null,
  ) => void =
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): ToggleGroupStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** `name` of the native inputs. */
  get groupName(): string {
    return this.name || this.groupId;
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.groupId}-label`;
  }

  /** Id of the message below the options. */
  get hintId(): string {
    return `${this.groupId}-hint`;
  }

  /** Id of the message below the options, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? this.hintId
      : null;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-toggle-group--${this.variant}`]: true,
      [`ohmyui-toggle-group--${this.appearance}`]: true,
      [`ohmyui-toggle-group--${this.size}`]: true,
      'ohmyui-toggle-group--full-width': this.fullWidth,
      'ohmyui-toggle-group--icon-only': this.iconOnly,
      'ohmyui-toggle-group--invalid': this.status === 'error',
      'ohmyui-toggle-group--valid': this.status === 'success',
      'ohmyui-toggle-group--disabled': this.disabled,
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
  isChecked(option: ToggleGroupOption): boolean {
    return this.selected().includes(option.value);
  }

  /**
   * Chooses an option, or turns it on or off with `multiple`, when the user
   * changes its input.
   *
   * @param option The option.
   * @param event The `change` event of its input.
   */
  toggle(option: ToggleGroupOption, event: Event): void {
    if (this.disabled || option.disabled) return;
    const checked = (event.target as HTMLInputElement).checked;
    if (!this.multiple) {
      this.setSelected([option.value]);
      return;
    }
    const values = new Set(this.selected());
    if (checked) values.add(option.value);
    else values.delete(option.value);
    this.setSelected(
      this.options
        .map((item) => item.value)
        .filter((value) => values.has(value)),
    );
  }

  /** Marks the control as touched when the focus leaves the group. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: ToggleGroupValue | ToggleGroupValue[] | null): void {
    this.selected.set(this.toList(value));
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(
    fn: (value: ToggleGroupValue | ToggleGroupValue[] | null) => void,
  ): void {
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

  /** Sets the chosen values and emits the value. */
  private setSelected(values: ToggleGroupValue[]): void {
    this.selected.set(values);
    const value = this.value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /** A value as a list: empty for `null`, one item for a single value. */
  private toList(
    value: ToggleGroupValue | ToggleGroupValue[] | null | undefined,
  ): ToggleGroupValue[] {
    if (value === null || value === undefined) return [];
    return Array.isArray(value) ? [...value] : [value];
  }
}
