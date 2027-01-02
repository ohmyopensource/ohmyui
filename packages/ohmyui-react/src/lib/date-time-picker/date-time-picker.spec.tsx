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
 * @file date-time-picker.spec.tsx
 * @description Unit tests of DateTimePicker: the field and its button, the
 * dialog with the calendar and the columns, a day chosen before and after a
 * time, Escape, Enter and Done, the typed day and time, the limits of the days
 * and of the times, the 24-hour clock with seconds in Italian, the Now and
 * clear buttons, the controlled value, the form data and the reset of the
 * form.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiDateTimePicker,
  type OhmyuiDateTimePickerProps,
} from './date-time-picker.js';

/** Renders a date time picker in a form. */
function renderPicker(
  props: OhmyuiDateTimePickerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiDateTimePickerProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiDateTimePicker label="Meeting" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(container.querySelectorAll<T>(selector));
  const field = query<HTMLInputElement>('.ohmyui-date-time-picker__input');
  const toggle = query<HTMLButtonElement>('.ohmyui-date-time-picker__toggle');
  const dialog = query('[role="dialog"]');
  // jsdom hides a popover and cannot show it, so its days and options could
  // not take the focus: the tests show the dialog as a plain element.
  dialog.removeAttribute('popover');
  return {
    query,
    field,
    toggle,
    dialog,
    form: query<HTMLFormElement>('form'),
    day: (date: string) => query(`[data-date="${date}"]`),
    title: () => query('.ohmyui-calendar__title').textContent,
    columns: () =>
      queryAll('[role="listbox"]').map((el) => el.getAttribute('aria-label')),
    option: (column: string, text: string) =>
      queryAll(`[role="listbox"][aria-label="${column}"] [role="option"]`).find(
        (el) => el.textContent === text,
      ) as HTMLElement,
    actions: () =>
      queryAll<HTMLButtonElement>('.ohmyui-date-time-picker__action'),
    isOpen: () => toggle.getAttribute('aria-expanded') === 'true',
    open: () => {
      act(() => toggle.focus());
      fireEvent.click(toggle);
    },
    type: (text: string) =>
      fireEvent.change(field, { target: { value: text } }),
    /** Types a text and confirms it with Enter. */
    enter: (text: string) => {
      fireEvent.change(field, { target: { value: text } });
      fireEvent.keyDown(field, { key: 'Enter' });
    },
    /** Presses a key on the element with the focus. */
    press: (key: string) =>
      fireEvent.keyDown(document.activeElement as Element, { key }),
    update: (next: OhmyuiDateTimePickerProps) => rerender(ui(next)),
  };
}

