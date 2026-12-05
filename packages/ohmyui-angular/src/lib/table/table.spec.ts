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
 * @file table.spec.ts
 * @description Unit tests of TableComponent: the native table, the caption,
 * the sort, the selection, the loading rows, the empty state, the templates
 * of the cells, the classes and the texts.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { TableComponent } from './table';
import type { TableColumn, TableSort } from './table';
import { TableCellDirective } from './table-cell';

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

const columns: TableColumn<Person>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'role', label: 'Role' },
  {
    key: 'age',
    label: 'Age',
    sortable: true,
    align: 'end',
    format: (value) => (value === null ? 'Unknown' : `${value} years`),
  },
];

@Component({
  standalone: true,
  imports: [TableComponent, TableCellDirective],
  template: `
    <ohmyui-table caption="Team" [columns]="columns" [rows]="rows()">
      <ng-template ohmyuiTableCell="role" let-row let-value="value">
        <b class="role">{{ value }} of {{ row['name'] }}</b>
      </ng-template>
      <button ohmyuiTableEmptyActions type="button">Invite</button>
    </ohmyui-table>
  `,
})
class HostComponent {
  readonly columns = columns;
  readonly rows = signal<Person[]>(people);
}

describe('TableComponent', () => {
  let fixture: ComponentFixture<TableComponent<Person>>;

  function queryAll<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  /** Texts of the cells of a column, by position. */
  function column(index: number): string[] {
    return queryAll('tbody tr').map(
      (row) =>
        row
          .querySelectorAll('.ohmyui-table__value')
          [index]?.textContent?.trim() ?? '',
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableComponent, HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TableComponent<Person>);
    set({ columns, rows: people, caption: 'Team' });
  });

  afterEach(() => TestBed.inject(OhmyuiI18n).setLocale('en'));

  it('should show the rows in a native table named by its caption', () => {
    const table = query('table');
    const caption = query('.ohmyui-table__caption');
    expect(caption.textContent?.trim()).toBe('Team');
    expect(table.getAttribute('aria-labelledby')).toBe(caption.id);
    const headers = queryAll('th');
    expect(headers.map((h) => h.getAttribute('scope'))).toEqual([
      'col',
      'col',
      'col',
    ]);
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    expect(column(2)).toEqual(['36 years', 'Unknown', '85 years', '41 years']);
    expect(queryAll('td')[2].classList).toContain('ohmyui-table__cell--end');
  });

  it('should sort the rows from the headers', () => {
    const sorts: (TableSort | null)[] = [];
    fixture.componentInstance.sortChange.subscribe((s) => sorts.push(s));
    const button = () => queryAll<HTMLButtonElement>('th button')[0];
    const header = () => queryAll('th')[0];
    expect(header().getAttribute('aria-sort')).toBeNull();
    button().click();
    fixture.detectChanges();
    expect(column(0)).toEqual(['Ada', 'alan', 'Grace', 'Linus']);
    expect(header().getAttribute('aria-sort')).toBe('ascending');
    expect(query('[role="status"]').textContent?.trim()).toBe(
      'Sorted by Name, ascending',
    );
    button().click();
    fixture.detectChanges();
    expect(column(0)).toEqual(['Linus', 'Grace', 'alan', 'Ada']);
    expect(header().getAttribute('aria-sort')).toBe('descending');
    button().click();
    fixture.detectChanges();
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    expect(header().getAttribute('aria-sort')).toBeNull();
    expect(sorts).toEqual([
      { key: 'name', direction: 'asc' },
      { key: 'name', direction: 'desc' },
      null,
    ]);
  });

  it('should sort numbers and keep empty values at the end', () => {
    set({ sort: { key: 'age', direction: 'desc' } });
    expect(column(0)).toEqual(['Grace', 'alan', 'Ada', 'Linus']);
    set({ sort: { key: 'age', direction: 'asc' } });
    expect(column(0)).toEqual(['Ada', 'alan', 'Grace', 'Linus']);
    set({ manualSort: true });
    expect(column(0)).toEqual(['Ada', 'Linus', 'Grace', 'alan']);
    expect(queryAll('th')[2].getAttribute('aria-sort')).toBe('ascending');
  });

  it('should select rows one by one or all together', () => {
    const selections: unknown[][] = [];
    fixture.componentInstance.selectionChange.subscribe((s) =>
      selections.push(s),
    );
    set({ selectable: true, selection: [3] });
    const boxes = () => queryAll<HTMLInputElement>('input[type="checkbox"]');
    expect(boxes().map((b) => b.getAttribute('aria-label'))).toEqual([
      'Select all rows',
      'Select Ada',
      'Select Linus',
      'Select Grace',
      'Select alan',
    ]);
    expect(boxes()[3].checked).toBe(true);
    expect(boxes()[0].indeterminate).toBe(true);
    expect(queryAll('tbody tr')[2].classList).toContain(
      'ohmyui-table__row--selected',
    );
    boxes()[1].click();
    fixture.detectChanges();
    expect(selections.at(-1)).toEqual([3, 1]);
    boxes()[0].click();
    fixture.detectChanges();
    expect(selections.at(-1)).toEqual([1, 2, 3, 4]);
    expect(boxes()[0].checked).toBe(true);
    boxes()[0].click();
    fixture.detectChanges();
    expect(selections.at(-1)).toEqual([]);
  });

  it('should shimmer while loading', () => {
    set({ loading: true, loadingRows: 3, selectable: true });
    expect(query('table').getAttribute('aria-busy')).toBe('true');
    const rows = queryAll('tbody tr');
    expect(rows.length).toBe(3);
    expect(rows.every((r) => r.getAttribute('aria-hidden') === 'true')).toBe(
      true,
    );
    expect(query('[role="status"]').textContent?.trim()).toBe('Loading');
    expect(queryAll<HTMLButtonElement>('th button')[0].disabled).toBe(true);
  });

  it('should show an empty state without rows', () => {
    set({ rows: [], selectable: true });
    const cell = query('td.ohmyui-table__empty');
    expect(cell.getAttribute('colspan')).toBe('4');
    expect(cell.textContent).toContain('Nothing to show');
    expect(cell.textContent).toContain('There are no rows yet.');
    set({ emptyTitle: 'No people', emptyDescription: 'Invite someone.' });
    expect(cell.textContent).toContain('No people');
  });

  it('should fill the cells with templates and project the actions', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const roles = Array.from(
      host.nativeElement.querySelectorAll('b.role'),
      (b: Element) => b.textContent?.trim(),
    );
    expect(roles[0]).toBe('Engineer of Ada');
    host.componentInstance.rows.set([]);
    host.detectChanges();
    const action = host.nativeElement.querySelector(
      '.ohmyui-empty-state__actions button',
    );
    expect(action?.textContent?.trim()).toBe('Invite');
  });

  it('should apply the color, the density and the stripes', () => {
    set({ variant: 'success', size: 'sm', striped: true });
    const root = query('.ohmyui-table');
    expect(root.classList).toContain('ohmyui-table--success');
    expect(root.classList).toContain('ohmyui-table--sm');
    const striped = queryAll('tbody tr').map((r) =>
      r.classList.contains('ohmyui-table__row--striped'),
    );
    expect(striped).toEqual([false, true, false, true]);
  });

  it('should use the current language', () => {
    set({ selectable: true, rows: [] });
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(query('input[type="checkbox"]').getAttribute('aria-label')).toBe(
      'Seleziona tutte le righe',
    );
    expect(query('td').textContent).toContain('Niente da mostrare');
  });
});
