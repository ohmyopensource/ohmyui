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
 * @file anchor.ts
 * @description Element that Tooltip and Popover open next to, the first one
 * inside them: anchorControl, its control for screen readers, such as the
 * native button of Button, and anchorBox, its place on the page.
 */

/** Controls, also when they are disabled. */
const CONTROL = 'a[href], button, input, select, textarea, [tabindex]';

/**
 * Control of the first element of a container: the element itself, the first
 * control inside it, or the element when it has none.
 *
 * @param container Element of Tooltip or Popover.
 */
export function anchorControl(container: Element | null): Element | null {
  const first = container?.firstElementChild ?? null;
  if (!first || first.matches(CONTROL)) return first;
  return first.querySelector(CONTROL) ?? first;
}

/**
 * Box of the first element of a container. The element of some components,
 * such as `ohmyui-button`, has `display: contents` and no box: the box is then
 * the one of its control.
 *
 * @param container Element of Tooltip or Popover.
 */
export function anchorBox(container: Element | null): DOMRect | null {
  const box = container?.firstElementChild?.getBoundingClientRect();
  if (box && (box.width > 0 || box.height > 0)) return box;
  return anchorControl(container)?.getBoundingClientRect() ?? null;
}
