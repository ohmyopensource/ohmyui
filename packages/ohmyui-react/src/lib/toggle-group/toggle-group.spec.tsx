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
 * @file toggle-group.spec.tsx
 * @description Unit tests of ToggleGroup: radio buttons with one choice,
 * checkboxes with several, the order of the chosen values, icons with hidden
 * text, disabled options and group, the controlled value, the form data and
 * the reset of the form, the messages, the classes and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { List, LayoutGrid } from 'lucide-react';
import {
  OhmyuiToggleGroup,
  type OhmyuiToggleGroupOption,
  type OhmyuiToggleGroupProps,
} from './toggle-group.js';

const periods: OhmyuiToggleGroupOption[] = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
];

const styles: OhmyuiToggleGroupOption[] = [
  { label: 'Bold', value: 'bold' },
  { label: 'Italic', value: 'italic' },
  { label: 'Underline', value: 'underline' },
];

/** Renders a toggle group in a form and returns its parts. */
function renderGroup(props: OhmyuiToggleGroupProps = {}) {
  const ui = (next: OhmyuiToggleGroupProps) => (
    <form>
      <OhmyuiToggleGroup label="Period" options={periods} {...next} />
    </form>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const labels = () =>
    Array.from(
      container.querySelectorAll<HTMLLabelElement>(
        '.ohmyui-toggle-group__option',
      ),
    );
  const inputs = () => Array.from(container.querySelectorAll('input'));
  return {
    query,
    labels,
    inputs,
    group: query<HTMLFieldSetElement>('fieldset'),
    form: query<HTMLFormElement>('form'),
    checked: () => inputs().map((input) => input.checked),
    click: (index: number) => fireEvent.click(labels()[index]),
    update: (next: OhmyuiToggleGroupProps) => rerender(ui(next)),
  };
}

describe('ToggleGroup', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render a radio group with one radio button for each option', () => {
    const { query, group, labels, inputs } = renderGroup();
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(query('legend').id);
    expect(query('legend').textContent).toBe('Period');
    expect(inputs().map((input) => input.type)).toEqual([
      'radio',
      'radio',
      'radio',
    ]);
    expect(new Set(inputs().map((input) => input.name)).size).toBe(1);
    expect(labels().map((label) => label.htmlFor)).toEqual(
      inputs().map((input) => input.id),
    );
    expect(labels().map((label) => label.textContent)).toEqual([
      'Day',
      'Week',
      'Month',
    ]);
  });

  it('should choose one option', () => {
    const onValueChange = vi.fn();
    const { checked, click } = renderGroup({ onValueChange });
    expect(checked()).toEqual([false, false, false]);
    click(1);
    expect(onValueChange).toHaveBeenLastCalledWith('week');
    expect(checked()).toEqual([false, true, false]);
    click(2);
    expect(onValueChange).toHaveBeenLastCalledWith('month');
    expect(checked()).toEqual([false, false, true]);
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('should turn several options on and off', () => {
    const onValueChange = vi.fn();
    const { group, inputs, checked, click } = renderGroup({
      multiple: true,
      options: styles,
      onValueChange,
    });
    expect(group.hasAttribute('role')).toBe(false);
    expect(inputs().every((input) => input.type === 'checkbox')).toBe(true);
    click(2);
    click(0);
    expect(onValueChange).toHaveBeenLastCalledWith(['bold', 'underline']);
    click(2);
    expect(onValueChange).toHaveBeenLastCalledWith(['bold']);
    expect(checked()).toEqual([true, false, false]);
  });

  it('should show only the icons and keep the text for screen readers', () => {
    const { labels } = renderGroup({
      iconOnly: true,
      options: [
        { label: 'List', value: 'list', icon: <List /> },
        { label: 'Grid', value: 'grid', icon: <LayoutGrid /> },
        { label: 'Table', value: 'table' },
      ],
    });
    const [list, , table] = labels();
    expect(list.querySelector('svg')).not.toBeNull();
    expect(list.className).toContain('ohmyui-toggle-group__option--square');
    expect(list.textContent).toBe('List');
    expect(
      list.querySelector('.ohmyui-toggle-group__text')?.className,
    ).toContain('ohmyui-toggle-group__text--hidden');
    expect(table.className).toBe('ohmyui-toggle-group__option');
    expect(table.querySelector('svg')).toBeNull();
  });

  it('should not choose a disabled option', () => {
    const onValueChange = vi.fn();
    const { inputs, click, update } = renderGroup({
      options: [periods[0], { ...periods[1], disabled: true }, periods[2]],
      onValueChange,
    });
    expect(inputs()[1].disabled).toBe(true);
    click(1);
    expect(onValueChange).not.toHaveBeenCalled();
    update({ disabled: true });
    expect(inputs().every((input) => input.matches(':disabled'))).toBe(true);
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { checked, click, update } = renderGroup({
      value: 'day',
      onValueChange,
    });
    click(1);
    expect(onValueChange).toHaveBeenLastCalledWith('week');
    expect(checked()).toEqual([true, false, false]);
    update({ value: null });
    expect(checked()).toEqual([false, false, false]);
    update({ multiple: true, value: ['day', 'month'] });
    expect(checked()).toEqual([true, false, true]);
  });

  it('should send its value with the form and follow its reset', () => {
    const { form, click, update } = renderGroup({
      name: 'period',
      defaultValue: 'week',
    });
    click(2);
    expect(new FormData(form).getAll('period')).toEqual(['month']);
    act(() => form.reset());
    expect(new FormData(form).getAll('period')).toEqual(['week']);
    update({ name: 'period', multiple: true, value: ['day', 'month'] });
    act(() => form.reset());
    expect(new FormData(form).getAll('period')).toEqual(['day', 'month']);
  });

  it('should show the messages', () => {
    const { query, group, inputs, update } = renderGroup({
      hint: 'Range of the chart.',
      required: true,
    });
    expect(group.getAttribute('aria-describedby')).toBe(
      query('.ohmyui-toggle-group__hint').id,
    );
    expect(group.getAttribute('aria-required')).toBe('true');
    expect(inputs().every((input) => input.required)).toBe(true);
    update({ errorMessage: 'Choose a period.' });
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent).toBe('Choose a period.');
    update({ successMessage: 'Saved.' });
    expect(query('.ohmyui-toggle-group__hint--success').textContent).toBe(
      'Saved.',
    );
    update({ label: '', ariaLabel: 'Period of the chart' });
    expect(group.getAttribute('aria-label')).toBe('Period of the chart');
    update({ multiple: true, required: true });
    expect(group.hasAttribute('aria-required')).toBe(false);
    expect(inputs().some((input) => input.required)).toBe(false);
  });

  it('should set the classes of the color, the look and the size', () => {
    const { group, update } = renderGroup();
    expect(group.className).toBe(
      'ohmyui-toggle-group ohmyui-toggle-group--primary ohmyui-toggle-group--filled ohmyui-toggle-group--md',
    );
    update({
      variant: 'neutral',
      appearance: 'outline',
      size: 'xs',
      fullWidth: true,
      iconOnly: true,
    });
    expect(group.className).toBe(
      'ohmyui-toggle-group ohmyui-toggle-group--neutral ohmyui-toggle-group--outline ohmyui-toggle-group--xs ohmyui-toggle-group--full-width ohmyui-toggle-group--icon-only',
    );
  });

  it('should give its fieldset through the ref', () => {
    const ref = createRef<HTMLFieldSetElement>();
    const { group } = renderGroup({ ref });
    expect(ref.current).toBe(group);
  });
});
