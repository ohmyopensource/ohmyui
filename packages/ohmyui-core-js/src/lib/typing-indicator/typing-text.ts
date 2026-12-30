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
 * @file typing-text.ts
 * @description Text that says who is writing a message: one or two names, the
 * number of people, or "Someone is typing".
 */

import type { OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';

/**
 * Text that says who is writing.
 *
 * @param names Names of the people who are writing; the empty ones are skipped.
 * @param texts Texts of the current language.
 */
export function typingText(
  names: readonly string[],
  texts: OhmyuiMessages['typingIndicator'],
): string {
  const known = names.map((name) => name.trim()).filter(Boolean);
  const [first, second] = known;
  if (known.length === 0) return texts.someone;
  if (known.length === 1) return interpolate(texts.one, { name: first });
  if (known.length === 2) return interpolate(texts.two, { first, second });
  return interpolate(texts.many, { count: known.length });
}
