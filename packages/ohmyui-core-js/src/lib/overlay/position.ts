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
 * shared by the overlays of the components: the overlay moves to the opposite
 * side when its side has no room, aligns with the other end of the anchor
 * when only that end keeps it inside the viewport, and otherwise slides
 * along the anchor to stay inside.
 */

/** Side of the anchor where an overlay opens. */
export type OverlaySide = 'top' | 'bottom' | 'left' | 'right';

/**
 * Alignment of the overlay along the side of the anchor. Above or below the
 * anchor, `start` and `end` follow the reading direction.
 */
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

const MIRROR: Record<OverlayAlign, OverlayAlign> = {
  start: 'end',
  center: 'center',
  end: 'start',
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
 * @param rtl Whether the page reads from right to left.
 */
export function placeOverlay(
  anchor: OverlayAnchorBox,
  overlay: OverlaySize,
  viewport: OverlaySize,
  side: OverlaySide,
  align: OverlayAlign,
  offset: number,
  margin: number,
  rtl = false,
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
    left = placeAlong(
      anchor.left,
      anchor.width,
      overlay.width,
      rtl ? MIRROR[align] : align,
      viewport.width,
      margin,
    );
  } else {
    left =
      placed === 'left'
        ? anchor.left - offset - overlay.width
        : anchor.right + offset;
    top = placeAlong(
      anchor.top,
      anchor.height,
      overlay.height,
      align,
      viewport.height,
      margin,
    );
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

/**
 * Start of the overlay along the anchor: aligned as asked, aligned with the
 * other end of the anchor when only that keeps it inside the viewport (a
 * menu opened near the right edge of the page opens to the left of the
 * pointer), or else slid inside the viewport.
 */
function placeAlong(
  start: number,
  length: number,
  size: number,
  align: OverlayAlign,
  limit: number,
  margin: number,
): number {
  const inside = (begin: number): boolean =>
    begin >= margin && begin + size <= limit - margin;
  let begin = alignAlong(start, length, size, align);
  if (!inside(begin)) {
    const other = alignAlong(start, length, size, MIRROR[align]);
    if (inside(other)) {
      begin = other;
    }
  }
  return clamp(begin, margin, limit - size - margin);
}

/** Keeps a value between a minimum and a maximum, the minimum winning. */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}
