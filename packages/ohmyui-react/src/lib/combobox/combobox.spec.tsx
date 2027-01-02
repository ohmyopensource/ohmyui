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
 * @file combobox.spec.tsx
 * @description Unit tests of Combobox: the combobox attributes, the filter and
 * the highlighted match, the keys, the text that the field keeps or gives back
 * when it loses the focus, free text, the search callback, the loading and
 * empty rows, the clear button, groups and second lines, the controlled value,
 * the form data and the reset of the form, the messages, the classes, the ref
 * and the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiCombobox,
  type OhmyuiComboboxOption,
  type OhmyuiComboboxProps,
} from './combobox.js';

const options: OhmyuiComboboxOption[] = [
  { label: 'Ancona', value: 'an' },
  { label: 'Bari', value: 'ba', disabled: true },
  { label: 'Cantù', value: 'co' },
  { label: 'Roma', value: 'rm' },
  { label: 'Romagna', value: 'rn' },
  { label: 'Torino', value: 10 },
];

/** Renders a combobox in a form, with a button after it. */
function renderCombobox(
  props: OhmyuiComboboxProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiComboboxProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiCombobox options={options} label="City" debounce={0} {...next} />
      </form>
      <button className="outside" type="button">
        Outside
      </button>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const field = query<HTMLInputElement>('.ohmyui-combobox__input');
  return {
    query,
    queryAll,
    field,
    form: query<HTMLFormElement>('form'),
    toggle: query<HTMLButtonElement>('.ohmyui-combobox__toggle'),
    list: () => query('[role="listbox"]'),
    labels: () => queryAll('[role="option"]').map((el) => el.textContent),
    status: () => query('[role="status"]').textContent,
    active: () => {
      const id = field.getAttribute('aria-activedescendant');
      return id ? document.getElementById(id)?.textContent : undefined;
    },
    type: (text: string) =>
      fireEvent.change(field, { target: { value: text } }),
    key: (key: string, init = {}) => fireEvent.keyDown(field, { key, ...init }),
    leave: () => {
      act(() => field.focus());
      act(() => query('.outside').focus());
    },
    update: (next: OhmyuiComboboxProps) => rerender(ui(next)),
  };
}

