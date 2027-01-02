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
 * @file number-input.spec.tsx
 * @description Unit tests of NumberInput: the spin button attributes, the
 * keys, the typed text, the limits, the decimals in the current language, the
 * buttons and their repeat, read-only fields, the controlled value, the form
 * data, the reset of the form, the messages, the classes and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiNumberInput,
  type OhmyuiNumberInputProps,
} from './number-input.js';

/** Renders a number field from 1 to 10 in a form and returns its parts. */
function renderField(props: OhmyuiNumberInputProps = {}) {
  const onValueChange = vi.fn();
  const ui = (next: OhmyuiNumberInputProps, locale: 'en' | 'it') => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiNumberInput
          label="Guests"
          min={1}
          max={10}
          defaultValue={2}
          onValueChange={onValueChange}
          {...next}
        />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props, 'en'));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const input = query<HTMLInputElement>('[role="spinbutton"]');
  return {
    query,
    input,
    onValueChange,
    form: query<HTMLFormElement>('form'),
    button: (kind: 'decrease' | 'increase') =>
      query<HTMLButtonElement>(`.ohmyui-number-input__step--${kind}`),
    key: (key: string) => fireEvent.keyDown(input, { key }),
    type: (text: string) => {
      fireEvent.change(input, { target: { value: text } });
      fireEvent.blur(input);
    },
    update: (next: OhmyuiNumberInputProps, locale: 'en' | 'it' = 'en') =>
      rerender(ui(next, locale)),
  };
}

