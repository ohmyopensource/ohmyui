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
 * @file checkbox.spec.tsx
 * @description Unit tests of Checkbox: the host element and the defaults, the
 * label, the controlled and uncontrolled state, the reset of the form, the
 * form data, the indeterminate state, the error state and the description,
 * and the ref.
 */

import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiCheckbox, type OhmyuiCheckboxProps } from './checkbox.js';

/** Renders a checkbox and returns its root and native input. */
function renderCheckbox(props: OhmyuiCheckboxProps = {}) {
  const { container } = render(<OhmyuiCheckbox {...props} />);
  return {
    root: container.querySelector('ohmyui-checkbox > div') as HTMLElement,
    input: container.querySelector('input') as HTMLInputElement,
    container,
  };
}

describe('Checkbox', () => {
  afterEach(() => cleanup());

  it('should default to primary variant, md size, unchecked', () => {
    const { root, input } = renderCheckbox();
    expect(root.className).toBe(
      'ohmyui-checkbox ohmyui-checkbox--primary ohmyui-checkbox--md',
    );
    expect(input.type).toBe('checkbox');
    expect(input.checked).toBe(false);
  });

  it('should render the label', () => {
    const { container } = renderCheckbox({ label: 'Accetto le condizioni' });
    expect(container.textContent).toContain('Accetto le condizioni');
  });

  it('should keep its own state and call onCheckedChange', () => {
    const onCheckedChange = vi.fn();
    const { root, input } = renderCheckbox({ onCheckedChange });
    fireEvent.click(input);
    expect(input.checked).toBe(true);
    expect(root.classList.contains('ohmyui-checkbox--checked')).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('should start from defaultChecked', () => {
    const { root, input } = renderCheckbox({ defaultChecked: true });
    expect(input.checked).toBe(true);
    expect(root.classList.contains('ohmyui-checkbox--checked')).toBe(true);
  });

  it('should follow checked when the application controls it', () => {
    const onCheckedChange = vi.fn();
    const { root, input } = renderCheckbox({ checked: false, onCheckedChange });
    fireEvent.click(input);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(input.checked).toBe(false);
    expect(root.classList.contains('ohmyui-checkbox--checked')).toBe(false);
  });

  it('should change when the application updates checked', () => {
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return <OhmyuiCheckbox checked={checked} onCheckedChange={setChecked} />;
    }
    const { container } = render(<Controlled />);
    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.click(input);
    expect(input.checked).toBe(true);
    expect(
      container
        .querySelector('.ohmyui-checkbox')
        ?.classList.contains('ohmyui-checkbox--checked'),
    ).toBe(true);
  });

  it('should go back to defaultChecked when its form is reset', () => {
    const { container } = render(
      <form>
        <OhmyuiCheckbox name="terms" />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.click(input);
    expect(input.checked).toBe(true);
    act(() => form.reset());
    expect(input.checked).toBe(false);
    expect(
      container
        .querySelector('.ohmyui-checkbox')
        ?.classList.contains('ohmyui-checkbox--checked'),
    ).toBe(false);
  });

  it('should keep the state of the application when its form is reset', () => {
    const checkbox = (checked: boolean) => (
      <form>
        <OhmyuiCheckbox name="terms" value="yes" checked={checked} />
      </form>
    );
    const { container, rerender } = render(checkbox(false));
    rerender(checkbox(true));
    const form = container.querySelector('form') as HTMLFormElement;
    act(() => form.reset());
    expect(container.querySelector('input')?.checked).toBe(true);
    expect(new FormData(form).get('terms')).toBe('yes');
  });

  it('should send its name and value with the form when checked', () => {
    const { container } = render(
      <form>
        <OhmyuiCheckbox name="newsletter" value="yes" defaultChecked />
        <OhmyuiCheckbox name="terms" value="yes" />
      </form>,
    );
    const data = new FormData(
      container.querySelector('form') as HTMLFormElement,
    );
    expect(data.get('newsletter')).toBe('yes');
    expect(data.get('terms')).toBeNull();
  });

  it('should clear the indeterminate state on user interaction', () => {
    const { root, input } = renderCheckbox({ indeterminate: true });
    expect(input.indeterminate).toBe(true);
    expect(root.classList.contains('ohmyui-checkbox--indeterminate')).toBe(
      true,
    );
    fireEvent.click(input);
    expect(input.indeterminate).toBe(false);
    expect(root.classList.contains('ohmyui-checkbox--indeterminate')).toBe(
      false,
    );
    expect(root.classList.contains('ohmyui-checkbox--checked')).toBe(true);
  });

  it('should show the indeterminate state again when the application sets it again', () => {
    const { container, rerender } = render(<OhmyuiCheckbox indeterminate />);
    const input = container.querySelector('input') as HTMLInputElement;
    fireEvent.click(input);
    rerender(<OhmyuiCheckbox indeterminate={false} />);
    rerender(<OhmyuiCheckbox indeterminate />);
    expect(input.indeterminate).toBe(true);
  });

  it('should mark aria-invalid when in error state', () => {
    const { input } = renderCheckbox({ error: true });
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('should describe the input with the description and the error message', () => {
    const { container, input } = renderCheckbox({
      description: 'Riceverai un riepilogo settimanale.',
      error: true,
      errorMessage: 'Accetta le condizioni per continuare.',
    });
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(
      ids.map((id) =>
        container.querySelector(`[id="${id}"]`)?.textContent?.trim(),
      ),
    ).toEqual([
      'Riceverai un riepilogo settimanale.',
      'Accetta le condizioni per continuare.',
    ]);
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Accetta le condizioni per continuare.',
    );
  });

  it('should keep the error state apart from the error variant', () => {
    const variant = renderCheckbox({ variant: 'error' }).root.classList;
    expect(variant.contains('ohmyui-checkbox--error')).toBe(true);
    expect(variant.contains('ohmyui-checkbox--invalid')).toBe(false);
    cleanup();
    const state = renderCheckbox({ error: true }).root.classList;
    expect(state.contains('ohmyui-checkbox--error')).toBe(false);
    expect(state.contains('ohmyui-checkbox--invalid')).toBe(true);
  });

  it('should show a required asterisk hidden from screen readers', () => {
    const { container, input } = renderCheckbox({
      label: 'Accetto',
      required: true,
    });
    expect(input.required).toBe(true);
    expect(
      container
        .querySelector('.ohmyui-checkbox__required')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('should pass the native input to ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { input } = renderCheckbox({ ref });
    expect(ref.current).toBe(input);
  });
});
