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
 * @file menu-position.spec.ts
 * @description Unit tests of the place of a menu: next to a button, at a
 * point and beside an item, and the height that fits the page.
 */

import { describe, expect, it } from 'vitest';
import {
  menuMaxHeight,
  placeMenu,
  pointBox,
  type MenuPlacementOptions,
} from './menu-position.js';

const VIEWPORT = { width: 1000, height: 800 };
const MENU = { width: 200, height: 300 };
/** Button of 100 × 40 pixels. */
const BUTTON = {
  top: 100,
  left: 400,
  bottom: 140,
  right: 500,
  width: 100,
  height: 40,
};
const BELOW: MenuPlacementOptions = {
  from: 'button',
  side: 'bottom',
  align: 'start',
  rtl: false,
};

describe('pointBox', () => {
  it('should be a box without a size', () => {
    expect(pointBox({ x: 30, y: 50 })).toEqual({
      top: 50,
      bottom: 50,
      left: 30,
      right: 30,
      width: 0,
      height: 0,
    });
  });
});

describe('menuMaxHeight', () => {
  it('should fit the side with more room', () => {
    expect(menuMaxHeight(BUTTON, VIEWPORT, 'bottom')).toBe(648);
    expect(menuMaxHeight(BUTTON, VIEWPORT, 'top')).toBe(648);
    const low = { ...BUTTON, top: 700, bottom: 740 };
    expect(menuMaxHeight(low, VIEWPORT, 'bottom')).toBe(688);
  });

  it('should fit the whole page beside the anchor', () => {
    expect(menuMaxHeight(BUTTON, VIEWPORT, 'right')).toBe(784);
  });

  it('should not be negative', () => {
    expect(menuMaxHeight(BUTTON, { width: 300, height: 10 }, 'right')).toBe(0);
  });
});

describe('placeMenu', () => {
  it('should leave a space between a button and its menu', () => {
    expect(placeMenu(BUTTON, MENU, VIEWPORT, BELOW)).toEqual({
      top: 144,
      left: 400,
      side: 'bottom',
    });
    const placement = placeMenu(BUTTON, MENU, VIEWPORT, {
      ...BELOW,
      rtl: true,
    });
    expect(placement.left).toBe(300);
  });

  it('should open at a point and move above it without room', () => {
    const options: MenuPlacementOptions = { ...BELOW, from: 'point' };
    const place = (x: number, y: number) =>
      placeMenu(pointBox({ x, y }), MENU, VIEWPORT, options);
    expect(place(300, 200)).toEqual({ top: 202, left: 300, side: 'bottom' });
    expect(place(300, 700)).toEqual({ top: 398, left: 300, side: 'top' });
  });

  it('should line up the first item of a submenu with its item', () => {
    const options: MenuPlacementOptions = {
      ...BELOW,
      from: 'item',
      side: 'right',
    };
    expect(placeMenu(BUTTON, MENU, VIEWPORT, options)).toEqual({
      top: 95,
      left: 502,
      side: 'right',
    });
    const high = { ...BUTTON, top: 10, bottom: 50 };
    expect(placeMenu(high, MENU, VIEWPORT, options).top).toBe(8);
  });
});
