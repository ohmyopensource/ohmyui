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
 * @file tag-input.ts
 * @description TagInputComponent (`ohmyui-tag-input`): a field that turns
 * the typed text into tags, with a label, messages, separators, pasted lists,
 * a limit, suggestions in a list, a clear button and a counter, in seven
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
  stepEnabled,
  type ListboxItem,
} from '@ohmyopensource/ohmyui-core-js';
import { ListboxPanelComponent } from '../listbox/listbox-panel';

/** Color of the focused field and of the focused tag. */
export type TagInputVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type TagInputAppearance = 'outline' | 'filled' | 'ghost';

/** Size of a tag input. */
export type TagInputSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a tag input, set by its messages. */
export type TagInputStatus = 'default' | 'success' | 'error';

let nextTagInputId = 0;

/** No-break space that makes a repeated announcement differ from the last. */
const REPEAT_MARK = String.fromCharCode(0xa0);

/** Characters that always separate the tags of a pasted text. */
const PASTE_BREAKS = /[\n\r\t]/;

/**
 * Escapes a text for a regular expression.
 *
 * @param text The text.
 */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Field that turns the typed text into tags. Enter or a separator adds the
 * text as a tag, a pasted list adds one tag for each item, and Backspace in
 * the empty field removes the last tag. Arrow Left in the empty field moves
 * to the remove buttons of the tags, where the arrows move between them and
 * Backspace or Delete removes one. With `suggestions` the field is a
 * combobox with a list of the suggestions that match the typed text. Screen
 * readers hear the tags that are added and removed. It works with Angular
 * forms (`ngModel`, `formControl`) and with `[(value)]`; the value is an
 * array of strings. It fills the width of its container.
 */
