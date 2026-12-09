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
 * @file combobox.ts
 * @description ComboboxComponent (`ohmyui-combobox`): a text field that
 * filters a list of options while the user types, with a label, messages,
 * groups, a second line on the options, free text, a clear button, a loading
 * state and a search event for options that come from a server, in seven
 * colors, three appearances and five sizes. It works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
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
import {
  LucideChevronDown,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideIconData,
  LucideLoaderCircle,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  filterItems,
  firstEnabled,
  lastEnabled,
  normalizeText,
  orderItems,
  stepEnabled,
} from '@ohmyopensource/ohmyui-core-js';
import { ListboxPanelComponent } from '../listbox/listbox-panel';

/** Value of a combobox: the value of an option, or the typed text. */
export type ComboboxValue = string | number;

/** Option of a combobox. */
export interface ComboboxOption {
  /** Text of the option, shown in the field once chosen. */
  label: string;
  /** Value of the option, emitted with its type. */
  value: ComboboxValue;
  /** Second line of the option, in a smaller and lighter text. */
  description?: string;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
  /** Name of the group of the option. */
  group?: string;
}

/**
 * How the typed text filters the options: options that contain it, options
 * that start with it, or no filter, when the options come already filtered,
 * for example from a server through `searchChange`.
 */
export type ComboboxFilter = 'contains' | 'startsWith' | 'none';

/** Color of the focused field and of the check of the chosen option. */
export type ComboboxVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type ComboboxAppearance = 'outline' | 'filled' | 'ghost';

/** Size of a combobox. */
export type ComboboxSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a combobox, set by its messages. */
export type ComboboxStatus = 'default' | 'success' | 'error';

let nextComboboxId = 0;

/**
 * Text field with a list of options that the typed text filters. It follows
 * the editable combobox pattern with list autocomplete: the field keeps the
 * focus, Arrow Down and Arrow Up move through the options, Enter chooses
 * one and Escape closes the list. While the user types, the first matching
 * option is highlighted, so that Enter chooses it. When the field loses the
 * focus, a text that matches a label chooses that option; with `allowCustom`
 * any other text becomes the value, otherwise the field goes back to the
 * chosen option. It works with Angular forms (`ngModel`, `formControl`) and
 * with `[(value)]`; an empty combobox is `null`. It fills the width of its
 * container.
 */
