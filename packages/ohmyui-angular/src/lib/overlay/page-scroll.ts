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
 * @file page-scroll.ts
 * @description Stops and restores the scroll of the page under the
 * overlays that cover it, as Modal and Lightbox, counting the open ones so
 * that the page scrolls again only when the last one closes.
 */

/** Scroll lock of the page, shared by every overlay that sets it. */
const pageScroll = { locks: 0, overflow: '', paddingRight: '' };

/**
 * Stops the scroll of the page and keeps the width of its scrollbar, so the
 * page does not move. Each call needs a call of `unlockPageScroll`.
 *
 * @param document Document of the page.
 */
export function lockPageScroll(document: Document): void {
  if (pageScroll.locks++ > 0) return;
  const body = document.body;
  const view = document.defaultView;
  pageScroll.overflow = body.style.overflow;
  pageScroll.paddingRight = body.style.paddingRight;
  const scrollbar = view
    ? view.innerWidth - document.documentElement.clientWidth
    : 0;
  if (view && scrollbar > 0) {
    const padding = parseFloat(view.getComputedStyle(body).paddingRight);
    body.style.paddingRight = `${(padding || 0) + scrollbar}px`;
  }
  body.style.overflow = 'hidden';
}

/**
 * Gives back the scroll of the page when the last lock ends.
 *
 * @param document Document of the page.
 */
export function unlockPageScroll(document: Document): void {
  if (pageScroll.locks === 0 || --pageScroll.locks > 0) return;
  const body = document.body;
  body.style.overflow = pageScroll.overflow;
  body.style.paddingRight = pageScroll.paddingRight;
}
