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
 * @file rating.spec.tsx
 * @description Unit tests of Rating: the radio buttons and their names, the
 * click on a value and on the chosen value, half values, the preview under the
 * pointer, the texts of the values, the keyboard focus, the read-only image,
 * another icon, the controlled value, the form data and the reset of the form,
 * the messages, the classes, the ref and the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Heart } from 'lucide-react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiRating, type OhmyuiRatingProps } from './rating.js';

/** Renders a rating in a form and returns its parts. */
function renderRating(
  props: OhmyuiRatingProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiRatingProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiRating label="Quality" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(container.querySelectorAll<T>(selector));
  const hits = () => queryAll<HTMLLabelElement>('.ohmyui-rating__hit');
  return {
    query,
    queryAll,
    hits,
    form: query<HTMLFormElement>('form'),
    radios: () => queryAll<HTMLInputElement>('.ohmyui-rating__input'),
    names: () => hits().map((hit) => hit.textContent),
    fills: () =>
      queryAll('.ohmyui-rating__item').map((item) =>
        item.style.getPropertyValue('--ohmyui-rating-fill'),
      ),
    text: () =>
      queryAll('.ohmyui-rating__text > span')
        .filter((part) => !part.hidden)
        .map((part) => part.textContent)
        .join(' '),
    click: (index: number) => fireEvent.click(hits()[index]),
    hover: (index: number) => fireEvent.pointerEnter(hits()[index]),
    leave: () => fireEvent.pointerLeave(query('.ohmyui-rating__items')),
    update: (next: OhmyuiRatingProps) => rerender(ui(next)),
  };
}

