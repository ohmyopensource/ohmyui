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
 * @file rating.tsx
 * @description Rating (`ohmyui-rating`): a rating with stars, or another icon,
 * chosen with the pointer or the keyboard, with half values, a text for each
 * value, a label and messages; or shown read-only with any fraction, such as
 * an average. Eight colors and five sizes, controlled or keeping its own
 * value. It renders the same HTML as RatingComponent of the Angular library.
 */

'use client';

import {
  Fragment,
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Star } from 'lucide-react';
import {
  ratingIcons,
  ratingImageName,
  ratingLabel,
  ratingNumber,
  ratingValueName,
} from '@ohmyopensource/ohmyui-core-js';
import { keepChecked, useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Color of the filled icons. */
export type OhmyuiRatingVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the icons. */
export type OhmyuiRatingSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of a rating, set by its messages. */
export type OhmyuiRatingStatus = 'default' | 'success' | 'error';

/** Props of Rating. */
export interface OhmyuiRatingProps {
  /**
   * The rating, or `null` without a rating, set by the application together
   * with `onValueChange`. Leave it out to let the rating keep its value.
   */
  value?: number | null;
  /**
   * Rating at the start when `value` is left out. The reset of the form brings
   * the rating back to it.
   */
  defaultValue?: number | null;
  /** Number of icons, which is the highest rating. */
  max?: number;
  /** Whether the first half of each icon is a value, as 3.5. */
  allowHalf?: boolean;
  /** Icon of the rating, such as `<Heart />`; a star when left out. */
  icon?: ReactNode;
  /**
   * Texts of the values, from the first icon to the last ("Poor" to
   * "Excellent"), shown next to the icons and read by screen readers with the
   * value. A half value takes the text of its icon.
   */
  labels?: string[];
  /** Whether the value is shown as a number next to the icons. */
  showValue?: boolean;
  /** Whether a click on the chosen value, or Space, clears the rating. */
  clearable?: boolean;
  /** Whether the rating is only shown, as an image, and cannot change. */
  readonly?: boolean;
  /** Label above the icons. */
  label?: string;
  /** Accessible name of the rating when it has no label. */
  ariaLabel?: string;
  /** Help text below the icons. */
  hint?: string;
  /** Error message below the icons; it sets the error state. */
  errorMessage?: string;
  /** Success message below the icons; it sets the success state. */
  successMessage?: string;
  /** Color of the filled icons. */
  variant?: OhmyuiRatingVariant;
  /** Size of the icons. */
  size?: OhmyuiRatingSize;
  /** Whether a rating is required; it adds a mark to the label. */
  required?: boolean;
  /** Whether the rating cannot change. */
  disabled?: boolean;
  /**
   * `name` of the native inputs, the key of the rating in the form data. A
   * unique name when empty.
   */
  name?: string;
  /** Called with the rating when the user changes it; `null` when cleared. */
  onValueChange?: (value: number | null) => void;
  /** Native fieldset; a read-only rating has none. */
  ref?: Ref<HTMLFieldSetElement>;
}

/** Texts of a rating without any, the same array at every render. */
const NO_LABELS: string[] = [];

/**
 * Rating with stars, or another icon set with `icon`. Each value is a native
 * radio button, hidden behind its icon, so the arrow keys, screen readers and
 * form submission work as in a radio group; with `allowHalf` the first half of
 * each icon is a value too. The icons fill under the pointer before the click,
 * and with `clearable` a click on the chosen value, or Space, clears it. With
 * `readonly` the rating is an image with any fraction of an icon, for an
 * average.
 */
export function OhmyuiRating({
  value,
  defaultValue = null,
  max = 5,
  allowHalf = false,
  icon,
  labels = NO_LABELS,
  showValue = false,
  clearable = true,
  readonly = false,
  label = '',
  ariaLabel = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'warning',
  size = 'md',
  required = false,
  disabled = false,
  name = '',
  onValueChange,
  ref,
}: OhmyuiRatingProps) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.rating;
  const ratingId = `ohmyui-rating-${useId()}`;
  const labelId = `${ratingId}-label`;
  const hintId = `${ratingId}-hint`;
  const group = useRef<HTMLFieldSetElement>(null);
  const groupRef = useMemo(() => mergeRefs(group, ref), [ref]);

  const [current, setOwnValue] = useFieldValue(value, defaultValue);
  useFormReset(group, () => setOwnValue(defaultValue));
  useLayoutEffect(() => {
    group.current
      ?.querySelectorAll('input')
      .forEach((input) => keepChecked(input, Number(input.value) === current));
  });

  /** Value under the pointer, shown in place of the rating. */
  const [hovered, setHovered] = useState<number | null>(null);
  /** Value whose radio button has the keyboard focus. */
  const [focused, setFocused] = useState<number | null>(null);

  const count = Math.max(1, Math.floor(max) || 1);
  const shown = hovered ?? current;
  const icons = ratingIcons(shown, count, allowHalf);
  const glyph = icon || <Star />;

  /** Sets the rating and passes it to the application. */
  function change(next: number | null): void {
    if (next === current) return;
    setOwnValue(next);
    onValueChange?.(next);
  }

  /**
   * Clears the rating when the user clicks the chosen value. A click on
   * another value changes the rating in `onChange`.
   */
  function handleClick(option: number): void {
    if (clearable && option === current) change(null);
  }

  /**
   * Clears the rating when the user presses Space on the chosen value:
   * browsers fire no click for Space on a checked radio button.
   */
  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    option: number,
  ): void {
    if (event.key !== ' ' || !clearable || option !== current) return;
    event.preventDefault();
    change(null);
  }

  /** Marks the icon of a value focused with the keyboard. */
  function handleFocus(
    event: FocusEvent<HTMLInputElement>,
    option: number,
  ): void {
    setFocused(event.target.matches(':focus-visible') ? option : null);
  }

  /** Accessible name of a value: "3 stars", with its text when it has one. */
  const optionName = (option: number) =>
    [
      ratingValueName(option, count, !icon, texts, locale),
      ratingLabel(option, labels),
    ]
      .filter(Boolean)
      .join(', ');

  let status: OhmyuiRatingStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const classes = classNames({
    'ohmyui-rating': true,
    [`ohmyui-rating--${variant}`]: true,
    [`ohmyui-rating--${size}`]: true,
    'ohmyui-rating--readonly': readonly,
    'ohmyui-rating--invalid': status === 'error',
    'ohmyui-rating--valid': status === 'success',
    'ohmyui-rating--disabled': disabled,
  });
  const fillStyle = (fill: number) =>
    ({ '--ohmyui-rating-fill': `${fill}%` }) as CSSProperties;

  /** Empty icon and, over it, the filled one. */
  const glyphs = (
    <>
      <span className="ohmyui-rating__icon" aria-hidden="true">
        {glyph}
      </span>
      <span
        className="ohmyui-rating__icon ohmyui-rating__icon--filled"
        aria-hidden="true"
      >
        {glyph}
      </span>
    </>
  );

  const numberText =
    showValue && shown !== null ? ratingNumber(shown, locale) : '';
  const labelText = ratingLabel(shown, labels);
  const valueTexts = (
    <span
      className="ohmyui-rating__text"
      aria-hidden="true"
      hidden={!numberText && !labelText}
    >
      <span className="ohmyui-rating__number" hidden={!numberText}>
        {numberText}
      </span>
      <span className="ohmyui-rating__caption" hidden={!labelText}>
        {labelText}
      </span>
    </span>
  );

  if (readonly) {
    const imageName = ratingImageName(current, count, texts, locale);
    return createElement(
      'ohmyui-rating',
      null,
      <div className={classes}>
        {label ? (
          <span className="ohmyui-rating__label" id={labelId}>
            {label}
          </span>
        ) : null}
        <div className="ohmyui-rating__body">
          <span
            className="ohmyui-rating__items"
            role="img"
            aria-label={
              !label && ariaLabel ? `${ariaLabel}, ${imageName}` : imageName
            }
            aria-describedby={hint ? hintId : undefined}
          >
            {icons.map(({ index, fill }) => (
              <span
                key={index}
                className="ohmyui-rating__item"
                style={fillStyle(fill)}
              >
                {glyphs}
              </span>
            ))}
          </span>
          {valueTexts}
        </div>
        <span className="ohmyui-rating__hint" id={hintId} hidden={!hint}>
          {hint}
        </span>
      </div>,
    );
  }

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-rating__hint ohmyui-rating__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-rating__hint ohmyui-rating__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-rating__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  /** Radio button of a value, and the area of the icon that chooses it. */
  const renderOption = (option: number) => {
    const optionId = `${ratingId}-${option * 2}`;
    const half = !Number.isInteger(option);
    return (
      <Fragment key={option}>
        <input
          className="ohmyui-rating__input"
          type="radio"
          id={optionId}
          name={name || ratingId}
          value={option}
          checked={option === current}
          required={required}
          onChange={() => change(option)}
          onClick={() => handleClick(option)}
          onKeyDown={(event) => handleKeyDown(event, option)}
          onFocus={(event) => handleFocus(event, option)}
          onBlur={() => setFocused(null)}
        />
        <label
          className={classNames({
            'ohmyui-rating__hit': true,
            'ohmyui-rating__hit--start': half,
            'ohmyui-rating__hit--end': allowHalf && !half,
          })}
          htmlFor={optionId}
          onPointerEnter={() => {
            if (!disabled) setHovered(option);
          }}
        >
          <span className="ohmyui-rating__hidden">{optionName(option)}</span>
        </label>
      </Fragment>
    );
  };

  return createElement(
    'ohmyui-rating',
    null,
    <fieldset
      ref={groupRef}
      className={classes}
      role="radiogroup"
      disabled={disabled}
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : ariaLabel || texts.label}
      aria-required={required || undefined}
      aria-invalid={status === 'error' ? 'true' : undefined}
      aria-describedby={message ? hintId : undefined}
    >
      {label ? (
        <legend
          className={classNames({
            'ohmyui-rating__label': true,
            'ohmyui-rating__label--required': required,
          })}
          id={labelId}
        >
          {label}
        </legend>
      ) : null}
      <div className="ohmyui-rating__body">
        <span
          className="ohmyui-rating__items"
          onPointerLeave={() => setHovered(null)}
        >
          {icons.map(({ index, fill, values }) => (
            <span
              key={index}
              className={classNames({
                'ohmyui-rating__item': true,
                'ohmyui-rating__item--hovered':
                  hovered !== null && Math.ceil(hovered) === index + 1,
                'ohmyui-rating__item--focused':
                  focused !== null && Math.ceil(focused) === index + 1,
              })}
              style={fillStyle(fill)}
            >
              {glyphs}
              {values.map((option) => renderOption(option))}
            </span>
          ))}
        </span>
        {valueTexts}
      </div>
      {message}
    </fieldset>,
  );
}
