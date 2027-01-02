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
 * @file calendar.spec.tsx
 * @description Unit tests of Calendar: the current month and its names, the
 * choice of a day and of a range, the keys, the buttons to the other pages,
 * the limits, the views of the months and the years, the week numbers, the
 * controlled value, the form data and the reset of the form, the classes, the
 * ref and the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiCalendar, type OhmyuiCalendarProps } from './calendar.js';

/** Renders a calendar in a form and returns its parts. */
function renderCalendar(
  props: OhmyuiCalendarProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiCalendarProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiCalendar {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(container.querySelectorAll<T>(selector));
  const day = (date: string) =>
    query<HTMLButtonElement>(`[data-date="${date}"]`);
  return {
    query,
    queryAll,
    day,
    form: query<HTMLFormElement>('form'),
    title: () => query('.ohmyui-calendar__title').textContent,
    cell: (date: string) => day(date).parentElement as HTMLElement,
    pages: () => queryAll<HTMLButtonElement>('.ohmyui-calendar__nav'),
    picks: () => queryAll('.ohmyui-calendar__pick'),
    focusDay: (date: string) => act(() => day(date).focus()),
    key: (key: string, init = {}) =>
      fireEvent.keyDown(document.activeElement as Element, { key, ...init }),
    focused: () => document.activeElement?.getAttribute('data-date'),
    update: (next: OhmyuiCalendarProps) => rerender(ui(next)),
  };
}

describe('Calendar', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should show the current month with today in the Tab order', () => {
    const { query, queryAll, day, title } = renderCalendar();
    expect(title()).toBe('December 2026');
    const id = query('[role="grid"]').getAttribute('aria-labelledby') as string;
    expect(document.getElementById(id)?.textContent).toBe('December 2026');
    expect(queryAll('tbody tr')).toHaveLength(6);
    const names = queryAll('.ohmyui-calendar__weekday');
    expect(names[0].textContent).toBe('Sun');
    expect(names[0].getAttribute('abbr')).toBe('Sunday');
    const today = day('2026-12-03');
    expect(today.getAttribute('aria-current')).toBe('date');
    expect(today.getAttribute('aria-label')).toBe('Thursday, December 3, 2026');
    expect(today.tabIndex).toBe(0);
    expect(day('2026-12-04').tabIndex).toBe(-1);
    expect(day('2026-11-29').className).toContain(
      'ohmyui-calendar__day--outside',
    );
  });

  it('should choose a day', () => {
    const onValueChange = vi.fn();
    const { day, cell, focused } = renderCalendar({ onValueChange });
    fireEvent.click(day('2026-12-10'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-12-10');
    expect(cell('2026-12-10').getAttribute('aria-selected')).toBe('true');
    expect(day('2026-12-10').tabIndex).toBe(0);
    expect(focused()).toBe('2026-12-10');
    expect(cell('2026-12-11').hasAttribute('aria-selected')).toBe(false);
  });

  it('should go to the month of a chosen day outside the one shown', () => {
    const onMonthChange = vi.fn();
    const { day, title, focused } = renderCalendar({ onMonthChange });
    fireEvent.click(day('2026-11-30'));
    expect(title()).toBe('November 2026');
    expect(focused()).toBe('2026-11-30');
    expect(onMonthChange).toHaveBeenCalledExactlyOnceWith('2026-11-01');
  });

  it('should move with the keys of the grid', () => {
    const onMonthChange = vi.fn();
    const onValueChange = vi.fn();
    const { title, focusDay, key, focused } = renderCalendar({
      onMonthChange,
      onValueChange,
    });
    focusDay('2026-12-03');
    expect(key('ArrowRight')).toBe(false);
    expect(focused()).toBe('2026-12-04');
    key('ArrowDown');
    expect(focused()).toBe('2026-12-11');
    key('ArrowLeft');
    key('ArrowUp');
    expect(focused()).toBe('2026-12-03');
    key('Home');
    expect(focused()).toBe('2026-11-29');
    expect(title()).toBe('November 2026');
    expect(onMonthChange).toHaveBeenLastCalledWith('2026-11-01');
    key('End');
    expect(focused()).toBe('2026-12-05');
    key('PageDown');
    expect(focused()).toBe('2027-01-05');
    key('PageUp', { shiftKey: true });
    expect(focused()).toBe('2026-01-05');
    expect(title()).toBe('January 2026');
    expect(key('Enter')).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('should go to the previous and the next month with the buttons', () => {
    const { pages, title } = renderCalendar();
    const [previous, next] = pages();
    expect(previous.getAttribute('aria-label')).toBe('Previous month');
    expect(next.getAttribute('aria-label')).toBe('Next month');
    fireEvent.click(next);
    expect(title()).toBe('January 2027');
    fireEvent.click(previous);
    fireEvent.click(previous);
    expect(title()).toBe('November 2026');
  });

  it('should keep the days outside the limits and the disabled days', () => {
    const onValueChange = vi.fn();
    const { day, pages, focusDay, key, focused, update } = renderCalendar({
      min: '2026-12-02',
      max: '2026-12-20',
      isDateDisabled: (date) => date === '2026-12-08',
      onValueChange,
    });
    for (const date of ['2026-12-01', '2026-12-08', '2026-12-21']) {
      expect(day(date).getAttribute('aria-disabled')).toBe('true');
      fireEvent.click(day(date));
    }
    expect(onValueChange).not.toHaveBeenCalled();
    expect(pages().map((button) => button.disabled)).toEqual([true, true]);
    focusDay('2026-12-03');
    key('PageDown');
    expect(focused()).toBe('2026-12-20');
    key('Home');
    key('ArrowUp');
    key('ArrowUp');
    key('ArrowUp');
    expect(focused()).toBe('2026-12-02');
    update({ disabled: true, onValueChange });
    fireEvent.click(day('2026-12-10'));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(day('2026-12-10').getAttribute('aria-disabled')).toBe('true');
  });

  it('should choose a range of days', () => {
    const onValueChange = vi.fn();
    const { query, day, cell } = renderCalendar({ range: true, onValueChange });
    fireEvent.click(day('2026-12-10'));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '2026-12-10',
      end: null,
    });
    fireEvent.mouseOver(day('2026-12-13'));
    expect(cell('2026-12-12').className).toContain('--in-range');
    fireEvent.mouseLeave(query('ohmyui-calendar'));
    expect(cell('2026-12-12').className).not.toContain('--in-range');
    fireEvent.click(day('2026-12-07'));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '2026-12-07',
      end: '2026-12-10',
    });
    expect(cell('2026-12-07').className).toContain('--range-start');
    expect(cell('2026-12-10').className).toContain('--range-end');
    expect(cell('2026-12-07').getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-12-10').getAttribute('aria-selected')).toBe('true');
    expect(cell('2026-12-08').className).toContain('--in-range');
    fireEvent.click(day('2026-12-20'));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '2026-12-20',
      end: null,
    });
  });

  it('should choose a month and a year in their views', () => {
    const { query, title, picks, key, focused } = renderCalendar();
    const zoomOut = () => fireEvent.click(query('.ohmyui-calendar__title'));
    zoomOut();
    expect(title()).toBe('2026');
    expect(query('.ohmyui-calendar__title').getAttribute('aria-label')).toBe(
      '2026, choose a year',
    );
    expect(picks()).toHaveLength(12);
    expect(picks()[11].textContent).toBe('Dec');
    expect(document.activeElement).toBe(picks()[11]);
    key('ArrowLeft');
    key('ArrowUp');
    expect(document.activeElement?.textContent).toBe('Aug');
    fireEvent.click(document.activeElement as Element);
    expect(title()).toBe('August 2026');
    expect(focused()).toBe('2026-08-03');
    zoomOut();
    zoomOut();
    expect(title()).toBe('2016 – 2027');
    expect(query('.ohmyui-calendar__title').tagName).toBe('SPAN');
    key('ArrowRight');
    fireEvent.click(document.activeElement as Element);
    expect(title()).toBe('2027');
    expect(document.activeElement?.textContent).toBe('Aug');
  });

  it('should show the week numbers and the first day of the week', () => {
    const { queryAll, day } = renderCalendar({
      showWeekNumbers: true,
      firstDayOfWeek: 1,
    });
    const numbers = queryAll('tbody .ohmyui-calendar__week-number');
    expect(numbers[0].hidden).toBe(false);
    expect(numbers[0].textContent).toBe('49');
    expect(queryAll('.ohmyui-calendar__weekday')[0].textContent).toBe('Mon');
    expect(queryAll('[data-date]')[0]).toBe(day('2026-11-30'));
  });

  it('should follow the value of the application', () => {
    const onValueChange = vi.fn();
    const { day, cell, title, update } = renderCalendar({
      value: '2027-03-15',
      onValueChange,
    });
    expect(title()).toBe('March 2027');
    expect(day('2027-03-15').tabIndex).toBe(0);
    fireEvent.click(day('2027-03-20'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-03-20');
    expect(cell('2027-03-15').getAttribute('aria-selected')).toBe('true');
    expect(cell('2027-03-20').hasAttribute('aria-selected')).toBe(false);
    update({ value: '2027-05-01' });
    expect(title()).toBe('May 2027');
    update({ value: null, defaultMonth: '2025-06-01' });
    expect(title()).toBe('June 2025');
  });

  it('should send its days with the form and follow its reset', () => {
    const { form, day, title, update } = renderCalendar({
      name: 'delivery',
      defaultValue: '2027-02-14',
    });
    expect(new FormData(form).get('delivery')).toBe('2027-02-14');
    fireEvent.click(day('2027-02-01'));
    fireEvent.click(day('2027-01-31'));
    expect(new FormData(form).get('delivery')).toBe('2027-01-31');
    act(() => form.reset());
    expect(new FormData(form).get('delivery')).toBe('2027-02-14');
    expect(title()).toBe('February 2027');
    const stay = { start: '2027-02-10', end: '2027-02-12' };
    update({ name: 'stay', range: true, value: stay });
    expect(new FormData(form).get('stay-start')).toBe('2027-02-10');
    expect(new FormData(form).get('stay-end')).toBe('2027-02-12');
    update({ name: 'stay', range: true, value: { ...stay, end: null } });
    expect(new FormData(form).has('stay-end')).toBe(false);
    update({ name: 'stay', value: '2027-02-10', disabled: true });
    expect(new FormData(form).has('stay')).toBe(false);
  });

  it('should set the classes, the name and the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { query } = renderCalendar({
      ref,
      ariaLabel: 'Delivery',
      variant: 'info',
      size: 'lg',
      bordered: true,
    });
    const group = query('[role="group"]');
    expect(ref.current).toBe(group);
    expect(group.getAttribute('aria-label')).toBe('Delivery');
    expect(group.className).toBe(
      'ohmyui-calendar ohmyui-calendar--lg ohmyui-calendar--info ohmyui-calendar--bordered',
    );
  });

  it('should use the texts of the current language', () => {
    const { query, queryAll, day, title } = renderCalendar({}, 'it');
    expect(title()).toBe('Dicembre 2026');
    expect(queryAll('.ohmyui-calendar__weekday')[0].textContent).toBe('lun');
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
