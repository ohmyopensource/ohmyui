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
 * @file select.ts
 * @description SelectComponent (`ohmyui-select`): a field that opens a list
 * of options, with a label, messages, search, option groups, single or
 * multiple choice, a clear button and a loading state, in seven colors, three
 * appearances and five sizes. It works with Angular forms.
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
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideCheck,
  LucideChevronDown,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideIconData,
  LucideLoaderCircle,
  LucideSearch,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '../i18n/messages';

/** Value of an option. */
export type SelectValue = string | number;

/** Option of a select. */
export interface SelectOption {
  /** Text of the option. */
  label: string;
  /** Value of the option, emitted with its type. */
  value: SelectValue;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
  /** Name of the group of the option. */
  group?: string;
}

/** Color of the focused field and of the check of the chosen options. */
export type SelectVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type SelectAppearance = 'outline' | 'filled' | 'ghost';

/** Size of a select. */
export type SelectSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a select, set by its messages. */
export type SelectStatus = 'default' | 'success' | 'error';

let nextSelectId = 0;

/** Pause in milliseconds after which typed letters start a new search. */
const TYPEAHEAD_RESET = 500;

/** Space in pixels between the field and the list. */
const PANEL_OFFSET = 4;

/**
 * Text in lower case and without accents, to compare labels.
 *
 * @param text The text.
 */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase();
}

/**
 * Field that opens a list of options, like a native select, with search,
 * groups and multiple choice. It follows the select-only combobox pattern:
 * the field keeps the focus, or the search field while the list is open, and
 * the arrow keys, Home, End and typed letters move through the options. It
 * works with Angular forms (`ngModel`, `formControl`) and with `[(value)]`;
 * values keep their type and an empty single select is `null`. It fills the
 * width of its container.
 */
