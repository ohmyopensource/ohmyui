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
 * @file in-browser.ts
 * @description useInBrowser: whether a component runs in the browser and not on
 * a server, for what a server does not know, such as the time zone of the
 * reader or the address of the page.
 */

import { useSyncExternalStore } from 'react';

/** Subscription to a value that does not tell its changes. */
export const noChanges = () => () => undefined;

/**
 * Whether the component runs in the browser: false on a server and in the first
 * render of a page that comes from it, which has to write the same HTML.
 */
export function useInBrowser(): boolean {
  return useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  );
}
