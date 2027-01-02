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
 * @file select.spec.tsx
 * @description Unit tests of Select: the field and its label, the list,
 * choosing with the pointer and the keyboard, typed letters, multiple choice,
 * search, groups, second lines, clearing, the controlled value, the form data
 * and the reset of the form, the disabled and loading states, the messages,
 * closing, the placement, the classes, the ref and the texts.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiSelect,
  type OhmyuiSelectOption,
  type OhmyuiSelectProps,
} from './select.js';

const options: OhmyuiSelectOption[] = [
  { label: 'Ancona', value: 1 },
  { label: 'Bari', value: 2, disabled: true },
  { label: 'Cantù', value: 3 },
  { label: 'Chieti', value: 4 },
  { label: 'Roma', value: 'rm' },
];

const grouped: OhmyuiSelectOption[] = [
  { label: 'Angular', value: 'angular', group: 'Frontend' },
  { label: 'Spring', value: 'spring', group: 'Backend' },
  { label: 'React', value: 'react', group: 'Frontend' },
  { label: 'Other', value: 'other' },
];

/** Renders a select in a form and returns its parts. */
function renderSelect(
  props: OhmyuiSelectProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiSelectProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiSelect options={options} label="City" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  // jsdom does not open popovers and keeps the focus out of a closed one:
  // the list becomes a plain element, as it behaves in a browser once open.
  query('.ohmyui-listbox').removeAttribute('popover');
  const field = query<HTMLButtonElement>('.ohmyui-select__trigger');
  return {
    query,
    queryAll,
    field,
    form: query<HTMLFormElement>('form'),
    search: () => query<HTMLInputElement>('.ohmyui-select__search-input'),
    list: () => query('[role="listbox"]'),
    labels: () => queryAll('[role="option"]').map((el) => el.textContent),
    option: (label: string) =>
      queryAll('[role="option"]').find(
        (el) => el.textContent === label,
      ) as HTMLElement,
    active: (from: HTMLElement = field) => {
      const id = from.getAttribute('aria-activedescendant');
      return id ? document.getElementById(id)?.textContent : undefined;
    },
    update: (next: OhmyuiSelectProps) => rerender(ui(next)),
  };
}

/** Presses a key and tells whether the browser still acts on it. */
function press(target: HTMLElement, key: string, init = {}): boolean {
  return fireEvent.keyDown(target, { key, ...init });
}