@Component({
  selector: 'ohmyui-select',
  standalone: true,
  imports: [LucideDynamicIcon, FieldValueDirective],
  templateUrl: './select.html',
  styleUrl: './select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  host: {
    '(click)': 'onClick($event)',
    '(mousedown)': 'onMouseDown($event)',
    '(mousemove)': 'onMouseMove($event)',
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class SelectComponent implements ControlValueAccessor, OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the closed and open list. */
  readonly chevronIcon: LucideIconData = LucideChevronDown.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the chosen options. */
  readonly checkIcon: LucideIconData = LucideCheck.icon;
  /** Icon of the search field. */
  readonly searchIcon: LucideIconData = LucideSearch.icon;
  /** Icon of the loading state. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /** Options, in the order of the list; grouped options gather in groups. */
  @Input()
  set options(options: SelectOption[] | null | undefined) {
    this.allOptions.set(options ?? []);
  }
  get options(): SelectOption[] {
    return this.allOptions();
  }

  /**
   * Chosen value: one value, or an array with `multiple`. `null` or an empty
   * array when nothing is chosen.
   */
  @Input()
  set value(value: SelectValue | SelectValue[] | null | undefined) {
    this.selected.set(this.toArray(value));
  }
  get value(): SelectValue | SelectValue[] | null {
    const values = this.selected();
    return this.multiple ? [...values] : (values[0] ?? null);
  }

  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /**
   * Text of the field when nothing is chosen. "Select an option" when empty.
   */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field and of the check of the chosen options. */
  @Input() variant: SelectVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: SelectAppearance = 'outline';
  /** Size of the field and of the list. */
  @Input() size: SelectSize = 'md';
  /** Whether more than one option can be chosen. */
  @Input() multiple = false;
  /** Whether the list has a search field. */
  @Input() searchable = false;
  /** Placeholder of the search field. "Search…" when empty. */
  @Input() searchPlaceholder = '';
  /** Whether a button clears the chosen value. */
  @Input() clearable = false;
  /** Whether the select is disabled. */
  @Input() disabled = false;
  /** Whether a value is required; it adds a mark to the label. */
  @Input() required = false;
  /**
   * Whether the options are loading: a spinner shows and the list stays closed.
   */
  @Input() loading = false;
  /** Maximum height of the list in pixels. */
  @Input() maxHeight = 260;
  /** Id of the field, for the label and the messages. */
  @Input() selectId = `ohmyui-select-${++nextSelectId}`;

  /** Emits the value when the user changes it. */
  @Output() valueChange = new EventEmitter<
    SelectValue | SelectValue[] | null
  >();
  /** Emits the chosen option, or the chosen options with `multiple`. */
  @Output() selectChange = new EventEmitter<
    SelectOption | SelectOption[] | null
  >();
  /** Emits when the clear button clears the value. */
  @Output() cleared = new EventEmitter<void>();
  /** Emits when the list opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emits when the list closes. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('search') private search?: ElementRef<HTMLInputElement>;
  @ViewChild('list') private list?: ElementRef<HTMLElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;

  /** Whether the list is open. */
  readonly isOpen = signal(false);
  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Index of the highlighted option among the shown ones, or -1. */
  readonly activeIndex = signal(-1);
  /** Text of the search field. */
  readonly query = signal('');
  /** Side of the field where the list opens. */
  readonly placement = signal<'bottom' | 'top'>('bottom');

  private readonly allOptions = signal<SelectOption[]>([]);
  private readonly selected = signal<SelectValue[]>([]);

  /**
   * Shown options in groups, in the order of their first option, each with
   * its index in the list. Options without a group form a group without label.
   */
  readonly groups = computed(() => {
    const query = normalize(this.query().trim());
    const groups: {
      label: string;
      items: { option: SelectOption; index: number }[];
    }[] = [];
    for (const option of this.allOptions()) {
      if (query && !normalize(option.label).includes(query)) continue;
      const label = option.group ?? '';
      let group = groups.find((item) => item.label === label);
      if (!group) {
        group = { label, items: [] };
        groups.push(group);
      }
      group.items.push({ option, index: 0 });
    }
    let index = 0;
    for (const item of groups.flatMap((group) => group.items)) {
      item.index = index++;
    }
    return groups;
  });

  /** Shown options, in the order of the list. */
  readonly visibleOptions = computed(() =>
    this.groups().flatMap((group) => group.items.map((item) => item.option)),
  );

  private typed = '';
  private typeTimer?: ReturnType<typeof setTimeout>;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  private onChange: (value: SelectValue | SelectValue[] | null) => void =
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.typeTimer));
  }

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['select'] {
    return this.i18n.messages().select;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): SelectStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether a value is chosen. */
  get hasValue(): boolean {
    return this.selected().length > 0;
  }

  /** The chosen options, in the order they were chosen. */
  get selectedOptions(): SelectOption[] {
    return this.selected()
      .map((value) => this.allOptions().find((o) => o.value === value))
      .filter((option): option is SelectOption => option !== undefined);
  }

  /** Text of the field: the chosen option, a count or the placeholder. */
  get displayLabel(): string {
    const values = this.selected();
    if (values.length === 0) return this.placeholderText;
    if (values.length > 1) {
      return interpolate(this.texts.selected, { count: values.length });
    }
    const option = this.allOptions().find((o) => o.value === values[0]);
    return option ? option.label : String(values[0]);
  }

  /** Text of the field when nothing is chosen. */
  get placeholderText(): string {
    return this.placeholder || this.texts.placeholder;
  }

  /** Placeholder of the search field. */
  get searchPlaceholderText(): string {
    return this.searchPlaceholder || this.texts.searchPlaceholder;
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.placeholderText;
  }

  /** Whether the clear button is shown. */
  get showClear(): boolean {
    return this.clearable && this.hasValue && !this.disabled && !this.loading;
  }

  /** Whether the icon of the validation state is shown. */
  get showStatusIcon(): boolean {
    return this.status !== 'default' && !this.showClear;
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.selectId}-label`;
  }

  /** Id of the list. */
  get listboxId(): string {
    return `${this.selectId}-listbox`;
  }

  /** Id of the message below the field, or null without a message. */
  get describedById(): string | null {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.selectId}-hint`
      : null;
  }

  /** Id of the highlighted option, or null. */
  get activeId(): string | null {
    const index = this.activeIndex();
    return this.isOpen() && index >= 0 ? this.optionId(index) : null;
  }

  /** Text that screen readers hear when a search changes the options. */
  get resultsText(): string {
    if (!this.isOpen() || !this.query().trim()) return '';
    const count = this.visibleOptions().length;
    return count === 0
      ? this.texts.noResults
      : interpolate(this.texts.results, { count });
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-select--${this.size}`]: true,
      [`ohmyui-select--${this.variant}`]: true,
      [`ohmyui-select--${this.appearance}`]: true,
      'ohmyui-select--open': this.isOpen(),
      'ohmyui-select--up': this.placement() === 'top',
      'ohmyui-select--focused': this.isFocused() || this.isOpen(),
      'ohmyui-select--invalid': this.status === 'error',
      'ohmyui-select--valid': this.status === 'success',
      'ohmyui-select--disabled': this.disabled,
      'ohmyui-select--loading': this.loading,
      'ohmyui-select--two-icons': this.showClear || this.showStatusIcon,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['multiple'] && !this.multiple && this.selected().length > 1) {
      this.selected.set(this.selected().slice(0, 1));
    }
    if ((changes['disabled'] || changes['loading']) && this.isOpen()) {
      if (this.disabled || this.loading) this.close();
    }
    if (changes['options'] && this.isOpen()) {
      const count = this.visibleOptions().length;
      if (this.activeIndex() >= count) {
        this.activeIndex.set(this.firstEnabled());
      }
    }
  }

  /**
   * Id of a shown option.
   *
   * @param index Index of the option in the list.
   */
  optionId(index: number): string {
    return `${this.selectId}-option-${index}`;
  }

  /**
   * Id of the label of a group.
   *
   * @param index Index of the group.
   */
  groupId(index: number): string {
    return `${this.selectId}-group-${index}`;
  }

  /**
   * Whether an option is chosen.
   *
   * @param option The option.
   */
  isSelected(option: SelectOption): boolean {
    return this.selected().includes(option.value);
  }

  /**
   * Opens the list and highlights the chosen option, or the first one.
   *
   * @param highlight Option to highlight: `first`, `last` or an index.
   */
  open(highlight?: 'first' | 'last' | number): void {
    if (this.isOpen() || this.disabled || this.loading) return;
    this.query.set('');
    this.placement.set('bottom');
    this.isOpen.set(true);
    const chosen = this.visibleOptions().findIndex((option) =>
      this.isSelected(option),
    );
    if (typeof highlight === 'number') this.activeIndex.set(highlight);
    else if (highlight === 'last') this.activeIndex.set(this.lastEnabled());
    else if (highlight === 'first') this.activeIndex.set(this.firstEnabled());
    else this.activeIndex.set(chosen >= 0 ? chosen : this.firstEnabled());
    this.cdr.markForCheck();
    afterNextRender(
      () => {
        if (!this.isOpen()) return;
        this.place();
        this.scrollToActive();
        const target = this.searchable ? this.search : this.trigger;
        target?.nativeElement.focus({ preventScroll: true });
        this.cdr.markForCheck();
      },
      { injector: this.injector },
    );
    this.opened.emit();
  }

  /**
   * Closes the list.
   *
   * @param restoreFocus Whether the focus goes back to the field.
   */
  close(restoreFocus = false): void {
    if (!this.isOpen()) return;
    if (restoreFocus) this.focus();
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.query.set('');
    this.cdr.markForCheck();
    this.closed.emit();
  }

  /** Opens or closes the list. */
  toggle(): void {
    if (this.isOpen()) this.close(true);
    else this.open();
  }

  /** Moves the focus to the field. */
  focus(): void {
    this.trigger?.nativeElement.focus({ preventScroll: true });
  }

  /**
   * Chooses an option. A single select closes; with `multiple` the option is
   * added or removed and the list stays open.
   *
   * @param option The option.
   */
  selectOption(option: SelectOption): void {
    if (option.disabled) return;
    if (this.multiple) {
      const values = this.selected();
      this.commit(
        values.includes(option.value)
          ? values.filter((value) => value !== option.value)
          : [...values, option.value],
      );
      return;
    }
    if (!(this.hasValue && this.selected()[0] === option.value)) {
      this.commit([option.value]);
    }
    this.close(true);
  }

  /** Clears the value, emits `cleared` and moves the focus to the field. */
  clear(): void {
    this.commit([]);
    this.onTouched();
    this.cleared.emit();
    this.focus();
  }

  /** Marks the field as focused. */
  onTriggerFocus(): void {
    this.isFocused.set(true);
  }

  /** Marks the field as not focused. */
  onTriggerBlur(): void {
    this.isFocused.set(false);
  }

  /** Keys of the field: open, move through the options, choose, close. */
  onTriggerKeydown(event: KeyboardEvent): void {
    const open = this.isOpen();
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        const edge = down ? 'first' : 'last';
        if (!open) this.open(event.altKey || this.hasValue ? undefined : edge);
        else if (event.altKey && !down) this.chooseActive();
        else this.move(down ? 1 : -1);
        return;
      }
      case 'Home':
      case 'End': {
        event.preventDefault();
        const first = event.key === 'Home';
        if (!open) this.open(first ? 'first' : 'last');
        else this.setActive(first ? this.firstEnabled() : this.lastEnabled());
        return;
      }
      case 'Enter':
      case ' ':
        if (event.key === ' ' && this.typed) break;
        event.preventDefault();
        if (open) this.chooseActive();
        else this.open();
        return;
      case 'Escape':
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
        return;
      case 'Tab':
        if (open) this.closeForTab();
        return;
    }
    if (!this.isPrintable(event)) return;
    event.preventDefault();
    if (this.searchable) {
      // Keep the letters typed before the search field takes the focus.
      const text = open ? this.query() + event.key : event.key;
      this.open();
      this.query.set(text);
      this.activeIndex.set(this.firstEnabled());
      if (open) this.search?.nativeElement.focus({ preventScroll: true });
      return;
    }
    this.typeahead(event.key);
  }

  /** Keys of the search field: move through the options, choose, close. */
  onSearchKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        this.move(event.key === 'ArrowDown' ? 1 : -1);
        return;
      case 'Enter':
        event.preventDefault();
        this.chooseActive();
        return;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
        return;
      case 'Tab':
        this.closeForTab();
        return;
    }
  }

  /** Filters the options with the search text. */
  onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(this.firstEnabled());
    this.scrollToActive();
  }

  /** Chooses an option on click and focuses the field on a label click. */
  onClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target?.closest('.ohmyui-select__label')) {
      // A label click would click the field and open the list: only focus it.
      event.preventDefault();
      this.focus();
      return;
    }
    const option = this.visibleOptions()[this.indexAt(target)];
    if (option) this.selectOption(option);
  }

  /** Keeps the focus in the field while the pointer is in the list. */
  onMouseDown(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target?.closest('.ohmyui-select__panel')) return;
    if (target === this.search?.nativeElement) return;
    event.preventDefault();
  }

  /** Highlights the option under the pointer. */
  onMouseMove(event: MouseEvent): void {
    const index = this.indexAt(event.target as Element | null);
    const option = this.visibleOptions()[index];
    if (!option || option.disabled) return;
    if (index !== this.activeIndex()) this.activeIndex.set(index);
  }

  /** Closes the list and marks the control as touched when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep the list open.
    if (next !== null) this.close();
  }

  /** Closes the list on a pointer press outside of the component. */
  onDocumentPointerDown(event: Event): void {
    if (!this.isOpen()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }
    this.close();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: SelectValue | SelectValue[] | null): void {
    this.selected.set(this.toArray(value));
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(
    fn: (value: SelectValue | SelectValue[] | null) => void,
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
    if (disabled) this.close();
    this.cdr.markForCheck();
  }

  /** Sets the chosen values and emits them. */
  private commit(values: SelectValue[]): void {
    this.selected.set(values);
    const value = this.value;
    this.onChange(value);
    this.valueChange.emit(value);
    const options = this.selectedOptions;
    this.selectChange.emit(this.multiple ? options : (options[0] ?? null));
  }

  /**
   * Closes the list before Tab moves the focus: the focus goes back to the
   * field and the list leaves the page at once, so Tab continues from the
   * field and does not land in the list.
   */
  private closeForTab(): void {
    this.focus();
    this.close();
    this.cdr.detectChanges();
  }

  private chooseActive(): void {
    const option = this.visibleOptions()[this.activeIndex()];
    if (option) this.selectOption(option);
    else this.close(true);
  }

  private toArray(
    value: SelectValue | SelectValue[] | null | undefined,
  ): SelectValue[] {
    if (value === null || value === undefined || value === '') return [];
    return Array.isArray(value) ? [...value] : [value];
  }

  /** Index in the list of the option that contains an element, or -1. */
  private indexAt(target: Element | null): number {
    const element = target?.closest<HTMLElement>('.ohmyui-select__option');
    return element ? Number(element.dataset['index']) : -1;
  }

  private isPrintable(event: KeyboardEvent): boolean {
    return (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    );
  }

  private firstEnabled(): number {
    return this.visibleOptions().findIndex((option) => !option.disabled);
  }

  private lastEnabled(): number {
    const options = this.visibleOptions();
    for (let i = options.length - 1; i >= 0; i--) {
      if (!options[i].disabled) return i;
    }
    return -1;
  }

  /** Highlights the next or the previous enabled option, without wrapping. */
  private move(step: 1 | -1): void {
    const options = this.visibleOptions();
    let index = this.activeIndex();
    if (index < 0 && step < 0) index = options.length;
    for (index += step; index >= 0 && index < options.length; index += step) {
      if (!options[index].disabled) {
        this.setActive(index);
        return;
      }
    }
  }

  private setActive(index: number): void {
    if (index < 0) return;
    this.activeIndex.set(index);
    this.scrollToActive();
  }

  /**
   * Highlights the next option that starts with the typed letters and opens
   * the list. Typing the same letter again moves through the options that
   * start with it.
   */
  private typeahead(key: string): void {
    clearTimeout(this.typeTimer);
    this.typed += normalize(key);
    this.typeTimer = setTimeout(() => (this.typed = ''), TYPEAHEAD_RESET);
    const repeated = [...this.typed].every((char) => char === this.typed[0]);
    const term = repeated ? this.typed[0] : this.typed;
    const options = this.visibleOptions();
    const current = this.activeIndex();
    const start = term.length === 1 ? current + 1 : Math.max(current, 0);
    for (let step = 0; step < options.length; step++) {
      const index = (start + step) % options.length;
      const option = options[index];
      if (option.disabled || !normalize(option.label).startsWith(term)) {
        continue;
      }
      if (this.isOpen()) this.setActive(index);
      else this.open(index);
      return;
    }
  }

  /** Scrolls the list to the highlighted option after the next render. */
  private scrollToActive(): void {
    afterNextRender(
      () => {
        const list = this.list?.nativeElement;
        const option = list?.querySelector<HTMLElement>(
          `[data-index="${this.activeIndex()}"]`,
        );
        if (!list || !option) return;
        const top = option.offsetTop;
        const bottom = top + option.offsetHeight;
        if (top < list.scrollTop) list.scrollTop = top;
        else if (bottom > list.scrollTop + list.clientHeight) {
          list.scrollTop = bottom - list.clientHeight;
        }
      },
      { injector: this.injector },
    );
  }

  /** Opens the list above the field when it does not fit below. */
  private place(): void {
    const view = this.document.defaultView;
    const panel = this.panel?.nativeElement;
    const field = this.trigger?.nativeElement;
    if (!view || !panel || !field) return;
    const rect = field.getBoundingClientRect();
    const below = view.innerHeight - rect.bottom - PANEL_OFFSET;
    const above = rect.top - PANEL_OFFSET;
    const height = panel.offsetHeight;
    this.placement.set(below < height && above > below ? 'top' : 'bottom');
  }
}
