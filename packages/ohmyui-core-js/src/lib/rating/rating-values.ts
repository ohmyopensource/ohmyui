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
 * @file rating-values.ts
 * @description Values of a rating: the icons with their fill and the values
 * they hold, the number and the text of a value, and the names that screen
 * readers read.
 */

import type { OhmyuiLocale, OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';

/** An icon of a rating. */
export interface RatingIcon {
  /** Position of the icon, from 0. */
  index: number;
  /** Share of the icon that is filled, from 0 to 100. */
  fill: number;
  /** Values of the icon: the half and the whole, or only the whole. */
  values: number[];
}

/**
 * Icons of a rating, with their fill and their values.
 *
 * @param shown Value shown by the icons, or null for none.
 * @param max Number of icons.
 * @param allowHalf Whether the first half of each icon is a value.
 */
export function ratingIcons(
  shown: number | null,
  max: number,
  allowHalf: boolean,
): RatingIcon[] {
  return Array.from({ length: max }, (_, index) => ({
    index,
    fill:
      Math.round(Math.min(1, Math.max(0, (shown ?? 0) - index)) * 1000) / 10,
    values: allowHalf ? [index + 0.5, index + 1] : [index + 1],
  }));
}

/**
 * Text of a value in a list with one text for each icon: a half value takes
 * the text of its icon. Empty without a value or a text.
 *
 * @param value The value, or null.
 * @param labels Texts of the icons, from the first to the last.
 */
export function ratingLabel(
  value: number | null,
  labels: readonly string[],
): string {
  return value === null || value <= 0
    ? ''
    : (labels[Math.ceil(value) - 1] ?? '');
}

/**
 * Number of a value in a language, with at most one decimal.
 *
 * @param value The value.
 * @param locale Language of the number.
 */
export function ratingNumber(value: number, locale: OhmyuiLocale): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
    value,
  );
}

/**
 * Name of a value for screen readers: "3 stars", or "3 out of 5" when the
 * icon is not a star.
 *
 * @param value The value.
 * @param max Number of icons.
 * @param star Whether the icon is a star.
 * @param texts Texts in the current language.
 * @param locale Language of the numbers.
 */
export function ratingValueName(
  value: number,
  max: number,
  star: boolean,
  texts: OhmyuiMessages['rating'],
  locale: OhmyuiLocale,
): string {
  const number = ratingNumber(value, locale);
  if (!star) {
    return interpolate(texts.outOf, {
      value: number,
      max: ratingNumber(max, locale),
    });
  }
  return interpolate(value === 1 ? texts.star : texts.stars, { value: number });
}

/**
 * Name of a rating that is only shown: "Rated 4.5 out of 5", or "Not rated".
 *
 * @param value The rating, or null.
 * @param max Number of icons.
 * @param texts Texts in the current language.
 * @param locale Language of the numbers.
 */
export function ratingImageName(
  value: number | null,
  max: number,
  texts: OhmyuiMessages['rating'],
  locale: OhmyuiLocale,
): string {
  if (value === null) return texts.notRated;
  return interpolate(texts.rated, {
    value: ratingNumber(Math.min(value, max), locale),
    max: ratingNumber(max, locale),
  });
}
