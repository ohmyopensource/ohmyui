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
 * @file filter.spec.tsx
 * @description Unit tests of Filter: the search form, the state passed on
 * submit, the search field, the selects and the chips, the number of active
 * filters, the reset, the initial state, live mode, the texts in each language
 * and the classes of the props.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiFilter,
  type OhmyuiFilterChipConfig,
  type OhmyuiFilterProps,
  type OhmyuiFilterSelectConfig,
} from './filter.js';

const selects: OhmyuiFilterSelectConfig[] = [
  {
    key: 'year',
    label: 'Year',
    options: [
      { label: '2025', value: 2025 },
      { label: '2026', value: 2026 },
      { label: '2027', value: 2027, disabled: true },
    ],
  },
  {
    key: 'type',
    label: 'Type',
    placeholder: 'Any type',
    options: [{ label: 'Exam', value: 'exam' }],
  },
];

const chips: OhmyuiFilterChipConfig[] = [
  {
    key: 'term',
    label: 'Term',
    options: [
      { label: 'First', value: 1 },
      { label: 'Second', value: 2 },
    ],
  },
  {
    key: 'tags',
    label: 'Tags',
    multiple: true,
    options: [
      { label: 'Online', value: 'online' },
      { label: 'Lab', value: 'lab' },
    ],
  },
];

const empty = {
  search: '',
  selects: { year: null, type: null },
  chips: { term: [], tags: [] },
};

