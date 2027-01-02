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
 * @file slider.spec.tsx
 * @description Unit tests of Slider: the native inputs and their names, the
 * steps and limits, the callbacks, the range with two thumbs, the pointer on
 * the track, the marks, the text of the value, the messages, the controlled
 * value, the form data, the reset of the form, the classes and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiSlider, type OhmyuiSliderProps } from './slider.js';

/** Renders a slider in a form and returns its parts. */
function renderSlider(
  props: OhmyuiSliderProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiSliderProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiSlider label="Volume" step={10} {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  return {
    query,
    queryAll: (selector: string) =>
      Array.from(container.querySelectorAll<HTMLElement>(selector)),
    form: query<HTMLFormElement>('form'),
    inputs: () => Array.from(container.querySelectorAll('input')),
    update: (next: OhmyuiSliderProps) => rerender(ui(next)),
  };
}

/** Moves a thumb as the browser does while the user drags it. */
function move(input: HTMLInputElement, value: number): void {
  fireEvent.input(input, { target: { value: String(value) } });
}

describe('Slider', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should render a native range input named by its label', () => {
    const { query, inputs } = renderSlider({ value: 40, showValue: true });
    const [input] = inputs();
    expect(inputs()).toHaveLength(1);
    expect(input.type).toBe('range');
    expect(input.min).toBe('0');
    expect(input.max).toBe('100');
    expect(input.step).toBe('10');
    expect(input.value).toBe('40');
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-label')).toBe(false);
    expect(query('.ohmyui-slider__value').textContent).toBe('40');
  });

  it('should pass the value while moving and when released', () => {
    const onValueChange = vi.fn();
    const onCommitted = vi.fn();
    const { query, inputs } = renderSlider({
      defaultValue: 40,
      showValue: true,
      onValueChange,
      onCommitted,
    });
    const [input] = inputs();
    move(input, 70);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(70);
    expect(onCommitted).not.toHaveBeenCalled();
    expect(query('.ohmyui-slider__value').textContent).toBe('70');
    fireEvent(input, new Event('change', { bubbles: true }));
    expect(onCommitted).toHaveBeenCalledExactlyOnceWith(70);
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('should keep the value on a step and inside the limits', () => {
    const { inputs, update } = renderSlider({ value: 47 });
    expect(inputs()[0].value).toBe('50');
    update({ value: 140 });
    expect(inputs()[0].value).toBe('100');
    update({ value: 3.1, step: 0.25 });
    expect(inputs()[0].value).toBe('3');
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { inputs } = renderSlider({ value: 40, onValueChange });
    move(inputs()[0], 70);
    expect(onValueChange).toHaveBeenCalledWith(70);
    expect(inputs()[0].value).toBe('40');
  });

  it('should fill the track up to the thumb', () => {
    const { query } = renderSlider({ value: 40 });
    const { style } = query('.ohmyui-slider__control');
    expect(style.getPropertyValue('--ohmyui-slider-start')).toBe('0%');
    expect(style.getPropertyValue('--ohmyui-slider-end')).toBe('40%');
  });

  it('should have two named thumbs that keep their order with range', () => {
    const onValueChange = vi.fn();
    const { query, inputs } = renderSlider({
      range: true,
      defaultValue: [20, 60],
      showValue: true,
      onValueChange,
    });
    const [start, end] = inputs();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe('');
    expect(start.getAttribute('aria-label')).toBe('Volume, Minimum');
    expect(end.getAttribute('aria-label')).toBe('Volume, Maximum');
    move(start, 80);
    expect(start.value).toBe('60');
    expect(onValueChange).toHaveBeenLastCalledWith([60, 60]);
    move(end, 90);
    expect(onValueChange).toHaveBeenLastCalledWith([60, 90]);
    expect(
      query('.ohmyui-slider__control').style.getPropertyValue(
        '--ohmyui-slider-start',
      ),
    ).toBe('60%');
    expect(query('.ohmyui-slider__value').textContent).toBe('60 – 90');
  });

  it('should name the thumbs of a range in the current language', () => {
    const { inputs, update } = renderSlider({ range: true }, 'it');
    expect(inputs()[0].getAttribute('aria-label')).toBe('Volume, Minimo');
    expect(inputs()[1].getAttribute('aria-label')).toBe('Volume, Massimo');
    update({ range: true, label: '' });
    expect(inputs()[0].getAttribute('aria-label')).toBe('Minimo');
  });

  it('should bring the thumb in use above the other one', () => {
    const { inputs } = renderSlider({ range: true, value: [20, 60] });
    const top = () =>
      inputs().findIndex((input) =>
        input.classList.contains('ohmyui-slider__input--top'),
      );
    expect(top()).toBe(1);
    act(() => inputs()[0].focus());
    expect(top()).toBe(0);
  });

  it('should move the nearest thumb of a range to the pointer on the track', () => {
    const onValueChange = vi.fn();
    const onCommitted = vi.fn();
    const { query, inputs } = renderSlider({
      range: true,
      defaultValue: [20, 60],
      onValueChange,
      onCommitted,
    });
    vi.spyOn(
      query('.ohmyui-slider__rail'),
      'getBoundingClientRect',
    ).mockReturnValue(new DOMRect(0, 0, 200, 4));
    const control = query('.ohmyui-slider__control');
    const pointer = { button: 0, pointerId: 1 };
    fireEvent.pointerDown(control, { ...pointer, clientX: 180 });
    expect(onValueChange).toHaveBeenLastCalledWith([20, 90]);
    expect(document.activeElement).toBe(inputs()[1]);
    fireEvent.pointerMove(control, { ...pointer, clientX: 140 });
    expect(onValueChange).toHaveBeenLastCalledWith([20, 70]);
    expect(onCommitted).not.toHaveBeenCalled();
    fireEvent.pointerUp(control, pointer);
    expect(onCommitted).toHaveBeenCalledExactlyOnceWith([20, 70]);
    fireEvent.pointerMove(control, { ...pointer, clientX: 0 });
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it('should draw the marks inside the limits with their texts', () => {
    const { queryAll } = renderSlider({
      value: 40,
      marks: [
        { value: 0, label: 'Off' },
        { value: 50 },
        { value: 100, label: 'Max' },
        { value: 120, label: 'Out' },
      ],
    });
    const ticks = queryAll('.ohmyui-slider__tick');
    expect(ticks).toHaveLength(3);
    expect(ticks[0].classList).toContain('ohmyui-slider__tick--active');
    expect(ticks[1].classList).not.toContain('ohmyui-slider__tick--active');
    const marks = queryAll('.ohmyui-slider__mark');
    expect(marks[2].textContent).toBe('Max');
    expect(marks[2].style.left).toBe('100%');
  });

  it('should read the formatted value to screen readers', () => {
    const { query, inputs } = renderSlider({
      value: 40,
      showValue: true,
      formatValue: (value) => `${value} %`,
    });
    expect(inputs()[0].getAttribute('aria-valuetext')).toBe('40 %');
    expect(query('.ohmyui-slider__value').textContent).toBe('40 %');
  });

  it('should link its message to the thumbs', () => {
    const { query, inputs, update } = renderSlider({
      hint: 'For every speaker.',
      errorMessage: 'Too loud.',
    });
    const message = query('.ohmyui-slider__hint');
    expect(message.textContent).toBe('Too loud.');
    expect(message.getAttribute('role')).toBe('alert');
    expect(inputs()[0].getAttribute('aria-invalid')).toBe('true');
    expect(inputs()[0].getAttribute('aria-describedby')).toBe(message.id);
    update({ hint: 'For every speaker.', successMessage: 'Saved.' });
    expect(query('.ohmyui-slider__hint--success').textContent).toBe('Saved.');
    expect(inputs()[0].hasAttribute('aria-invalid')).toBe(false);
    update({ hint: 'For every speaker.' });
    expect(query('.ohmyui-slider__hint').textContent).toBe(
      'For every speaker.',
    );
  });

  it('should send its values with the form and follow its reset', () => {
    const { form, inputs, update } = renderSlider({
      name: 'volume',
      defaultValue: 40,
    });
    move(inputs()[0], 70);
    expect(new FormData(form).get('volume')).toBe('70');
    act(() => form.reset());
    expect(inputs()[0].value).toBe('40');
    expect(new FormData(form).get('volume')).toBe('40');
    update({ name: 'price', range: true, value: [20, 60] });
    act(() => form.reset());
    expect(new FormData(form).get('price-start')).toBe('20');
    expect(new FormData(form).get('price-end')).toBe('60');
  });

  it('should set the classes of its color, size and state', () => {
    const { query, inputs } = renderSlider({
      variant: 'info',
      size: 'lg',
      disabled: true,
      label: '',
      ariaLabel: 'Zoom',
    });
    expect(query('.ohmyui-slider').className).toBe(
      'ohmyui-slider ohmyui-slider--info ohmyui-slider--lg ohmyui-slider--disabled',
    );
    expect(query('.ohmyui-slider__header')).toBeNull();
    expect(inputs()[0].disabled).toBe(true);
    expect(inputs()[0].getAttribute('aria-label')).toBe('Zoom');
  });

  it('should give its first native input through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { inputs } = renderSlider({ range: true, ref });
    expect(ref.current).toBe(inputs()[0]);
  });
});
