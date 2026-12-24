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
 * @file menu-position.ts
 * @description Place of a menu: next to the button that opens it, at a point
 * of the page as a context menu, or beside the item of a submenu, with the
 * height that fits the page.
 */

import {
  placeOverlay,
  type OverlayAlign,
  type OverlayAnchorBox,
  type OverlayPlacement,
  type OverlaySide,
  type OverlaySize,
} from '../overlay/position.js';

/** Point of the viewport, in pixels. */
export interface MenuPoint {
  /** Distance from the left edge of the viewport. */
  x: number;
  /** Distance from the top edge of the viewport. */
  y: number;
}

/**
 * What a menu opens from: a button (`button`), a point of the page (`point`)
 * or an item of another menu (`item`).
 */
export type MenuAnchorKind = 'button' | 'point' | 'item';

/** Options of the place of a menu. */
export interface MenuPlacementOptions {
  /** What the menu opens from. */
  from: MenuAnchorKind;
  /** Side of the anchor where the menu opens. */
  side: OverlaySide;
  /** Alignment of the menu along the side of the anchor. */
  align: OverlayAlign;
  /** Whether the page reads from right to left. */
  rtl: boolean;
}

/** Distance in pixels between a button and its menu. */
const OFFSET = 4;

/**
 * Distance in pixels between an item and its submenu, and between a point
 * and the menu opened at it.
 */
const CLOSE_OFFSET = 2;

/**
 * Space in pixels above the first item of a menu, so that the first item of
 * a submenu lines up with the item that opens it.
 */
const SUBMENU_SHIFT = 5;

/** Minimum distance in pixels between a menu and the viewport edges. */
const MARGIN = 8;

/**
 * Box of a point of the viewport: an anchor without a size.
 *
 * @param point The point.
 */
export function pointBox({ x, y }: MenuPoint): OverlayAnchorBox {
  return { top: y, bottom: y, left: x, right: x, width: 0, height: 0 };
}

/**
 * Height in pixels that a menu can take. Above or below its anchor it is the
 * one of the side with more room, where the menu moves when it is too tall.
 *
 * @param anchor Box of the anchor.
 * @param viewport Size of the viewport.
 * @param side Side of the anchor where the menu opens.
 */
export function menuMaxHeight(
  anchor: OverlayAnchorBox,
  viewport: OverlaySize,
  side: OverlaySide,
): number {
  const vertical = side === 'top' || side === 'bottom';
  const room = vertical
    ? Math.max(viewport.height - anchor.bottom, anchor.top) - OFFSET - MARGIN
    : viewport.height - 2 * MARGIN;
  return Math.max(room, 0);
}

/**
 * Places a menu next to its anchor.
 *
 * @param anchor Box of the anchor.
 * @param menu Size of the menu, no taller than `menuMaxHeight`.
 * @param viewport Size of the viewport.
 * @param options What the menu opens from, and where.
 */
export function placeMenu(
  anchor: OverlayAnchorBox,
  menu: OverlaySize,
  viewport: OverlaySize,
  { from, side, align, rtl }: MenuPlacementOptions,
): OverlayPlacement {
  const placement = placeOverlay(
    anchor,
    menu,
    viewport,
    side,
    align,
    from === 'button' ? OFFSET : CLOSE_OFFSET,
    MARGIN,
    rtl,
  );
  if (from !== 'item') return placement;
  return { ...placement, top: Math.max(MARGIN, placement.top - SUBMENU_SHIFT) };
}