describe('Combobox', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should render a closed combobox named by its label', () => {
    const { query, field, toggle, list } = renderCombobox();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-autocomplete')).toBe('list');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.hasAttribute('aria-controls')).toBe(false);
    expect(field.getAttribute('autocomplete')).toBe('off');
    expect(toggle.tabIndex).toBe(-1);
    expect(toggle.getAttribute('aria-label')).toBe('Show options');
    expect(list()).toBeNull();
  });

  it('should filter the options while typing and highlight the first', () => {
    const { query, field, list, labels, active, status, type } =
      renderCombobox();
    type('rom');
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(field.getAttribute('aria-controls')).toBe(list().id);
    expect(labels()).toEqual(['Roma', 'Romagna']);
    expect(active()).toBe('Roma');
    expect(status()).toBe('Options found: 2');
    expect(query('.ohmyui-listbox__match').textContent).toBe('Rom');
    expect(list().getAttribute('aria-labelledby')).toBe(query('label').id);
  });

  it('should ignore case and accents and filter by the start', () => {
    const { query, labels, status, type, update } = renderCombobox();
    type('CANTU');
    expect(labels()).toEqual(['Cantù']);
    update({ filter: 'startsWith' });
    type('ma');
    expect(labels()).toEqual([]);
    expect(query('.ohmyui-listbox__note').textContent).toBe('No options found');
    expect(status()).toBe('No options found');
    update({ filter: 'none' });
    expect(labels()).toHaveLength(6);
  });

  it('should choose the highlighted option with Enter', () => {
    const onValueChange = vi.fn();
    const onOptionChange = vi.fn();
    const { field, list, active, type, key } = renderCombobox({
      onValueChange,
      onOptionChange,
    });
    type('ma');
    key('ArrowDown');
    expect(active()).toBe('Romagna');
    expect(key('Enter')).toBe(false);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('rn');
    expect(onOptionChange).toHaveBeenCalledExactlyOnceWith(options[4]);
    expect(field.value).toBe('Romagna');
    expect(list()).toBeNull();
  });

  it('should open all the options with the arrows and the button', () => {
    const onOpened = vi.fn();
    const onClosed = vi.fn();
    const { query, field, toggle, list, labels, active, key, update } =
      renderCombobox({ value: 'rm', onOpened, onClosed });
    expect(field.value).toBe('Roma');
    key('ArrowDown');
    expect(labels()).toHaveLength(6);
    expect(active()).toBe('Roma');
    expect(query('.ohmyui-listbox__option--selected').textContent).toBe('Roma');
    expect(onOpened).toHaveBeenCalledTimes(1);
    key('ArrowUp', { altKey: true });
    expect(list()).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
    update({ value: null });
    key('ArrowUp');
    expect(active()).toBe('Torino');
    key('ArrowDown');
    expect(active()).toBe('Torino');
    key('Escape');
    fireEvent.click(toggle);
    expect(list()).not.toBeNull();
    expect(active()).toBeUndefined();
    expect(document.activeElement).toBe(field);
    fireEvent.click(toggle);
    expect(list()).toBeNull();
  });

  it('should skip disabled options and choose one on click', () => {
    const onValueChange = vi.fn();
    const { queryAll, field, active, type, key } = renderCombobox({
      onValueChange,
    });
    type('a');
    expect(active()).toBe('Ancona');
    key('ArrowDown');
    expect(active()).toBe('Cantù');
    const [, bari] = queryAll('[role="option"]');
    expect(bari.getAttribute('aria-disabled')).toBe('true');
    expect(fireEvent.mouseDown(bari)).toBe(false);
    fireEvent.click(bari);
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(queryAll('[role="option"]').at(-1) as HTMLElement);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('rn');
    expect(field.value).toBe('Romagna');
  });

  it('should close, give back the text and clear with Escape', () => {
    const onValueChange = vi.fn();
    const onCleared = vi.fn();
    const { field, list, type, key } = renderCombobox({
      defaultValue: 'an',
      onValueChange,
      onCleared,
    });
    type('Ro');
    expect(key('Escape')).toBe(false);
    expect(list()).toBeNull();
    expect(field.value).toBe('Ro');
    key('Escape');
    expect(field.value).toBe('Ancona');
    expect(onValueChange).not.toHaveBeenCalled();
    key('Escape');
    expect(field.value).toBe('');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(onCleared).toHaveBeenCalledTimes(1);
    expect(key('Escape')).toBe(true);
  });

  it('should choose a typed label and give back any other text on blur', () => {
    const onValueChange = vi.fn();
    const { field, type, leave } = renderCombobox({
      defaultValue: 'an',
      onValueChange,
    });
    type('romagna');
    leave();
    expect(onValueChange).toHaveBeenLastCalledWith('rn');
    expect(field.value).toBe('Romagna');
    type('Milano');
    leave();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(field.value).toBe('Romagna');
    type('');
    leave();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it('should keep free text with allowCustom', () => {
    const onValueChange = vi.fn();
    const onOptionChange = vi.fn();
    const { field, active, type, key, leave } = renderCombobox({
      allowCustom: true,
      onValueChange,
      onOptionChange,
    });
    type('Rom');
    expect(active()).toBeUndefined();
    key('Enter');
    expect(onValueChange).toHaveBeenLastCalledWith('Rom');
    expect(onOptionChange).toHaveBeenLastCalledWith(null);
    type('Milano');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    leave();
    expect(onValueChange).toHaveBeenLastCalledWith('Milano');
    expect(field.value).toBe('Milano');
    type('roma');
    expect(active()).toBe('Roma');
  });

  it('should pass the typed text after a pause', () => {
    vi.useFakeTimers();
    const onSearchChange = vi.fn();
    const { type } = renderCombobox({ debounce: 300, onSearchChange });
    type('R');
    type('Ro');
    vi.advanceTimersByTime(299);
    expect(onSearchChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onSearchChange).toHaveBeenCalledExactlyOnceWith('Ro');
  });

  it('should show options from a server and the loading row', () => {
    const props: OhmyuiComboboxProps = {
      filter: 'none',
      options: [],
      minLength: 2,
    };
    const { query, field, list, labels, active, status, type, update } =
      renderCombobox(props);
    type('R');
    expect(list()).toBeNull();
    type('Ro');
    update({ ...props, loading: true });
    expect(query('.ohmyui-listbox__note').textContent).toBe('Loading options…');
    expect(status()).toBe('Loading options…');
    expect(field.getAttribute('aria-busy')).toBe('true');
    expect(query('.ohmyui-combobox__spinner')).not.toBeNull();
    update({ ...props, options: options.slice(3, 5) });
    expect(labels()).toEqual(['Roma', 'Romagna']);
    expect(active()).toBe('Roma');
  });

  it('should show groups and second lines', () => {
    const { query, queryAll, labels, active, key } = renderCombobox({
      options: [
        { label: 'Angular', value: 'ng', group: 'Frontend', description: 'TS' },
        { label: 'Spring', value: 'sp', group: 'Backend' },
        { label: 'React', value: 're', group: 'Frontend' },
      ],
    });
    key('ArrowDown');
    const groups = queryAll('[role="group"]');
    expect(groups).toHaveLength(2);
    expect(groups[0].getAttribute('aria-labelledby')).toBe(
      query('.ohmyui-listbox__group-label').id,
    );
    expect(labels()).toEqual(['AngularTS', 'React', 'Spring']);
    key('ArrowDown');
    expect(active()).toBe('React');
  });

  it('should clear the value and the text with the button', () => {
    const onCleared = vi.fn();
    const { query, field, type } = renderCombobox({
      clearable: true,
      onCleared,
    });
    const clear = () => query('.ohmyui-combobox__button[aria-label="Clear"]');
    expect(clear()).toBeNull();
    type('Ro');
    fireEvent.click(clear());
    expect(field.value).toBe('');
    expect(clear()).toBeNull();
    expect(onCleared).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(field);
  });

  it('should close on a click outside, but not when the window loses the focus', () => {
    const { query, field, list, type } = renderCombobox();
    type('ro');
    fireEvent.blur(field);
    expect(list()).not.toBeNull();
    fireEvent.click(query('.outside'));
    expect(list()).toBeNull();
    expect(field.value).toBe('');
  });

  it('should focus the field on a label click without opening the list', () => {
    const { query, field, list } = renderCombobox();
    fireEvent.click(query('label'));
    expect(document.activeElement).toBe(field);
    expect(list()).toBeNull();
    fireEvent.click(field);
    expect(list()).not.toBeNull();
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { field, type, key, update } = renderCombobox({
      value: 'co',
      onValueChange,
    });
    expect(field.value).toBe('Cantù');
    type('ro');
    key('Enter');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('rm');
    expect(field.value).toBe('Cantù');
    type('to');
    update({ value: 10 });
    expect(field.value).toBe('Torino');
    update({ value: 'unknown' });
    expect(field.value).toBe('unknown');
  });

  it('should send its value with the form and follow its reset', () => {
    const { form, field, type, key, update } = renderCombobox({
      name: 'city',
      defaultValue: 'co',
    });
    expect(new FormData(form).getAll('city')).toEqual(['co']);
    type('tor');
    key('Enter');
    expect(new FormData(form).getAll('city')).toEqual(['10']);
    type('ro');
    act(() => form.reset());
    expect(field.value).toBe('Cantù');
    expect(new FormData(form).getAll('city')).toEqual(['co']);
    update({ name: 'city', value: null });
    expect(new FormData(form).has('city')).toBe(false);
  });

  it('should stop its form while a required value is missing', () => {
    const { form, type, key } = renderCombobox({ required: true });
    expect(form.checkValidity()).toBe(false);
    type('roma');
    key('Enter');
    expect(form.checkValidity()).toBe(true);
  });

  it('should link the messages and set the states', () => {
    const { query, field, list, update } = renderCombobox({
      hint: 'Pick a city',
    });
    expect(field.getAttribute('aria-describedby')).toBe(
      query('.ohmyui-combobox__hint').id,
    );
    update({ errorMessage: 'Required' });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(query('.ohmyui-combobox__hint').getAttribute('role')).toBe('alert');
    update({ successMessage: 'Saved' });
    expect(query('.ohmyui-combobox__hint--success').textContent).toBe('Saved');
    fireEvent.click(field);
    expect(list()).not.toBeNull();
    update({ disabled: true, size: 'xl', variant: 'info' });
    expect(list()).toBeNull();
    expect(field.disabled).toBe(true);
    expect(query('.ohmyui-combobox').className).toBe(
      'ohmyui-combobox ohmyui-combobox--xl ohmyui-combobox--info ohmyui-combobox--outline ohmyui-combobox--disabled',
    );
  });

  it('should name the field without a label and give it through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const props = { label: '', placeholder: 'Search a city', ref };
    const { field, list, type, update } = renderCombobox(props);
    expect(ref.current).toBe(field);
    expect(field.getAttribute('aria-label')).toBe('Search a city');
    update({ ...props, ariaLabel: 'City' });
    expect(field.getAttribute('aria-label')).toBe('City');
    type('ro');
    expect(list().getAttribute('aria-label')).toBe('City');
  });

  it('should use the texts of the current language', () => {
    const { query, toggle, status, type } = renderCombobox(
      { clearable: true, defaultValue: 'rm' },
      'it',
    );
    expect(toggle.getAttribute('aria-label')).toBe('Mostra opzioni');
    expect(query('.ohmyui-combobox__button').getAttribute('aria-label')).toBe(
      'Cancella',
    );
    type('r');
    expect(status()).toBe('Opzioni trovate: 4');
    type('xyz');
    expect(status()).toBe('Nessuna opzione trovata');
  });
});
