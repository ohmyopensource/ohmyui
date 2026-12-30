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
 * @file filter.ts
 * @description FilterComponent (`ohmyui-filter`): a search field, select
 * filters and chip filters in one search form, with the search and reset
 * actions and the number of active filters. It emits the whole state on
 * search, or at every change in live mode.
 */

import {
  ChangeDetectionStrategy,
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
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideChevronDown,
  LucideDynamicIcon,
  LucideFunnel,
  LucideIconData,
  LucideRotateCcw,
  LucideSearch,
  LucideX,
} from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Option of a select or chip filter. */
export interface FilterSelectOption {
  /** Text of the option. */
  label: string;
  /** Value of the option, emitted with its type. */
  value: string | number;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
}

/** A select filter. */
export interface FilterSelectConfig {
  /** Key of the filter in the state. */
  key: string;
  /** Label above the select. */
  label: string;
  /** Text of the option that clears the filter. "All" when not set. */
  placeholder?: string;
  /** Options. */
  options: FilterSelectOption[];
}

/** A group of chip filters. */
export interface FilterChipConfig {
  /** Key of the group in the state. */
  key: string;
  /** Label above the chips. */
  label: string;
  /** Options, one chip each. */
  options: FilterSelectOption[];
  /** Whether more than one chip can be on. */
  multiple?: boolean;
}

/** State of the filters. */
export interface FilterState {
  /** Search text, trimmed. */
  search: string;
  /** Value of each select filter; `null` when it is not set. */
  selects: Record<string, string | number | null>;
  /** Values of the chips that are on, for each group. */
  chips: Record<string, (string | number)[]>;
}

/** Color of the search action, the chips that are on and the focus. */
export type FilterVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Size of the fields, the actions and the chips. */
export type FilterSize = 'sm' | 'md' | 'lg';

let nextFilterId = 0;

/**
 * Search form with a search field, select filters and chip filters. It emits
 * `filterChange` with the whole state when the user searches (search action
 * or Enter), or at every change with `live`, the search text after a pause.
 * The reset action clears every filter and emits `filterReset` and
 * `filterChange`. Select and chip values keep their type: numbers stay
 * numbers and an empty select is `null`. It fills the width of its container.
 */
