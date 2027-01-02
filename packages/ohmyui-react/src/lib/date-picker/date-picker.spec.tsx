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
 * @file date-picker.spec.tsx
 * @description Unit tests of DatePicker: the field and its button, the dialog
 * with the calendar and the focus, the typed dates within the limits, the
 * range of days, the clear button, a click outside, the controlled value, the
 * form data and the reset of the form, the messages, the classes, the ref and
 * the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiDatePicker, type OhmyuiDatePickerProps } from './date-picker.js';

/** Renders a date picker in a form, with a button after it. */
function renderPicker(
  props: OhmyuiDatePickerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiDatePickerProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiDatePicker label="Delivery" {...next} />
      </form>
      <button className="outside" type="button">
        Outside
      </button>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const field = query<HTMLInputElement>('.ohmyui-date-picker__input');
  const toggle = query<HTMLButtonElement>('.ohmyui-date-picker__toggle');
  const dialog = query('[role="dialog"]');
  const popover = dialog.getAttribute('popover');
  // jsdom hides a popover and cannot show it, so its days could not take the
  // focus: the tests show the dialog as a plain element.
  dialog.removeAttribute('popover');
  const day = (date: string) =>
    query<HTMLButtonElement>(`[data-date="${date}"]`);
  return {
    query,
    field,
    toggle,
    dialog,
    popover,
    day,
    form: query<HTMLFormElement>('form'),
    selected: (date: string) =>
      day(date).parentElement?.getAttribute('aria-selected'),
    title: () => query('.ohmyui-calendar__title').textContent,
    isOpen: () => toggle.getAttribute('aria-expanded') === 'true',
    open: () => {
      act(() => toggle.focus());
      fireEvent.click(toggle);
    },
    type: (text: string) =>
      fireEvent.change(field, { target: { value: text } }),
    key: (target: Element, key: string, init = {}) =>
      fireEvent.keyDown(target, { key, ...init }),
    focused: () => document.activeElement?.getAttribute('data-date'),
    update: (next: OhmyuiDatePickerProps) => rerender(ui(next)),
  };
}