/** Renders a filter and returns its parts and what the user can do. */
function renderFilter(
  props: OhmyuiFilterProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const onFilterChange = vi.fn();
  const filter = (next: OhmyuiFilterProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiFilter
        selects={selects}
        chips={chips}
        onFilterChange={onFilterChange}
        {...props}
        {...next}
      />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(filter({}));
  const host = container.querySelector('ohmyui-filter') as HTMLElement;
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    host.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(host.querySelectorAll<T>(selector));
  const search = () => query<HTMLInputElement>('.ohmyui-filter__search-input');
  return {
    onFilterChange,
    query,
    queryAll,
    form: query<HTMLFormElement>('form'),
    search,
    type: (text: string) =>
      fireEvent.change(search(), { target: { value: text } }),
    choose: (index: number, option: string) =>
      fireEvent.change(queryAll('select')[index], {
        target: { value: option },
      }),
    chip: (label: string) =>
      queryAll('.ohmyui-filter__chip').find(
        (element) => element.textContent === label,
      ) as HTMLButtonElement,
    buttons: () =>
      queryAll('ohmyui-button').map((element) => element.textContent),
    update: (next: OhmyuiFilterProps) => rerender(filter(next)),
  };
}

describe('Filter', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should render a labeled search form', () => {
    const { form, search, buttons, query } = renderFilter();
    expect(form.className).toBe(
      'ohmyui-filter ohmyui-filter--primary ohmyui-filter--md',
    );
    expect(form.getAttribute('role')).toBe('search');
    expect(form.getAttribute('aria-label')).toBe('Filters');
    expect(search().type).toBe('search');
    expect(search().getAttribute('aria-label')).toBe('Search');
    expect(search().placeholder).toBe('Search…');
    expect(buttons()).toEqual(['Search']);
    expect(query('.ohmyui-filter__count')).toBeNull();
    expect(query('[role="status"]').textContent).toBe('');
  });

  it('should pass the trimmed search on submit', () => {
    const { form, type, onFilterChange } = renderFilter();
    type('  algebra ');
    expect(onFilterChange).not.toHaveBeenCalled();
    expect(fireEvent.submit(form)).toBe(false);
    expect(onFilterChange.mock.calls).toEqual([
      [{ ...empty, search: 'algebra' }],
    ]);
  });

  it('should clear the search and focus the field', () => {
    const { type, search, query, onFilterChange } = renderFilter();
    type('algebra');
    fireEvent.click(query('.ohmyui-filter__clear'));
    expect(search().value).toBe('');
    expect(query('.ohmyui-filter__clear')).toBeNull();
    expect(document.activeElement).toBe(search());
    expect(onFilterChange).not.toHaveBeenCalled();
  });

  it('should keep the type of select values and clear them with All', () => {
    const { form, choose, queryAll, onFilterChange } = renderFilter();
    choose(0, '1');
    choose(1, '0');
    fireEvent.submit(form);
    expect(onFilterChange).toHaveBeenLastCalledWith({
      ...empty,
      selects: { year: 2026, type: 'exam' },
    });
    choose(0, '');
    fireEvent.submit(form);
    expect(onFilterChange).toHaveBeenLastCalledWith({
      ...empty,
      selects: { year: null, type: 'exam' },
    });
    const [year, kind] = queryAll<HTMLSelectElement>('select');
    expect(year.options[0].textContent).toBe('All');
    expect(year.options[3].disabled).toBe(true);
    expect(kind.options[0].textContent).toBe('Any type');
  });

  it('should keep one chip in a single group and many in a multiple group', () => {
    const { form, chip, onFilterChange } = renderFilter();
    fireEvent.click(chip('First'));
    fireEvent.click(chip('Second'));
    expect(chip('First').getAttribute('aria-pressed')).toBe('false');
    expect(chip('Second').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(chip('Second'));
    fireEvent.click(chip('Online'));
    fireEvent.click(chip('Lab'));
    expect(chip('Lab').className).toBe(
      'ohmyui-filter__chip ohmyui-filter__chip--active',
    );
    fireEvent.submit(form);
    expect(onFilterChange).toHaveBeenLastCalledWith({
      ...empty,
      chips: { term: [], tags: ['online', 'lab'] },
    });
    fireEvent.click(chip('Online'));
    fireEvent.submit(form);
    expect(onFilterChange).toHaveBeenLastCalledWith({
      ...empty,
      chips: { term: [], tags: ['lab'] },
    });
  });

  it('should label the chip groups', () => {
    const { query } = renderFilter();
    const group = query('.ohmyui-filter__chip-group');
    const label = group.querySelector('.ohmyui-filter__label');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-labelledby')).toBe(label?.id);
    expect(label?.textContent).toBe('Term');
  });

  it('should count the active filters and read the count', () => {
    const { choose, chip, query, update } = renderFilter();
    choose(0, '0');
    fireEvent.click(chip('Online'));
    fireEvent.click(chip('Lab'));
    expect(query('.ohmyui-filter__count').textContent).toBe('2');
    expect(query('[role="status"]').textContent).toBe('Active filters: 2');
    update({ showActiveCount: false });
    expect(query('.ohmyui-filter__count')).toBeNull();
    expect(query('[role="status"]').textContent).toBe('');
  });

  it('should reset every filter and focus the search field', () => {
    const onFilterReset = vi.fn();
    const { type, choose, chip, buttons, query, queryAll, search, ...view } =
      renderFilter({ onFilterReset });
    type('algebra');
    choose(0, '0');
    fireEvent.click(chip('First'));
    expect(buttons()).toEqual(['Search', 'Reset']);
    fireEvent.click(queryAll('ohmyui-button button')[1]);
    expect(onFilterReset.mock.calls).toEqual([[empty]]);
    expect(view.onFilterChange.mock.calls).toEqual([[empty]]);
    expect(buttons()).toEqual(['Search']);
    expect(document.activeElement).toBe(search());
    expect(query<HTMLSelectElement>('select').value).toBe('');
  });

  it('should start from the initial state and keep it when the filters change', () => {
    const { form, search, chip, query, update, onFilterChange } = renderFilter({
      initialState: {
        search: 'physics',
        selects: { year: 2025 },
        chips: { tags: ['lab'] },
      },
    });
    expect(search().value).toBe('physics');
    expect(query<HTMLSelectElement>('select').value).toBe('0');
    expect(chip('Lab').getAttribute('aria-pressed')).toBe('true');
    update({ chips: [chips[1]] });
    fireEvent.submit(form);
    expect(onFilterChange).toHaveBeenCalledWith({
      search: 'physics',
      selects: { year: 2025, type: null },
      chips: { tags: ['lab'] },
    });
  });

  it('should pass every change in live mode', () => {
    vi.useFakeTimers();
    const wait = (milliseconds: number) => {
      act(() => {
        vi.advanceTimersByTime(milliseconds);
      });
    };
    const { form, buttons, chip, choose, type, onFilterChange } = renderFilter({
      live: true,
    });
    expect(buttons()).toEqual([]);
    fireEvent.click(chip('First'));
    choose(0, '1');
    expect(onFilterChange).toHaveBeenCalledTimes(2);
    type('alg');
    type('algebra');
    wait(299);
    expect(onFilterChange).toHaveBeenCalledTimes(2);
    wait(1);
    expect(onFilterChange).toHaveBeenCalledTimes(3);
    expect(onFilterChange).toHaveBeenLastCalledWith({
      search: 'algebra',
      selects: { year: 2026, type: null },
      chips: { term: [1], tags: [] },
    });
    type('algebra 2');
    fireEvent.submit(form);
    expect(onFilterChange).toHaveBeenCalledTimes(4);
    wait(300);
    expect(onFilterChange).toHaveBeenCalledTimes(4);
  });

  it('should hide the search field', () => {
    const { query, buttons } = renderFilter({ searchable: false });
    expect(query('.ohmyui-filter__search')).toBeNull();
    expect(buttons()).toEqual([]);
  });

  it('should use custom texts', () => {
    const { form, search, type, buttons } = renderFilter({
      searchLabel: 'Find',
      searchPlaceholder: 'Course name',
      resetLabel: 'Clear all',
      ariaLabel: 'Course filters',
    });
    type('x');
    expect(buttons()).toEqual(['Find', 'Clear all']);
    expect(search().placeholder).toBe('Course name');
    expect(form.getAttribute('aria-label')).toBe('Course filters');
  });

  it('should use the texts of the current language', () => {
    const { search, type, buttons, query } = renderFilter({}, 'it');
    type('x');
    expect(search().placeholder).toBe('Cerca…');
    expect(buttons()).toEqual(['Cerca', 'Reimposta']);
    expect(query('.ohmyui-filter__clear').getAttribute('aria-label')).toBe(
      'Cancella ricerca',
    );
    expect(query<HTMLSelectElement>('select').options[0].textContent).toBe(
      'Tutti',
    );
  });

  it('should apply the classes of the props', () => {
    const { form } = renderFilter({
      variant: 'tertiary',
      size: 'lg',
      live: true,
    });
    expect(form.className).toBe(
      'ohmyui-filter ohmyui-filter--tertiary ohmyui-filter--lg ohmyui-filter--live',
    );
  });
});
