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
 * @file time-picker.spec.tsx
 * @description Unit tests of TimePicker: the field and its button, the dialog
 * with the columns and the focus, the keys of the columns, the typed time,
 * Escape, the limits and the steps, the 24-hour clock with seconds, the Now,
 * Done and clear buttons, a click outside, the controlled value, the form data
 * and the reset of the form, the ref and the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiTimePicker, type OhmyuiTimePickerProps } from './time-picker.js';

/** Renders a time picker in a form. */
function renderPicker(
  props: OhmyuiTimePickerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiTimePickerProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiTimePicker label="Start" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(container.querySelectorAll<T>(selector));
  const field = query<HTMLInputElement>('.ohmyui-time-picker__input');
  const toggle = query<HTMLButtonElement>('.ohmyui-time-picker__toggle');
  const dialog = query('[role="dialog"]');
  const popover = dialog.getAttribute('popover');
  // jsdom hides a popover and cannot show it, so its options could not take
  // the focus: the tests show the dialog as a plain element.
  dialog.removeAttribute('popover');
  const options = (column: string) =>
    queryAll(`[role="listbox"][aria-label="${column}"] [role="option"]`);
  return {
    query,
    queryAll,
    field,
    toggle,
    dialog,
    popover,
    form: query<HTMLFormElement>('form'),
    columns: () =>
      queryAll('[role="listbox"]').map((el) => el.getAttribute('aria-label')),
    texts: (column: string) => options(column).map((el) => el.textContent),
    option: (column: string, text: string) =>
      options(column).find((el) => el.textContent === text) as HTMLElement,
    actions: () => queryAll<HTMLButtonElement>('.ohmyui-time-picker__action'),
    isOpen: () => toggle.getAttribute('aria-expanded') === 'true',
    open: () => {
      act(() => toggle.focus());
      fireEvent.click(toggle);
    },
    type: (text: string) =>
      fireEvent.change(field, { target: { value: text } }),
    key: (target: Element, key: string, init = {}) =>
      fireEvent.keyDown(target, { key, ...init }),
    /** Presses a key on the element with the focus. */
    press: (key: string) =>
      fireEvent.keyDown(document.activeElement as Element, { key }),
    focused: () => document.activeElement?.textContent,
    update: (next: OhmyuiTimePickerProps) => rerender(ui(next)),
  };
}

