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
 * @file color-picker.spec.tsx
 * @description Unit tests of ColorPicker: the field, its swatch and its
 * button, the color area with the keys and the pointer, the hue and opacity
 * sliders, the exact color of the dialog, the typed colors and their forms,
 * the suggested colors, Escape, the eye dropper, the controlled value, the
 * form data and the reset of the form, and the texts in Italian. The size of
 * the area is simulated.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiColorPicker,
  type OhmyuiColorPickerProps,
} from './color-picker.js';

/** Renders a color picker in a form. */
function renderPicker(
  props: OhmyuiColorPickerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiColorPickerProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiColorPicker label="Accent" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(container.querySelectorAll<T>(selector));
  const field = query<HTMLInputElement>('.ohmyui-color-picker__input');
  const toggle = query<HTMLButtonElement>('.ohmyui-color-picker__toggle');
  const dialog = query('[role="dialog"]');
  // jsdom hides a popover and cannot show it, so its controls could not take
  // the focus: the tests show the dialog as a plain element.
  dialog.removeAttribute('popover');
  return {
    query,
    field,
    toggle,
    dialog,
    form: query<HTMLFormElement>('form'),
    area: () => query('.ohmyui-color-picker__area'),
    thumb: () => query('[role="slider"]'),
    fill: () => query('.ohmyui-color-picker__swatch-fill'),
    slider: (name: 'hue' | 'alpha') =>
      query<HTMLInputElement>(`.ohmyui-color-picker__slider--${name}`),
    dropper: () =>
      query<HTMLButtonElement>('.ohmyui-color-picker__eye-dropper'),
    options: () => queryAll('[role="option"]'),
    isOpen: () => toggle.getAttribute('aria-expanded') === 'true',
    open: () => {
      act(() => toggle.focus());
      fireEvent.click(toggle);
    },
    type: (text: string) =>
      fireEvent.change(field, { target: { value: text } }),
    /** Types a text and confirms it with Enter. */
    enter: (text: string) => {
      fireEvent.change(field, { target: { value: text } });
      fireEvent.keyDown(field, { key: 'Enter' });
    },
    slide: (slider: HTMLInputElement, value: number) =>
      fireEvent.change(slider, { target: { value: String(value) } }),
    /** Presses a key on the element with the focus. */
    press: (key: string, init = {}) =>
      fireEvent.keyDown(document.activeElement as Element, { key, ...init }),
    update: (next: OhmyuiColorPickerProps) => rerender(ui(next)),
  };
}

const blue = { defaultValue: '#3b82f6' };

