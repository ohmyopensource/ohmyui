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
 * @file texts.ts
 * @description Helpers for the texts of the components, shared by the i18n
 * of every JavaScript library: the replaced texts that an application sets,
 * their merge with the texts of a language, and the placeholders filled with
 * their values.
 */

import type { OhmyuiMessages } from './messages.js';

/** Texts that replace part of the texts of a language. */
export type OhmyuiMessagesOverride = {
  [Group in keyof OhmyuiMessages]?: Partial<OhmyuiMessages[Group]>;
};

/**
 * Texts of a language with the replaced texts applied, group by group. The
 * texts that are not replaced keep their default value.
 *
 * @param messages Default texts of the language.
 * @param override Replaced texts, or undefined to keep the default texts.
 */
export function mergeMessages(
  messages: OhmyuiMessages,
  override: OhmyuiMessagesOverride | undefined,
): OhmyuiMessages {
  if (!override) return messages;
  const merged: Record<string, object> = { ...messages };
  for (const [group, texts] of Object.entries(override)) {
    merged[group] = { ...merged[group], ...texts };
  }
  return merged as unknown as OhmyuiMessages;
}

/**
 * Text with each `{name}` placeholder replaced by the value of the same name.
 * Placeholders without a value stay as they are.
 *
 * @param text Text with placeholders.
 * @param values Values of the placeholders.
 */
export function interpolate(
  text: string,
  values: Record<string, string | number>,
): string {
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}