@Component({
  selector: 'ohmyui-filter',
  standalone: true,
  imports: [
    CommonModule,
    LucideDynamicIcon,
    ButtonComponent,
    FieldValueDirective,
  ],
  templateUrl: './filter.html',
  styleUrl: './filter.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the search field and action. */
  readonly searchIcon: LucideIconData = LucideSearch.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the reset action. */
  readonly resetIcon: LucideIconData = LucideRotateCcw.icon;
  /** Icon of the active filter count. */
  readonly filterIcon: LucideIconData = LucideFunnel.icon;
  /** Icon of the selects. */
  readonly chevronIcon: LucideIconData = LucideChevronDown.icon;

  /** Prefix of the ids of the chip group labels. */
  readonly idPrefix = `ohmyui-filter-${++nextFilterId}`;

  /** Select filters. */
  @Input() selects: FilterSelectConfig[] = [];
  /** Chip filter groups. */
  @Input() chips: FilterChipConfig[] = [];
  /** Whether the search field is shown. */
  @Input() searchable = true;
  /** Placeholder of the search field. "Search…" when empty. */
  @Input() searchPlaceholder = '';
  /** Text of the search action and name of the field. "Search" when empty. */
  @Input() searchLabel = '';
  /** Text of the reset action. "Reset" when empty. */
  @Input() resetLabel = '';
  /**
   * Accessible name of the search landmark. "Filters" when empty; each filter
   * of a page needs a name of its own.
   */
  @Input() ariaLabel = '';
  /** Whether the number of active filters is shown. */
  @Input() showActiveCount = true;
  /** Color of the search action, the chips that are on and the focus. */
  @Input() variant: FilterVariant = 'primary';
  /** Size of the fields, the actions and the chips. */
  @Input() size: FilterSize = 'md';
  /** State applied when it is set. */
  @Input() initialState: Partial<FilterState> | null = null;
  /** Whether every change emits, without the search action. */
  @Input() live = false;
  /** Pause in milliseconds after typing before a live search emits. */
  @Input() searchDebounce = 300;

  /** Emits the state when the user searches, or at every change if live. */
  @Output() filterChange = new EventEmitter<FilterState>();
  /** Emits the empty state after a reset. */
  @Output() filterReset = new EventEmitter<FilterState>();

  @ViewChild('searchInput') private searchInput?: ElementRef<HTMLInputElement>;

  /** Search text. */
  readonly searchValue = signal('');
  /** Value of each select filter. */
  readonly selectValues = signal<Record<string, string | number | null>>({});
  /** Values of the chips that are on, for each group. */
  readonly chipValues = signal<Record<string, (string | number)[]>>({});

  /** Number of select filters and chip groups that are set. */
  readonly activeFilterCount = computed(() => {
    const selects = Object.values(this.selectValues()).filter(
      (value) => value !== null,
    ).length;
    const chips = Object.values(this.chipValues()).filter(
      (values) => values.length > 0,
    ).length;
    return selects + chips;
  });

  /** Whether the search text or any filter is set. */
  readonly hasAnyFilter = computed(
    () => this.searchValue().trim().length > 0 || this.activeFilterCount() > 0,
  );

  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.searchTimer));
  }

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['filter'] {
    return this.i18n.messages().filter;
  }

  /** Text of the search action and name of the field. */
  get searchText(): string {
    return this.searchLabel || this.texts.search;
  }

  /** Placeholder of the search field. */
  get placeholderText(): string {
    return this.searchPlaceholder || this.texts.searchPlaceholder;
  }

  /** Text of the reset action. */
  get resetText(): string {
    return this.resetLabel || this.texts.reset;
  }

  /** Accessible name of the form. */
  get formLabel(): string {
    return this.ariaLabel || this.texts.label;
  }

  /** Text that screen readers hear when the number of filters changes. */
  get countText(): string {
    const count = this.activeFilterCount();
    if (!this.showActiveCount || count === 0) return '';
    return interpolate(this.texts.activeCount, { count: String(count) });
  }

  /** Classes of the form. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-filter--${this.variant}`]: true,
      [`ohmyui-filter--${this.size}`]: true,
      'ohmyui-filter--live': this.live,
    };
  }

  /** The current state. */
  get state(): FilterState {
    const chips: Record<string, (string | number)[]> = {};
    for (const [key, values] of Object.entries(this.chipValues())) {
      chips[key] = [...values];
    }
    return {
      search: this.searchValue().trim(),
      selects: { ...this.selectValues() },
      chips,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialState'] && this.initialState) {
      this.applyState(this.initialState);
    }
    if (changes['selects'] || changes['chips'] || changes['initialState']) {
      this.syncKeys();
    }
  }

  /**
   * Id of the label of a chip group.
   *
   * @param group The group.
   * @returns The id.
   */
  groupId(group: FilterChipConfig): string {
    return `${this.idPrefix}-${group.key}`;
  }

  /** Emits the state; the form calls it on submit. */
  onSubmit(event: Event): void {
    event.preventDefault();
    clearTimeout(this.searchTimer);
    this.filterChange.emit(this.state);
  }

  /** Updates the search text; in live mode it emits after a pause. */
  onSearchInput(event: Event): void {
    this.searchValue.set((event.target as HTMLInputElement).value);
    if (!this.live) return;
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(
      () => this.filterChange.emit(this.state),
      this.searchDebounce,
    );
  }

  /** Clears the search text and gives the focus back to the field. */
  clearSearch(): void {
    this.searchValue.set('');
    this.searchInput?.nativeElement.focus();
    if (this.live) {
      clearTimeout(this.searchTimer);
      this.filterChange.emit(this.state);
    }
  }

  /**
   * Sets a select filter from the chosen option.
   *
   * @param select The filter.
   * @param event The change event of the select.
   */
  onSelectChange(select: FilterSelectConfig, event: Event): void {
    const index = (event.target as HTMLSelectElement).value;
    const option = index === '' ? null : select.options[Number(index)];
    this.selectValues.update((values) => ({
      ...values,
      [select.key]: option ? option.value : null,
    }));
    this.emitIfLive();
  }

  /**
   * Turns a chip on or off. In a single choice group the other chips go off.
   *
   * @param group The group.
   * @param option The option of the chip.
   */
  toggleChip(group: FilterChipConfig, option: FilterSelectOption): void {
    this.chipValues.update((values) => {
      const current = values[group.key] ?? [];
      const on = current.includes(option.value);
      let next: (string | number)[];
      if (group.multiple) {
        next = on
          ? current.filter((value) => value !== option.value)
          : [...current, option.value];
      } else {
        next = on ? [] : [option.value];
      }
      return { ...values, [group.key]: next };
    });
    this.emitIfLive();
  }

  /**
   * Whether a chip is on.
   *
   * @param key Key of the group.
   * @param value Value of the chip.
   * @returns True when it is on.
   */
  isChipActive(key: string, value: string | number): boolean {
    return (this.chipValues()[key] ?? []).includes(value);
  }

  /**
   * Whether an option of a select is the chosen one.
   *
   * @param key Key of the filter.
   * @param value Value of the option.
   * @returns True when it is chosen.
   */
  isSelected(key: string, value: string | number | null): boolean {
    return (this.selectValues()[key] ?? null) === value;
  }

  /**
   * Clears the search text and every filter, emits `filterReset` and
   * `filterChange`, and moves the focus to the first field.
   */
  reset(): void {
    clearTimeout(this.searchTimer);
    this.searchValue.set('');
    this.selectValues.set(
      Object.fromEntries(this.selects.map((select) => [select.key, null])),
    );
    this.chipValues.set(
      Object.fromEntries(this.chips.map((group) => [group.key, []])),
    );
    const state = this.state;
    this.filterReset.emit(state);
    this.filterChange.emit(state);
    this.host.nativeElement
      .querySelector<HTMLElement>('input, select, .ohmyui-filter__chip')
      ?.focus();
  }

  private emitIfLive(): void {
    if (this.live) this.filterChange.emit(this.state);
  }

  private applyState(state: Partial<FilterState>): void {
    if (state.search !== undefined) this.searchValue.set(state.search);
    if (state.selects) {
      this.selectValues.update((values) => ({ ...values, ...state.selects }));
    }
    if (state.chips) {
      this.chipValues.update((values) => ({ ...values, ...state.chips }));
    }
  }

  /** Keeps one entry for each filter, with its value when it has one. */
  private syncKeys(): void {
    this.selectValues.update((values) =>
      Object.fromEntries(
        this.selects.map((select) => [select.key, values[select.key] ?? null]),
      ),
    );
    this.chipValues.update((values) =>
      Object.fromEntries(
        this.chips.map((group) => [group.key, [...(values[group.key] ?? [])]]),
      ),
    );
  }
}
