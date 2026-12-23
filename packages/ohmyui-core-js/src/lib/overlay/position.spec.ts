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
 * @file position.spec.ts
 * @description Unit tests of placeOverlay: the four sides, the three
 * alignments, the reading direction, the move to the opposite side without
 * room, the other end of the anchor near the edges, the slide that keeps the
 * overlay inside the viewport, and an anchor that is a point; and of
 * fitOverlay: the side and the alignment kept or changed.
 */

import { describe, it, expect } from 'vitest';
import { fitOverlay, placeOverlay, type OverlayAnchorBox } from './position.js';

/** Anchor of 100 × 40 pixels at the given point. */
function anchorAt(left: number, top: number): OverlayAnchorBox {
  return {
    top,
    left,
    bottom: top + 40,
    right: left + 100,
    width: 100,
    height: 40,
  };
}

const VIEWPORT = { width: 1000, height: 800 };
const OVERLAY = { width: 200, height: 120 };

describe('placeOverlay', () => {
  it('should place the overlay on each side of the anchor', () => {
    const anchor = anchorAt(400, 300);
    const place = (side: 'top' | 'bottom' | 'left' | 'right') =>
      placeOverlay(anchor, OVERLAY, VIEWPORT, side, 'center', 8, 8);
    expect(place('bottom')).toEqual({ top: 348, left: 350, side: 'bottom' });
    expect(place('top')).toEqual({ top: 172, left: 350, side: 'top' });
    expect(place('right')).toEqual({ top: 260, left: 508, side: 'right' });
    expect(place('left')).toEqual({ top: 260, left: 192, side: 'left' });
  });

  it('should align the overlay along the anchor', () => {
    const anchor = anchorAt(400, 300);
    const align = (value: 'start' | 'center' | 'end') =>
      placeOverlay(anchor, OVERLAY, VIEWPORT, 'bottom', value, 8, 8).left;
    expect(align('start')).toBe(400);
    expect(align('center')).toBe(350);
    expect(align('end')).toBe(300);
  });

  it('should move to the opposite side when its side has no room', () => {
    const nearBottom = anchorAt(400, 720);
    expect(
      placeOverlay(nearBottom, OVERLAY, VIEWPORT, 'bottom', 'center', 8, 8),
    ).toEqual({ top: 592, left: 350, side: 'top' });
    const nearLeft = anchorAt(20, 300);
    expect(
      placeOverlay(nearLeft, OVERLAY, VIEWPORT, 'left', 'center', 8, 8).side,
    ).toBe('right');
  });

  it('should keep its side when the opposite side has less room', () => {
    const tall = { width: 200, height: 500 };
    const anchor = anchorAt(400, 500);
    expect(
      placeOverlay(anchor, tall, VIEWPORT, 'top', 'center', 8, 8).side,
    ).toBe('top');
  });

  it('should slide along the anchor to stay inside the viewport', () => {
    const nearRight = anchorAt(920, 300);
    expect(
      placeOverlay(nearRight, OVERLAY, VIEWPORT, 'bottom', 'center', 8, 8).left,
    ).toBe(792);
    const nearLeft = anchorAt(0, 300);
    expect(
      placeOverlay(nearLeft, OVERLAY, VIEWPORT, 'top', 'center', 8, 8).left,
    ).toBe(8);
    const nearTop = anchorAt(400, 0);
    expect(
      placeOverlay(nearTop, OVERLAY, VIEWPORT, 'right', 'center', 8, 8).top,
    ).toBe(8);
  });

  it('should follow the reading direction above and below the anchor', () => {
    const anchor = anchorAt(400, 300);
    const align = (value: 'start' | 'center' | 'end') =>
      placeOverlay(anchor, OVERLAY, VIEWPORT, 'bottom', value, 8, 8, true).left;
    expect(align('start')).toBe(300);
    expect(align('center')).toBe(350);
    expect(align('end')).toBe(400);
    expect(
      placeOverlay(anchor, OVERLAY, VIEWPORT, 'right', 'start', 8, 8, true).top,
    ).toBe(300);
  });

  it('should align with the other end of the anchor near the edges', () => {
    const nearRight = anchorAt(850, 300);
    expect(
      placeOverlay(nearRight, OVERLAY, VIEWPORT, 'bottom', 'start', 8, 8).left,
    ).toBe(750);
    const nearLeft = anchorAt(20, 300);
    expect(
      placeOverlay(nearLeft, OVERLAY, VIEWPORT, 'top', 'end', 8, 8).left,
    ).toBe(20);
    const nearBottom = anchorAt(400, 700);
    expect(
      placeOverlay(nearBottom, OVERLAY, VIEWPORT, 'right', 'start', 8, 8).top,
    ).toBe(620);
  });

  it('should open from a point, to its left near the right edge', () => {
    const point = (left: number, top: number): OverlayAnchorBox => ({
      top,
      left,
      bottom: top,
      right: left,
      width: 0,
      height: 0,
    });
    expect(
      placeOverlay(point(300, 200), OVERLAY, VIEWPORT, 'bottom', 'start', 2, 8),
    ).toEqual({ top: 202, left: 300, side: 'bottom' });
    expect(
      placeOverlay(point(900, 750), OVERLAY, VIEWPORT, 'bottom', 'start', 2, 8),
    ).toEqual({ top: 628, left: 700, side: 'top' });
    // From right to left, with no room on the left of the point.
    expect(
      placeOverlay(
        point(150, 200),
        OVERLAY,
        VIEWPORT,
        'bottom',
        'start',
        2,
        8,
        true,
      ).left,
    ).toBe(150);
  });
});

describe('fitOverlay', () => {
  const fit = (
    anchor: OverlayAnchorBox,
    side: 'top' | 'bottom' | 'left' | 'right',
    align: 'start' | 'center' | 'end',
  ) => fitOverlay(anchor, OVERLAY, VIEWPORT, side, align, 8);

  it('should keep the side and the alignment that fit', () => {
    const anchor = anchorAt(400, 300);
    expect(fit(anchor, 'bottom', 'end')).toEqual({
      side: 'bottom',
      align: 'end',
    });
    expect(fit(anchor, 'left', 'center')).toEqual({
      side: 'left',
      align: 'center',
    });
  });

  it('should move to the opposite side when it has more room', () => {
    expect(fit(anchorAt(400, 720), 'bottom', 'start').side).toBe('top');
    expect(fit(anchorAt(850, 300), 'right', 'start').side).toBe('left');
    const small = { width: 1000, height: 100 };
    expect(
      fitOverlay(anchorAt(400, 10), OVERLAY, small, 'bottom', 'start', 8).side,
    ).toBe('bottom');
  });

  it('should take the first alignment that fits', () => {
    expect(fit(anchorAt(880, 300), 'bottom', 'start').align).toBe('end');
    expect(fit(anchorAt(20, 300), 'bottom', 'end').align).toBe('start');
    expect(fit(anchorAt(20, 300), 'bottom', 'center').align).toBe('start');
    const narrow = { width: 150, height: 800 };
    expect(
      fitOverlay(anchorAt(20, 300), OVERLAY, narrow, 'bottom', 'center', 8)
        .align,
    ).toBe('center');
  });
});
