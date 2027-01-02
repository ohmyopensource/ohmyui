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
 * @file table.spec.tsx
 * @description Unit tests of Table: the native table, the sort by the user
 * and by the application, the selected rows, the loading rows, the empty
 * state, custom cells, the rows as cards, the frame that scrolls, the
 * classes, the texts and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiTable,
  type OhmyuiTableColumn,
  type OhmyuiTableProps,
} from './table.js';

interface Person {
  id: number;
  name: string;
  role: string;
  age: number | null;
}

const people: Person[] = [
  { id: 1, name: 'Ada', role: 'Engineer', age: 36 },
  { id: 2, name: 'Linus', role: 'Maintainer', age: null },
  { id: 3, name: 'Grace', role: 'Admiral', age: 85 },
  { id: 4, name: 'alan', role: 'Researcher', age: 41 },
];

const columns: OhmyuiTableColumn<Person>[] = [
  { key: 'name', label: 'Name', sortable: true, width: '200px' },
  { key: 'role', label: 'Role' },
  {
    key: 'age',
    label: 'Age',
    sortable: true,
    align: 'end',
    format: (value) => (value === null ? 'Unknown' : `${value} years`),
  },
];

/** Renders a table and returns functions that read its parts. */
function renderTable(
  props: OhmyuiTableProps<Person> = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiTableProps<Person>) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiTable caption="Team" columns={columns} rows={people} {...next} />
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
    root: query('ohmyui-table > .ohmyui-table'),
    header: (index: number) => queryAll('th')[index],
    /** Uses the header of a sortable column. */
    sortBy: (label: string) => {
      const button = queryAll('th button').find(
        ({ textContent }) => textContent === label,
      );
      fireEvent.click(button as HTMLElement);
    },
    /** Texts of the cells of a column, by position. */
    column: (index: number) =>
      queryAll('tbody tr').map(
        (row) =>
          row.querySelectorAll('.ohmyui-table__value')[index].textContent,
      ),
    boxes: () => queryAll('input') as HTMLInputElement[],
    status: () => query('.ohmyui-table__status').textContent,
    update: (next: OhmyuiTableProps<Person>) => rerender(ui(next)),
  };
}

/**
 * Puts a ResizeObserver on the page, which jsdom does not have, and returns a
 * function that calls it, as a change of size does.
 */
function stubResizeObserver(): () => void {
  let resize: () => void = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
      constructor(callback: () => void) {
        resize = callback;
      }
    },
  );
  return () => act(() => resize());
}

