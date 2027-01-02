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
 * @file input.spec.tsx
 * @description Unit tests of Input: the host element and the defaults, the
 * validation state, the attributes of the native field, the input, textarea
 * and select modes, the controlled and uncontrolled value, the reset of the
 * form, the form data, the clear button, the password toggle, the callbacks,
 * the texts of the language and the ref.
 */

import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiInput, type OhmyuiInputProps } from './input.js';

/** Renders an input and returns its field element and native input. */
function renderInput(props: OhmyuiInputProps = {}) {
  const { container } = render(<OhmyuiInput {...props} />);
  return {
    container,
    field: container.querySelector(
      'ohmyui-input .ohmyui-input-wrapper__field',
    ) as HTMLElement,
    input: container.querySelector('input') as HTMLInputElement,
  };
}

describe('Input', () => {
  afterEach(() => cleanup());

  it('should default to text type, primary variant, md size, fullWidth true', () => {
    const { container, field, input } = renderInput();
    expect(input.type).toBe('text');
    expect(field.className).toBe(
      'ohmyui-input-wrapper__field ohmyui-input-wrapper__field--md ohmyui-input-wrapper__field--primary',
    );
    expect(
      container.querySelector('ohmyui-input > .ohmyui-input-wrapper')
        ?.className,
    ).toBe('ohmyui-input-wrapper ohmyui-input-wrapper--full');
  });

  it('should keep the validation state apart from the variant', () => {
    const variant = renderInput({ variant: 'error' }).field.classList;
    expect(variant.contains('ohmyui-input-wrapper__field--error')).toBe(true);
    expect(variant.contains('ohmyui-input-wrapper__field--invalid')).toBe(
      false,
    );
    cleanup();
    const error = renderInput({ errorMessage: 'Obbligatorio' }).field.classList;
    expect(error.contains('ohmyui-input-wrapper__field--invalid')).toBe(true);
    expect(error.contains('ohmyui-input-wrapper__field--error')).toBe(false);
    cleanup();
    const success = renderInput({ successMessage: 'Va bene' }).field.classList;
    expect(success.contains('ohmyui-input-wrapper__field--valid')).toBe(true);
  });

  it('should prioritize the error message over the success message', () => {
    const { container, input } = renderInput({
      errorMessage: 'Errore',
      successMessage: 'Ok',
    });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const message = container.querySelector('[role="alert"]');
    expect(message?.textContent).toBe('Errore');
    expect(input.getAttribute('aria-describedby')).toBe(message?.id);
  });

  it('should link the hint to the field', () => {
    const { container, input } = renderInput({ hint: 'Almeno 8 caratteri' });
    const id = input.getAttribute('aria-describedby') ?? '';
    expect(container.querySelector(`[id="${id}"]`)?.textContent).toBe(
      'Almeno 8 caratteri',
    );
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  describe('min and max attributes', () => {
    it('should render min="0" on the native input, not omit it', () => {
      const { input } = renderInput({ type: 'number', min: 0 });
      expect(input.getAttribute('min')).toBe('0');
    });
    it('should omit the min attribute when min is not set', () => {
      const { input } = renderInput({ type: 'number' });
      expect(input.getAttribute('min')).toBeNull();
    });
    it('should render max="0" on the native input, not omit it', () => {
      const { input } = renderInput({ type: 'number', max: 0 });
      expect(input.getAttribute('max')).toBe('0');
    });
  });

  describe('rendering modes', () => {
    it('should render a native <input> for type text', () => {
      const { container } = renderInput();
      expect(container.querySelector('input')).not.toBeNull();
      expect(container.querySelector('textarea')).toBeNull();
      expect(container.querySelector('select')).toBeNull();
    });
    it('should render a <textarea> for type textarea', () => {
      const { container } = renderInput({ type: 'textarea', rows: 6 });
      const textarea = container.querySelector('textarea');
      expect(textarea?.rows).toBe(6);
      expect(container.querySelector('input')).toBeNull();
    });
    it('should render a <select> with the empty option of the language', () => {
      const { container } = renderInput({
        type: 'select',
        options: [
          { label: 'Uno', value: 1 },
          { label: 'Due', value: 2, disabled: true },
        ],
      });
      const select = container.querySelector('select') as HTMLSelectElement;
      expect(container.querySelector('input')).toBeNull();
      expect(select.value).toBe('');
      expect(select.options[0].disabled).toBe(true);
      expect(select.options[0].textContent).toBe('Select');
      expect(select.options[2].disabled).toBe(true);
    });
  });

  describe('value', () => {
    it('should keep its own value and call onInputChange', () => {
      const onInputChange = vi.fn();
      const { input } = renderInput({ defaultValue: 'ciao', onInputChange });
      expect(input.value).toBe('ciao');
      fireEvent.change(input, { target: { value: 'ciao a tutti' } });
      expect(input.value).toBe('ciao a tutti');
      expect(onInputChange).toHaveBeenCalledWith('ciao a tutti');
    });

    it('should follow value when the application controls it', () => {
      function Controlled() {
        const [value, setValue] = useState('');
        return (
          <>
            <OhmyuiInput value={value} onInputChange={setValue} />
            <output>{value}</output>
          </>
        );
      }
      const { container } = render(<Controlled />);
      const input = container.querySelector('input') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'nuovo valore' } });
      expect(container.querySelector('output')?.textContent).toBe(
        'nuovo valore',
      );
      expect(input.value).toBe('nuovo valore');
    });

    it('should show in a textarea a value written after the user typed', () => {
      const { container, rerender } = render(
        <OhmyuiInput type="textarea" value="Prima bozza" />,
      );
      const textarea = container.querySelector(
        'textarea',
      ) as HTMLTextAreaElement;
      expect(textarea.value).toBe('Prima bozza');
      rerender(<OhmyuiInput type="textarea" value="" />);
      expect(textarea.value).toBe('');
    });

    it('should go back to defaultValue when its form is reset', () => {
      const { container } = render(
        <form>
          <OhmyuiInput name="city" defaultValue="Termoli" clearable />
        </form>,
      );
      const form = container.querySelector('form') as HTMLFormElement;
      const input = container.querySelector('input') as HTMLInputElement;
      fireEvent.change(input, { target: { value: '' } });
      expect(container.querySelector('button')).toBeNull();
      act(() => form.reset());
      expect(input.value).toBe('Termoli');
      expect(container.querySelector('button')).not.toBeNull();
    });

    it('should keep the value of the application when its form is reset', () => {
      const fields = (value: string) => (
        <form>
          <OhmyuiInput name="city" value={value} />
          <OhmyuiInput
            name="country"
            type="select"
            value={value}
            options={[
              { label: 'Italia', value: 'it' },
              { label: 'Francia', value: 'fr' },
            ]}
          />
        </form>
      );
      const { container, rerender } = render(fields('it'));
      rerender(fields('fr'));
      const form = container.querySelector('form') as HTMLFormElement;
      act(() => form.reset());
      expect(new FormData(form).get('city')).toBe('fr');
      expect(new FormData(form).get('country')).toBe('fr');
    });

    it('should send its name and value with the form', () => {
      const { container } = render(
        <form>
          <OhmyuiInput name="email" defaultValue="anna@example.com" />
          <OhmyuiInput
            name="country"
            type="select"
            defaultValue="it"
            options={[
              { label: 'Italia', value: 'it' },
              { label: 'Francia', value: 'fr' },
            ]}
          />
        </form>,
      );
      const data = new FormData(
        container.querySelector('form') as HTMLFormElement,
      );
      expect(data.get('email')).toBe('anna@example.com');
      expect(data.get('country')).toBe('it');
    });

    it('should leave the name out when it is not set', () => {
      expect(renderInput().input.hasAttribute('name')).toBe(false);
    });
  });

  describe('clear button', () => {
    it('should not show the clear button when clearable is false', () => {
      const { container } = renderInput({ defaultValue: 'testo' });
      expect(container.querySelector('button')).toBeNull();
    });
    it('should not show the clear button when disabled', () => {
      const { container } = renderInput({
        defaultValue: 'testo',
        clearable: true,
        disabled: true,
      });
      expect(container.querySelector('button')).toBeNull();
    });
    it('should clear the value, call the callbacks and focus the field', () => {
      const onInputChange = vi.fn();
      const onCleared = vi.fn();
      const { container, input } = renderInput({
        defaultValue: 'testo',
        clearable: true,
        onInputChange,
        onCleared,
      });
      const button = container.querySelector('button') as HTMLButtonElement;
      expect(button.getAttribute('aria-label')).toBe('Clear field');
      fireEvent.click(button);
      expect(input.value).toBe('');
      expect(onInputChange).toHaveBeenCalledWith('');
      expect(onCleared).toHaveBeenCalled();
      expect(document.activeElement).toBe(input);
      expect(container.querySelector('button')).toBeNull();
    });
    it('should ask the application to clear a controlled value', () => {
      const onInputChange = vi.fn();
      const { container } = renderInput({
        value: 'testo',
        clearable: true,
        onInputChange,
      });
      fireEvent.click(container.querySelector('button') as HTMLButtonElement);
      expect(onInputChange).toHaveBeenCalledWith('');
    });
  });

  it('should show and hide the password with a labeled button', () => {
    const { container, input } = renderInput({ type: 'password' });
    const button = container.querySelector('button') as HTMLButtonElement;
    expect(input.type).toBe('password');
    expect(button.getAttribute('aria-label')).toBe('Show password');
    fireEvent.click(button);
    expect(input.type).toBe('text');
    expect(button.getAttribute('aria-label')).toBe('Hide password');
  });

  it('should use the texts of the language of the provider', () => {
    const { container } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiInput type="password" />
      </OhmyuiI18nProvider>,
    );
    expect(container.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Mostra password',
    );
  });

  it('should mark the field as focused and call the focus callbacks', () => {
    const onInputFocus = vi.fn();
    const onInputBlur = vi.fn();
    const { field, input } = renderInput({ onInputFocus, onInputBlur });
    fireEvent.focus(input);
    expect(
      field.classList.contains('ohmyui-input-wrapper__field--focused'),
    ).toBe(true);
    expect(onInputFocus).toHaveBeenCalled();
    fireEvent.blur(input);
    expect(
      field.classList.contains('ohmyui-input-wrapper__field--focused'),
    ).toBe(false);
    expect(onInputBlur).toHaveBeenCalled();
  });

  it('should call onInputEnter only when Enter is pressed', () => {
    const onInputEnter = vi.fn();
    const { input } = renderInput({ onInputEnter });
    fireEvent.keyDown(input, { key: 'a' });
    expect(onInputEnter).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onInputEnter).toHaveBeenCalledTimes(1);
  });

  it('should pass the native field to ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { input } = renderInput({ ref });
    expect(ref.current).toBe(input);
  });
});
