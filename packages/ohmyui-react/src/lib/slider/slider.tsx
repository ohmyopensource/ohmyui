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
 * @file slider.tsx
 * @description Slider (`ohmyui-slider`): a slider built on native range
 * inputs, with one thumb for a number or two for a range, marks, the text of
 * the current value, a hint and validation messages, in eight colors and four
 * sizes, controlled or keeping its own value. It renders the same HTML as
 * SliderComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  moveSliderThumb,
  nearestSliderThumb,
  sliderPercent,
  sliderThumbs,
  sliderValue,
  topSliderThumb,
  type SliderValue,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

export type { SliderValue as OhmyuiSliderValue } from '@ohmyopensource/ohmyui-core-js';

/** Color of the filled part of the track and of the thumbs. */
export type OhmyuiSliderVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the track and of the thumbs. */
export type OhmyuiSliderSize = 'xs' | 'sm' | 'md' | 'lg';
/** Validation state of a slider, set by its messages. */
export type OhmyuiSliderStatus = 'default' | 'success' | 'error';

/** Mark on the track, with an optional text below it. */
export interface OhmyuiSliderMark {
  /** Value where the mark sits. */
  value: number;
  /** Text below the mark. */
  label?: string;
}

/** Props of every slider. */
interface SliderBaseProps {
  /** Name of the value, above the track. */
  label?: string;
  /** Accessible name of the slider when it has no label. */
  ariaLabel?: string;
  /** Help text below the slider. */
  hint?: string;
  /** Error message below the slider; it sets the error state. */
  errorMessage?: string;
  /** Success message below the slider; it sets the success state. */
  successMessage?: string;
  /** Color of the filled part of the track and of the thumbs. */
  variant?: OhmyuiSliderVariant;
  /** Size of the track and of the thumbs. */
  size?: OhmyuiSliderSize;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Distance between two values the slider can take. */
  step?: number;
  /** Marks on the track, with an optional text below each one. */
  marks?: OhmyuiSliderMark[];
  /** Whether the current value appears above the track, next to the label. */
  showValue?: boolean;
  /**
   * Text of a value, such as `(value) => value + ' €'`. It is shown with
   * `showValue` and read by screen readers.
   */
  formatValue?: (value: number) => string;
  /** Whether the slider is disabled. */
  disabled?: boolean;
  /**
   * `name` of the native input; with `range`, the inputs are named
   * `<name>-start` and `<name>-end`.
   */
  name?: string;
  /** Native input, the one of the start with `range`. */
  ref?: Ref<HTMLInputElement>;
}

/** Value and callbacks of a slider with one thumb. */
interface SliderSingleProps {
  /** Whether the slider has two thumbs, for the start and the end of a range. */
  range?: false;
  /**
   * Current value, set by the application together with `onValueChange`. A
   * value outside the limits or between two steps moves to the nearest allowed
   * one. Leave it out to let the slider keep its value.
   */
  value?: number;
  /**
   * Starting value when `value` is left out, 0 by default. The reset of the
   * form brings the slider back to it.
   */
  defaultValue?: number;
  /** Called with the value while the user moves the thumb. */
  onValueChange?: (value: number) => void;
  /**
   * Called with the value when the user releases the thumb or changes the
   * value with a key.
   */
  onCommitted?: (value: number) => void;
}

/** Value and callbacks of a slider with `range`. */
interface SliderRangeProps {
  /** Whether the slider has two thumbs, for the start and the end of a range. */
  range: true;
  /**
   * Current `[start, end]`, set by the application together with
   * `onValueChange`. Values outside the limits or between two steps move to
   * the nearest allowed ones. Leave it out to let the slider keep its values.
   */
  value?: [number, number];
  /**
   * Starting `[start, end]` when `value` is left out, the whole track by
   * default. The reset of the form brings the slider back to it.
   */
  defaultValue?: [number, number];
  /** Called with `[start, end]` while the user moves a thumb. */
  onValueChange?: (value: [number, number]) => void;
  /**
   * Called with `[start, end]` when the user releases a thumb or changes the
   * value with a key.
   */
  onCommitted?: (value: [number, number]) => void;
}

/** Props of Slider. With `range` the value is `[start, end]`. */
export type OhmyuiSliderProps = SliderBaseProps &
  (SliderSingleProps | SliderRangeProps);

