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
 * @file focus.ts
 * @description Focus of the overlays that cover the page, as Modal: the
 * elements that take the focus, the first one to focus when an overlay opens,
 * and Tab and Shift+Tab kept inside it.
 */

/** Elements that take the focus with the Tab key. */
const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Elements of an overlay that take the focus with the Tab key, in order.
 *
 * @param container Element of the overlay.
 */
export function focusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
}

/**
 * Moves the focus into an overlay that opens: to its `autofocus` element, or
 * to the first focusable one, or to the overlay itself, which needs a
 * `tabindex`.
 *
 * @param container Element of the overlay.
 */
export function focusFirstElement(container: HTMLElement): void {
  const target =
    container.querySelector<HTMLElement>('[autofocus]') ??
    focusableElements(container)[0] ??
    container;
  target.focus();
}

/**
 * Keeps the focus inside an overlay when Tab or Shift+Tab would leave it:
 * from the last element to the first one, and back.
 *
 * @param event Key event of Tab, with or without Shift.
 * @param container Element of the overlay.
 */
export function keepTabInside(
  event: Pick<KeyboardEvent, 'shiftKey' | 'preventDefault'>,
  container: HTMLElement,
): void {
  const items = focusableElements(container);
  const current = container.ownerDocument.activeElement;
  if (items.length === 0) {
    event.preventDefault();
    container.focus();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && (current === first || current === container)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  }
}
