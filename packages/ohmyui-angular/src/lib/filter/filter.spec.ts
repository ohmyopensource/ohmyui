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
 * @file filter.spec.ts
 * @description Unit tests of FilterComponent: the search form and its
 * labels, search and clear, typed select values, single and multiple chips,
 * the active count, reset, the initial state, live mode and the texts.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterComponent } from './filter';
import type {
  FilterChipConfig,
  FilterSelectConfig,
  FilterState,
} from './filter';
import { OhmyuiI18n } from '../i18n/i18n';

const selects: FilterSelectConfig[] = [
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

const chips: FilterChipConfig[] = [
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

describe('FilterComponent', () => {
  let fixture: ComponentFixture<FilterComponent>;
  let component: FilterComponent;
  let changes: FilterState[];

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function search(): HTMLInputElement {
    return query('.ohmyui-filter__search-input');
  }

  function type(text: string): void {
    search().value = text;
    search().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function submit(): void {
    query('form').dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();
  }

  function choose(index: number, optionIndex: string): void {
    const select = queryAll('select')[index] as HTMLSelectElement;
    select.value = optionIndex;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function chip(label: string): HTMLButtonElement {
    return queryAll('.ohmyui-filter__chip').find(
      (el) => el.textContent?.trim() === label,
    ) as HTMLButtonElement;
  }

  function buttons(): string[] {
    return queryAll('ohmyui-button').map((el) => el.textContent?.trim() ?? '');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FilterComponent);
    component = fixture.componentInstance;
    changes = [];
    component.filterChange.subscribe((state) => changes.push(state));
    set({ selects, chips });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render a labeled search form', () => {
    const form = query('form');
    expect(form.getAttribute('role')).toBe('search');
    expect(form.getAttribute('aria-label')).toBe('Filters');
    expect(search().type).toBe('search');
    expect(search().getAttribute('aria-label')).toBe('Search');
    expect(search().placeholder).toBe('Search…');
    expect(buttons()).toEqual(['Search']);
    expect(query('.ohmyui-filter__count')).toBeNull();
    expect(query('[role="status"]').textContent?.trim()).toBe('');
  });

  it('should emit the trimmed search on submit', () => {
    type('  algebra ');
    submit();
    expect(changes).toEqual([
      {
        search: 'algebra',
        selects: { year: null, type: null },
        chips: { term: [], tags: [] },
      },
    ]);
  });

  it('should clear the search and focus the field', () => {
    type('algebra');
    query<HTMLButtonElement>('.ohmyui-filter__clear').click();
    fixture.detectChanges();
    expect(component.searchValue()).toBe('');
    expect(query('.ohmyui-filter__clear')).toBeNull();
    expect(document.activeElement).toBe(search());
    expect(changes).toEqual([]);
  });

  it('should keep the type of select values and clear them with All', () => {
    choose(0, '1');
    expect(component.state.selects['year']).toBe(2026);
    choose(1, '0');
    expect(component.state.selects['type']).toBe('exam');
    expect(component.activeFilterCount()).toBe(2);
    choose(0, '');
    expect(component.state.selects['year']).toBeNull();
    const options = queryAll('select')[0].querySelectorAll('option');
    expect(options[0].textContent?.trim()).toBe('All');
    expect((options[3] as HTMLOptionElement).disabled).toBe(true);
    expect(
      queryAll('select')[1].querySelector('option')?.textContent?.trim(),
    ).toBe('Any type');
  });

  it('should keep one chip in a single group and many in a multiple group', () => {
    chip('First').click();
    chip('Second').click();
    fixture.detectChanges();
    expect(component.state.chips['term']).toEqual([2]);
    expect(chip('First').getAttribute('aria-pressed')).toBe('false');
    expect(chip('Second').getAttribute('aria-pressed')).toBe('true');
    chip('Second').click();
    chip('Online').click();
    chip('Lab').click();
    fixture.detectChanges();
    expect(component.state.chips).toEqual({
      term: [],
      tags: ['online', 'lab'],
    });
    expect(chip('Lab').classList).toContain('ohmyui-filter__chip--active');
  });

  it('should label the chip groups', () => {
    const group = query('.ohmyui-filter__chip-group');
    const label = group.querySelector('.ohmyui-filter__label') as HTMLElement;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-labelledby')).toBe(label.id);
    expect(label.textContent?.trim()).toBe('Term');
  });

  it('should count the active filters and read the count', () => {
    choose(0, '0');
    chip('Online').click();
    chip('Lab').click();
    fixture.detectChanges();
    expect(query('.ohmyui-filter__count').textContent?.trim()).toBe('2');
    expect(query('[role="status"]').textContent?.trim()).toBe(
      'Active filters: 2',
    );
    set({ showActiveCount: false });
    expect(query('.ohmyui-filter__count')).toBeNull();
  });

  it('should reset every filter, emit and focus the search field', () => {
    const resets: FilterState[] = [];
    component.filterReset.subscribe((state) => resets.push(state));
    type('algebra');
    choose(0, '0');
    chip('First').click();
    fixture.detectChanges();
    expect(buttons()).toEqual(['Search', 'Reset']);
    (
      queryAll('ohmyui-button')[1].querySelector('button') as HTMLElement
    ).click();
    fixture.detectChanges();
    const empty = {
      search: '',
      selects: { year: null, type: null },
      chips: { term: [], tags: [] },
    };
    expect(resets).toEqual([empty]);
    expect(changes).toEqual([empty]);
    expect(buttons()).toEqual(['Search']);
    expect(document.activeElement).toBe(search());
    expect((queryAll('select')[0] as HTMLSelectElement).value).toBe('');
  });

  it('should apply the initial state and keep it when the filters change', () => {
    set({
      initialState: {
        search: 'physics',
        selects: { year: 2025 },
        chips: { tags: ['lab'] },
      },
    });
    expect(search().value).toBe('physics');
    expect((queryAll('select')[0] as HTMLSelectElement).value).toBe('0');
    expect(chip('Lab').getAttribute('aria-pressed')).toBe('true');
    set({ chips: [chips[1]] });
    expect(component.state.chips).toEqual({ tags: ['lab'] });
    expect(component.state.selects['year']).toBe(2025);
  });

  it('should emit at every change in live mode', () => {
    vi.useFakeTimers();
    set({ live: true });
    expect(buttons()).toEqual([]);
    chip('First').click();
    choose(0, '1');
    expect(changes.length).toBe(2);
    type('alg');
    type('algebra');
    vi.advanceTimersByTime(299);
    expect(changes.length).toBe(2);
    vi.advanceTimersByTime(1);
    expect(changes.length).toBe(3);
    expect(changes[2].search).toBe('algebra');
    type('algebra 2');
    submit();
    expect(changes.length).toBe(4);
    vi.advanceTimersByTime(300);
    expect(changes.length).toBe(4);
  });

  it('should hide the search field', () => {
    set({ searchable: false });
    expect(query('.ohmyui-filter__search')).toBeNull();
    expect(buttons()).toEqual([]);
  });

  it('should use custom texts', () => {
    set({
      searchLabel: 'Find',
      searchPlaceholder: 'Course name',
      resetLabel: 'Clear all',
      ariaLabel: 'Course filters',
    });
    type('x');
    expect(buttons()).toEqual(['Find', 'Clear all']);
    expect(search().placeholder).toBe('Course name');
    expect(query('form').getAttribute('aria-label')).toBe('Course filters');
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    type('x');
    expect(search().placeholder).toBe('Cerca…');
    expect(buttons()).toEqual(['Cerca', 'Reimposta']);
    expect(query('.ohmyui-filter__clear').getAttribute('aria-label')).toBe(
      'Cancella ricerca',
    );
    expect(
      queryAll('select')[0].querySelector('option')?.textContent?.trim(),
    ).toBe('Tutti');
  });

  it('should set the variant and the size', () => {
    set({ variant: 'tertiary', size: 'lg' });
    const form = query('form');
    expect(form.classList).toContain('ohmyui-filter--tertiary');
    expect(form.classList).toContain('ohmyui-filter--lg');
  });
});