/** Drag of a thumb that started on the track. */
interface SliderDrag {
  /** Index of the thumb. */
  index: number;
  /** Values of the thumbs where the drag has moved them. */
  thumbs: number[];
}

/**
 * Slider built on native `<input type="range">` elements, so the keyboard
 * (arrows, Page Up, Page Down, Home, End), screen readers and form submission
 * work natively. With `range` it has two thumbs for a start and an end.
 */
export function OhmyuiSlider(props: OhmyuiSliderProps) {
  const {
    label = '',
    ariaLabel = '',
    hint = '',
    errorMessage = '',
    successMessage = '',
    variant = 'primary',
    size = 'md',
    min = 0,
    max = 100,
    step = 1,
    range = false,
    marks = [],
    showValue = false,
    formatValue,
    disabled = false,
    name = '',
    ref,
  } = props;
  const texts = useOhmyuiI18n().messages.slider;
  const id = `ohmyui-slider-${useId()}`;
  const control = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);

  const limits = { min, max, step };
  const initial: SliderValue = props.defaultValue ?? (range ? [min, max] : 0);
  const [current, setOwnValue] = useFieldValue<SliderValue>(
    props.value,
    initial,
  );
  useFormReset(input, () => setOwnValue(initial));
  const thumbs = sliderThumbs(current, range, limits);

  const drag = useRef<SliderDrag>(null);
  const [lastThumb, setLastThumb] = useState(1);
  const topThumb = range ? topSliderThumb(thumbs, lastThumb, limits) : -1;

  /** Calls a callback with the values of the thumbs. */
  function notify(
    callback: 'onValueChange' | 'onCommitted',
    values: readonly number[],
  ): void {
    if (props.range) props[callback]?.([values[0], values[1]]);
    else props[callback]?.(values[0]);
  }

  /**
   * Moves a thumb, kept on a step, inside the limits and on its side of the
   * other one, and passes the new value to the application when it changes.
   */
  function moveThumb(from: number[], index: number, value: number): number[] {
    const next = moveSliderThumb(from, index, value, limits);
    if (next[index] === from[index]) return from;
    setOwnValue(sliderValue(next));
    notify('onValueChange', next);
    return next;
  }

  // React has no event for the native `change`, which the browser fires when
  // the user releases a thumb: its `onChange` runs at every move.
  const commit = useLatest(() => notify('onCommitted', thumbs));
  useEffect(() => {
    const element = control.current;
    if (!element) return undefined;
    const handleChange = () => commit.current();
    element.addEventListener('change', handleChange);
    return () => element.removeEventListener('change', handleChange);
  }, [commit]);

  /** Moves a thumb while the user drags it or presses a key. */
  function handleInput(
    index: number,
    event: ChangeEvent<HTMLInputElement>,
  ): void {
    moveThumb(thumbs, index, Number(event.target.value));
  }

  /** Value under a horizontal position of the pointer. */
  function valueAt(clientX: number): number {
    const box = rail.current?.getBoundingClientRect();
    if (!box || box.width === 0) return min;
    const ratio = Math.min(Math.max((clientX - box.left) / box.width, 0), 1);
    return min + ratio * (max - min);
  }

  /**
   * Moves the nearest thumb of a range to a pointer pressed on the track, and
   * lets the user drag it from there.
   */
  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (
      !range ||
      disabled ||
      event.button !== 0 ||
      event.target instanceof HTMLInputElement
    ) {
      return;
    }
    event.preventDefault();
    const value = valueAt(event.clientX);
    const index = nearestSliderThumb(thumbs, value);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setLastThumb(index);
    drag.current = { index, thumbs: moveThumb(thumbs, index, value) };
    event.currentTarget
      .querySelectorAll('input')
      [index]?.focus({ preventScroll: true });
  }

  /** Moves the dragged thumb of a range. */
  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (!drag.current) return;
    const { index, thumbs: moved } = drag.current;
    drag.current.thumbs = moveThumb(moved, index, valueAt(event.clientX));
  }

  /** Ends the drag of a thumb of a range. */
  function handlePointerUp(): void {
    if (!drag.current) return;
    const { thumbs: moved } = drag.current;
    drag.current = null;
    notify('onCommitted', moved);
  }

  /** Text of a value. */
  const textOf = (value: number) => formatValue?.(value) ?? String(value);

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  let status: OhmyuiSliderStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const describedById =
    hint || errorMessage || successMessage ? `${id}-hint` : undefined;

  /** Id, name and accessible name of the native input of each thumb. */
  const parts = range
    ? [
        { suffix: '-start', text: texts.start },
        { suffix: '-end', text: texts.end },
      ].map(({ suffix, text }) => ({
        id: `${id}${suffix}`,
        name: name ? `${name}${suffix}` : undefined,
        label: [label || ariaLabel, text].filter(Boolean).join(', '),
      }))
    : [
        {
          id,
          name: name || undefined,
          label: label ? undefined : ariaLabel || undefined,
        },
      ];
  // The label of a range names both thumbs through their `aria-label`.
  const labelFor = range ? undefined : id;

  const [start, end] = range ? thumbs : [min, thumbs[0]];
  const markPositions = marks
    .filter((mark) => mark.value >= min && mark.value <= max)
    .map((mark) => ({
      ...mark,
      left: `${sliderPercent(mark.value, limits)}%`,
      active: mark.value >= start && mark.value <= end,
    }));

  const classes = classNames({
    'ohmyui-slider': true,
    [`ohmyui-slider--${variant}`]: true,
    [`ohmyui-slider--${size}`]: true,
    'ohmyui-slider--range': range,
    'ohmyui-slider--invalid': status === 'error',
    'ohmyui-slider--valid': status === 'success',
    'ohmyui-slider--disabled': disabled,
  });
  const fill = {
    '--ohmyui-slider-start': `${range ? sliderPercent(start, limits) : 0}%`,
    '--ohmyui-slider-end': `${sliderPercent(end, limits)}%`,
  } as CSSProperties;

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        id={`${id}-hint`}
        className="ohmyui-slider__hint ohmyui-slider__hint--error"
        role="alert"
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        id={`${id}-hint`}
        className="ohmyui-slider__hint ohmyui-slider__hint--success"
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span id={`${id}-hint`} className="ohmyui-slider__hint">
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-slider',
    null,
    <div className={classes}>
      {label || showValue ? (
        <div className="ohmyui-slider__header">
          {label ? (
            <label className="ohmyui-slider__label" htmlFor={labelFor}>
              {label}
            </label>
          ) : null}
          <span className="ohmyui-slider__value" aria-hidden="true">
            {showValue ? thumbs.map(textOf).join(' – ') : ''}
          </span>
        </div>
      ) : null}
      <div className="ohmyui-slider__body">
        <div
          ref={control}
          className="ohmyui-slider__control"
          style={fill}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div ref={rail} className="ohmyui-slider__rail" aria-hidden="true">
            <span className="ohmyui-slider__track" />
            <span className="ohmyui-slider__fill" />
            {markPositions.map((mark) => (
              <span
                key={mark.value}
                className={classNames({
                  'ohmyui-slider__tick': true,
                  'ohmyui-slider__tick--active': mark.active,
                })}
                style={{ left: mark.left }}
              />
            ))}
          </div>
          {parts.map((part, index) => (
            <input
              key={part.id}
              ref={index === 0 ? inputRef : undefined}
              className={classNames({
                'ohmyui-slider__input': true,
                'ohmyui-slider__input--top': index === topThumb,
              })}
              type="range"
              id={part.id}
              name={part.name}
              min={min}
              max={max}
              step={step}
              value={thumbs[index]}
              disabled={disabled}
              aria-label={part.label}
              aria-valuetext={formatValue?.(thumbs[index])}
              aria-invalid={status === 'error' ? 'true' : undefined}
              aria-describedby={describedById}
              onChange={(event) => handleInput(index, event)}
              onFocus={() => setLastThumb(index)}
            />
          ))}
        </div>
        {markPositions.length > 0 ? (
          <div className="ohmyui-slider__marks" aria-hidden="true">
            {markPositions.map((mark) => (
              <span
                key={mark.value}
                className={classNames({
                  'ohmyui-slider__mark': true,
                  'ohmyui-slider__mark--active': mark.active,
                })}
                style={{ left: mark.left }}
              >
                {mark.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {message}
    </div>,
  );
}
