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
 * @file filter.tsx
 * @description Filter (`ohmyui-filter`): a search field, select filters and
 * chip filters in one search form, with the search and reset actions and the
 * number of active filters. It passes the whole state to the application on
 * search, or at every change in live mode. It renders the same HTML as
 * FilterComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type Ref,
  type SubmitEvent,
} from 'react';
import { ChevronDown, Funnel, RotateCcw, Search, X } from 'lucide-react';
import { interpolate } from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiButton } from '../button/button.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Option of a select or chip filter. */
export interface OhmyuiFilterSelectOption {
  /** Text of the option. */
  label: string;
  /** Value of the option, kept with its type. */
  value: string | number;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
}

/** A select filter. */
export interface OhmyuiFilterSelectConfig {
  /** Key of the filter in the state. */
  key: string;
  /** Label above the select. */
  label: string;
  /** Text of the option that clears the filter. "All" when not set. */
  placeholder?: string;
  /** Options. */
  options: OhmyuiFilterSelectOption[];
}

/** A group of chip filters. */
export interface OhmyuiFilterChipConfig {
  /** Key of the group in the state. */
  key: string;
  /** Label above the chips. */
  label: string;
  /** Options, one chip each. */
  options: OhmyuiFilterSelectOption[];
  /** Whether more than one chip can be on. */
  multiple?: boolean;
}

/** State of the filters. */
export interface OhmyuiFilterState {
  /** Search text, trimmed. */
  search: string;
  /** Value of each select filter; `null` when it is not set. */
  selects: Record<string, string | number | null>;
  /** Values of the chips that are on, for each group. */
  chips: Record<string, (string | number)[]>;
}

/** Color of the search action, the chips that are on and the focus. */
export type OhmyuiFilterVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Size of the fields, the actions and the chips. */
export type OhmyuiFilterSize = 'sm' | 'md' | 'lg';

/** Props of Filter. */
export interface OhmyuiFilterProps {
  /** Select filters. */
  selects?: OhmyuiFilterSelectConfig[];
  /** Chip filter groups. */
  chips?: OhmyuiFilterChipConfig[];
  /** Whether the search field is shown. */
  searchable?: boolean;
  /** Placeholder of the search field. "Search…" when empty. */
  searchPlaceholder?: string;
  /** Text of the search action and name of the field. "Search" when empty. */
  searchLabel?: string;
  /** Text of the reset action. "Reset" when empty. */
  resetLabel?: string;
  /**
   * Accessible name of the search landmark. "Filters" when empty; each filter
   * of a page needs a name of its own.
   */
  ariaLabel?: string;
  /** Whether the number of active filters is shown. */
  showActiveCount?: boolean;
  /** Color of the search action, the chips that are on and the focus. */
  variant?: OhmyuiFilterVariant;
  /** Size of the fields, the actions and the chips. */
  size?: OhmyuiFilterSize;
  /**
   * State at the start. To apply another one later, give the filter another
   * `key`.
   */
  initialState?: Partial<OhmyuiFilterState> | null;
  /** Whether every change calls `onFilterChange`, without the search action. */
  live?: boolean;
  /** Pause in milliseconds after typing before a live search. */
  searchDebounce?: number;
  /**
   * Called with the state when the user searches, or at every change if live.
   */
  onFilterChange?: (state: OhmyuiFilterState) => void;
  /** Called with the empty state after a reset. */
  onFilterReset?: (state: OhmyuiFilterState) => void;
  /** Native form. */
  ref?: Ref<HTMLFormElement>;
}

/**
 * Search form with a search field, select filters and chip filters. It calls
 * `onFilterChange` with the whole state when the user searches (search action
 * or Enter), or at every change with `live`, the search text after a pause.
 * The reset action clears every filter and calls `onFilterReset` and
 * `onFilterChange`. Select and chip values keep their type: numbers stay
 * numbers and an empty select is `null`. It fills the width of its container.
 */