describe('TimePicker', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12, 7));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should render a field named by its label with a button', () => {
    const { query, field, toggle, dialog, popover } = renderPicker();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.placeholder).toBe('hh:mm AM/PM');
    const format = document.getElementById(
      field.getAttribute('aria-describedby') as string,
    );
    expect(format?.textContent).toBe('hh:mm AM/PM');
    expect(toggle.getAttribute('aria-label')).toBe('Choose time');
    expect(toggle.getAttribute('aria-haspopup')).toBe('dialog');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(popover).toBe('manual');
    expect(dialog.getAttribute('aria-label')).toBe('Choose time');
    expect(dialog.childElementCount).toBe(0);
  });

  it('should open the columns at the current time and choose a time', () => {
    const onValueChange = vi.fn();
    const onOpened = vi.fn();
    const picker = renderPicker({ onValueChange, onOpened });
    const { field, toggle, dialog, option, open, focused } = picker;
    open();
    expect(picker.isOpen()).toBe(true);
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(toggle.getAttribute('aria-controls')).toBe(dialog.id);
    expect(picker.columns()).toEqual(['Hours', 'Minutes', 'AM or PM']);
    expect(picker.texts('Hours').slice(0, 3)).toEqual(['12', '1', '2']);
    expect(focused()).toBe('12');
    expect(document.activeElement?.getAttribute('aria-selected')).toBe('false');
    expect(option('Minutes', '07').tabIndex).toBe(0);
    fireEvent.click(option('Minutes', '30'));
    expect(onValueChange).toHaveBeenLastCalledWith('12:30');
    expect(field.value).toBe('12:30 PM');
    expect(option('Minutes', '30').getAttribute('aria-selected')).toBe('true');
    expect(option('AM or PM', 'PM').getAttribute('aria-selected')).toBe('true');
    expect(focused()).toBe('30');
    fireEvent.click(option('AM or PM', 'AM'));
    expect(onValueChange).toHaveBeenLastCalledWith('00:30');
    expect(field.value).toBe('12:30 AM');
    expect(toggle.getAttribute('aria-label')).toBe('Change time, 12:30 AM');
  });

  it('should move with the keys and give the time back with Escape', () => {
    const onClosed = vi.fn();
    const picker = renderPicker({ defaultValue: '09:15', onClosed });
    const { field, toggle, open, press, focused } = picker;
    open();
    expect(focused()).toBe('9');
    press('ArrowDown');
    expect(field.value).toBe('10:15 AM');
    expect(focused()).toBe('10');
    press('ArrowRight');
    expect(focused()).toBe('15');
    press('End');
    expect(field.value).toBe('10:59 AM');
    press('PageUp');
    expect(field.value).toBe('10:54 AM');
    press('0');
    press('5');
    expect(field.value).toBe('10:05 AM');
    press('Escape');
    expect(field.value).toBe('9:15 AM');
    expect(picker.isOpen()).toBe(false);
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(toggle);
    open();
    press('ArrowUp');
    press('Enter');
    expect(field.value).toBe('8:15 AM');
    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle);
  });

  it('should drop a typed time with Escape while the dialog is open', () => {
    const onValueChange = vi.fn();
    const picker = renderPicker({ defaultValue: '09:15', onValueChange });
    const { field, open, type, key } = picker;
    open();
    act(() => field.focus());
    type('7:00 am');
    key(field, 'Escape');
    expect(picker.isOpen()).toBe(false);
    expect(field.value).toBe('9:15 AM');
    expect(document.activeElement).toBe(field);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('should read a typed time', () => {
    const onValueChange = vi.fn();
    const { field, toggle, type, key } = renderPicker({ onValueChange });
    type('2:30 pm');
    key(field, 'Enter');
    expect(onValueChange).toHaveBeenLastCalledWith('14:30');
    expect(field.value).toBe('2:30 PM');
    act(() => field.focus());
    type('nope');
    act(() => toggle.focus());
    expect(field.value).toBe('2:30 PM');
    type('9');
    key(field, 'Escape');
    expect(field.value).toBe('2:30 PM');
    type('');
    key(field, 'Enter');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('should keep the times within the limits and on the steps', () => {
    const picker = renderPicker({
      min: '09:00',
      max: '17:30',
      minuteStep: 15,
      hourCycle: 24,
    });
    const { field, option, open, type, key } = picker;
    open();
    expect(picker.texts('Minutes')).toEqual(['00', '15', '30', '45']);
    expect(option('Hours', '08').getAttribute('aria-disabled')).toBe('true');
    expect(option('Hours', '17').getAttribute('aria-disabled')).toBeNull();
    fireEvent.click(option('Minutes', '45'));
    expect(field.value).toBe('12:45');
    fireEvent.click(option('Hours', '17'));
    expect(field.value).toBe('17:30');
    expect(option('Minutes', '45').getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(option('Hours', '08'));
    expect(field.value).toBe('17:30');
    for (const [text, time] of [
      ['18:00', '17:30'],
      ['10.07', '10:00'],
      ['10:08', '10:15'],
    ]) {
      type(text);
      key(field, 'Enter');
      expect(field.value).toBe(time);
    }
  });

  it('should show the 24-hour clock with seconds', () => {
    const picker = renderPicker({
      hourCycle: 24,
      showSeconds: true,
      secondStep: 15,
      defaultValue: '08:05:30',
    });
    const { field, option, open } = picker;
    expect(field.value).toBe('08:05:30');
    open();
    expect(picker.columns()).toEqual(['Hours', 'Minutes', 'Seconds']);
    expect(picker.texts('Seconds')).toEqual(['00', '15', '30', '45']);
    expect(option('Seconds', '30').getAttribute('aria-selected')).toBe('true');
    fireEvent.click(option('Seconds', '45'));
    expect(field.value).toBe('08:05:45');
  });

  it('should choose now, close with Done and clear', () => {
    const onCleared = vi.fn();
    const props = { clearable: true, minuteStep: 5, onCleared };
    const picker = renderPicker(props);
    const { query, field, toggle, actions, open, update } = picker;
    open();
    fireEvent.click(actions()[0]);
    expect(field.value).toBe('12:05 PM');
    expect(picker.isOpen()).toBe(false);
    open();
    fireEvent.click(actions()[1]);
    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle);
    const clear = query('.ohmyui-time-picker__button');
    expect(clear.getAttribute('aria-label')).toBe('Clear');
    fireEvent.click(clear);
    expect(field.value).toBe('');
    expect(onCleared).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(field);
    update({ ...props, min: '13:00', max: '12:00' });
    open();
    expect(actions()[0].disabled).toBe(true);
  });

  it('should close on a click outside and keep the time', () => {
    const picker = renderPicker({ defaultTime: '18:20' });
    const { field, option, open } = picker;
    open();
    fireEvent.click(option('Minutes', '45'));
    fireEvent.click(document.body);
    expect(picker.isOpen()).toBe(false);
    expect(field.value).toBe('6:45 PM');
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { field, open, press, update } = renderPicker({
      value: '09:15',
      onValueChange,
    });
    open();
    press('ArrowDown');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('10:15');
    expect(field.value).toBe('9:15 AM');
    update({ value: '10:15', onValueChange });
    expect(field.value).toBe('10:15 AM');
    press('Escape');
    expect(onValueChange).toHaveBeenLastCalledWith('09:15');
  });

  it('should send its time with the form and follow its reset', () => {
    const { form, field, type, key, update } = renderPicker({
      name: 'start',
      defaultValue: '14:05',
      required: true,
    });
    expect(new FormData(form).get('start')).toBe('14:05');
    type('6 pm');
    key(field, 'Enter');
    expect(new FormData(form).get('start')).toBe('18:00');
    type('');
    key(field, 'Enter');
    expect(new FormData(form).has('start')).toBe(false);
    expect(form.checkValidity()).toBe(false);
    act(() => form.reset());
    expect(field.value).toBe('2:05 PM');
    update({ name: 'start', value: '14:05', showSeconds: true });
    expect(new FormData(form).get('start')).toBe('14:05:00');
    update({ name: 'start', value: '14:05', disabled: true });
    expect(new FormData(form).has('start')).toBe(false);
  });

  it('should give its native input through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { query, field } = renderPicker({ ref, size: 'xl', variant: 'info' });
    expect(ref.current).toBe(field);
    expect(query('.ohmyui-time-picker').className).toBe(
      'ohmyui-time-picker ohmyui-time-picker--xl ohmyui-time-picker--info ohmyui-time-picker--outline',
    );
  });

  it('should use the texts of the current language', () => {
    const picker = renderPicker({ defaultValue: '14:05' }, 'it');
    const { field, toggle, actions, open } = picker;
    expect(field.value).toBe('14:05');
    expect(field.placeholder).toBe('hh:mm');
    expect(toggle.getAttribute('aria-label')).toBe("Cambia l'ora, 14:05");
    open();
    expect(picker.columns()).toEqual(['Ore', 'Minuti']);
    expect(picker.texts('Ore')).toHaveLength(24);
    expect(actions().map((button) => button.textContent)).toEqual([
      'Adesso',
      'Fatto',
    ]);
  });
});
