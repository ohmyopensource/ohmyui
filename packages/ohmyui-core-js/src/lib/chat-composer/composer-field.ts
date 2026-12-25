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
 * @file composer-field.ts
 * @description Field where a message is written: fitField, which grows a
 * textarea with its text up to a number of lines, and followWidth, which tells
 * when a new width can change the lines.
 */

/** Pixels of a length of a computed style; 0 when it is not a number. */
function pixels(length: string): number {
  return parseFloat(length) || 0;
}

/**
 * Makes a textarea as high as its text, up to a number of lines; then the text
 * scrolls. Without a layout, as in a hidden field, the field keeps its rows.
 *
 * @param field The textarea.
 * @param maxRows Lines after which the text scrolls.
 */
export function fitField(field: HTMLTextAreaElement, maxRows: number): void {
  const style = getComputedStyle(field);
  const line = pixels(style.lineHeight);
  const border = pixels(style.borderTopWidth) + pixels(style.borderBottomWidth);
  const padding = pixels(style.paddingTop) + pixels(style.paddingBottom);
  field.style.height = 'auto';
  if (!line || !field.scrollHeight) {
    field.style.height = '';
    return;
  }
  const content = field.scrollHeight + border;
  const max = line * Math.max(maxRows, 1) + padding + border;
  field.style.height = `${Math.min(content, max)}px`;
  field.style.overflowY = content > max ? 'auto' : 'hidden';
}

/**
 * Calls a function when the width of an element changes, but not when only its
 * height does.
 *
 * @param element The element.
 * @param onChange The function.
 * @returns A function that ends the calls.
 */
export function followWidth(
  element: HTMLElement,
  onChange: () => void,
): () => void {
  if (typeof ResizeObserver === 'undefined') return () => undefined;
  let width = element.clientWidth;
  const observer = new ResizeObserver(() => {
    if (element.clientWidth === width) return;
    width = element.clientWidth;
    onChange();
  });
  observer.observe(element);
  return () => observer.disconnect();
}
