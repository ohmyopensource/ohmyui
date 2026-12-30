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
 * @file restore-focus.ts
 * @description restoreFocus: gives the focus back, when an overlay closes, to
 * the element that had it before.
 */

import type { RefObject } from 'react';

/**
 * Gives the focus back to the element that had it before an overlay, when it is
 * still on the page, and forgets it.
 *
 * @param previous Ref with the element, or null for none.
 */
export function restoreFocus(previous: RefObject<HTMLElement | null>): void {
  const target = previous.current;
  previous.current = null;
  if (target?.isConnected) target.focus();
}
