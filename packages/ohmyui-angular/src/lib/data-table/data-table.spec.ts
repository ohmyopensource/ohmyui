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
 * @file data-table.spec.ts
 * @description Unit tests of DataTableComponent: the pages, the search, the
 * select and chip filters, the sort over every page, the empty states, the
 * templates of the cells and the texts.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import type { FilterChipConfig, FilterSelectConfig } from '../filter/filter';
import type { TableColumn } from '../table/table';
import { TableCellDirective } from '../table/table-cell';
import { DataTableComponent } from './data-table';
import type { DataTablePage } from './data-table';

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
  title: `Book ${String(i + 1).padStart(2, '0')}`,
  author: authors[i % 4],
  year: 1950 + i,
  genre: i % 3 === 0 ? 'essay' : 'novel',
}));
books[4].title = 'Perché leggere';

const columns: TableColumn<Book>[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'author', label: 'Author' },
  { key: 'year', label: 'Year', sortable: true, align: 'end' },
];

const selects: FilterSelectConfig[] = [
  {
    key: 'author',
    label: 'Author',
    options: authors.map((a) => ({ label: a, value: a })),
  },
];

const chips: FilterChipConfig[] = [
  {
    key: 'genre',
    label: 'Genre',
    options: [
      { label: 'Novel', value: 'novel' },
      { label: 'Essay', value: 'essay' },
    ],
  },
];

@Component({
  standalone: true,
  imports: [DataTableComponent, TableCellDirective],
  template: `
    <ohmyui-data-table caption="Books" [columns]="columns" [rows]="rows()">
      <ng-template ohmyuiTableCell="author" let-value="value">
        <i class="author">{{ value }}</i>
      </ng-template>
      <button ohmyuiTableEmptyActions type="button">Add a book</button>
    </ohmyui-data-table>
  `,
})
class HostComponent {
  readonly columns = columns;
  readonly rows = signal<Book[]>(books);
}

describe('DataTableComponent', () => {
  let fixture: ComponentFixture<DataTableComponent<Book>>;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  /** Titles of the rows shown. */
  function titles(): string[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('tbody tr'),
      (row: Element) =>
        row.querySelector('.ohmyui-table__value')?.textContent?.trim() ?? '',
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataTableComponent, HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DataTableComponent<Book>);
    set({ columns, rows: books, caption: 'Books', pageSize: 5 });
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should show the first page with the filters and the pages', () => {
    expect(titles()).toEqual([
      'Book 01',
      'Book 02',
      'Book 03',
      'Book 04',
      'Perché leggere',
    ]);
    expect(query('.ohmyui-data-table__caption').textContent?.trim()).toBe(
      'Books',
    );
    expect(query('table').getAttribute('aria-label')).toBe('Books');
    expect(query('form').getAttribute('aria-label')).toBe('Search in Books');
    expect(query('nav').getAttribute('aria-label')).toBe('Pages of Books');
  });

  it('should move between the pages and change their size', () => {
    const pages: DataTablePage[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => pages.push(p));
    fixture.componentInstance.onPage(3);
    fixture.detectChanges();
    expect(titles()).toEqual(['Book 11', 'Book 12']);
    // The pages emit the new size, then page 1.
    fixture.componentInstance.onPageSize(10);
    fixture.componentInstance.onPage(1);
    fixture.detectChanges();
    expect(titles().length).toBe(10);
    expect(pages).toEqual([
      { page: 3, pageSize: 5 },
      { page: 1, pageSize: 10 },
    ]);
  });

  it('should search the columns without case and accents', async () => {
    vi.useFakeTimers();
    const input = query<HTMLInputElement>('input[type="search"]');
    input.value = 'PERCHE';
    input.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(400);
    fixture.detectChanges();
    expect(titles()).toEqual(['Perché leggere']);
    expect(query('.ohmyui-data-table__status').textContent).toBe('1 result');
    input.value = 'levi';
    input.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(400);
    fixture.detectChanges();
    expect(titles()).toEqual(['Book 04', 'Book 08', 'Book 12']);
    expect(query('.ohmyui-data-table__status').textContent).toBe('3 results');
  });

  it('should apply the select and chip filters to the rows', () => {
    set({ selects, chips });
    const instance = fixture.componentInstance;
    instance.onFilter({ search: '', selects: { author: 'Eco' }, chips: {} });
    fixture.detectChanges();
    expect(titles()).toEqual(['Book 02', 'Book 06', 'Book 10']);
    instance.onFilter({
      search: '',
      selects: { author: null },
      chips: { genre: ['essay'] },
    });
    fixture.detectChanges();
    expect(titles()).toEqual(['Book 01', 'Book 04', 'Book 07', 'Book 10']);
  });

  it('should sort every row, not only the page shown', () => {
    query<HTMLButtonElement>('th button').click();
    query<HTMLButtonElement>('th button').click();
    fixture.detectChanges();
    expect(titles()[0]).toBe('Perché leggere');
    expect(titles()[1]).toBe('Book 12');
    expect(query('th').getAttribute('aria-sort')).toBe('descending');
  });

  it('should say when the filters leave no rows', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const table = host.debugElement.children[0]
      .componentInstance as DataTableComponent<Book>;
    expect(host.nativeElement.querySelector('i.author').textContent).toBe(
      'Calvino',
    );
    table.onFilter({ search: 'nothing', selects: {}, chips: {} });
    host.detectChanges();
    const cell = host.nativeElement.querySelector('td');
    expect(cell.textContent).toContain('No results');
    expect(cell.textContent).toContain('Try other words or clear the filters.');
    expect(cell.querySelector('button')).toBeNull();
    expect(host.nativeElement.querySelector('ohmyui-pagination')).toBeNull();
    host.componentInstance.rows.set([]);
    host.detectChanges();
    const empty = host.nativeElement.querySelector('td');
    expect(empty.textContent).toContain('Nothing to show');
    expect(empty.querySelector('button')?.textContent?.trim()).toBe(
      'Add a book',
    );
  });

  it('should use the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(query('form').getAttribute('aria-label')).toBe('Cerca in Books');
    fixture.componentInstance.onFilter({
      search: 'eco',
      selects: {},
      chips: {},
    });
    fixture.detectChanges();
    expect(query('.ohmyui-data-table__status').textContent).toBe('3 risultati');
  });
});