describe('Rating', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render a radio group with one value for each star', () => {
    const { query, radios, hits, names, fills } = renderRating();
    const group = query('fieldset');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(query('legend').id);
    expect(query('legend').textContent).toBe('Quality');
    expect(radios()).toHaveLength(5);
    expect(new Set(radios().map((radio) => radio.name)).size).toBe(1);
    expect(hits().map((hit) => hit.htmlFor)).toEqual(
      radios().map((radio) => radio.id),
    );
    expect(names()).toEqual([
      '1 star',
      '2 stars',
      '3 stars',
      '4 stars',
      '5 stars',
    ]);
    expect(radios().some((radio) => radio.checked)).toBe(false);
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);
  });

  it('should choose a value with a click', () => {
    const onValueChange = vi.fn();
    const { radios, fills, click } = renderRating({ onValueChange });
    click(3);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(4);
    expect(radios()[3].checked).toBe(true);
    expect(fills()).toEqual(['100%', '100%', '100%', '100%', '0%']);
    click(1);
    expect(onValueChange).toHaveBeenLastCalledWith(2);
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(radios()[1].checked).toBe(true);
  });

  it('should clear the rating with a click or Space on the chosen value', () => {
    const onValueChange = vi.fn();
    const { radios, fills, click, update } = renderRating({
      defaultValue: 3,
      onValueChange,
    });
    expect(radios()[2].checked).toBe(true);
    click(2);
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(radios()[2].checked).toBe(false);
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);
    click(2);
    expect(radios()[2].checked).toBe(true);
    expect(fireEvent.keyDown(radios()[2], { key: ' ' })).toBe(false);
    expect(radios()[2].checked).toBe(false);
    click(2);
    update({ clearable: false });
    click(2);
    expect(fireEvent.keyDown(radios()[2], { key: ' ' })).toBe(true);
    expect(radios()[2].checked).toBe(true);
  });

  it('should accept half values', () => {
    const { radios, hits, names, fills, click } = renderRating({
      allowHalf: true,
      max: 3,
      defaultValue: 2.5,
    });
    expect(radios()).toHaveLength(6);
    expect(names()).toEqual([
      '0.5 stars',
      '1 star',
      '1.5 stars',
      '2 stars',
      '2.5 stars',
      '3 stars',
    ]);
    expect(hits()[4].className).toContain('ohmyui-rating__hit--start');
    expect(hits()[5].className).toContain('ohmyui-rating__hit--end');
    expect(radios()[4].checked).toBe(true);
    expect(fills()).toEqual(['100%', '100%', '50%']);
    click(0);
    expect(radios()[0].checked).toBe(true);
    expect(fills()).toEqual(['50%', '0%', '0%']);
  });

  it('should show the value under the pointer', () => {
    const { queryAll, radios, fills, text, hover, leave } = renderRating({
      defaultValue: 2,
      showValue: true,
    });
    expect(text()).toBe('2');
    hover(4);
    expect(fills()).toEqual(['100%', '100%', '100%', '100%', '100%']);
    expect(text()).toBe('5');
    expect(queryAll('.ohmyui-rating__item')[4].className).toContain(
      'ohmyui-rating__item--hovered',
    );
    leave();
    expect(fills()).toEqual(['100%', '100%', '0%', '0%', '0%']);
    expect(text()).toBe('2');
    expect(radios()[1].checked).toBe(true);
  });

  it('should show and read the text of each value', () => {
    const labels = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
    const { query, names, text, hover, leave, update } = renderRating({
      labels,
      allowHalf: true,
    });
    expect(query('.ohmyui-rating__text').hidden).toBe(true);
    expect(names()[7]).toBe('4 stars, Very good');
    expect(names()[6]).toBe('3.5 stars, Very good');
    hover(9);
    expect(text()).toBe('Excellent');
    leave();
    update({ labels, showValue: true, value: 3 });
    expect(text()).toBe('3 Good');
  });

  it('should mark the star whose value has the keyboard focus', () => {
    const { queryAll, radios } = renderRating({ defaultValue: 3 });
    const star = () => queryAll('.ohmyui-rating__item')[2].className;
    act(() => radios()[2].focus());
    expect(star()).toContain('ohmyui-rating__item--focused');
    act(() => radios()[2].blur());
    expect(star()).not.toContain('ohmyui-rating__item--focused');
  });

  it('should show a read-only rating as an image', () => {
    const { query, radios, fills, text, update } = renderRating({
      readonly: true,
      value: 4.3,
      showValue: true,
    });
    expect(query('fieldset')).toBeNull();
    expect(radios()).toHaveLength(0);
    const image = query('[role="img"]');
    expect(image.getAttribute('aria-label')).toBe('Rated 4.3 out of 5');
    expect(fills()).toEqual(['100%', '100%', '100%', '100%', '30%']);
    expect(text()).toBe('4.3');
    update({
      readonly: true,
      value: null,
      label: '',
      ariaLabel: 'Average rating',
    });
    expect(image.getAttribute('aria-label')).toBe('Average rating, Not rated');
  });

  it('should name the values by number with another icon', () => {
    const { query, names } = renderRating({ icon: <Heart />, max: 4 });
    expect(query('.lucide-heart')).not.toBeNull();
    expect(names()).toEqual([
      '1 out of 4',
      '2 out of 4',
      '3 out of 4',
      '4 out of 4',
    ]);
  });

  it('should show the value of the application', () => {
    const onValueChange = vi.fn();
    const { radios, click, update } = renderRating({ value: 2, onValueChange });
    click(4);
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    expect(radios()[1].checked).toBe(true);
    click(1);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(radios()[1].checked).toBe(true);
    update({ value: null });
    expect(radios().some((radio) => radio.checked)).toBe(false);
  });

  it('should send its value with the form and follow its reset', () => {
    const { form, radios, click, update } = renderRating({
      name: 'quality',
      defaultValue: 2,
    });
    click(4);
    expect(new FormData(form).get('quality')).toBe('5');
    act(() => form.reset());
    expect(radios()[1].checked).toBe(true);
    expect(new FormData(form).get('quality')).toBe('2');
    click(1);
    expect(new FormData(form).has('quality')).toBe(false);
    update({ name: 'quality', value: 4 });
    act(() => form.reset());
    expect(new FormData(form).get('quality')).toBe('4');
  });

  it('should show the messages and the disabled state', () => {
    const { query, radios, fills, hover, update } = renderRating({
      hint: 'Rate the course.',
      required: true,
    });
    const group = query('fieldset');
    expect(group.getAttribute('aria-describedby')).toBe(
      query('.ohmyui-rating__hint').id,
    );
    expect(group.getAttribute('aria-required')).toBe('true');
    expect(radios().every((radio) => radio.required)).toBe(true);
    update({ errorMessage: 'Choose a rating.' });
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent).toBe('Choose a rating.');
    update({ successMessage: 'Thank you.', disabled: true, size: 'lg' });
    expect(radios().every((radio) => radio.matches(':disabled'))).toBe(true);
    expect(group.className).toBe(
      'ohmyui-rating ohmyui-rating--warning ohmyui-rating--lg ohmyui-rating--valid ohmyui-rating--disabled',
    );
    hover(2);
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);
  });

  it('should give its fieldset through the ref', () => {
    const ref = createRef<HTMLFieldSetElement>();
    const { query } = renderRating({ ref });
    expect(ref.current).toBe(query('fieldset'));
  });

  it('should use the texts of the current language', () => {
    const props: OhmyuiRatingProps = { label: '', allowHalf: true, max: 2 };
    const { query, names, update } = renderRating(props, 'it');
    expect(query('fieldset').getAttribute('aria-label')).toBe('Valutazione');
    expect(names()).toEqual([
      '0,5 stelle',
      '1 stella',
      '1,5 stelle',
      '2 stelle',
    ]);
    update({ ...props, readonly: true, value: 1.5 });
    expect(query('[role="img"]').getAttribute('aria-label')).toBe(
      'Valutazione: 1,5 su 2',
    );
  });
});