describe('DateTimePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12, 7));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should render a field named by its label with a button', () => {
    const { query, field, toggle, dialog } = renderPicker();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.placeholder).toBe('mm/dd/yyyy, hh:mm AM/PM');
    expect(toggle.getAttribute('aria-label')).toBe('Choose date and time');
    expect(toggle.getAttribute('aria-haspopup')).toBe('dialog');
    expect(dialog.getAttribute('aria-label')).toBe('Choose date and time');
    expect(dialog.childElementCount).toBe(0);
  });

  it('should choose a day, then a time, and stay open', () => {
    const onValueChange = vi.fn();
    const picker = renderPicker({ onValueChange });
    const { field, toggle, day, option, open, press } = picker;
    open();
    expect(picker.columns()).toEqual(['Hours', 'Minutes', 'AM or PM']);
    expect(document.activeElement).toBe(day('2026-12-03'));
    fireEvent.click(day('2026-12-10'));
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-10T12:07');
    expect(picker.isOpen()).toBe(true);
    expect(field.value).toBe('12/10/2026, 12:07 PM');
    fireEvent.click(option('Minutes', '45'));
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-10T12:45');
    fireEvent.click(option('AM or PM', 'AM'));
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-10T00:45');
    expect(toggle.getAttribute('aria-label')).toBe(
      'Change date and time, Thursday, December 10, 2026, 12:45 AM',
    );
    press('Enter');
    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle);
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it('should give a time chosen first the day of today', () => {
    const picker = renderPicker();
    const { field, option, actions, open } = picker;
    open();
    fireEvent.click(option('Hours', '3'));
    expect(field.value).toBe('12/03/2026, 3:07 PM');
    fireEvent.click(actions()[1]);
    expect(picker.isOpen()).toBe(false);
  });

  it('should give back the value with Escape', () => {
    const picker = renderPicker({ defaultValue: '2027-03-15T10:30' });
    const { field, toggle, day, option, open, type, press } = picker;
    open();
    fireEvent.click(day('2027-03-16'));
    fireEvent.click(option('Minutes', '00'));
    expect(field.value).toBe('03/16/2027, 10:00 AM');
    press('Escape');
    expect(field.value).toBe('03/15/2027, 10:30 AM');
    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle);
    open();
    act(() => field.focus());
    type('04/20/2027, 9:00');
    expect(picker.title()).toBe('April 2027');
    press('Escape');
    expect(picker.isOpen()).toBe(false);
    expect(field.value).toBe('03/15/2027, 10:30 AM');
  });

  it('should read a typed day and time', () => {
    const onValueChange = vi.fn();
    const { field, enter } = renderPicker({ onValueChange });
    enter('12/24/2026, 7:15 pm');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-24T19:15');
    expect(field.value).toBe('12/24/2026, 7:15 PM');
    enter('12/25/2026');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-25T19:15');
    enter('12/26/2026 0830');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-26T08:30');
    enter('12/26/2026, later');
    expect(field.value).toBe('12/26/2026, 8:30 AM');
    enter('');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(onValueChange).toHaveBeenCalledTimes(4);
  });

  it('should keep the days and the times within the limits', () => {
    const { field, day, option, open, enter } = renderPicker({
      min: '2026-12-05T09:30',
      max: '2026-12-20T17:00',
      minuteStep: 15,
      hourCycle: 24,
      isDateDisabled: (date) => date === '2026-12-08',
    });
    open();
    expect(day('2026-12-04').getAttribute('aria-disabled')).toBe('true');
    expect(day('2026-12-05').getAttribute('aria-disabled')).toBeNull();
    expect(option('Hours', '08').getAttribute('aria-disabled')).toBe('true');
    expect(option('Hours', '09').getAttribute('aria-disabled')).toBeNull();
    fireEvent.click(day('2026-12-20'));
    expect(field.value).toBe('12/20/2026, 12:00');
    expect(option('Hours', '18').getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(option('Hours', '17'));
    expect(field.value).toBe('12/20/2026, 17:00');
    for (const text of [
      '12/05/2026, 9:00',
      '12/21/2026, 10:00',
      '12/08/2026',
    ]) {
      enter(text);
      expect(field.value).toBe('12/20/2026, 17:00');
    }
    enter('12/05/2026 9:40');
    expect(field.value).toBe('12/05/2026, 09:45');
  });

  it('should show the 24-hour clock with seconds in Italian', () => {
    const picker = renderPicker(
      { showSeconds: true, defaultValue: '2026-12-04T08:05:30' },
      'it',
    );
    const { field, toggle, open, enter } = picker;
    expect(field.value).toBe('04/12/2026, 08:05:30');
    expect(field.placeholder).toBe('gg/mm/aaaa, hh:mm:ss');
    expect(toggle.getAttribute('aria-label')).toBe(
      'Cambia data e ora, venerdì 4 dicembre 2026, 08:05:30',
    );
    open();
    expect(picker.columns()).toEqual(['Ore', 'Minuti', 'Secondi']);
    enter('05/12/2026 9.10.15');
    expect(field.value).toBe('05/12/2026, 09:10:15');
  });

  it('should choose now and clear', () => {
    const props = { clearable: true, minuteStep: 5 };
    const picker = renderPicker(props);
    const { query, field, actions, open, update } = picker;
    open();
    fireEvent.click(actions()[0]);
    expect(field.value).toBe('12/03/2026, 12:05 PM');
    expect(picker.isOpen()).toBe(false);
    fireEvent.click(query('.ohmyui-date-time-picker__button'));
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    update({ ...props, min: '2026-12-04T00:00' });
    open();
    expect(actions()[0].disabled).toBe(true);
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { field, day, open, update } = renderPicker({
      value: '2027-01-15T09:30',
      onValueChange,
    });
    open();
    fireEvent.click(day('2027-01-20'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-01-20T09:30');
    expect(field.value).toBe('01/15/2027, 9:30 AM');
    update({ value: null, onValueChange });
    expect(field.value).toBe('');
  });

  it('should send its value with the form and follow its reset', () => {
    const { form, field, enter } = renderPicker({
      name: 'meeting',
      defaultValue: '2027-01-15T09:30',
      required: true,
    });
    expect(new FormData(form).get('meeting')).toBe('2027-01-15T09:30');
    enter('01/16/2027, 17:45');
    expect(new FormData(form).get('meeting')).toBe('2027-01-16T17:45');
    enter('');
    expect(new FormData(form).has('meeting')).toBe(false);
    expect(form.checkValidity()).toBe(false);
    act(() => form.reset());
    expect(field.value).toBe('01/15/2027, 9:30 AM');
  });
});
