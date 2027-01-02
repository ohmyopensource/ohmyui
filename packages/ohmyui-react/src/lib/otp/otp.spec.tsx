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
 * @file otp.spec.tsx
 * @description Unit tests of Otp: the native input and the boxes, typing and
 * the accepted characters, the code completed, Backspace and Delete, the
 * arrows, pasting, the click on a box, hidden characters, groups, the
 * controlled code, the form data and the reset of the form, the messages, the
 * classes, the ref and the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiOtp, type OhmyuiOtpProps } from './otp.js';

/** Renders a code field in a form and returns its parts. */
function renderOtp(props: OhmyuiOtpProps = {}, locale: 'en' | 'it' = 'en') {
  const ui = (next: OhmyuiOtpProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiOtp label="Verification code" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const field = query<HTMLInputElement>('.ohmyui-otp__input');
  return {
    query,
    queryAll,
    field,
    form: query<HTMLFormElement>('form'),
    focus: () => act(() => field.focus()),
    /** Types text as the browser does: it replaces the selection. */
    type: (text: string) => {
      for (const char of text) {
        const start = field.selectionStart ?? field.value.length;
        const end = field.selectionEnd ?? start;
        const next =
          field.value.slice(0, start) + char + field.value.slice(end);
        fireEvent.input(field, {
          target: {
            value: next,
            selectionStart: start + 1,
            selectionEnd: start + 1,
          },
        });
      }
    },
    /** Tells whether the browser still does an edit. */
    edit: (inputType: string, data: string | null = null) =>
      fireEvent(
        field,
        new InputEvent('beforeinput', {
          inputType,
          data,
          bubbles: true,
          cancelable: true,
        }),
      ),
    key: (key: string) => fireEvent.keyDown(field, { key }),
    paste: (text: string) =>
      fireEvent.paste(field, { clipboardData: { getData: () => text } }),
    active: () =>
      queryAll('.ohmyui-otp__box').findIndex((box) =>
        box.classList.contains('ohmyui-otp__box--active'),
      ),
    chars: () =>
      queryAll('.ohmyui-otp__char')
        .map((char) => char.textContent || '_')
        .join(''),
    update: (next: OhmyuiOtpProps) => rerender(ui(next)),
  };
}

describe('Otp', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should render one native input over six boxes', () => {
    const { query, queryAll, field } = renderOtp();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.getAttribute('autocomplete')).toBe('one-time-code');
    expect(field.getAttribute('inputmode')).toBe('numeric');
    expect(field.maxLength).toBe(6);
    expect(field.type).toBe('text');
    const description = query('.ohmyui-otp__hidden');
    expect(field.getAttribute('aria-describedby')).toBe(description.id);
    expect(description.textContent).toBe('6-digit code');
    expect(queryAll('.ohmyui-otp__box')).toHaveLength(6);
    expect(query('.ohmyui-otp__boxes').getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('should fill the boxes as the user types and pass the full code', () => {
    const onValueChange = vi.fn();
    const onCompleted = vi.fn();
    const { focus, type, active, chars } = renderOtp({
      onValueChange,
      onCompleted,
    });
    expect(active()).toBe(-1);
    focus();
    expect(active()).toBe(0);
    type('12a3');
    expect(onValueChange).toHaveBeenLastCalledWith('123');
    expect(chars()).toBe('123___');
    expect(active()).toBe(3);
    expect(onCompleted).not.toHaveBeenCalled();
    type('456');
    expect(chars()).toBe('123456');
    expect(active()).toBe(5);
    expect(onCompleted).toHaveBeenCalledExactlyOnceWith('123456');
    expect(onValueChange).toHaveBeenCalledTimes(6);
  });

  it('should clear the boxes with Backspace and Delete', () => {
    const { field, focus, edit, key, active } = renderOtp({
      defaultValue: '1234',
    });
    focus();
    expect(active()).toBe(4);
    expect(edit('deleteContentBackward')).toBe(false);
    expect(field.value).toBe('123');
    expect(active()).toBe(3);
    key('ArrowLeft');
    key('ArrowLeft');
    expect(active()).toBe(1);
    expect(field.selectionStart).toBe(1);
    expect(field.selectionEnd).toBe(2);
    edit('deleteContentForward');
    expect(field.value).toBe('13');
    expect(active()).toBe(1);
    edit('deleteContentBackward');
    expect(field.value).toBe('1');
    expect(active()).toBe(0);
  });

  it('should move between the boxes and replace a character', () => {
    const { field, focus, type, edit, key, active } = renderOtp({
      defaultValue: '123456',
    });
    focus();
    expect(active()).toBe(5);
    key('Home');
    expect(active()).toBe(0);
    key('ArrowRight');
    key('ArrowRight');
    expect(active()).toBe(2);
    expect(edit('insertText', 'x')).toBe(false);
    expect(edit('insertText', '9')).toBe(true);
    type('9');
    expect(field.value).toBe('129456');
    expect(active()).toBe(3);
    key('End');
    expect(field.selectionStart).toBe(6);
    expect(key('Tab')).toBe(true);
  });

  it('should paste a code', () => {
    const onCompleted = vi.fn();
    const { field, focus, paste, active, update } = renderOtp({ onCompleted });
    focus();
    paste('Your code: 123-456');
    expect(field.value).toBe('123456');
    expect(onCompleted).toHaveBeenCalledExactlyOnceWith('123456');
    paste('abc');
    expect(field.value).toBe('123456');
    update({ value: '12' });
    expect(active()).toBe(2);
  });

  it('should fill the boxes from the caret with a part of a code', () => {
    const { field, focus, paste, active } = renderOtp({ defaultValue: '12' });
    focus();
    paste('7 8');
    expect(field.value).toBe('1278');
    expect(active()).toBe(4);
  });

  it('should move the caret to the box under the pointer', () => {
    const { queryAll, field, focus, active } = renderOtp({
      defaultValue: '1234',
    });
    focus();
    queryAll('.ohmyui-otp__box').forEach((box, index) => {
      vi.spyOn(box, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(index * 50, 0, 42, 42),
      );
    });
    fireEvent.click(field, { clientX: 60 });
    expect(active()).toBe(1);
    expect(field.selectionStart).toBe(1);
    fireEvent.click(field, { clientX: 400 });
    expect(active()).toBe(4);
  });

  it('should hide the characters and show the groups', () => {
    const { queryAll, field, chars } = renderOtp({
      masked: true,
      groupSize: 3,
      defaultValue: '12',
    });
    expect(field.type).toBe('password');
    expect(chars()).toBe('______');
    const dots = queryAll('.ohmyui-otp__dot');
    expect(dots.filter((dot) => !dot.hidden)).toHaveLength(2);
    expect(
      queryAll('.ohmyui-otp__separator').map((separator) => separator.hidden),
    ).toEqual([true, true, false, true, true, true]);
  });

  it('should accept letters in the alphanumeric mode', () => {
    const { query, field, focus, type, update } = renderOtp({
      mode: 'alphanumeric',
      length: 4,
    });
    expect(field.getAttribute('inputmode')).toBe('text');
    expect(query('.ohmyui-otp__hidden').textContent).toBe('4-character code');
    focus();
    type('a-B9z');
    expect(field.value).toBe('aB9z');
    update({ length: 4 });
    expect(field.value).toBe('9');
  });

  it('should show the code of the application', () => {
    const onValueChange = vi.fn();
    const { field, focus, type, update } = renderOtp({
      value: '',
      onValueChange,
    });
    focus();
    type('1');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('1');
    expect(field.value).toBe('');
    update({ value: '12-34' });
    expect(field.value).toBe('1234');
  });

  it('should send its code with the form and follow its reset', () => {
    const { form, field, focus, type } = renderOtp({
      name: 'code',
      defaultValue: '1',
      required: true,
    });
    focus();
    type('23');
    expect(new FormData(form).get('code')).toBe('123');
    act(() => form.reset());
    expect(field.value).toBe('1');
    expect(form.checkValidity()).toBe(true);
  });

  it('should show the messages and the disabled state', () => {
    const { query, field, form, update } = renderOtp({
      hint: 'Sent by text message.',
      required: true,
    });
    expect(form.checkValidity()).toBe(false);
    expect(field.getAttribute('aria-describedby')).toBe(
      `${query('.ohmyui-otp__hidden').id} ${query('.ohmyui-otp__hint').id}`,
    );
    update({ errorMessage: 'The code is not valid.' });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent).toBe('The code is not valid.');
    update({ successMessage: 'Verified.', disabled: true, size: 'lg' });
    expect(field.disabled).toBe(true);
    expect(query('.ohmyui-otp').className).toBe(
      'ohmyui-otp ohmyui-otp--lg ohmyui-otp--primary ohmyui-otp--outline ohmyui-otp--valid ohmyui-otp--disabled',
    );
  });

  it('should give its native input through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { field } = renderOtp({ ref });
    expect(ref.current).toBe(field);
  });

  it('should use the texts of the current language', () => {
    const { query, field } = renderOtp({ label: '' }, 'it');
    expect(field.getAttribute('aria-label')).toBe('Codice di verifica');
    expect(query('.ohmyui-otp__hidden').textContent).toBe('Codice di 6 cifre');
  });
});
