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
 * @file initials.ts
 * @description Initials of a name, for the avatars without an image.
 */

/**
 * First letters of the first and last word of a name, uppercase, or an empty
 * text without a name.
 *
 * @param name Name of a person or an entity.
 */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const last = words.length > 1 ? words[words.length - 1] : '';
  // Spread the words: a character such as an emoji takes two code units.
  return ([...words[0]][0] + ([...last][0] ?? '')).toUpperCase();
}