describe('NumberInput', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should be a spin button named by its label', () => {
    const { query, input, button } = renderField();
    expect(input.getAttribute('aria-valuenow')).toBe('2');
    expect(input.getAttribute('aria-valuemin')).toBe('1');
    expect(input.getAttribute('aria-valuemax')).toBe('10');
    expect(input.getAttribute('inputmode')).toBe('numeric');
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(input.id);
    expect(button('increase').getAttribute('aria-label')).toBe('Increase');
    expect(button('increase').getAttribute('aria-controls')).toBe(input.id);
    expect(button('increase').tabIndex).toBe(-1);
  });

  it('should change the value with the keys of a spin button', () => {
    const { input, key, onValueChange } = renderField();
    expect(key('ArrowUp')).toBe(false);
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(input.value).toBe('3');
    key('ArrowDown');
    key('ArrowDown');
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    key('PageUp');
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    key('Home');
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    key('End');
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    expect(key('a')).toBe(true);
  });

  it('should read the typed text on blur and keep it inside the limits', () => {
    const { input, type, onValueChange } = renderField();
    fireEvent.change(input, { target: { value: '7' } });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenLastCalledWith(7);
    type('25');
    expect(onValueChange).toHaveBeenLastCalledWith(10);
    expect(input.value).toBe('10');
    type('abc');
    expect(input.value).toBe('10');
    expect(onValueChange).toHaveBeenCalledTimes(2);
    type('');
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(input.value).toBe('');
  });

  it('should read the typed text on Enter and before a step', () => {
    const { input, key, onValueChange } = renderField();
    fireEvent.change(input, { target: { value: '4' } });
    expect(key('Enter')).toBe(true);
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    fireEvent.change(input, { target: { value: '7' } });
    key('ArrowUp');
    expect(onValueChange).toHaveBeenLastCalledWith(8);
    expect(input.value).toBe('8');
  });

  it('should round to the precision and use the decimal separator of the language', () => {
    const { input, type, update, onValueChange } = renderField({
      step: 0.5,
      precision: 1,
    });
    type('2.46');
    expect(onValueChange).toHaveBeenLastCalledWith(2.5);
    expect(input.value).toBe('2.5');
    update({ step: 0.5, precision: 1 }, 'it');
    expect(input.value).toBe('2,5');
    type('3,25');
    expect(onValueChange).toHaveBeenLastCalledWith(3.3);
    expect(input.value).toBe('3,3');
  });

  it('should step with the buttons and disable them at the limits', () => {
    const { button, onValueChange } = renderField();
    fireEvent.pointerDown(button('decrease'), { button: 0 });
    fireEvent.pointerUp(button('decrease'));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    expect(button('decrease').disabled).toBe(true);
    expect(button('increase').disabled).toBe(false);
    // Screen readers activate a button without a pointer.
    fireEvent.click(button('increase'), { detail: 0 });
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    fireEvent.click(button('increase'), { detail: 1 });
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('should repeat while a button stays pressed', () => {
    vi.useFakeTimers();
    const wait = (time: number) =>
      act(() => {
        vi.advanceTimersByTime(time);
      });
    const { button, onValueChange } = renderField();
    fireEvent.pointerDown(button('increase'), { button: 0 });
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    wait(400);
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    wait(60);
    wait(60);
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    fireEvent.pointerUp(button('increase'));
    wait(1000);
    expect(onValueChange).toHaveBeenLastCalledWith(6);
  });

  it('should start from the lowest limit when it is empty', () => {
    const { input, key, onValueChange } = renderField({ defaultValue: null });
    expect(input.hasAttribute('aria-valuenow')).toBe(false);
    key('ArrowUp');
    expect(onValueChange).toHaveBeenLastCalledWith(1);
  });

  it('should show and read the prefix and the suffix with the value', () => {
    const { query, input } = renderField({ prefix: '€', suffix: 'each' });
    expect(input.getAttribute('aria-valuetext')).toBe('€ 2 each');
    const affix = query('.ohmyui-number-input__affix');
    expect(affix.textContent).toBe('€');
    expect(affix.getAttribute('aria-hidden')).toBe('true');
    expect(fireEvent.mouseDown(affix)).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it('should not change a read-only value', () => {
    const { input, key, button, onValueChange } = renderField({
      readonly: true,
    });
    key('ArrowUp');
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input.readOnly).toBe(true);
    expect(button('increase').disabled).toBe(true);
  });

  it('should show the value of the application', () => {
    const { input, type, update, onValueChange } = renderField({ value: 4 });
    type('6');
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    expect(input.value).toBe('4');
    update({ value: 6 });
    expect(input.value).toBe('6');
    update({ value: null });
    expect(input.value).toBe('');
  });

  it('should send a number with a point and follow the reset of its form', () => {
    const { form, input, type, update } = renderField({ name: 'guests' });
    type('4.5');
    expect(new FormData(form).getAll('guests')).toEqual(['4.5']);
    update({ name: 'guests' }, 'it');
    expect(input.value).toBe('4,5');
    expect(new FormData(form).getAll('guests')).toEqual(['4.5']);
    act(() => form.reset());
    expect(input.value).toBe('2');
    expect(new FormData(form).getAll('guests')).toEqual(['2']);
    update({ name: 'guests', disabled: true });
    expect(new FormData(form).has('guests')).toBe(false);
  });

  it('should stop its form while a required value is missing', () => {
    const { query, form, type } = renderField({
      required: true,
      defaultValue: null,
    });
    expect(query('label').className).toContain('--required');
    expect(form.checkValidity()).toBe(false);
    type('3');
    expect(form.checkValidity()).toBe(true);
  });

  it('should link its message to the field', () => {
    const { query, input, update } = renderField({
      hint: 'From 1 to 10.',
      errorMessage: 'Too many.',
    });
    const message = query('.ohmyui-number-input__hint');
    expect(message.textContent).toBe('Too many.');
    expect(message.getAttribute('role')).toBe('alert');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    update({ hint: 'From 1 to 10.', successMessage: 'Available.' });
    expect(query('.ohmyui-number-input__hint--success').textContent).toBe(
      'Available.',
    );
    update({ hint: 'From 1 to 10.' });
    expect(query('.ohmyui-number-input__hint').textContent).toBe(
      'From 1 to 10.',
    );
  });

  it('should set the classes of its look and hide the buttons', () => {
    const { query, input } = renderField({
      label: '',
      ariaLabel: 'Amount',
      variant: 'info',
      appearance: 'filled',
      size: 'lg',
      controls: 'none',
      disabled: true,
    });
    expect(query('.ohmyui-number-input').className).toBe(
      'ohmyui-number-input ohmyui-number-input--info ohmyui-number-input--filled ohmyui-number-input--lg ohmyui-number-input--controls-none ohmyui-number-input--disabled',
    );
    expect(query('button')).toBeNull();
    expect(input.getAttribute('aria-label')).toBe('Amount');
    expect(input.disabled).toBe(true);
  });

  it('should give its native input through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { input } = renderField({ ref });
    expect(ref.current).toBe(input);
  });
});
