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
 * @file data-table.spec.tsx
 * @description Unit tests of DataTable: the pages, their size, the search, the
 * select and chip filters, the sort over every page, the selection, the empty
 * states, the names, the texts and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import type {
  OhmyuiFilterChipConfig,
  OhmyuiFilterSelectConfig,
} from '../filter/filter.js';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import type { OhmyuiTableColumn } from '../table/table.js';
import { OhmyuiDataTable, type OhmyuiDataTableProps } from './data-table.js';

interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
  genre: 'novel' | 'essay';
}

const authors = ['Calvino', 'Eco', 'Morante', 'Levi'];
const books: Book[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: i === 4 ? 'Perché leggere' : `Book ${String(i + 1).padStart(2, '0')}`,
  author: authors[i % 4],
  year: 1950 + i,
  genre: i % 3 === 0 ? 'essay' : 'novel',
}));

const columns: OhmyuiTableColumn<Book>[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'author', label: 'Author' },
  { key: 'year', label: 'Year', sortable: true, align: 'end' },
];
const selects: OhmyuiFilterSelectConfig[] = [
  {
    key: 'author',
    label: 'Author',
    options: authors.map((author) => ({ label: author, value: author })),
  },
];
const chips: OhmyuiFilterChipConfig[] = [
  {
    key: 'genre',
    label: 'Genre',
    options: [
      { label: 'Novel', value: 'novel' },
      { label: 'Essay', value: 'essay' },
    ],
  },
];

/** Renders a table of books and returns functions that read its parts. */
function renderTable(
  props: OhmyuiDataTableProps<Book> = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiDataTableProps<Book>) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiDataTable
        caption="Books"
        columns={columns}
        rows={books}
        defaultPageSize={5}
        {...next}
      />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  return {
    query,
    queryAll,
    /** Titles of the rows shown. */
    titles: () =>
      queryAll('tbody tr').map(
        (row) => row.querySelector('.ohmyui-table__value')?.textContent,
      ),
    /** Clicks a button with a text or a name. */
    click: (name: string) => {
      const button = queryAll('button').find(
        (item) =>
          item.textContent === name || item.getAttribute('aria-label') === name,
      );
      fireEvent.click(button as HTMLElement);
    },
    /** Types in the search field and waits for the pause. */
    search: (value: string) => {
      fireEvent.change(query('input[type="search"]'), { target: { value } });
      act(() => {
        vi.advanceTimersByTime(400);
      });
    },
    status: () => query('.ohmyui-data-table__status').textContent,
    update: (next: OhmyuiDataTableProps<Book>) => rerender(ui(next)),
  };
}