describe('Select', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should render a closed combobox named by its label', () => {
    const { query, field, list } = renderSelect();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-haspopup')).toBe('listbox');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.hasAttribute('aria-controls')).toBe(false);
    expect(field.hasAttribute('aria-label')).toBe(false);
    expect(field.textContent).toBe('Select an option');
    expect(list()).toBeNull();
  });

  it('should open the list on click and highlight the first option', () => {
    const onOpened = vi.fn();
    const { query, field, list, labels, option, active } = renderSelect({
      onOpened,
    });
    fireEvent.click(field);
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(field.getAttribute('aria-controls')).toBe(list().id);
    expect(list().getAttribute('aria-labelledby')).toBe(query('label').id);
    expect(labels()).toEqual(['Ancona', 'Bari', 'Cantù', 'Chieti', 'Roma']);
    expect(option('Bari').getAttribute('aria-disabled')).toBe('true');
    expect(active()).toBe('Ancona');
    expect(document.activeElement).toBe(field);
    expect(onOpened).toHaveBeenCalledTimes(1);
  });

  it('should choose an option on click and keep its type', () => {
    const onValueChange = vi.fn();
    const onSelectChange = vi.fn();
    const { field, list, option, active } = renderSelect({
      onValueChange,
      onSelectChange,
    });
    fireEvent.click(field);
    fireEvent.click(option('Cantù'));
    expect(onValueChange.mock.calls).toEqual([[3]]);
    expect(onSelectChange.mock.calls).toEqual([[options[2]]]);
    expect(list()).toBeNull();
    expect(field.textContent).toBe('Cantù');
    expect(document.activeElement).toBe(field);
    fireEvent.click(field);
    expect(option('Cantù').getAttribute('aria-selected')).toBe('true');
    expect(active()).toBe('Cantù');
    fireEvent.click(option('Bari'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(list()).not.toBeNull();
  });

  it('should highlight the enabled option under the pointer', () => {
    const { field, option, active } = renderSelect();
    fireEvent.click(field);
    fireEvent.mouseMove(option('Chieti'));
    expect(active()).toBe('Chieti');
    fireEvent.mouseMove(option('Bari'));
    expect(active()).toBe('Chieti');
  });

  it('should move through the options with the keyboard', () => {
    const onValueChange = vi.fn();
    const { field, list, active } = renderSelect({ onValueChange });
    press(field, 'ArrowDown');
    expect(active()).toBe('Ancona');
    press(field, 'ArrowDown');
    expect(active()).toBe('Cantù');
    press(field, 'End');
    expect(active()).toBe('Roma');
    press(field, 'ArrowDown');
    expect(active()).toBe('Roma');
    press(field, 'Home');
    expect(active()).toBe('Ancona');
    press(field, 'ArrowUp');
    expect(active()).toBe('Ancona');
    press(field, 'End');
    press(field, 'Enter');
    expect(onValueChange).toHaveBeenCalledWith('rm');
    expect(list()).toBeNull();
    expect(field.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('should open on the last option with ArrowUp and on the chosen one', () => {
    const { field, active } = renderSelect();
    press(field, 'ArrowUp');
    expect(active()).toBe('Roma');
    press(field, 'ArrowUp');
    press(field, ' ');
    expect(field.textContent).toBe('Chieti');
    press(field, 'ArrowUp');
    expect(active()).toBe('Chieti');
  });

  it('should close with Escape without closing an outer dialog', () => {
    const outer = vi.fn();
    const { field, list } = renderSelect();
    document.body.addEventListener('keydown', outer);
    fireEvent.click(field);
    expect(press(field, 'Escape')).toBe(false);
    expect(list()).toBeNull();
    expect(outer).not.toHaveBeenCalled();
    press(field, 'Escape');
    expect(outer).toHaveBeenCalledTimes(1);
    document.body.removeEventListener('keydown', outer);
  });

  it('should highlight the option that starts with the typed letters', () => {
    vi.useFakeTimers();
    const { field, active } = renderSelect();
    press(field, 'c');
    expect(active()).toBe('Cantù');
    press(field, 'c');
    expect(active()).toBe('Chieti');
    vi.advanceTimersByTime(600);
    press(field, 'r');
    press(field, 'o');
    expect(active()).toBe('Roma');
    vi.advanceTimersByTime(600);
    press(field, 'b');
    expect(active()).toBe('Roma');
  });

  it('should choose many options with multiple', () => {
    const onValueChange = vi.fn();
    const { field, list, option } = renderSelect({
      multiple: true,
      defaultValue: [1],
      onValueChange,
    });
    fireEvent.click(field);
    expect(list().getAttribute('aria-multiselectable')).toBe('true');
    fireEvent.click(option('Chieti'));
    expect(list()).not.toBeNull();
    press(field, 'Home');
    press(field, 'Enter');
    fireEvent.click(option('Roma'));
    expect(onValueChange.mock.calls).toEqual([[[1, 4]], [[4]], [[4, 'rm']]]);
    expect(field.textContent).toBe('2 selected');
    expect(option('Roma').getAttribute('aria-selected')).toBe('true');
    expect(option('Ancona').getAttribute('aria-selected')).toBe('false');
  });

  it('should filter the options with the search field', () => {
    const { query, field, search, list, labels, option, active } = renderSelect(
      { searchable: true },
    );
    const status = () => query('[role="status"]').textContent;
    fireEvent.click(field);
    expect(document.activeElement).toBe(search());
    expect(search().getAttribute('aria-controls')).toBe(list().id);
    expect(field.hasAttribute('aria-activedescendant')).toBe(false);
    // A press on an option keeps the focus, one on the field takes it.
    expect(fireEvent.mouseDown(search())).toBe(true);
    expect(fireEvent.mouseDown(option('Roma'))).toBe(false);
    fireEvent.change(search(), { target: { value: 'CANTU' } });
    expect(labels()).toEqual(['Cantù']);
    expect(status()).toBe('Options found: 1');
    expect(active(search())).toBe('Cantù');
    fireEvent.change(search(), { target: { value: 'zz' } });
    expect(labels()).toEqual([]);
    expect(query('.ohmyui-listbox__note').textContent).toBe('No options found');
    expect(status()).toBe('No options found');
    fireEvent.change(search(), { target: { value: 'chi' } });
    press(search(), 'Enter');
    expect(field.textContent).toBe('Chieti');
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field);
    expect(status()).toBe('');
  });

  it('should start the search when typing on the closed field', () => {
    const { field, search, list, labels } = renderSelect({ searchable: true });
    press(field, 'm');
    expect(search().value).toBe('m');
    expect(document.activeElement).toBe(search());
    expect(labels()).toEqual(['Roma']);
    press(search(), 'Escape');
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it('should let Tab continue from the field', () => {
    const { field, search, list } = renderSelect({ searchable: true });
    fireEvent.click(field);
    expect(press(search(), 'Tab')).toBe(true);
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it('should show the groups with their labels', () => {
    const { queryAll, field, labels, active } = renderSelect({
      options: grouped,
    });
    fireEvent.click(field);
    const groups = queryAll('[role="group"]');
    expect(
      groups.map(
        (group) =>
          document.getElementById(group.getAttribute('aria-labelledby') ?? '')
            ?.textContent,
      ),
    ).toEqual(['Frontend', 'Backend']);
    expect(labels()).toEqual(['Angular', 'React', 'Spring', 'Other']);
    press(field, 'ArrowDown');
    expect(active()).toBe('React');
    press(field, 'ArrowDown');
    expect(active()).toBe('Spring');
  });

  it('should show second lines and the searched text in bold', () => {
    const { query, field, search } = renderSelect({
      searchable: true,
      options: [
        { label: 'Angular', value: 'angular', description: 'Signals' },
        { label: 'React', value: 'react' },
      ],
    });
    fireEvent.click(field);
    expect(query('.ohmyui-listbox__description').textContent).toBe('Signals');
    fireEvent.change(search(), { target: { value: 'ang' } });
    expect(query('.ohmyui-listbox__match').textContent).toBe('Ang');
  });

  it('should clear the value', () => {
    const onValueChange = vi.fn();
    const onCleared = vi.fn();
    const { query, field } = renderSelect({
      clearable: true,
      defaultValue: 1,
      onValueChange,
      onCleared,
    });
    const clear = query('.ohmyui-select__clear');
    expect(clear.getAttribute('aria-label')).toBe('Clear selection');
    fireEvent.click(clear);
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect(onCleared).toHaveBeenCalledTimes(1);
    expect(field.textContent).toBe('Select an option');
    expect(query('.ohmyui-select__clear')).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it('should follow the value when the application controls it', () => {
    const onValueChange = vi.fn();
    const { field, option, update } = renderSelect({ value: 1, onValueChange });
    fireEvent.click(field);
    fireEvent.click(option('Roma'));
    expect(onValueChange).toHaveBeenCalledWith('rm');
    expect(field.textContent).toBe('Ancona');
    update({ value: 'rm' });
    expect(field.textContent).toBe('Roma');
    update({ value: null });
    expect(field.textContent).toBe('Select an option');
  });

  it('should send its value with the form and go back to defaultValue', () => {
    const { field, form, option } = renderSelect({
      name: 'city',
      defaultValue: 3,
    });
    expect(new FormData(form).getAll('city')).toEqual(['3']);
    fireEvent.click(field);
    fireEvent.click(option('Roma'));
    expect(new FormData(form).getAll('city')).toEqual(['rm']);
    act(() => form.reset());
    expect(field.textContent).toBe('Cantù');
    expect(new FormData(form).getAll('city')).toEqual(['3']);
  });

  it('should send one entry for each value with multiple', () => {
    const { form, update } = renderSelect({
      name: 'city',
      multiple: true,
      value: [1, 'rm'],
    });
    expect(new FormData(form).getAll('city')).toEqual(['1', 'rm']);
    act(() => form.reset());
    expect(new FormData(form).getAll('city')).toEqual(['1', 'rm']);
    update({ name: 'city', multiple: true, value: [1, 'rm'], disabled: true });
    expect(new FormData(form).has('city')).toBe(false);
  });

  it('should stop its form while a required value is missing', () => {
    const { query, field, form, option } = renderSelect({ required: true });
    expect(field.getAttribute('aria-required')).toBe('true');
    expect(form.checkValidity()).toBe(false);
    act(() => query('select').focus());
    expect(document.activeElement).toBe(field);
    fireEvent.click(field);
    fireEvent.click(option('Ancona'));
    expect(form.checkValidity()).toBe(true);
  });

  it('should stay closed when disabled or loading', () => {
    const { query, field, list, update } = renderSelect({ disabled: true });
    expect(field.disabled).toBe(true);
    update({ loading: true });
    expect(field.getAttribute('aria-busy')).toBe('true');
    expect(query('.ohmyui-select__spinner')).not.toBeNull();
    expect(query('.ohmyui-select__chevron')).toBeNull();
    fireEvent.click(field);
    expect(list()).toBeNull();
  });

  it('should close when it starts loading', () => {
    const onClosed = vi.fn();
    const { field, list, update } = renderSelect({ onClosed });
    fireEvent.click(field);
    update({ onClosed, loading: true });
    expect(list()).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
    update({ onClosed });
    expect(list()).toBeNull();
  });

  it('should link the messages and set the validation state', () => {
    const { query, field, update } = renderSelect({ hint: 'Where you live' });
    const hint = () => query('.ohmyui-select__hint');
    const has = (name: string) =>
      query('.ohmyui-select').classList.contains(`ohmyui-select--${name}`);
    expect(field.getAttribute('aria-describedby')).toBe(hint().id);
    expect(field.hasAttribute('aria-invalid')).toBe(false);
    update({ hint: 'Where you live', errorMessage: 'Choose a city' });
    expect(hint().getAttribute('role')).toBe('alert');
    expect(hint().textContent).toBe('Choose a city');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(has('invalid')).toBe(true);
    update({ successMessage: 'Saved' });
    expect(has('valid')).toBe(true);
    expect(query('.ohmyui-select__status')).not.toBeNull();
  });

  it('should close when the pointer or the focus goes outside', () => {
    const onClosed = vi.fn();
    const { field, list } = renderSelect({ onClosed });
    fireEvent.click(field);
    fireEvent.click(document.body);
    expect(list()).toBeNull();
    fireEvent.click(field);
    fireEvent.focusOut(field, { relatedTarget: document.body });
    expect(list()).toBeNull();
    fireEvent.click(field);
    fireEvent.focusOut(field, { relatedTarget: null });
    expect(list()).not.toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(2);
  });

  it('should focus the field on a label click, without opening', () => {
    const { query, field, list } = renderSelect();
    expect(fireEvent.click(query('label'))).toBe(false);
    expect(document.activeElement).toBe(field);
    expect(list()).toBeNull();
  });

  it('should open the list above the field when it does not fit below', () => {
    let top = 660;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement): DOMRect {
        return this.classList.contains('ohmyui-select__field')
          ? new DOMRect(0, top, 300, 44)
          : new DOMRect(0, 0, 300, 200);
      },
    );
    const { query, field } = renderSelect();
    const side = () => query('.ohmyui-listbox').getAttribute('data-side');
    fireEvent.click(field);
    expect(side()).toBe('top');
    fireEvent.click(field);
    top = 100;
    fireEvent.click(field);
    expect(side()).toBe('bottom');
  });

  it('should name the field without a label', () => {
    const { query, field, update } = renderSelect({ label: '' });
    expect(query('label')).toBeNull();
    expect(field.getAttribute('aria-label')).toBe('Select an option');
    update({ label: '', ariaLabel: 'City' });
    expect(field.getAttribute('aria-label')).toBe('City');
  });

  it('should use the texts of the current language', () => {
    const { query, field, search, update } = renderSelect(
      { clearable: true, multiple: true, value: [1, 3] },
      'it',
    );
    expect(field.textContent).toBe('2 selezionate');
    expect(query('.ohmyui-select__clear').getAttribute('aria-label')).toBe(
      'Cancella selezione',
    );
    update({ multiple: true, value: [], searchable: true });
    expect(field.textContent).toBe("Seleziona un'opzione");
    fireEvent.click(field);
    expect(search().placeholder).toBe('Cerca…');
    expect(search().getAttribute('aria-label')).toBe('Cerca tra le opzioni');
  });

  it('should set the size, the color and the appearance', () => {
    const { query } = renderSelect({
      size: 'xl',
      variant: 'tertiary',
      appearance: 'filled',
    });
    expect(query('.ohmyui-select').className).toBe(
      'ohmyui-select ohmyui-select--xl ohmyui-select--tertiary ohmyui-select--filled',
    );
  });

  it('should pass the button of the field to the ref', () => {
    const ref = createRef<HTMLButtonElement>();
    const { field } = renderSelect({ ref });
    expect(ref.current).toBe(field);
  });
});
