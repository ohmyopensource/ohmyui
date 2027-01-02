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
 * @file switch.spec.tsx
 * @description Unit tests of Switch: the native switch and its name, the
 * controlled and uncontrolled state, the reset of the form and the form data,
 * the text of each state, the messages and the validation state, the classes
 * of the props and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiSwitch, type OhmyuiSwitchProps } from './switch.js';

/** Renders a switch and returns its parts. */
function renderSwitch(props: OhmyuiSwitchProps = {}) {
  const { container } = render(
    <OhmyuiSwitch label="Notifications" {...props} />,
  );
  const host = container.querySelector('ohmyui-switch') as HTMLElement;
  return {
    root: host.querySelector('.ohmyui-switch') as HTMLElement,
    input: host.querySelector('input') as HTMLInputElement,
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('Switch', () => {
  afterEach(() => cleanup());

  it('should render a native switch named by its label', () => {
    const { root, input, query } = renderSwitch();
    expect(root.className).toBe(
      'ohmyui-switch ohmyui-switch--primary ohmyui-switch--md',
    );
    expect(input.type).toBe('checkbox');
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.checked).toBe(false);
    expect(input.hasAttribute('aria-checked')).toBe(false);
    expect(input.hasAttribute('aria-label')).toBe(false);
    const label = query('label') as HTMLLabelElement;
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toBe('Notifications');
  });

  it('should keep its own state and call onCheckedChange', () => {
    const onCheckedChange = vi.fn();
    const { root, input } = renderSwitch({ onCheckedChange });
    fireEvent.click(input);
    expect(input.checked).toBe(true);
    expect(root.classList.contains('ohmyui-switch--checked')).toBe(true);
    fireEvent.click(input);
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('should follow checked when the application controls it', () => {
    const onCheckedChange = vi.fn();
    const { root, input } = renderSwitch({ checked: true, onCheckedChange });
    fireEvent.click(input);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(input.checked).toBe(true);
    expect(root.classList.contains('ohmyui-switch--checked')).toBe(true);
  });

  it('should go back to defaultChecked when its form is reset', () => {
    const { container } = render(
      <form>
        <OhmyuiSwitch label="Newsletter" name="newsletter" defaultChecked />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const input = container.querySelector('input') as HTMLInputElement;
    expect(new FormData(form).get('newsletter')).toBe('on');
    fireEvent.click(input);
    expect(new FormData(form).get('newsletter')).toBeNull();
    act(() => form.reset());
    expect(input.checked).toBe(true);
    expect(
      container
        .querySelector('.ohmyui-switch')
        ?.classList.contains('ohmyui-switch--checked'),
    ).toBe(true);
  });

  it('should keep the state of the application when its form is reset', () => {
    const newsletter = (checked: boolean) => (
      <form>
        <OhmyuiSwitch label="Newsletter" name="newsletter" checked={checked} />
      </form>
    );
    const { container, rerender } = render(newsletter(false));
    rerender(newsletter(true));
    const form = container.querySelector('form') as HTMLFormElement;
    act(() => form.reset());
    expect(new FormData(form).get('newsletter')).toBe('on');
  });

  it('should show the text of the state and hide it from screen readers', () => {
    const { input, query } = renderSwitch({ labelOn: 'On', labelOff: 'Off' });
    expect(query('.ohmyui-switch__state')?.textContent).toBe('Off');
    expect(query('.ohmyui-switch__state')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    fireEvent.click(input);
    expect(query('.ohmyui-switch__state')?.textContent).toBe('On');
  });

  it('should be named by the text of the state without a label', () => {
    const { query } = renderSwitch({ label: '', labelOff: 'Off' });
    expect(query('.ohmyui-switch__state')?.hasAttribute('aria-hidden')).toBe(
      false,
    );
  });

  it('should take an accessible name without a label', () => {
    const { input, query } = renderSwitch({
      label: '',
      ariaLabel: 'Dark mode',
    });
    expect(query('.ohmyui-switch__text')).toBeNull();
    expect(input.getAttribute('aria-label')).toBe('Dark mode');
  });

  it('should link the hint to the input', () => {
    const { input, query } = renderSwitch({ hint: 'Weekly summary' });
    expect(query('.ohmyui-switch__hint')?.textContent).toBe('Weekly summary');
    expect(input.getAttribute('aria-describedby')).toBe(
      query('.ohmyui-switch__hint')?.id,
    );
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('should show the error message in place of the others', () => {
    const { root, input, query } = renderSwitch({
      hint: 'Weekly summary',
      successMessage: 'Saved',
      errorMessage: 'Turn it on',
    });
    const message = query('.ohmyui-switch__hint');
    expect(message?.textContent).toBe('Turn it on');
    expect(message?.getAttribute('role')).toBe('alert');
    expect(input.getAttribute('aria-describedby')).toBe(message?.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(root.classList.contains('ohmyui-switch--invalid')).toBe(true);
    expect(root.classList.contains('ohmyui-switch--valid')).toBe(false);
  });

  it('should show the success message in place of the hint', () => {
    const { root, query } = renderSwitch({
      hint: 'Weekly summary',
      successMessage: 'Saved',
    });
    expect(query('.ohmyui-switch__hint')?.textContent).toBe('Saved');
    expect(root.classList.contains('ohmyui-switch--valid')).toBe(true);
  });

  it('should apply the classes of the props and disable the input', () => {
    const { root, input } = renderSwitch({
      variant: 'neutral',
      size: 'xs',
      labelPosition: 'left',
      disabled: true,
    });
    expect(root.className).toBe(
      'ohmyui-switch ohmyui-switch--neutral ohmyui-switch--xs ohmyui-switch--label-left ohmyui-switch--disabled',
    );
    expect(input.disabled).toBe(true);
  });

  it('should pass the native input to ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { input } = renderSwitch({ ref });
    expect(ref.current).toBe(input);
  });
});
