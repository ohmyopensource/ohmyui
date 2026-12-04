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
 * @file files.ts
 * @description Helpers of FileUpload for the chosen files: the size of a
 * file in the current language and the check of a file against an `accept`
 * list. They are not part of the public API.
 */

import type { OhmyuiLocale } from '../i18n/messages';

/** Symbols of the units of the file sizes, by powers of 1000 (SI). */
const SIZE_UNITS = ['B', 'kB', 'MB', 'GB'];

/**
 * Formats a size in bytes in a language, as "1.5 MB" or "1,5 MB". The
 * numbers follow the language; the unit symbols are the same in every
 * language.
 *
 * @param bytes The size.
 * @param locale The language.
 */
export function formatFileSize(bytes: number, locale: OhmyuiLocale): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1000 && unit < SIZE_UNITS.length - 1) {
    value /= 1000;
    unit++;
  }
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
  return `${number} ${SIZE_UNITS[unit]}`;
}

/**
 * Whether a file matches an `accept` list, as the file picker reads it:
 * extensions (`.pdf`), MIME types (`image/png`) and groups (`image/*`),
 * separated by commas. An empty list accepts every file.
 *
 * @param file The file.
 * @param accept The list.
 */
export function acceptsFile(file: File, accept: string): boolean {
  const tokens = accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}
