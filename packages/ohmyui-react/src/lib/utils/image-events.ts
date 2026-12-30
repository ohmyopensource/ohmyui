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
 * @file image-events.ts
 * @description useMissedImageEvents: the load and error events of an image
 * that the server rendered, when they came before React was listening.
 */

import { useEffect, type RefObject } from 'react';

/**
 * Makes the browser fire again the load or the error event of an image that
 * the server rendered and that ended loading before React was listening. An
 * image that still loads fires them later, and is left alone.
 *
 * @param image Native image, or null when there is none.
 */
export function useMissedImageEvents(
  image: RefObject<HTMLImageElement | null>,
): void {
  useEffect(() => {
    const element = image.current;
    if (!element?.complete) return;
    // Setting the address again reports the result again, from the cache.
    const src = element.getAttribute('src');
    if (src) element.src = src;
  }, [image]);
}
