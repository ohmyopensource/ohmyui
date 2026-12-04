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
 * @file position.ts
 * @description Placement of an overlay next to its anchor in the viewport,
 * shared by Popover and Tooltip: the overlay moves to the opposite side when
 * its side has no room, and slides along the anchor to stay inside the
 * viewport.
 */

/** Side of the anchor where an overlay opens. */
export type OverlaySide = 'top' | 'bottom' | 'left' | 'right';

/** Alignment of the overlay along the side of the anchor. */
export type OverlayAlign = 'start' | 'center' | 'end';

/**
 * Box of the anchor in viewport coordinates, as `getBoundingClientRect`
 * gives it.
 */
export interface OverlayAnchorBox {
  top: number;
  bottom: number;
  left: number;
  right: number;
  width: number;
  height: number;
}

/** Size of a box. */
export interface OverlaySize {
  width: number;
  height: number;
}

/** Position of the overlay in viewport coordinates, and the side it took. */
export interface OverlayPlacement {
  top: number;
  left: number;
  side: OverlaySide;
}

const OPPOSITE: Record<OverlaySide, OverlaySide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/**
 * Places an overlay next to its anchor.
 *
 * @param anchor Box of the anchor.
 * @param overlay Size of the overlay.
 * @param viewport Size of the viewport.
 * @param side Preferred side.
 * @param align Alignment along the side.
 * @param offset Distance between the anchor and the overlay.
 * @param margin Minimum distance between the overlay and the viewport edges.
 */
export function placeOverlay(
  anchor: OverlayAnchorBox,
  overlay: OverlaySize,
  viewport: OverlaySize,
  side: OverlaySide,
  align: OverlayAlign,
  offset: number,
  margin: number,
): OverlayPlacement {
  const room: Record<OverlaySide, number> = {
    top: anchor.top,
    bottom: viewport.height - anchor.bottom,
    left: anchor.left,
    right: viewport.width - anchor.right,
  };
  const vertical = side === 'top' || side === 'bottom';
  const needed = (vertical ? overlay.height : overlay.width) + offset + margin;
  const placed =
    room[side] < needed && room[OPPOSITE[side]] > room[side]
      ? OPPOSITE[side]
      : side;

  let top: number;
  let left: number;
  if (vertical) {
    top =
      placed === 'top'
        ? anchor.top - offset - overlay.height
        : anchor.bottom + offset;
    left = alignAlong(anchor.left, anchor.width, overlay.width, align);
    left = clamp(left, margin, viewport.width - overlay.width - margin);
  } else {
    left =
      placed === 'left'
        ? anchor.left - offset - overlay.width
        : anchor.right + offset;
    top = alignAlong(anchor.top, anchor.height, overlay.height, align);
    top = clamp(top, margin, viewport.height - overlay.height - margin);
  }
  return { top: Math.round(top), left: Math.round(left), side: placed };
}

/** Start of the overlay along the anchor for an alignment. */
function alignAlong(
  start: number,
  length: number,
  size: number,
  align: OverlayAlign,
): number {
  if (align === 'start') {
    return start;
  }
  if (align === 'end') {
    return start + length - size;
  }
  return start + (length - size) / 2;
}

/** Keeps a value between a minimum and a maximum, the minimum winning. */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}
