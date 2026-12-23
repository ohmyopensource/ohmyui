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
 * @file button-keys.ts
 * @description Keys of an element that acts as a button without being a
 * native one, such as a clickable card: Enter activates it when pressed and
 * Space when released, as in a native button.
 */

import type { KeyboardEvent } from 'react';

/**
 * Handler of `onKeyDown`: activates the element with Enter, and stops Space
 * from scrolling the page.
 *
 * @param event Key press on the element.
 */
export function buttonKeyDown(event: KeyboardEvent<HTMLElement>): void {
  if (event.key === 'Enter') {
    event.preventDefault();
    event.currentTarget.click();
  } else if (event.key === ' ') {
    event.preventDefault();
  }
}

/**
 * Handler of `onKeyUp`: activates the element when Space is released.
 *
 * @param event Key release on the element.
 */
export function buttonKeyUp(event: KeyboardEvent<HTMLElement>): void {
  if (event.key === ' ') event.currentTarget.click();
}