describe('DataTable', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should show the first page with the filters and the pages', () => {
    const { query, titles, status } = renderTable();
    expect(titles()).toEqual([
      'Book 01',
      'Book 02',
      'Book 03',
      'Book 04',
      'Perché leggere',
    ]);
    expect(query('.ohmyui-data-table__caption').textContent).toBe('Books');
    expect(query('table').getAttribute('aria-label')).toBe('Books');
    expect(query('form').getAttribute('aria-label')).toBe('Search in Books');
    expect(query('nav').getAttribute('aria-label')).toBe('Pages of Books');
    expect(status()).toBe('');
  });

  it('should move between the pages and change their size', () => {
    const onPageChange = vi.fn();
    const { query, titles } = renderTable({
      pageSizeOptions: [5, 10],
      onPageChange,
    });
    const last = Array.from(query('nav').querySelectorAll('button')).find(
      ({ textContent }) => textContent?.trim() === '3',
    );
    fireEvent.click(last as HTMLElement);
    expect(titles()).toEqual(['Book 11', 'Book 12']);
    expect(onPageChange).toHaveBeenLastCalledWith({ page: 3, pageSize: 5 });
    fireEvent.change(query('nav select'), { target: { value: '10' } });
    expect(titles().length).toBe(10);
    expect(onPageChange).toHaveBeenCalledTimes(2);
    expect(onPageChange).toHaveBeenLastCalledWith({ page: 1, pageSize: 10 });
  });

  it('should leave the rows in a page to the application', () => {
    const onPageChange = vi.fn();
    const props = { pageSize: 5, pageSizeOptions: [5, 10], onPageChange };
    const { query, titles, update } = renderTable(props);
    fireEvent.change(query('nav select'), { target: { value: '10' } });
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 10,
    });
    expect(titles().length).toBe(5);
    update({ ...props, pageSize: 10 });
    expect(titles().length).toBe(10);
  });

  it('should search the columns without case and accents', () => {
    vi.useFakeTimers();
    const onFilterChange = vi.fn();
    const { titles, search, status } = renderTable({ onFilterChange });
    search('PERCHE');
    expect(titles()).toEqual(['Perché leggere']);
    expect(status()).toBe('1 result');
    expect(onFilterChange).toHaveBeenCalledExactlyOnceWith({
      search: 'PERCHE',
      selects: {},
      chips: {},
    });
    search('levi');
    expect(titles()).toEqual(['Book 04', 'Book 08', 'Book 12']);
    expect(status()).toBe('3 results');
  });

  it('should search only the given columns', () => {
    vi.useFakeTimers();
    const { queryAll, search } = renderTable({ searchKeys: ['title'] });
    search('levi');
    expect(queryAll('.ohmyui-table__value').length).toBe(0);
  });

  it('should apply the select and chip filters from the first page', () => {
    const { query, titles, click } = renderTable({ selects, chips });
    click('Next page');
    expect(titles()[0]).toBe('Book 06');
    // The options are "All", then the authors.
    fireEvent.change(query('form select'), { target: { value: '1' } });
    expect(titles()).toEqual(['Book 02', 'Book 06', 'Book 10']);
    click('Essay');
    expect(titles()).toEqual(['Book 10']);
  });

  it('should sort every row, not only the page shown', () => {
    const onSortChange = vi.fn();
    const { query, titles } = renderTable({ onSortChange });
    fireEvent.click(query('th button'));
    fireEvent.click(query('th button'));
    expect(titles().slice(0, 2)).toEqual(['Perché leggere', 'Book 12']);
    expect(query('th').getAttribute('aria-sort')).toBe('descending');
    expect(onSortChange).toHaveBeenLastCalledWith({
      key: 'title',
      direction: 'desc',
    });
  });

  it('should keep the selection on the other pages', () => {
    const onSelectionChange = vi.fn();
    const { queryAll, click } = renderTable({
      selectable: true,
      defaultSelection: [2],
      onSelectionChange,
    });
    click('Next page');
    fireEvent.click(queryAll('tbody input')[0]);
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith([2, 6]);
  });

  it('should say when the filters leave no rows', () => {
    vi.useFakeTimers();
    const emptyActions = <button type="button">Add a book</button>;
    const { query, search, update } = renderTable({ emptyActions });
    search('nothing');
    expect(query('td').textContent).toContain('No results');
    expect(query('td').textContent).toContain(
      'Try other words or clear the filters.',
    );
    expect(query('td button')).toBeNull();
    expect(query('nav')).toBeNull();
    update({ emptyActions, rows: [] });
    expect(query('td').textContent).toContain('Nothing to show');
    expect(query('td button').textContent).toBe('Add a book');
  });

  it('should hide the filters that are not used and the pages on loading', () => {
    const { query, update } = renderTable({ searchable: false });
    expect(query('form')).toBeNull();
    expect(query('nav')).not.toBeNull();
    update({ searchable: false, loading: true });
    expect(query('nav')).toBeNull();
  });

  it('should use the current language and set the classes and the ref', () => {
    vi.useFakeTimers();
    const ref = createRef<HTMLDivElement>();
    const { query, search, status } = renderTable(
      { ref, size: 'sm', variant: 'neutral' },
      'it',
    );
    expect(ref.current).toBe(query('ohmyui-data-table > div'));
    expect(ref.current?.className).toBe(
      'ohmyui-data-table ohmyui-data-table--sm',
    );
    expect(query('form').classList.contains('ohmyui-filter--primary')).toBe(
      true,
    );
    expect(query('form').getAttribute('aria-label')).toBe('Cerca in Books');
    search('eco');
    expect(status()).toBe('3 risultati');
  });
});