@Component({
  selector: 'ohmyui-combobox',
  standalone: true,
  imports: [LucideDynamicIcon, ListboxPanelComponent, FieldValueDirective],
  templateUrl: './combobox.html',
  styleUrl: './combobox.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ComboboxComponent),
      multi: true,
    },
  ],
  host: {
    '(click)': 'onClick($event)',
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class ComboboxComponent implements ControlValueAccessor, OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the button that opens the list. */
  readonly chevronIcon: LucideIconData = LucideChevronDown.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the loading state. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /** Options, in the order of the list; grouped options gather in groups. */
  @Input()
  set options(options: ComboboxOption[] | null | undefined) {
    this.allOptions.set(options ?? []);
  }
  get options(): ComboboxOption[] {
    return this.allOptions();
  }

  /**
   * Chosen value: the value of an option, or the typed text with
   * `allowCustom`. `null` when nothing is chosen.
   */
  @Input()
  set value(value: ComboboxValue | null | undefined) {
    this.current.set(value ?? null);
  }
  get value(): ComboboxValue | null {
    return this.current();
  }

  /** How the typed text filters the options. */
  @Input()
  set filter(filter: ComboboxFilter) {
    this.filterMode.set(filter);
  }
  get filter(): ComboboxFilter {
    return this.filterMode();
  }

  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text of the empty field. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field and of the check of the chosen option. */
  @Input() variant: ComboboxVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: ComboboxAppearance = 'outline';
  /** Size of the field and of the list. */
  @Input() size: ComboboxSize = 'md';
  /** Whether a text that matches no option becomes the value. */
  @Input() allowCustom = false;
  /** Whether a button clears the value and the text. */
  @Input() clearable = false;
  /** Whether the combobox is disabled. */
  @Input() disabled = false;
  /** Whether a value is required; it adds a mark to the label. */
  @Input() required = false;
  /** Whether the options are loading: the list shows a loading row. */
  @Input() loading = false;
  /** Number of typed characters before the list opens while typing. */
  @Input() minLength = 0;
  /** Pause in milliseconds after the last key before `searchChange`. */
  @Input() debounce = 300;
  /** Maximum height of the list in pixels. */
  @Input() maxHeight = 280;
  /** Id of the field, for the label and the messages. */
  @Input() comboboxId = `ohmyui-combobox-${++nextComboboxId}`;

  /** Emits the value when the user changes it. */
  @Output() valueChange = new EventEmitter<ComboboxValue | null>();
  /** Emits the chosen option, or null for free text or no value. */
  @Output() optionChange = new EventEmitter<ComboboxOption | null>();
  /**
   * Emits the typed text after a pause, to load the options from a server.
   */
  @Output() searchChange = new EventEmitter<string>();
  /** Emits when the clear button or Escape clears the value. */
  @Output() cleared = new EventEmitter<void>();
  /** Emits when the list opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emits when the list closes. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('input', { static: true })
  private input?: ElementRef<HTMLInputElement>;

  /** Whether the list is open. */
  readonly isOpen = signal(false);
  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Index of the highlighted option among the shown ones, or -1. */
  readonly activeIndex = signal(-1);
  /** Text of the field. */
  readonly text = signal('');
  /** Whether the user typed since the field showed the chosen option. */
  readonly typed = signal(false);

  private readonly allOptions = signal<ComboboxOption[]>([]);
  private readonly current = signal<ComboboxValue | null>(null);
  private readonly filterMode = signal<ComboboxFilter>('contains');

  /** Typed text that filters the options, empty until the user types. */
  readonly query = computed(() => (this.typed() ? this.text() : ''));

  /** Shown options, in the order of the list. */
  readonly shownOptions = computed(() =>
    orderItems(filterItems(this.allOptions(), this.query(), this.filterMode())),
  );

  private searchTimer?: ReturnType<typeof setTimeout>;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: ComboboxValue | null) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.searchTimer));
  }

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['combobox'] {
    return this.i18n.messages().combobox;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): ComboboxStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether a value is chosen. */
  get hasValue(): boolean {
    return this.current() !== null;
  }

  /** The chosen option, or null for free text or no value. */
  get selectedOption(): ComboboxOption | null {
    const value = this.current();
    return this.allOptions().find((option) => option.value === value) ?? null;
  }

  /** Values that show a check in the list. */
  get selectedValues(): ComboboxValue[] {
    const value = this.current();
    return value === null ? [] : [value];
  }

  /**
   * Whether the list shows: free text with no matching option and nothing
   * loading leaves it closed, since there is nothing to choose.
   */
  get listVisible(): boolean {
    return (
      this.isOpen() &&
      (this.shownOptions().length > 0 || this.loading || !this.allowCustom)
    );
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.placeholder || null;
  }

  /** Whether the clear button is shown. */
  get showClear(): boolean {
    return (
      this.clearable && !this.disabled && (this.hasValue || this.text() !== '')
    );
  }

  /** Whether the icon of the validation state is shown. */
  get showStatusIcon(): boolean {
    return this.status !== 'default' && !this.showClear;
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.comboboxId}-label`;
  }

  /** Id of the list. */
  get listboxId(): string {
    return `${this.comboboxId}-listbox`;
  }

  /** Id of the message below the field, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.comboboxId}-hint`
      : null;
  }

  /** Id of the highlighted option, or null. */
  get activeId(): string | null {
    const index = this.activeIndex();
    return this.listVisible && index >= 0
      ? `${this.listboxId}-option-${index}`
      : null;
  }

  /** Text that screen readers hear when the typed text changes the list. */
  get resultsText(): string {
    if (!this.listVisible || !this.typed()) return '';
    if (this.loading) return this.texts.loading;
    const count = this.shownOptions().length;
    return count === 0
      ? this.texts.noResults
      : interpolate(this.texts.results, { count });
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-combobox--${this.size}`]: true,
      [`ohmyui-combobox--${this.variant}`]: true,
      [`ohmyui-combobox--${this.appearance}`]: true,
      'ohmyui-combobox--open': this.listVisible,
      'ohmyui-combobox--focused': this.isFocused() || this.listVisible,
      'ohmyui-combobox--invalid': this.status === 'error',
      'ohmyui-combobox--valid': this.status === 'success',
      'ohmyui-combobox--disabled': this.disabled,
      'ohmyui-combobox--two-icons': this.showClear || this.showStatusIcon,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value']) this.typed.set(false);
    if ((changes['value'] || changes['options']) && !this.typed()) {
      this.syncText();
    }
    if (changes['options'] && this.isOpen()) {
      // Options that arrive while the user types: highlight the first match.
      if (this.typed()) this.activeIndex.set(this.defaultActive());
      else if (this.activeIndex() >= this.shownOptions().length) {
        this.activeIndex.set(-1);
      }
    }
    if (changes['disabled'] && this.disabled) this.close();
  }

  /**
   * Opens the list. Without typed text it shows all the options, with the
   * chosen one highlighted.
   *
   * @param highlight Option to highlight when none is chosen: none, the
   * first or the last one. Typed text always highlights the first match.
   */
  open(highlight: 'none' | 'first' | 'last' = 'none'): void {
    if (this.isOpen() || this.disabled) return;
    if (this.text().trim().length < this.minLength && this.typed()) return;
    this.isOpen.set(true);
    if (this.typed()) {
      this.activeIndex.set(this.defaultActive());
    } else {
      const options = this.shownOptions();
      let index = options.findIndex(
        (option) => option.value === this.current(),
      );
      if (index < 0 && highlight === 'first') index = firstEnabled(options);
      if (index < 0 && highlight === 'last') index = lastEnabled(options);
      this.activeIndex.set(index);
    }
    this.cdr.markForCheck();
    this.opened.emit();
  }

  /** Closes the list and keeps the text. */
  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.cdr.markForCheck();
    this.closed.emit();
  }

  /** Moves the focus to the field. */
  focus(): void {
    this.input?.nativeElement.focus({ preventScroll: true });
  }

  /**
   * Chooses a shown option: the field shows its label and the list closes.
   *
   * @param index Index of the option in the list.
   */
  choose(index: number): void {
    const option = this.shownOptions()[index];
    if (!option || option.disabled) return;
    this.typed.set(false);
    this.setText(option.label);
    this.setValue(option.value);
    this.close();
  }

  /** Clears the value and the text, emits `cleared` and focuses the field. */
  clear(): void {
    this.reset();
    this.onTouched();
    this.focus();
  }

  /** Highlights an option under the pointer. */
  onActivate(index: number): void {
    this.activeIndex.set(index);
  }

  /** Filters the options with the typed text and opens the list. */
  onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.text.set(text);
    this.typed.set(true);
    this.search(text);
    if (text.trim().length < this.minLength) {
      this.close();
      return;
    }
    if (this.isOpen()) this.activeIndex.set(this.defaultActive());
    else this.open();
  }

  /** Opens the list when the field is clicked. */
  onInputClick(): void {
    if (!this.isOpen()) this.open();
  }

  /** Focuses the field on a label click without opening the list. */
  onClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target?.closest('.ohmyui-combobox__label')) return;
    // A label click would click the field and open the list: only focus it.
    event.preventDefault();
    this.focus();
  }

  /** Opens or closes the list from the button at the end of the field. */
  onToggleClick(): void {
    if (this.isOpen()) {
      this.close();
      return;
    }
    this.focus();
    this.open();
  }

  /** Marks the field as focused. */
  onFocus(): void {
    this.isFocused.set(true);
  }

  /** Marks the field as not focused. */
  onBlur(): void {
    this.isFocused.set(false);
  }

  /** Keys of the field: open, move through the options, choose, close. */
  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        if (!this.listVisible) {
          if (event.altKey && !down) return;
          this.open(event.altKey ? 'none' : down ? 'first' : 'last');
          return;
        }
        if (event.altKey && !down) {
          this.close();
          return;
        }
        this.setActive(
          stepEnabled(this.shownOptions(), this.activeIndex(), down ? 1 : -1),
        );
        return;
      }
      case 'Enter':
        if (this.listVisible && this.activeIndex() >= 0) {
          event.preventDefault();
          this.choose(this.activeIndex());
        } else if (this.typed() || this.listVisible) {
          event.preventDefault();
          this.commitText();
          this.close();
        }
        return;
      case 'Escape':
        if (this.listVisible) {
          this.close();
        } else if (this.typed()) {
          this.close();
          this.typed.set(false);
          this.syncText();
        } else if (this.text()) {
          this.reset();
        } else {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /** Commits the text and closes the list when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    this.commitText();
    this.close();
  }

  /** Commits the text and closes the list on a press outside. */
  onDocumentPointerDown(event: Event): void {
    if (!this.isOpen() && !this.typed()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }
    this.commitText();
    this.close();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: ComboboxValue | null): void {
    this.current.set(value ?? null);
    this.typed.set(false);
    this.syncText();
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: ComboboxValue | null) => void): void {
    this.onChange = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.close();
    this.cdr.markForCheck();
  }

  /**
   * Turns the typed text into the value: a matching label chooses its
   * option, an empty text clears the value, and any other text becomes the
   * value with `allowCustom` or gives way to the chosen option.
   */
  private commitText(): void {
    if (!this.typed()) return;
    this.typed.set(false);
    const text = this.text().trim();
    if (!text) {
      this.setValue(null);
    } else {
      const term = normalizeText(text);
      const match = this.allOptions().find(
        (option) => !option.disabled && normalizeText(option.label) === term,
      );
      if (match) this.setValue(match.value);
      else if (this.allowCustom) this.setValue(text);
    }
    this.syncText();
  }

  /** Clears the value and the text and emits `cleared`. */
  private reset(): void {
    this.close();
    this.typed.set(false);
    this.setText('');
    this.setValue(null);
    this.cleared.emit();
  }

  /** Sets the value and emits it when it changes. */
  private setValue(value: ComboboxValue | null): void {
    if (value === this.current()) return;
    this.current.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
    this.optionChange.emit(this.selectedOption);
  }

  /** Shows the label of the chosen option, or the free text, in the field. */
  private syncText(): void {
    const value = this.current();
    this.setText(
      value === null ? '' : (this.selectedOption?.label ?? String(value)),
    );
  }

  /**
   * Sets the text and writes it in the field at once, so that a key pressed
   * before the next render edits the new text.
   */
  private setText(text: string): void {
    this.text.set(text);
    const field = this.input?.nativeElement;
    if (field && field.value !== text) field.value = text;
  }

  /**
   * Option to highlight while the user types: the first match, or with
   * `allowCustom` the option whose label is the typed text, so that Enter
   * keeps the free text otherwise.
   */
  private defaultActive(): number {
    const options = this.shownOptions();
    if (!this.allowCustom) return firstEnabled(options);
    const term = normalizeText(this.text().trim());
    return options.findIndex(
      (option) => !option.disabled && normalizeText(option.label) === term,
    );
  }

  private setActive(index: number): void {
    if (index >= 0) this.activeIndex.set(index);
  }

  /** Emits the typed text after the pause of `debounce`. */
  private search(text: string): void {
    clearTimeout(this.searchTimer);
    if (this.debounce <= 0) {
      this.searchChange.emit(text);
      return;
    }
    this.searchTimer = setTimeout(() => {
      this.searchChange.emit(text);
    }, this.debounce);
  }
}