@Component({
  selector: 'ohmyui-tag-input',
  standalone: true,
  imports: [LucideDynamicIcon, ListboxPanelComponent, FieldValueDirective],
  templateUrl: './tag-input.html',
  styleUrl: './tag-input.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagInputComponent),
      multi: true,
    },
  ],
  host: {
    '(click)': 'onClick($event)',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class TagInputComponent implements ControlValueAccessor, OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the remove buttons and of the clear button. */
  readonly removeIcon: LucideIconData = LucideX.icon;
  /** Icon of the loading state. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /** Tags, in the order they were added. */
  @Input()
  set value(value: string[] | null | undefined) {
    this.tags.set([...(value ?? [])]);
  }
  get value(): string[] {
    return [...this.tags()];
  }

  /**
   * Suggestions shown in a list while the user types. Null for a field
   * without a list; an empty array for suggestions that come later, for
   * example from a server through `searchChange`.
   */
  @Input()
  set suggestions(suggestions: string[] | null | undefined) {
    this.allSuggestions.set(suggestions ?? null);
  }
  get suggestions(): string[] | null {
    return this.allSuggestions();
  }

  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text of the empty field, shown while there are no tags. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field and of the focused tag. */
  @Input() variant: TagInputVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: TagInputAppearance = 'outline';
  /** Size of the field and of the tags. */
  @Input() size: TagInputSize = 'md';
  /** Keys that add the typed text as a tag, besides Enter. */
  @Input() separators: string[] = [','];
  /** Maximum number of tags, with a counter below the field; 0 for none. */
  @Input() maxTags = 0;
  /** Whether the same tag can be added twice, compared without case. */
  @Input() allowDuplicates = false;
  /** Whether any text can be a tag, or only the suggestions. */
  @Input() allowCustom = true;
  /** Whether the typed text becomes a tag when the field loses the focus. */
  @Input() addOnBlur = true;
  /** Whether a button removes all the tags. */
  @Input() clearable = false;
  /** Whether the tag input is disabled. */
  @Input() disabled = false;
  /** Whether a tag is required; it adds a mark to the label. */
  @Input() required = false;
  /** Whether the suggestions are loading. */
  @Input() loading = false;
  /** Pause in milliseconds after the last key before `searchChange`. */
  @Input() debounce = 300;
  /** Maximum height of the list of suggestions in pixels. */
  @Input() maxHeight = 280;
  /** Id of the field, for the label and the messages. */
  @Input() tagInputId = `ohmyui-tag-input-${++nextTagInputId}`;

  /** Emits the tags when the user changes them. */
  @Output() valueChange = new EventEmitter<string[]>();
  /** Emits a tag that the user added. */
  @Output() added = new EventEmitter<string>();
  /** Emits a tag that the user removed. */
  @Output() removed = new EventEmitter<string>();
  /**
   * Emits the typed text after a pause, to load the suggestions from a
   * server.
   */
  @Output() searchChange = new EventEmitter<string>();

  @ViewChild('input', { static: true })
  private input?: ElementRef<HTMLInputElement>;

  /** The tags. */
  readonly tags = signal<string[]>([]);
  /** Text of the field. */
  readonly text = signal('');
  /** Whether the list of suggestions is open. */
  readonly isOpen = signal(false);
  /** Whether the field or a tag has the focus. */
  readonly isFocused = signal(false);
  /** Index of the highlighted suggestion among the shown ones, or -1. */
  readonly activeIndex = signal(-1);
  /** Last change that screen readers hear: a tag added or removed. */
  readonly announcement = signal('');

  private readonly allSuggestions = signal<string[] | null>(null);

  /** Suggestions that match the typed text and are not tags yet. */
  readonly shownSuggestions = computed<ListboxItem[]>(() => {
    const taken = new Set(this.tags().map(normalizeText));
    const items = (this.allSuggestions() ?? [])
      .filter((item) => !taken.has(normalizeText(item)))
      .map((item) => ({ label: item, value: item }));
    return filterItems(items, this.text(), 'contains');
  });

  private searchTimer?: ReturnType<typeof setTimeout>;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: string[]) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.searchTimer));
  }

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['tagInput'] {
    return this.i18n.messages().tagInput;
  }

  /** Texts of the list of suggestions, shared with Combobox. */
  get listTexts(): OhmyuiMessages['combobox'] {
    return this.i18n.messages().combobox;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): TagInputStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether the field has a list of suggestions. */
  get hasList(): boolean {
    return this.allSuggestions() !== null;
  }

  /** Whether the tags reached `maxTags`. */
  get isFull(): boolean {
    return this.maxTags > 0 && this.tags().length >= this.maxTags;
  }

  /**
   * Whether the list shows: with free text, no matching suggestion and
   * nothing loading leave it closed, since the text is added as it is.
   */
  get listVisible(): boolean {
    if (!this.hasList || !this.isOpen()) return false;
    if (this.shownSuggestions().length > 0 || this.loading) return true;
    return !this.allowCustom && this.text().trim() !== '';
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.placeholder || null;
  }

  /** Text of the empty field: the placeholder until the first tag. */
  get placeholderText(): string {
    return this.tags().length ? '' : this.placeholder;
  }

  /** Whether the clear button is shown. */
  get showClear(): boolean {
    return this.clearable && !this.disabled && this.tags().length > 0;
  }

  /** Whether the icon of the validation state is shown. */
  get showStatusIcon(): boolean {
    return this.status !== 'default' && !this.showClear;
  }

  /** Number of icons at the end of the field, which keep their room. */
  get iconCount(): number {
    return (
      (this.showClear || this.showStatusIcon ? 1 : 0) + (this.loading ? 1 : 0)
    );
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.tagInputId}-label`;
  }

  /** Id of the list of suggestions. */
  get listboxId(): string {
    return `${this.tagInputId}-listbox`;
  }

  /** Id of the counter. */
  get countId(): string {
    return `${this.tagInputId}-count`;
  }

  /** Ids of the message and of the counter below the field, or null. */
  get describedById(): string | null {
    const ids = [];
    if (this.hint || this.errorMessage || this.successMessage) {
      ids.push(`${this.tagInputId}-hint`);
    }
    if (this.maxTags > 0) ids.push(this.countId);
    return ids.length ? ids.join(' ') : null;
  }

  /** Id of the highlighted suggestion, or null. */
  get activeId(): string | null {
    const index = this.activeIndex();
    return this.listVisible && index >= 0
      ? `${this.listboxId}-option-${index}`
      : null;
  }

  /** Text of the counter for screen readers. */
  get countText(): string {
    return interpolate(this.texts.count, {
      count: this.tags().length,
      max: this.maxTags,
    });
  }

  /**
   * Text that screen readers hear: the last tag added or removed, or the
   * number of suggestions while the user types.
   */
  get statusText(): string {
    const announcement = this.announcement();
    if (announcement) return announcement;
    if (!this.listVisible || !this.text().trim()) return '';
    if (this.loading) return this.listTexts.loading;
    const count = this.shownSuggestions().length;
    return count === 0
      ? this.listTexts.noResults
      : interpolate(this.listTexts.results, { count });
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-tag-input--${this.size}`]: true,
      [`ohmyui-tag-input--${this.variant}`]: true,
      [`ohmyui-tag-input--${this.appearance}`]: true,
      'ohmyui-tag-input--empty': this.tags().length === 0,
      'ohmyui-tag-input--focused': this.isFocused(),
      'ohmyui-tag-input--invalid': this.status === 'error',
      'ohmyui-tag-input--valid': this.status === 'success',
      'ohmyui-tag-input--disabled': this.disabled,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['suggestions'] && this.isOpen()) {
      // Suggestions that arrive while the user types: highlight the first.
      this.activeIndex.set(
        this.text().trim() ? firstEnabled(this.shownSuggestions()) : -1,
      );
    }
    if (changes['disabled'] && this.disabled) this.close();
  }

  /**
   * Label of the remove button of a tag.
   *
   * @param tag The tag.
   */
  removeLabel(tag: string): string {
    return interpolate(this.texts.remove, { tag });
  }

  /**
   * Adds a tag. The text is trimmed; an empty text, a tag beyond `maxTags`,
   * a repeated tag without `allowDuplicates` or a text that is not a
   * suggestion without `allowCustom` is not added. A text that matches a
   * suggestion without case takes the case of the suggestion.
   *
   * @param text Text of the tag.
   * @returns Whether the tag was added.
   */
  add(text: string): boolean {
    let tag = text.trim();
    if (!tag || this.disabled) return false;
    const term = normalizeText(tag);
    const suggestion = this.allSuggestions()?.find(
      (item) => normalizeText(item) === term,
    );
    if (suggestion) tag = suggestion;
    else if (!this.allowCustom) return false;
    if (this.isFull) {
      this.announce(interpolate(this.texts.limit, { max: this.maxTags }));
      return false;
    }
    const tags = this.tags();
    if (
      !this.allowDuplicates &&
      tags.some((item) => normalizeText(item) === term)
    ) {
      this.announce(interpolate(this.texts.duplicate, { tag }));
      return false;
    }
    this.commit([...tags, tag]);
    this.added.emit(tag);
    this.announce(interpolate(this.texts.added, { tag }));
    return true;
  }

  /**
   * Removes the tag at an index.
   *
   * @param index Index of the tag.
   */
  remove(index: number): void {
    const tags = this.tags();
    const tag = tags[index];
    if (tag === undefined || this.disabled) return;
    this.commit(tags.filter((_, i) => i !== index));
    this.removed.emit(tag);
    this.announce(interpolate(this.texts.removed, { tag }));
  }

  /** Removes all the tags and focuses the field. */
  clear(): void {
    const tags = this.tags();
    if (!tags.length) return;
    this.commit([]);
    tags.forEach((tag) => this.removed.emit(tag));
    this.announce(interpolate(this.texts.removed, { tag: tags.join(', ') }));
    this.onTouched();
    this.focus();
  }

  /** Moves the focus to the field. */
  focus(): void {
    this.input?.nativeElement.focus({ preventScroll: true });
  }

  /** Closes the list of suggestions. */
  close(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.activeIndex.set(-1);
    this.cdr.markForCheck();
  }

  /**
   * Adds a shown suggestion as a tag.
   *
   * @param index Index of the suggestion in the list.
   */
  choose(index: number): void {
    const item = this.shownSuggestions()[index];
    if (!item) return;
    if (this.add(item.label)) this.setText('');
    this.close();
  }

  /** Highlights a suggestion under the pointer. */
  onActivate(index: number): void {
    this.activeIndex.set(index);
  }

  /** Keeps the typed text and opens the list of suggestions. */
  onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.text.set(text);
    this.announcement.set('');
    this.search(text);
    if (!this.hasList) return;
    if (!text.trim()) {
      this.close();
      return;
    }
    this.isOpen.set(true);
    this.activeIndex.set(firstEnabled(this.shownSuggestions()));
  }

  /** Splits a pasted list into tags. */
  onPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData('text') ?? '';
    const breaks = this.separatorPattern();
    if (!PASTE_BREAKS.test(pasted) && !(breaks && breaks.test(pasted))) {
      return;
    }
    event.preventDefault();
    const pattern = new RegExp(
      [PASTE_BREAKS.source, breaks?.source].filter(Boolean).join('|'),
    );
    const parts = (this.text() + pasted).split(pattern);
    for (const part of parts) this.add(part);
    this.setText('');
    this.close();
  }

  /**
   * Focuses the field on a click on the label or in the empty part of the
   * field.
   */
  onClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target?.closest('.ohmyui-tag-input__label')) {
      // A label click would click the text field: only focus it.
      event.preventDefault();
      this.focus();
      return;
    }
    if (!target?.closest('.ohmyui-tag-input__field')) return;
    if (target.closest('button, input')) return;
    this.focus();
  }

  /** Marks the field as focused. */
  onFocusIn(): void {
    this.isFocused.set(true);
  }

  /** Keys of the field: add, remove, move to the tags and the list. */
  onKeydown(event: KeyboardEvent): void {
    const field = event.target as HTMLInputElement;
    const atStart = field.selectionStart === 0 && field.selectionEnd === 0;
    if (this.separators.includes(event.key)) {
      event.preventDefault();
      if (this.add(this.text())) this.setText('');
      this.close();
      return;
    }
    switch (event.key) {
      case 'Enter':
        if (this.listVisible && this.activeIndex() >= 0) {
          event.preventDefault();
          this.choose(this.activeIndex());
        } else if (this.text().trim()) {
          event.preventDefault();
          if (this.add(this.text())) this.setText('');
          this.close();
        }
        return;
      case 'Backspace':
        if (this.text() === '' && this.tags().length) {
          event.preventDefault();
          this.remove(this.tags().length - 1);
        }
        return;
      case 'ArrowLeft':
        if (atStart && this.tags().length) {
          event.preventDefault();
          this.close();
          this.focusTag(this.tags().length - 1);
        }
        return;
      case 'ArrowDown':
      case 'ArrowUp': {
        if (!this.hasList) return;
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        const items = this.shownSuggestions();
        if (!this.listVisible) {
          this.isOpen.set(true);
          this.activeIndex.set(down ? firstEnabled(items) : lastEnabled(items));
          return;
        }
        const next = stepEnabled(items, this.activeIndex(), down ? 1 : -1);
        if (next >= 0) this.activeIndex.set(next);
        return;
      }
      case 'Escape':
        if (this.listVisible) this.close();
        else if (this.text()) this.setText('');
        else return;
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /**
   * Keys of the remove button of a tag: move between the tags, remove one,
   * go back to the field.
   *
   * @param event The key event.
   * @param index Index of the tag.
   */
  onTagKeydown(event: KeyboardEvent, index: number): void {
    const last = this.tags().length - 1;
    switch (event.key) {
      case 'ArrowLeft':
        if (index > 0) this.focusTag(index - 1);
        break;
      case 'ArrowRight':
        if (index < last) this.focusTag(index + 1);
        else this.focus();
        break;
      case 'Home':
        this.focusTag(0);
        break;
      case 'End':
        this.focusTag(last);
        break;
      case 'Backspace':
      case 'Delete':
        this.removeAndMove(
          index,
          event.key === 'Backspace' ? 'before' : 'after',
        );
        break;
      case 'Escape':
        this.focus();
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * Removes a tag with its button. A click focuses the field; Enter or Space
   * moves to the next tag, or to the field after the last one.
   *
   * @param event The click event.
   * @param index Index of the tag.
   */
  onRemoveClick(event: MouseEvent, index: number): void {
    if (event.detail === 0) {
      this.removeAndMove(index, 'after');
      return;
    }
    this.remove(index);
    this.focus();
  }

  /** Adds the typed text and closes the list when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.isFocused.set(false);
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    this.leave();
  }

  /** Adds the typed text and closes the list on a press outside. */
  onDocumentPointerDown(event: Event): void {
    if (!this.isOpen() && !this.text()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }
    this.leave();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: string[] | null): void {
    this.tags.set([...(value ?? [])]);
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: string[]) => void): void {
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

  /** Sets the tags and emits them. */
  private commit(tags: string[]): void {
    this.tags.set(tags);
    const value = [...tags];
    this.onChange(value);
    this.valueChange.emit(value);
    this.cdr.markForCheck();
  }

  /** Adds the typed text with `addOnBlur` and closes the list. */
  private leave(): void {
    if (this.addOnBlur && this.text().trim() && this.add(this.text())) {
      this.setText('');
    }
    this.close();
  }

  /**
   * Removes a tag and moves the focus to the tag before or after it, to the
   * tag on the other side when there is none, or to the field when no tag is
   * left.
   *
   * @param index Index of the tag.
   * @param side Tag that takes the focus: the one before or the one after.
   */
  private removeAndMove(index: number, side: 'before' | 'after'): void {
    this.remove(index);
    const count = this.tags().length;
    if (count === 0) {
      this.focus();
      return;
    }
    // Once the tag is gone, the tag after it takes its index.
    const before = index - 1;
    const after = index < count ? index : -1;
    const preferred = side === 'before' ? before : after;
    const other = side === 'before' ? after : before;
    this.focusTag(preferred >= 0 ? preferred : other);
  }

  /** Moves the focus to the remove button of a tag. */
  private focusTag(index: number): void {
    // A tag added or removed by the last key may not be on the page yet.
    this.cdr.detectChanges();
    const buttons = this.host.nativeElement.querySelectorAll<HTMLElement>(
      '.ohmyui-tag-input__remove',
    );
    buttons[index]?.focus();
  }

  /** Sets the typed text and the text of the field. */
  private setText(text: string): void {
    this.text.set(text);
    // The text binding does not change when the text is already empty, so
    // the field is written directly.
    const field = this.input?.nativeElement;
    if (field) field.value = text;
  }

  /**
   * Announces a change to screen readers. The same text twice in a row ends
   * with a no-break space, so that it is read again.
   */
  private announce(text: string): void {
    const previous = this.announcement();
    this.announcement.set(text === previous ? text + REPEAT_MARK : text);
  }

  /** Regular expression of the separators, or null without separators. */
  private separatorPattern(): RegExp | null {
    const separators = this.separators.filter((item) => item.length > 0);
    return separators.length
      ? new RegExp(separators.map(escapeRegExp).join('|'))
      : null;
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
