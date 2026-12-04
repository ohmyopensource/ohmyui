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
 * @file calendar.spec.ts
 * @description Unit tests of CalendarComponent: the grid of the month and
 * today, the choice of a day and of a range, the keys of the grid, the
 * limits and the disabled days, the views of the months and the years, the
 * week numbers, Angular forms and the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CalendarComponent } from './calendar';
import type { CalendarValue } from './calendar';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [CalendarComponent, ReactiveFormsModule],
  template: `<ohmyui-calendar ariaLabel="Delivery" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl<CalendarValue>('2027-02-14');
}

describe('CalendarComponent', () => {
  let fixture: ComponentFixture<CalendarComponent>;
  let component: CalendarComponent;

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

  function day(date: string): HTMLButtonElement {
    return query(`[data-date="${date}"]`);
  }

  function title(): string {
    return query('.ohmyui-calendar__title').textContent?.trim() ?? '';
  }

  function key(name: string, init: KeyboardEventInit = {}): void {
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    fixture.detectChanges();
  }

  function focused(): string | undefined {
    return (document.activeElement as HTMLElement | null)?.dataset['date'];
  }

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12));
    await TestBed.configureTestingModule({
      imports: [CalendarComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(CalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should show the current month with today in the Tab order', () => {
    expect(title()).toBe('December 2026');
    const grid = query('[role="grid"]');
    expect(grid.getAttribute('aria-labelledby')).toBe(component.titleId);
    expect(document.getElementById(component.titleId)?.textContent).toContain(
      'December 2026',
    );
    expect(queryAll('tbody tr')).toHaveLength(6);
    const names = queryAll('.ohmyui-calendar__weekday');
    expect(names[0].textContent?.trim()).toBe('Sun');
    expect(names[0].getAttribute('abbr')).toBe('Sunday');
    const today = day('2026-12-03');
    expect(today.getAttribute('aria-current')).toBe('date');
    expect(today.getAttribute('aria-label')).toBe('Thursday, December 3, 2026');
    expect(today.tabIndex).toBe(0);
    expect(day('2026-12-04').tabIndex).toBe(-1);
    expect(day('2026-11-29').classList).toContain(
      'ohmyui-calendar__day--outside',
    );
  });

  it('should choose a day', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    day('2026-12-10').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenCalledWith('2026-12-10');
    expect(day('2026-12-10').parentElement?.getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(day('2026-12-10').tabIndex).toBe(0);
    expect(day('2026-12-11').parentElement?.getAttribute('aria-selected')).toBe(
      null,
    );
  });

  it('should move with the keys of the grid', () => {
    const months = vi.fn();
    component.monthChange.subscribe(months);
    component.focus();
    key('ArrowRight');
    expect(focused()).toBe('2026-12-04');
    key('ArrowDown');
    expect(focused()).toBe('2026-12-11');
    key('ArrowLeft');
    key('ArrowUp');
    expect(focused()).toBe('2026-12-03');
    key('Home');
    expect(focused()).toBe('2026-11-29');
    expect(title()).toBe('November 2026');
    expect(months).toHaveBeenLastCalledWith('2026-11-01');
    key('End');
    expect(focused()).toBe('2026-12-05');
    key('PageDown');
    expect(focused()).toBe('2027-01-05');
    key('PageUp', { shiftKey: true });
    expect(focused()).toBe('2026-01-05');
    expect(title()).toBe('January 2026');
    key('Enter');
    expect(component.value).toBeNull();
  });

  it('should go to the previous and the next month with the buttons', () => {
    const [previous, next] = queryAll('.ohmyui-calendar__nav');
    expect(previous.getAttribute('aria-label')).toBe('Previous month');
    next.click();
    fixture.detectChanges();
    expect(title()).toBe('January 2027');
    previous.click();
    previous.click();
    fixture.detectChanges();
    expect(title()).toBe('November 2026');
  });

  it('should keep the days outside the limits and the disabled days', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    set({
      min: '2026-12-02',
      max: '2026-12-20',
      isDateDisabled: (date: string) => date === '2026-12-08',
    });
    expect(day('2026-12-01').getAttribute('aria-disabled')).toBe('true');
    expect(day('2026-12-21').getAttribute('aria-disabled')).toBe('true');
    expect(day('2026-12-08').getAttribute('aria-disabled')).toBe('true');
    day('2026-12-08').click();
    day('2026-12-01').click();
    expect(changed).not.toHaveBeenCalled();
    const [previous, next] = queryAll<HTMLButtonElement>(
      '.ohmyui-calendar__nav',
    ) as HTMLButtonElement[];
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(true);
    component.focus();
    key('PageDown');
    expect(focused()).toBe('2026-12-20');
    key('Home');
    key('ArrowUp');
    key('ArrowUp');
    key('ArrowUp');
    expect(focused()).toBe('2026-12-02');
  });

  it('should choose a range of days', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    set({ range: true });
    day('2026-12-10').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenLastCalledWith({
      start: '2026-12-10',
      end: null,
    });
    day('2026-12-13').dispatchEvent(
      new MouseEvent('mouseover', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(day('2026-12-12').parentElement?.classList).toContain(
      'ohmyui-calendar__cell--in-range',
    );
    day('2026-12-07').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenLastCalledWith({
      start: '2026-12-07',
      end: '2026-12-10',
    });
    const start = day('2026-12-07').parentElement as HTMLElement;
    const end = day('2026-12-10').parentElement as HTMLElement;
    expect(start.classList).toContain('ohmyui-calendar__cell--range-start');
    expect(end.classList).toContain('ohmyui-calendar__cell--range-end');
    expect(start.getAttribute('aria-selected')).toBe('true');
    expect(end.getAttribute('aria-selected')).toBe('true');
    expect(
      day('2026-12-08').parentElement?.classList.contains(
        'ohmyui-calendar__cell--in-range',
      ),
    ).toBe(true);
    expect(
      day('2026-12-12').parentElement?.classList.contains(
        'ohmyui-calendar__cell--in-range',
      ),
    ).toBe(false);
    day('2026-12-20').click();
    expect(changed).toHaveBeenLastCalledWith({
      start: '2026-12-20',
      end: null,
    });
  });

  it('should choose a month and a year in their views', () => {
    query<HTMLButtonElement>('.ohmyui-calendar__title').click();
    fixture.detectChanges();
    expect(title()).toBe('2026');
    expect(query('.ohmyui-calendar__title').getAttribute('aria-label')).toBe(
      '2026, choose a year',
    );
    const months = queryAll('.ohmyui-calendar__pick');
    expect(months).toHaveLength(12);
    expect(months[11].textContent?.trim()).toBe('Dec');
    expect(months[11].tabIndex).toBe(0);
    expect(document.activeElement).toBe(months[11]);
    key('ArrowLeft');
    key('ArrowUp');
    expect(document.activeElement?.textContent?.trim()).toBe('Aug');
    (document.activeElement as HTMLElement).click();
    fixture.detectChanges();
    expect(title()).toBe('August 2026');
    expect(focused()).toBe('2026-08-03');
    query<HTMLButtonElement>('.ohmyui-calendar__title').click();
    query<HTMLButtonElement>('.ohmyui-calendar__title').click();
    fixture.detectChanges();
    expect(title()).toBe('2016 – 2027');
    expect(queryAll('.ohmyui-calendar__pick')).toHaveLength(12);
    key('ArrowRight');
    (document.activeElement as HTMLElement).click();
    fixture.detectChanges();
    expect(title()).toBe('2027');
    expect(document.activeElement?.textContent?.trim()).toBe('Aug');
  });

  it('should show the week numbers and the first day of the week', () => {
    set({ showWeekNumbers: true, firstDayOfWeek: 1 });
    const numbers = queryAll('tbody .ohmyui-calendar__week-number');
    expect(numbers[0].hidden).toBe(false);
    expect(numbers[0].textContent?.trim()).toBe('49');
    expect(queryAll('.ohmyui-calendar__weekday')[0].textContent?.trim()).toBe(
      'Mon',
    );
    expect(queryAll('tbody tr')[0].querySelector('[data-date]')).toBe(
      day('2026-11-30'),
    );
  });

  it('should show the month of the value and of the default month', () => {
    set({ value: '2027-03-15' });
    expect(title()).toBe('March 2027');
    expect(day('2027-03-15').tabIndex).toBe(0);
    set({ value: null, defaultMonth: '2025-06-01' });
    expect(title()).toBe('June 2025');
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const control = host.componentInstance.control;
    expect(
      element.querySelector('.ohmyui-calendar__title')?.textContent,
    ).toContain('February 2027');
    expect(
      element.querySelector('[role="group"]')?.getAttribute('aria-label'),
    ).toBe('Delivery');
    (element.querySelector('[data-date="2027-02-20"]') as HTMLElement).click();
    expect(control.value).toBe('2027-02-20');
    control.disable();
    host.detectChanges();
    (element.querySelector('[data-date="2027-02-21"]') as HTMLElement).click();
    expect(control.value).toBe('2027-02-20');
  });

  it('should use the language of the texts', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(title()).toBe('Dicembre 2026');
    expect(queryAll('.ohmyui-calendar__weekday')[0].textContent?.trim()).toBe(
      'lun',
    );
    expect(query('.ohmyui-calendar__nav').getAttribute('aria-label')).toBe(
      'Mese precedente',
    );
    expect(day('2026-12-03').getAttribute('aria-label')).toBe(
      'giovedì 3 dicembre 2026',
    );
    expect(query('.ohmyui-calendar__title').getAttribute('aria-label')).toBe(
      'Dicembre 2026, scegli il mese',
    );
  });
});