describe('Table', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should show the rows in a native table named by its caption', () => {
    const { query, queryAll, header, column } = renderTable();
    const caption = query('.ohmyui-table__caption');
    expect(caption.textContent).toBe('Team');
    expect(query('table').getAttribute('aria-labelledby')).toBe(caption.id);
    expect(queryAll('th').map((th) => th.getAttribute('scope'))).toEqual([
      'col',
      'col',
      'col',
    ]);
    expect(header(0).style.width).toBe('200px');
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    expect(column(2)).toEqual(['36 years', 'Unknown', '85 years', '41 years']);
    expect(queryAll('td')[2].className).toBe(
      'ohmyui-table__cell ohmyui-table__cell--end',
    );
    expect(query('table').hasAttribute('role')).toBe(false);
  });

  it('should use its name without a caption', () => {
    const { query } = renderTable({ caption: '', ariaLabel: 'People' });
    expect(query('.ohmyui-table__caption')).toBeNull();
    expect(query('table').getAttribute('aria-label')).toBe('People');
  });

  it('should sort the rows from the headers', () => {
    const onSortChange = vi.fn();
    const { header, sortBy, column, status } = renderTable({ onSortChange });
    expect(header(0).hasAttribute('aria-sort')).toBe(false);
    expect(status()).toBe('');
    sortBy('Name');
    expect(column(0)).toEqual(['Ada', 'alan', 'Grace', 'Linus']);
    expect(header(0).getAttribute('aria-sort')).toBe('ascending');
    expect(header(0).querySelector('.lucide-arrow-up')).not.toBeNull();
    expect(status()).toBe('Sorted by Name, ascending');
    sortBy('Name');
    expect(column(0)).toEqual(['Linus', 'Grace', 'alan', 'Ada']);
    expect(header(0).getAttribute('aria-sort')).toBe('descending');
    expect(status()).toBe('Sorted by Name, descending');
    sortBy('Name');
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    expect(status()).toBe('Sort removed');
    expect(onSortChange.mock.calls).toEqual([
      [{ key: 'name', direction: 'asc' }],
      [{ key: 'name', direction: 'desc' }],
      [null],
    ]);
  });

  it('should leave the sort to the application', () => {
    const onSortChange = vi.fn();
    const props: OhmyuiTableProps<Person> = {
      sort: { key: 'age', direction: 'desc' },
      onSortChange,
    };
    const { header, sortBy, column, update } = renderTable(props);
    expect(column(0)).toEqual(['Grace', 'alan', 'Ada', 'Linus']);
    sortBy('Age');
    expect(onSortChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(column(0)).toEqual(['Grace', 'alan', 'Ada', 'Linus']);
    update({ ...props, sort: null });
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    update({ ...props, manualSort: true });
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    expect(header(2).getAttribute('aria-sort')).toBe('descending');
  });

  it('should select rows one by one or all together', () => {
    const onSelectionChange = vi.fn();
    const { queryAll, boxes } = renderTable({
      selectable: true,
      defaultSelection: [3],
      onSelectionChange,
    });
    expect(boxes().map((box) => box.getAttribute('aria-label'))).toEqual([
      'Select all rows',
      'Select Ada',
      'Select Linus',
      'Select Grace',
      'Select alan',
    ]);
    expect(boxes()[3].checked).toBe(true);
    expect(boxes()[0].indeterminate).toBe(true);
    expect(
      queryAll('tbody tr').map((row) =>
        row.classList.contains('ohmyui-table__row--selected'),
      ),
    ).toEqual([false, false, true, false]);
    fireEvent.click(boxes()[1]);
    fireEvent.click(boxes()[0]);
    expect(boxes()[0].checked).toBe(true);
    expect(boxes()[0].indeterminate).toBe(false);
    fireEvent.click(boxes()[0]);
    expect(onSelectionChange.mock.calls).toEqual([
      [[3, 1]],
      [[1, 2, 3, 4]],
      [[]],
    ]);
  });

  it('should leave the selection to the application', () => {
    const onSelectionChange = vi.fn();
    const { boxes } = renderTable({
      selectable: true,
      selection: ['Ada'],
      rowKey: ({ name }) => name,
      rowLabel: 'role',
      onSelectionChange,
    });
    expect(boxes()[1].getAttribute('aria-label')).toBe('Select Engineer');
    expect(boxes()[1].checked).toBe(true);
    fireEvent.click(boxes()[2]);
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['Ada', 'Linus']);
    expect(boxes()[2].checked).toBe(false);
  });

  it('should shimmer while loading', () => {
    const { query, queryAll, boxes, status } = renderTable({
      loading: true,
      loadingRows: 3,
      selectable: true,
    });
    expect(query('table').getAttribute('aria-busy')).toBe('true');
    const rows = queryAll('tbody tr');
    expect(rows.length).toBe(3);
    expect(rows[0].getAttribute('aria-hidden')).toBe('true');
    expect(rows[0].children.length).toBe(4);
    expect(status()).toBe('Loading');
    expect(boxes()[0].disabled).toBe(true);
    expect((query('th button') as HTMLButtonElement).disabled).toBe(true);
  });

  it('should show an empty state without rows', () => {
    const { query, update } = renderTable({ rows: [], selectable: true }, 'it');
    const cell = query('td.ohmyui-table__empty');
    expect(cell.getAttribute('colspan')).toBe('4');
    expect(cell.textContent).toBe(
      'Niente da mostrareNon ci sono ancora righe.',
    );
    expect(query('input').getAttribute('aria-label')).toBe(
      'Seleziona tutte le righe',
    );
    update({
      rows: [],
      emptyTitle: 'No people',
      emptyDescription: 'Invite someone.',
      emptyActions: <button type="button">Invite</button>,
    });
    expect(cell.textContent).toBe('No peopleInvite someone.Invite');
    expect(cell.getAttribute('colspan')).toBe('3');
  });

  it('should render custom cells', () => {
    const { column, sortBy } = renderTable({
      columns: [
        columns[0],
        {
          key: 'role',
          label: 'Role',
          render: (value, row, index) => (
            <b>{`${index}: ${String(value)} of ${row.name}`}</b>
          ),
        },
      ],
    });
    expect(column(1)[1]).toBe('1: Maintainer of Linus');
    sortBy('Name');
    expect(column(1)[1]).toBe('1: Researcher of alan');
  });

  it('should hide a header from the page, not from screen readers', () => {
    const { header } = renderTable({
      columns: [{ key: 'actions', label: 'Actions', labelHidden: true }],
    });
    expect(header(0).querySelector('.ohmyui-table__hidden')?.textContent).toBe(
      'Actions',
    );
  });

  it('should show the rows as cards when narrow', () => {
    const resize = stubResizeObserver();
    const width = vi
      .spyOn(Element.prototype, 'clientWidth', 'get')
      .mockReturnValue(400);
    const { root, query, queryAll } = renderTable({ selectable: true });
    expect(root.classList.contains('ohmyui-table--stacked')).toBe(false);
    resize();
    expect(root.classList.contains('ohmyui-table--stacked')).toBe(true);
    expect(query('table').getAttribute('role')).toBe('table');
    expect(queryAll('[role="columnheader"]').length).toBe(4);
    expect(queryAll('[role="cell"]').length).toBe(16);
    width.mockReturnValue(800);
    resize();
    expect(root.classList.contains('ohmyui-table--stacked')).toBe(false);
    expect(query('table').hasAttribute('role')).toBe(false);
  });

  it('should let a frame that scrolls take the focus', () => {
    const resize = stubResizeObserver();
    const { query, update } = renderTable({ maxHeight: '200px' });
    const frame = query('.ohmyui-table__scroll');
    expect(frame.style.maxHeight).toBe('200px');
    expect(frame.hasAttribute('tabindex')).toBe(false);
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(500);
    resize();
    expect(frame.tabIndex).toBe(0);
    expect(frame.getAttribute('role')).toBe('region');
    expect(frame.getAttribute('aria-labelledby')).toBe(
      query('.ohmyui-table__caption').id,
    );
    update({ maxHeight: '200px', caption: '' });
    expect(frame.getAttribute('aria-label')).toBe('Table');
  });

  it('should set the classes of the color, the density and the stripes', () => {
    const { root, queryAll } = renderTable({
      variant: 'success',
      size: 'sm',
      striped: true,
    });
    expect(root.className).toBe(
      'ohmyui-table ohmyui-table--success ohmyui-table--sm',
    );
    expect(
      queryAll('tbody tr').map((row) =>
        row.classList.contains('ohmyui-table__row--striped'),
      ),
    ).toEqual([false, true, false, true]);
  });

  it('should give its native table through the ref', () => {
    const ref = createRef<HTMLTableElement>();
    const { query } = renderTable({ ref });
    expect(ref.current).toBe(query('table'));
  });
});