describe('DatePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should render a field named by its label with a button', () => {
    const { query, field, toggle, dialog, popover } = renderPicker();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.placeholder).toBe('mm/dd/yyyy');
    const format = document.getElementById(
      field.getAttribute('aria-describedby') as string,
    );
    expect(format?.textContent).toBe('mm/dd/yyyy');
    expect(toggle.getAttribute('aria-label')).toBe('Choose date');
    expect(toggle.getAttribute('aria-haspopup')).toBe('dialog');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.hasAttribute('aria-controls')).toBe(false);
    expect(popover).toBe('manual');
    expect(dialog.getAttribute('aria-label')).toBe('Choose date');
  });

  it('should open the calendar and choose a day', () => {
    const onValueChange = vi.fn();
    const onOpened = vi.fn();
    const onClosed = vi.fn();
    const picker = renderPicker({ onValueChange, onOpened, onClosed });
    const { field, toggle, dialog, day, title, open, key, focused } = picker;
    open();
    expect(picker.isOpen()).toBe(true);
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(toggle.getAttribute('aria-controls')).toBe(dialog.id);
    expect(title()).toBe('December 2026');
    expect(focused()).toBe('2026-12-03');
    key(document.activeElement as Element, 'ArrowRight');
    expect(focused()).toBe('2026-12-04');
    fireEvent.click(day('2026-12-10'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2026-12-10');
    expect(picker.isOpen()).toBe(false);
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(field.value).toBe('12/10/2026');
    expect(document.activeElement).toBe(toggle);
    expect(toggle.getAttribute('aria-label')).toBe(
      'Change date, Thursday, December 10, 2026',
    );
  });

  it('should close with Escape and give the focus back', () => {
    const picker = renderPicker({ defaultValue: '2027-03-15' });
    const { field, toggle, title, open, key, focused } = picker;
    open();
    expect(title()).toBe('March 2027');
    expect(focused()).toBe('2027-03-15');
    key(document.activeElement as Element, 'PageDown');
    expect(title()).toBe('April 2027');
    expect(key(document.activeElement as Element, 'Escape')).toBe(false);
    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle);
    expect(field.value).toBe('03/15/2027');
    open();
    expect(title()).toBe('March 2027');
    fireEvent.click(toggle);
    expect(picker.isOpen()).toBe(false);
  });

  it('should read a typed date', () => {
    const onValueChange = vi.fn();
    const { field, type, key } = renderPicker({ onValueChange });
    expect(key(field, 'Enter')).toBe(true);
    type('12/24/2026');
    expect(key(field, 'Enter')).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith('2026-12-24');
    type('1-5-27');
    key(field, 'Enter');
    expect(onValueChange).toHaveBeenLastCalledWith('2027-01-05');
    expect(field.value).toBe('01/05/2027');
    type('13/45/2026');
    key(field, 'Enter');
    expect(field.value).toBe('01/05/2027');
    type('02/30/2027');
    expect(key(field, 'Escape')).toBe(false);
    expect(field.value).toBe('01/05/2027');
    expect(key(field, 'Escape')).toBe(true);
    type('');
    key(field, 'Enter');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it('should keep the typed dates within the limits', () => {
    const { field, type, key } = renderPicker({
      min: '2026-12-01',
      max: '2026-12-31',
      isDateDisabled: (date) => date === '2026-12-25',
      defaultValue: '2026-12-10',
    });
    for (const text of ['11/30/2026', '01/01/2027', '12/25/2026']) {
      type(text);
      key(field, 'Enter');
      expect(field.value).toBe('12/10/2026');
    }
    type('12/24/2026');
    key(field, 'Enter');
    expect(field.value).toBe('12/24/2026');
  });

  it('should read a typed date on Alt + Arrow Down and on blur', () => {
    const onValueChange = vi.fn();
    const picker = renderPicker({ onValueChange });
    const { query, field, title, type, key, focused } = picker;
    act(() => field.focus());
    type('05/20/2027');
    expect(key(field, 'ArrowDown')).toBe(true);
    key(field, 'ArrowDown', { altKey: true });
    expect(picker.isOpen()).toBe(true);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-05-20');
    expect(title()).toBe('May 2027');
    expect(focused()).toBe('2027-05-20');
    key(document.activeElement as Element, 'Escape');
    expect(document.activeElement).toBe(field);
    type('06/02/2027');
    fireEvent.blur(field);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    act(() => query('.outside').focus());
    expect(onValueChange).toHaveBeenLastCalledWith('2027-06-02');
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('should follow the date typed while the calendar is open', () => {
    const { field, title, open, type } = renderPicker();
    open();
    act(() => field.focus());
    type('08/15/20');
    expect(title()).toBe('August 2020');
    type('08/15/2027');
    expect(title()).toBe('August 2027');
    type('08/15/2027x');
    expect(title()).toBe('August 2027');
  });

  it('should close when the user leaves it', () => {
    const picker = renderPicker();
    const { query, field, open, type } = picker;
    open();
    act(() => query('.outside').focus());
    expect(picker.isOpen()).toBe(false);
    open();
    fireEvent.click(document.body);
    expect(picker.isOpen()).toBe(false);
    type('02/01/2027');
    fireEvent.click(document.body);
    expect(field.value).toBe('02/01/2027');
    type('soon');
    fireEvent.click(document.body);
    expect(field.value).toBe('02/01/2027');
  });

  it('should close when Tab leaves the page, not when the window loses the focus', () => {
    const { open, isOpen, key } = renderPicker();
    open();
    const focusedDay = document.activeElement as HTMLElement;
    fireEvent.focusOut(focusedDay);
    expect(isOpen()).toBe(true);
    key(focusedDay, 'Tab');
    fireEvent.focusOut(focusedDay);
    expect(isOpen()).toBe(false);
  });

  it('should choose a range of days', () => {
    const onValueChange = vi.fn();
    const picker = renderPicker({ range: true, onValueChange });
    const { field, toggle, day, open, type, key } = picker;
    expect(field.placeholder).toBe('mm/dd/yyyy – mm/dd/yyyy');
    expect(toggle.getAttribute('aria-label')).toBe('Choose dates');
    open();
    fireEvent.click(day('2026-12-10'));
    expect(picker.isOpen()).toBe(true);
    expect(picker.selected('2026-12-10')).toBe('true');
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(day('2026-12-07'));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith({
      start: '2026-12-07',
      end: '2026-12-10',
    });
    expect(picker.isOpen()).toBe(false);
    expect(field.value).toBe('12/07/2026 – 12/10/2026');
    expect(toggle.getAttribute('aria-label')).toBe(
      'Change dates, Monday, December 7, 2026 to Thursday, December 10, 2026',
    );
    type('12/20/2026 - 12/18/2026');
    key(field, 'Enter');
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: '2026-12-18',
      end: '2026-12-20',
    });
    type('12/20/2026');
    key(field, 'Enter');
    expect(field.value).toBe('12/18/2026 – 12/20/2026');
  });

  it('should drop a range without its last day when it closes', () => {
    const picker = renderPicker({
      range: true,
      defaultValue: { start: '2026-12-07', end: '2026-12-10' },
    });
    const { field, day, open, key } = picker;
    open();
    fireEvent.click(day('2026-12-15'));
    expect(picker.selected('2026-12-07')).toBeNull();
    key(document.activeElement as Element, 'Escape');
    expect(field.value).toBe('12/07/2026 – 12/10/2026');
    open();
    expect(picker.selected('2026-12-07')).toBe('true');
    expect(picker.selected('2026-12-15')).toBeNull();
  });

  it('should clear the value', () => {
    const onValueChange = vi.fn();
    const onCleared = vi.fn();
    const { query, field } = renderPicker({
      clearable: true,
      defaultValue: '2026-12-10',
      onValueChange,
      onCleared,
    });
    const button = query('.ohmyui-date-picker__button');
    expect(button.getAttribute('aria-label')).toBe('Clear');
    fireEvent.click(button);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(onCleared).toHaveBeenCalledTimes(1);
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    expect(button.isConnected).toBe(false);
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { field, type, key, update } = renderPicker({
      value: '2027-01-15',
      onValueChange,
    });
    type('02/01/2027');
    key(field, 'Enter');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('2027-02-01');
    expect(field.value).toBe('01/15/2027');
    type('02/01');
    update({ value: '2027-03-01' });
    expect(field.value).toBe('03/01/2027');
    const stay = () => ({ start: '2027-03-01', end: '2027-03-04' });
    update({ range: true, value: stay() });
    type('03/02');
    // The same range in a new object does not take the typed text away.
    update({ range: true, value: stay() });
    expect(field.value).toBe('03/02');
  });

  it('should send its days with the form and follow its reset', () => {
    const { form, field, type, key, update } = renderPicker({
      name: 'delivery',
      defaultValue: '2026-12-10',
      required: true,
    });
    expect(new FormData(form).get('delivery')).toBe('2026-12-10');
    type('12/24/2026');
    key(field, 'Enter');
    expect(new FormData(form).get('delivery')).toBe('2026-12-24');
    type('');
    key(field, 'Enter');
    expect(new FormData(form).has('delivery')).toBe(false);
    expect(form.checkValidity()).toBe(false);
    type('12');
    act(() => form.reset());
    expect(field.value).toBe('12/10/2026');
    expect(form.checkValidity()).toBe(true);
    update({
      name: 'stay',
      range: true,
      value: { start: '2027-02-10', end: '2027-02-12' },
    });
    expect(new FormData(form).get('stay-start')).toBe('2027-02-10');
    expect(new FormData(form).get('stay-end')).toBe('2027-02-12');
  });

  it('should show the messages and the disabled state', () => {
    const picker = renderPicker({ hint: 'Weekdays only.' });
    const { query, field, toggle, open, update } = picker;
    expect(field.getAttribute('aria-describedby')).toBe(
      `${query('.ohmyui-date-picker__hidden').id} ${query('.ohmyui-date-picker__hint').id}`,
    );
    update({ errorMessage: 'Choose a date.' });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent).toBe('Choose a date.');
    open();
    update({ successMessage: 'Free.', disabled: true, size: 'xl' });
    expect(picker.isOpen()).toBe(false);
    expect(field.disabled).toBe(true);
    expect(toggle.disabled).toBe(true);
    expect(query('.ohmyui-date-picker').className).toBe(
      'ohmyui-date-picker ohmyui-date-picker--xl ohmyui-date-picker--primary ohmyui-date-picker--outline ohmyui-date-picker--valid ohmyui-date-picker--disabled ohmyui-date-picker--two-icons',
    );
  });

  it('should name the field without a label and give it through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { field, update } = renderPicker({ label: '', ref });
    expect(ref.current).toBe(field);
    expect(field.getAttribute('aria-label')).toBe('Choose date');
    update({ label: '', ariaLabel: 'Date of birth' });
    expect(field.getAttribute('aria-label')).toBe('Date of birth');
  });

  it('should use the texts of the current language', () => {
    const picker = renderPicker({ defaultValue: '2026-12-03' }, 'it');
    const { field, toggle, dialog, title, open, type, key } = picker;
    expect(field.value).toBe('03/12/2026');
    expect(field.placeholder).toBe('gg/mm/aaaa');
    expect(toggle.getAttribute('aria-label')).toBe(
      'Cambia la data, giovedì 3 dicembre 2026',
    );
    type('24/12/2026');
    key(field, 'Enter');
    expect(field.value).toBe('24/12/2026');
    open();
    expect(dialog.getAttribute('aria-label')).toBe('Scegli la data');
    expect(title()).toBe('Dicembre 2026');
  });
});
