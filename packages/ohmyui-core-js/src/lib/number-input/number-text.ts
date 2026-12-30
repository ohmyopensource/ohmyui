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
 * @file number-text.ts
 * @description Numbers of a number field: the reading of a typed text, the
 * text of a value in the current language, the limits, the steps and the
 * keyboard of touch devices.
 */

import type { OhmyuiLocale } from '../i18n/messages.js';

/** Limits of a number field; null for none. */
export interface NumberLimits {
  /** Lowest value. */
  min: number | null;
  /** Highest value. */
  max: number | null;
  /** Number of decimals of the value. */
  precision: number | null;
}

/**
 * Number of decimals of a number.
 *
 * @param value The number.
 */
export function decimalsOf(value: number): number {
  return (String(value).split('.')[1] ?? '').length;
}

/**
 * Number in a typed text, null for an empty text, or undefined for text that
 * is not a number. The last `.` or `,` is the decimal separator.
 *
 * @param text Typed text.
 */
export function parseNumberText(text: string): number | null | undefined {
  const compact = text.trim().replace(/\s+/g, '');
  if (!compact) return null;
  const last = Math.max(compact.lastIndexOf('.'), compact.lastIndexOf(','));
  const normalized =
    last < 0
      ? compact
      : `${compact.slice(0, last).replace(/[.,]/g, '')}.${compact.slice(
          last + 1,
        )}`;
  if (!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return undefined;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : undefined;
}

/**
 * Text of a value in a language, empty for null. Without a precision it has
 * the decimals of the value, and at least those of the step.
 *
 * @param value The value.
 * @param step Amount of one step.
 * @param precision Number of decimals, or null.
 * @param locale Language of the text.
 */
export function formatNumberText(
  value: number | null,
  step: number,
  precision: number | null,
  locale: OhmyuiLocale,
): string {
  if (value === null) return '';
  const decimals = precision ?? Math.max(decimalsOf(value), decimalsOf(step));
  const text = value.toFixed(decimals);
  return locale === 'it' ? text.replace('.', ',') : text;
}

/**
 * Value rounded to the precision and moved to the nearest limit when it is
 * outside of them.
 *
 * @param value The value.
 * @param limits Limits of the field.
 */
export function limitNumber(value: number, limits: NumberLimits): number {
  const { min, max, precision } = limits;
  let limited = precision === null ? value : Number(value.toFixed(precision));
  if (min !== null) limited = Math.max(limited, min);
  if (max !== null) limited = Math.min(limited, max);
  return limited;
}

/**
 * Value after a number of steps, without the errors of binary decimals. An
 * empty field starts from 0.
 *
 * @param value The value, or null for an empty field.
 * @param steps Number of steps, negative to go down.
 * @param step Amount of one step.
 */
export function addNumberSteps(
  value: number | null,
  steps: number,
  step: number,
): number {
  if (value === null) return 0;
  const decimals = Math.max(decimalsOf(value), decimalsOf(step));
  return Number((value + steps * step).toFixed(decimals));
}

/**
 * Keyboard for a number field on touch devices: only digits when the value
 * can have neither decimals nor a minus sign.
 *
 * @param min Lowest value, or null for none.
 * @param step Amount of one step.
 * @param precision Number of decimals, or null.
 */
export function numberInputMode(
  min: number | null,
  step: number,
  precision: number | null,
): 'numeric' | 'decimal' {
  const integer = (precision ?? decimalsOf(step)) === 0;
  return integer && min !== null && min >= 0 ? 'numeric' : 'decimal';
}
