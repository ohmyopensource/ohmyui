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
 * @file clipboard.ts
 * @description Copies a text or an image to the clipboard of the browser. The
 * functions fail where the clipboard is not available, as in a page without
 * HTTPS, or when the browser refuses the copy.
 */

/** Window with the clipboard, as the `defaultView` of a document. */
export type ClipboardView = (Window & typeof globalThis) | null | undefined;

/**
 * Copies a text.
 *
 * @param text The text.
 * @param view Window of the page.
 */
export async function copyText(
  text: string,
  view: ClipboardView,
): Promise<void> {
  const clipboard = view?.navigator.clipboard;
  if (!clipboard) throw new Error('Clipboard not available');
  await clipboard.writeText(text);
}

/**
 * Copies a PNG image. Call it during a click: the image is still being made
 * when it goes to the clipboard, because Safari does not wait for it.
 *
 * @param makeImage Function that makes the image, called only when the
 * clipboard is available.
 * @param view Window of the page.
 */
export async function copyImage(
  makeImage: () => Promise<Blob>,
  view: ClipboardView,
): Promise<void> {
  const clipboard = view?.navigator.clipboard;
  const Item = view?.ClipboardItem;
  if (!clipboard || !Item) throw new Error('Clipboard not available');
  await clipboard.write([new Item({ 'image/png': makeImage() })]);
}