export function OhmyuiFilter({
  selects = [],
  chips = [],
  searchable = true,
  searchPlaceholder = '',
  searchLabel = '',
  resetLabel = '',
  ariaLabel = '',
  showActiveCount = true,
  variant = 'primary',
  size = 'md',
  initialState = null,
  live = false,
  searchDebounce = 300,
  onFilterChange,
  onFilterReset,
  ref,
}: OhmyuiFilterProps) {
  const texts = useOhmyuiI18n().messages.filter;
  const id = `ohmyui-filter-${useId()}`;
  const form = useRef<HTMLFormElement>(null);
  const formRef = useMemo(() => mergeRefs(form, ref), [ref]);
  const searchInput = useRef<HTMLInputElement>(null);

  /** What the user typed and chose, with the search text as it is. */
  const [values, setValues] = useState<OhmyuiFilterState>(() => ({
    search: initialState?.search ?? '',
    selects: initialState?.selects ?? {},
    chips: initialState?.chips ?? {},
  }));

  /** State for the application: one entry for each filter of the props. */
  function toState(from: OhmyuiFilterState): OhmyuiFilterState {
    return {
      search: from.search.trim(),
      selects: Object.fromEntries(
        selects.map((select) => [select.key, from.selects[select.key] ?? null]),
      ),
      chips: Object.fromEntries(
        chips.map((group) => [group.key, [...(from.chips[group.key] ?? [])]]),
      ),
    };
  }

  const state = toState(values);
  const activeCount =
    Object.values(state.selects).filter((value) => value !== null).length +
    Object.values(state.chips).filter((group) => group.length > 0).length;

  // In live mode the search text waits for a pause.
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const search = useLatest(() => onFilterChange?.(state));
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  /** Updates the values and returns the new state for the application. */
  function update(changes: Partial<OhmyuiFilterState>): OhmyuiFilterState {
    const next = { ...values, ...changes };
    setValues(next);
    return toState(next);
  }

  /** Passes the state to the application when the form is submitted. */
  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    clearTimeout(searchTimer.current);
    onFilterChange?.(state);
  }

  /** Updates the search text, and searches after a pause in live mode. */
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    update({ search: event.target.value });
    if (!live) return;
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => search.current(), searchDebounce);
  }

  /** Clears the search text and gives the focus back to the field. */
  function clearSearch(): void {
    const next = update({ search: '' });
    searchInput.current?.focus();
    if (!live) return;
    clearTimeout(searchTimer.current);
    onFilterChange?.(next);
  }

  /** Sets a select filter from the index of the chosen option. */
  function chooseOption(select: OhmyuiFilterSelectConfig, index: string): void {
    const option = index === '' ? undefined : select.options[Number(index)];
    const next = update({
      selects: { ...values.selects, [select.key]: option?.value ?? null },
    });
    if (live) onFilterChange?.(next);
  }

  /**
   * Turns a chip on or off. In a single choice group the other chips go off.
   */
  function toggleChip(
    group: OhmyuiFilterChipConfig,
    value: OhmyuiFilterSelectOption['value'],
  ): void {
    const current = state.chips[group.key];
    const others = group.multiple
      ? current.filter((other) => other !== value)
      : [];
    const next = update({
      chips: {
        ...values.chips,
        [group.key]: current.includes(value) ? others : [...others, value],
      },
    });
    if (live) onFilterChange?.(next);
  }

  /**
   * Clears the search text and every filter, and moves the focus to the first
   * field, since the reset action disappears.
   */
  function reset(): void {
    clearTimeout(searchTimer.current);
    const empty = update({ search: '', selects: {}, chips: {} });
    onFilterReset?.(empty);
    onFilterChange?.(empty);
    form.current
      ?.querySelector<HTMLElement>('input, select, .ohmyui-filter__chip')
      ?.focus();
  }

  const searchText = searchLabel || texts.search;
  const showsCount = showActiveCount && activeCount > 0;
  const classes = classNames({
    'ohmyui-filter': true,
    [`ohmyui-filter--${variant}`]: true,
    [`ohmyui-filter--${size}`]: true,
    'ohmyui-filter--live': live,
  });

  return createElement(
    'ohmyui-filter',
    null,
    <form
      ref={formRef}
      className={classes}
      role="search"
      noValidate
      aria-label={ariaLabel || texts.label}
      onSubmit={handleSubmit}
    >
      <div className="ohmyui-filter__main">
        {searchable ? (
          <div className="ohmyui-filter__search">
            <span className="ohmyui-filter__search-icon" aria-hidden="true">
              <Search />
            </span>
            <input
              ref={searchInput}
              className="ohmyui-filter__field ohmyui-filter__search-input"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              value={values.search}
              placeholder={searchPlaceholder || texts.searchPlaceholder}
              aria-label={searchText}
              onChange={handleSearchChange}
            />
            {values.search ? (
              <button
                className="ohmyui-filter__clear"
                type="button"
                aria-label={texts.clearSearch}
                onClick={clearSearch}
              >
                <X aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
        {searchable && !live ? (
          <span className="ohmyui-filter__action ohmyui-filter__action--search">
            <OhmyuiButton
              type="submit"
              variant={variant}
              size={size}
              icon={<Search />}
              label={searchText}
            />
          </span>
        ) : null}
        {state.search || activeCount > 0 ? (
          <span className="ohmyui-filter__action">
            <OhmyuiButton
              variant="ghost"
              size={size}
              icon={<RotateCcw />}
              label={resetLabel || texts.reset}
              onClicked={reset}
            />
          </span>
        ) : null}
        {showsCount ? (
          <span className="ohmyui-filter__count" aria-hidden="true">
            <Funnel />
            {activeCount}
          </span>
        ) : null}
        <span className="ohmyui-filter__hidden" role="status">
          {showsCount
            ? interpolate(texts.activeCount, { count: String(activeCount) })
            : ''}
        </span>
      </div>
      {selects.length > 0 ? (
        <div className="ohmyui-filter__selects">
          {selects.map((select) => {
            const chosen = select.options.findIndex(
              (option) => option.value === state.selects[select.key],
            );
            return (
              <label key={select.key} className="ohmyui-filter__select">
                <span className="ohmyui-filter__label">{select.label}</span>
                <span className="ohmyui-filter__select-field">
                  <select
                    className="ohmyui-filter__field ohmyui-filter__select-input"
                    value={chosen < 0 ? '' : chosen}
                    onChange={(event) =>
                      chooseOption(select, event.target.value)
                    }
                  >
                    <option value="">{select.placeholder || texts.all}</option>
                    {select.options.map((option, index) => (
                      <option
                        key={option.value}
                        value={index}
                        disabled={option.disabled}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <span className="ohmyui-filter__chevron" aria-hidden="true">
                    <ChevronDown />
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      ) : null}
      {chips.length > 0 ? (
        <div className="ohmyui-filter__chips">
          {chips.map((group) => (
            <div
              key={group.key}
              className="ohmyui-filter__chip-group"
              role="group"
              aria-labelledby={`${id}-${group.key}`}
            >
              <span className="ohmyui-filter__label" id={`${id}-${group.key}`}>
                {group.label}
              </span>
              <div className="ohmyui-filter__chip-row">
                {group.options.map((option) => {
                  const active = state.chips[group.key].includes(option.value);
                  return (
                    <button
                      key={option.value}
                      className={classNames({
                        'ohmyui-filter__chip': true,
                        'ohmyui-filter__chip--active': active,
                      })}
                      type="button"
                      aria-pressed={active}
                      disabled={option.disabled}
                      onClick={() => toggleChip(group, option.value)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </form>,
  );
}