describe('ColorPicker', () => {
  afterEach(() => {
    cleanup();
    delete (window as { EyeDropper?: unknown }).EyeDropper;
  });

  it('should render a field with a swatch, named by its label', () => {
    const { query, field, toggle, dialog, fill, update } = renderPicker({
      value: '#3b82f6',
    });
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.value).toBe('#3b82f6');
    const format = document.getElementById(
      field.getAttribute('aria-describedby') as string,
    );
    expect(format?.textContent).toBe('#rrggbb, rgb() or hsl()');
    expect(fill().style.backgroundColor).toBe('rgb(59, 130, 246)');
    expect(fill().parentElement?.getAttribute('aria-hidden')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Change color, #3b82f6');
    expect(dialog.getAttribute('aria-label')).toBe('Choose color');
    expect(dialog.childElementCount).toBe(0);
    update({ value: null });
    expect(field.placeholder).toBe('#rrggbb');
    expect(toggle.getAttribute('aria-label')).toBe('Choose color');
    expect(fill().className).toContain(
      'ohmyui-color-picker__swatch-fill--empty',
    );
  });

  it('should change the saturation and brightness with the keys', () => {
    const onValueChange = vi.fn();
    const picker = renderPicker({ ...blue, onValueChange });
    const { thumb, open, press } = picker;
    open();
    expect(document.activeElement).toBe(thumb());
    expect(thumb().getAttribute('aria-roledescription')).toBe('2D slider');
    expect(thumb().getAttribute('aria-label')).toBe(
      'Saturation and brightness',
    );
    expect(thumb().getAttribute('aria-valuetext')).toBe(
      'Saturation 76%, brightness 96%',
    );
    press('Home');
    expect(onValueChange).toHaveBeenLastCalledWith('#f6f6f6');
    press('End');
    press('ArrowDown', { shiftKey: true });
    press('PageDown');
    expect(thumb().getAttribute('aria-valuetext')).toBe(
      'Saturation 100%, brightness 76%',
    );
    expect(onValueChange).toHaveBeenLastCalledWith('#004ac3');
    press('Enter');
    expect(picker.isOpen()).toBe(false);
  });

  it('should follow the pointer in the area', () => {
    const { field, area, thumb, open } = renderPicker(blue);
    open();
    area().getBoundingClientRect = () =>
      ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
    const pointer = { button: 0, pointerId: 1 };
    fireEvent.pointerDown(area(), { ...pointer, clientX: 210, clientY: 20 });
    expect(field.value).toBe('#0061ff');
    expect(document.activeElement).toBe(thumb());
    expect(area().className).toContain('ohmyui-color-picker__area--dragging');
    fireEvent.pointerMove(area(), { ...pointer, clientX: 10, clientY: 70 });
    expect(field.value).toBe('#808080');
    fireEvent.pointerUp(area(), pointer);
    fireEvent.pointerMove(area(), { ...pointer, clientX: 210, clientY: 120 });
    expect(field.value).toBe('#808080');
    expect(thumb().style.left).toBe('0%');
    expect(thumb().style.top).toBe('50%');
  });

  it('should change the hue and the opacity with the sliders', () => {
    const props: OhmyuiColorPickerProps = { ...blue, format: 'rgb' };
    const picker = renderPicker({ ...props, alpha: true });
    const { field, slider, open, slide, update } = picker;
    open();
    expect(slider('hue').getAttribute('aria-label')).toBe('Hue');
    expect(slider('hue').getAttribute('aria-valuetext')).toBe('217 degrees');
    slide(slider('hue'), 0);
    expect(field.value).toBe('rgb(246, 59, 59)');
    expect(slider('alpha').getAttribute('aria-label')).toBe('Opacity');
    slide(slider('alpha'), 50);
    expect(field.value).toBe('rgba(246, 59, 59, 0.5)');
    expect(slider('alpha').getAttribute('aria-valuetext')).toBe('50%');
    update(props);
    expect(slider('alpha')).toBeNull();
    expect(field.value).toBe('rgb(246, 59, 59)');
  });

  it('should keep the exact color that the value rounds', () => {
    const { thumb, slider, open, press, slide } = renderPicker({
      defaultValue: 'hsl(210, 40%, 50%)',
      format: 'hsl',
    });
    open();
    const saturation = () => Number(thumb().getAttribute('aria-valuenow'));
    const start = saturation();
    for (let step = 1; step <= 5; step++) {
      press('ArrowRight');
      expect(saturation()).toBe(start + step);
    }
    // A gray color has no hue, but the slider keeps its place.
    press('Home');
    slide(slider('hue'), 120);
    expect(slider('hue').value).toBe('120');
  });

  it('should read typed colors and write them in the chosen form', () => {
    const { field, type, enter, update } = renderPicker(blue);
    enter('hsl(120 50% 40%)');
    expect(field.value).toBe('#339933');
    update({ ...blue, format: 'hsl' });
    expect(field.value).toBe('hsl(120, 50%, 40%)');
    enter('#f00');
    expect(field.value).toBe('hsl(0, 100%, 50%)');
    enter('blue-ish');
    expect(field.value).toBe('hsl(0, 100%, 50%)');
    type('#000');
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(field.value).toBe('hsl(0, 100%, 50%)');
    enter('');
    expect(field.value).toBe('');
  });

  it('should choose the suggested colors', () => {
    const picker = renderPicker({
      ...blue,
      swatches: [
        { color: '#ef4444', label: 'Red' },
        '#3b82f6',
        { color: 'nope', label: 'Broken' },
        { color: '#111827', label: 'Ink' },
      ],
    });
    const { query, field, options, open, press } = picker;
    open();
    expect(query('[role="listbox"]').getAttribute('aria-label')).toBe(
      'Suggested colors',
    );
    expect(options().map((el) => el.getAttribute('aria-label'))).toEqual([
      'Red',
      '#3b82f6',
      'Ink',
    ]);
    expect(options().map((el) => el.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(options().map((el) => el.tabIndex)).toEqual([-1, 0, -1]);
    fireEvent.click(options()[0]);
    expect(field.value).toBe('#ef4444');
    act(() => options()[0].focus());
    press('End');
    expect(field.value).toBe('#111827');
    expect(document.activeElement).toBe(options()[2]);
    expect(options()[2].className).toContain(
      'ohmyui-color-picker__option--dark',
    );
    press('Enter');
    expect(picker.isOpen()).toBe(false);
  });

  it('should give back the color with Escape', () => {
    const picker = renderPicker(blue);
    const { field, toggle, open, type, press } = picker;
    open();
    press('Home');
    expect(field.value).toBe('#f6f6f6');
    press('Escape');
    expect(field.value).toBe('#3b82f6');
    expect(picker.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle);
    open();
    act(() => field.focus());
    type('#000');
    press('Escape');
    expect(picker.isOpen()).toBe(false);
    expect(field.value).toBe('#3b82f6');
  });

  it('should pick a color from the screen where the browser can', async () => {
    const { field, dropper, open, press, update } = renderPicker(blue);
    open();
    expect(dropper()).toBeNull();
    press('Escape');
    (window as { EyeDropper?: unknown }).EyeDropper = class {
      open() {
        return Promise.resolve({ sRGBHex: '#22c55e' });
      }
    };
    open();
    expect(dropper().getAttribute('aria-label')).toBe(
      'Pick a color from the screen',
    );
    await act(async () => {
      fireEvent.click(dropper());
    });
    expect(field.value).toBe('#22c55e');
    update({ ...blue, eyeDropper: false });
    expect(dropper()).toBeNull();
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { field, open, press, update } = renderPicker({
      value: '#3b82f6',
      onValueChange,
    });
    open();
    press('Home');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('#f6f6f6');
    expect(field.value).toBe('#3b82f6');
    update({ value: 'rgb(255, 0, 0)', onValueChange });
    expect(field.value).toBe('#ff0000');
  });

  it('should send its color with the form and follow its reset', () => {
    const { form, field, enter } = renderPicker({
      name: 'accent',
      required: true,
      ...blue,
    });
    expect(new FormData(form).get('accent')).toBe('#3b82f6');
    enter('rgb(0, 0, 255)');
    expect(new FormData(form).get('accent')).toBe('#0000ff');
    enter('');
    expect(new FormData(form).has('accent')).toBe(false);
    expect(form.checkValidity()).toBe(false);
    act(() => form.reset());
    expect(field.value).toBe('#3b82f6');
  });

  it('should use the texts of the current language', () => {
    const { toggle, thumb, slider, open } = renderPicker(blue, 'it');
    expect(toggle.getAttribute('aria-label')).toBe('Cambia il colore, #3b82f6');
    open();
    expect(thumb().getAttribute('aria-valuetext')).toBe(
      'Saturazione 76%, luminosità 96%',
    );
    expect(thumb().getAttribute('aria-roledescription')).toBe('cursore 2D');
    expect(slider('hue').getAttribute('aria-valuetext')).toBe('217 gradi');
  });
});
