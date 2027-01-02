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
 * @file radio-group.spec.tsx
 * @description Unit tests of RadioGroup: the group and its name, the
 * controlled and uncontrolled value, the reset of the form and the form data,
 * disabled options, the required mark, the messages and the validation state,
 * the descriptions, the classes of the props and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import {
  OhmyuiRadioGroup,
  type OhmyuiRadioGroupProps,
  type OhmyuiRadioOption,
} from './radio-group.js';

const options: OhmyuiRadioOption[] = [
  { label: 'One', value: 1 },
  { label: 'Two', value: 2, description: 'The second option' },
  { label: 'Three', value: 'three', disabled: true },
];

/** Renders a radio group and returns its parts. */
function renderGroup(props: OhmyuiRadioGroupProps = {}) {
  const { container } = render(
    <OhmyuiRadioGroup options={options} label="Count" {...props} />,
  );
  const host = container.querySelector('ohmyui-radio-group') as HTMLElement;
  const radios = Array.from(
    host.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
  );
  return {
    group: host.querySelector('fieldset') as HTMLFieldSetElement,
    radios,
    checked: () => radios.map((radio) => radio.checked),
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('RadioGroup', () => {
  afterEach(() => cleanup());

  it('should render a radio group named by its legend', () => {
    const { group, radios, query } = renderGroup();
    expect(group.className).toBe(
      'ohmyui-radio-group ohmyui-radio-group--primary ohmyui-radio-group--md ohmyui-radio-group--vertical',
    );
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(query('legend')?.id);
    expect(query('legend')?.textContent).toBe('Count');
    expect(radios.length).toBe(3);
    expect(new Set(radios.map((radio) => radio.name)).size).toBe(1);
    expect(
      Array.from(group.querySelectorAll('label'), (label) => label.htmlFor),
    ).toEqual(radios.map((radio) => radio.id));
  });

  it('should keep its own value and pass it with its type', () => {
    const onValueChange = vi.fn();
    const { radios, checked, query } = renderGroup({ onValueChange });
    expect(checked()).toEqual([false, false, false]);
    fireEvent.click(radios[1]);
    expect(onValueChange).toHaveBeenCalledWith(2);
    expect(checked()).toEqual([false, true, false]);
    expect(
      query('.ohmyui-radio-group__option--checked')?.textContent,
    ).toContain('Two');
  });

  it('should follow the value when the application controls it', () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <OhmyuiRadioGroup
        options={options}
        value={1}
        onValueChange={onValueChange}
      />,
    );
    const radios = Array.from(container.querySelectorAll('input'));
    fireEvent.click(radios[1]);
    expect(onValueChange).toHaveBeenCalledWith(2);
    expect(radios.map((radio) => radio.checked)).toEqual([true, false, false]);
    rerender(<OhmyuiRadioGroup options={options} value={2} />);
    expect(radios.map((radio) => radio.checked)).toEqual([false, true, false]);
    rerender(<OhmyuiRadioGroup options={options} value={null} />);
    expect(radios.some((radio) => radio.checked)).toBe(false);
  });

  it('should go back to defaultValue when its form is reset', () => {
    const { container } = render(
      <form>
        <OhmyuiRadioGroup options={options} name="count" defaultValue={2} />
      </form>,
    );
    const form = container.querySelector('form') as HTMLFormElement;
    const radios = Array.from(container.querySelectorAll('input'));
    expect(new FormData(form).get('count')).toBe('2');
    fireEvent.click(radios[0]);
    expect(new FormData(form).get('count')).toBe('1');
    act(() => form.reset());
    expect(radios[1].checked).toBe(true);
    expect(
      radios[1]
        .closest('label')
        ?.classList.contains('ohmyui-radio-group__option--checked'),
    ).toBe(true);
  });

  it('should keep the value of the application when its form is reset', () => {
    const group = (value: number) => (
      <form>
        <OhmyuiRadioGroup options={options} name="count" value={value} />
      </form>
    );
    const { container, rerender } = render(group(1));
    rerender(group(2));
    const form = container.querySelector('form') as HTMLFormElement;
    act(() => form.reset());
    expect(new FormData(form).get('count')).toBe('2');
  });

  it('should disable single options', () => {
    const { radios } = renderGroup();
    expect(radios.map((radio) => radio.disabled)).toEqual([false, false, true]);
    expect(radios[2].closest('label')?.className).toBe(
      'ohmyui-radio-group__option ohmyui-radio-group__option--disabled',
    );
  });

  it('should disable the whole group', () => {
    const { group } = renderGroup({ disabled: true });
    expect(group.disabled).toBe(true);
    expect(group.classList.contains('ohmyui-radio-group--disabled')).toBe(true);
    expect(
      group.querySelectorAll('.ohmyui-radio-group__option--disabled').length,
    ).toBe(3);
  });

  it('should mark a required group', () => {
    const { group, radios, query } = renderGroup({ required: true });
    expect(group.getAttribute('aria-required')).toBe('true');
    expect(query('.ohmyui-radio-group__required')?.textContent).toBe('*');
    expect(radios.every((radio) => radio.required)).toBe(true);
  });

  it('should link the hint to the group', () => {
    const { group, query } = renderGroup({ hint: 'Pick one' });
    expect(query('.ohmyui-radio-group__hint')?.textContent).toBe('Pick one');
    expect(group.getAttribute('aria-describedby')).toBe(
      query('.ohmyui-radio-group__hint')?.id,
    );
    expect(group.hasAttribute('aria-invalid')).toBe(false);
  });

  it('should show the error message in place of the others', () => {
    const { group, query } = renderGroup({
      hint: 'Pick one',
      successMessage: 'Saved',
      errorMessage: 'Choose a count',
    });
    const message = query('.ohmyui-radio-group__hint');
    expect(message?.textContent).toBe('Choose a count');
    expect(message?.getAttribute('role')).toBe('alert');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.classList.contains('ohmyui-radio-group--invalid')).toBe(true);
    expect(group.classList.contains('ohmyui-radio-group--valid')).toBe(false);
  });

  it('should show the success message in place of the hint', () => {
    const { group, query } = renderGroup({
      hint: 'Pick one',
      successMessage: 'Saved',
    });
    expect(query('.ohmyui-radio-group__hint')?.textContent).toBe('Saved');
    expect(group.classList.contains('ohmyui-radio-group--valid')).toBe(true);
  });

  it('should link each description to its radio button', () => {
    const { radios, query } = renderGroup();
    const description = query('.ohmyui-radio-group__description');
    expect(description?.textContent).toBe('The second option');
    expect(radios[1].getAttribute('aria-describedby')).toBe(description?.id);
    expect(radios[0].hasAttribute('aria-describedby')).toBe(false);
  });

  it('should name the group without a label and use a custom name', () => {
    const { group, radios, query } = renderGroup({
      label: '',
      ariaLabel: 'Count',
      name: 'count',
    });
    expect(query('legend')).toBeNull();
    expect(group.getAttribute('aria-label')).toBe('Count');
    expect(radios.every((radio) => radio.name === 'count')).toBe(true);
  });

  it('should apply the classes of the props', () => {
    const { group } = renderGroup({
      variant: 'neutral',
      size: 'lg',
      orientation: 'horizontal',
      appearance: 'card',
      labelPosition: 'left',
    });
    expect(group.className).toBe(
      'ohmyui-radio-group ohmyui-radio-group--neutral ohmyui-radio-group--lg ohmyui-radio-group--horizontal ohmyui-radio-group--card ohmyui-radio-group--label-left',
    );
  });

  it('should pass the native fieldset to ref', () => {
    const ref = createRef<HTMLFieldSetElement>();
    const { group } = renderGroup({ ref });
    expect(ref.current).toBe(group);
  });
});
