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
 * @file lightbox-images.ts
 * @description Images of a lightbox: the data of an image, the keys that change
 * image and zoom, and the loading of the images next to the one shown.
 */

import { wrapIndex } from '../carousel/wrap-index.js';

/** An image of the lightbox. */
export interface LightboxImage {
  /** Address of the image. */
  src: string;
  /** Text that replaces the image for screen readers. */
  alt: string;
  /** Text under the image. */
  caption?: string;
  /** Address of a small copy of the image for its thumbnail. */
  thumbnail?: string;
  /** Sources of the image for different widths. */
  srcset?: string;
  /** Widths of the image for `srcset`. */
  sizes?: string;
}

/** What a key does in a lightbox. */
export type LightboxAction =
  'previous' | 'next' | 'first' | 'last' | 'zoomIn' | 'zoomOut' | 'fit';

/** Keys of the actions that do not follow the direction of the text. */
const ACTIONS: Record<string, LightboxAction | undefined> = {
  Home: 'first',
  End: 'last',
  '+': 'zoomIn',
  '=': 'zoomIn',
  '-': 'zoomOut',
  '0': 'fit',
};

/**
 * What a key does in a lightbox, or null for nothing.
 *
 * @param event Key event.
 * @param rtl Whether the lightbox goes from right to left.
 */
export function lightboxAction(
  event: Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey'>,
  rtl: boolean,
): LightboxAction | null {
  if (event.altKey || event.ctrlKey || event.metaKey) return null;
  if (event.key === 'ArrowLeft') return rtl ? 'next' : 'previous';
  if (event.key === 'ArrowRight') return rtl ? 'previous' : 'next';
  return ACTIONS[event.key] ?? null;
}

/**
 * Loads the images on the two sides of the one shown, so that they are ready
 * when the user moves to them.
 *
 * @param images Images of the lightbox.
 * @param current Position of the image shown, from 0.
 */
export function preloadNeighbors(
  images: readonly LightboxImage[],
  current: number,
): void {
  const neighbors = new Set(
    [current + 1, current - 1].map((i) => wrapIndex(i, images.length, true)),
  );
  neighbors.delete(current);
  for (const index of neighbors) {
    const { src, srcset, sizes } = images[index];
    const loader = document.createElement('img');
    if (sizes) loader.sizes = sizes;
    if (srcset) loader.srcset = srcset;
    loader.src = src;
  }
}
