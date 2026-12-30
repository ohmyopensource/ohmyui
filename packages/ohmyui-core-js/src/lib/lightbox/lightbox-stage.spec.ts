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
 * @file lightbox-stage.spec.ts
 * @description Unit tests of LightboxStage: the zoom with the buttons, a double
 * tap, the wheel and two fingers, the moves of the zoomed image, the swipes, the
 * tap beside the image and the end of the calls. The sizes of the image and of
 * the stage are simulated, as jsdom has no layout.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { LightboxStage, lightboxTransform } from './lightbox-stage.js';

/** Creates a stage of 1000 by 600 pixels with an image of 800 by 600. */
function createStage(changes: { canZoom?: boolean; canSwipe?: boolean } = {}) {
  const element = document.createElement('div');
  const image = document.createElement('img');
  element.append(image);
  document.body.append(element);
  element.setPointerCapture = vi.fn();
  element.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 1000, height: 600 }) as DOMRect;
  const size = (target: HTMLElement, name: string, value: number) =>
    Object.defineProperty(target, name, { value });
  size(element, 'clientWidth', 1000);
  size(element, 'clientHeight', 600);
  size(image, 'offsetWidth', 800);
  size(image, 'offsetHeight', 600);

  const host = {
    canZoom: true,
    maxZoom: 4,
    canSwipe: true,
    previous: vi.fn(),
    next: vi.fn(),
    close: vi.fn(),
    ...changes,
  };
  const stage = new LightboxStage(() => host);
  const detach = stage.attach(element);
  /** Sends an event of a pointer, on the image without another target. */
  const pointer = (
    type: string,
    x: number,
    { y = 300, id = 1, target = image as HTMLElement } = {},
  ) =>
    target.dispatchEvent(
      Object.assign(
        new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }),
        { pointerId: id, pointerType: 'touch' },
      ),
    );
  /** Presses and leaves a point. */
  const tap = (x: number, target?: HTMLElement) => {
    pointer('pointerdown', x, { target });
    pointer('pointerup', x, { target });
  };
  return { stage, element, host, detach, pointer, tap };
}

describe('LightboxStage', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('should zoom by steps up to the largest zoom', () => {
    const { stage, host } = createStage();
    stage.zoomIn();
    expect(stage.view).toEqual({
      zoom: 1.5,
      panX: 0,
      panY: 0,
      swipeX: 0,
      dragging: false,
    });
    for (let i = 0; i < 5; i++) stage.zoomIn();
    expect(stage.view.zoom).toBe(4);
    stage.zoomOut();
    expect(stage.view.zoom).toBeCloseTo(4 / 1.5);
    stage.reset();
    stage.zoomOut();
    expect(stage.view.zoom).toBe(1);
    host.canZoom = false;
    stage.zoomIn();
    expect(stage.view.zoom).toBe(1);
  });

  it('should zoom at the point of a double tap, then fit the image', () => {
    const { stage, tap } = createStage();
    tap(600);
    expect(stage.view.zoom).toBe(1);
    tap(600);
    expect(stage.view).toMatchObject({ zoom: 2, panX: -100, panY: 0 });
    expect(lightboxTransform(stage.view)).toBe(
      'translate3d(-100px, 0px, 0) scale(2)',
    );
    tap(600);
    tap(600);
    expect(stage.view).toMatchObject({ zoom: 1, panX: 0 });
  });

  it('should not take two distant taps as a double tap', () => {
    const { stage, tap } = createStage();
    tap(300);
    tap(400);
    expect(stage.view.zoom).toBe(1);
  });

  it('should move the zoomed image and keep it over the stage', () => {
    const { stage, host, pointer } = createStage();
    stage.zoomIn();
    stage.zoomIn();
    pointer('pointerdown', 500);
    pointer('pointermove', 600, { y: 320 });
    expect(stage.view).toMatchObject({ panX: 100, panY: 20, dragging: true });
    // The image is 1800 pixels wide: 400 on each side are out of the stage.
    pointer('pointermove', 1200);
    expect(stage.view.panX).toBe(400);
    pointer('pointerup', 1200);
    expect(stage.view).toMatchObject({ panX: 400, dragging: false });
    expect(host.previous).not.toHaveBeenCalled();
  });

  it('should zoom with two fingers', () => {
    const { stage, host, pointer } = createStage();
    pointer('pointerdown', 400);
    pointer('pointerdown', 600, { id: 2 });
    pointer('pointermove', 300);
    pointer('pointermove', 700, { id: 2 });
    expect(stage.view.zoom).toBe(2);
    const { panX } = stage.view;
    // The finger that stays moves the image.
    pointer('pointerup', 700, { id: 2 });
    pointer('pointermove', 350);
    expect(stage.view.panX).toBe(panX + 50);
    pointer('pointerup', 350);
    expect(stage.view).toMatchObject({ zoom: 2, dragging: false });
    expect(host.close).not.toHaveBeenCalled();
  });

  it('should zoom with Ctrl and the wheel', () => {
    const { stage, element, host } = createStage();
    const wheel = (ctrlKey: boolean) => {
      const event = new WheelEvent('wheel', {
        ctrlKey,
        deltaY: -200,
        clientX: 500,
        clientY: 300,
        cancelable: true,
      });
      element.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel(false)).toBe(false);
    expect(wheel(true)).toBe(true);
    expect(stage.view.zoom).toBeCloseTo(Math.E);
    stage.reset();
    host.canZoom = false;
    expect(wheel(true)).toBe(false);
    expect(stage.view.zoom).toBe(1);
  });

  it('should ask another image after a swipe', () => {
    const { stage, element, host, pointer } = createStage();
    pointer('pointerdown', 500);
    pointer('pointermove', 400);
    expect(stage.view).toMatchObject({ swipeX: -100, dragging: true });
    expect(lightboxTransform(stage.view)).toContain('translate3d(-100px');
    pointer('pointerup', 400);
    expect(stage.view.swipeX).toBe(0);
    expect(host.next).toHaveBeenCalledOnce();
    // A short drag changes nothing.
    pointer('pointerdown', 500);
    pointer('pointermove', 550);
    pointer('pointerup', 550);
    expect(host.previous).not.toHaveBeenCalled();
    element.style.direction = 'rtl';
    pointer('pointerdown', 500);
    pointer('pointermove', 400);
    pointer('pointerup', 400);
    expect(host.previous).toHaveBeenCalledOnce();
  });

  it('should drop a swipe that the browser cancels', () => {
    const { stage, host, pointer } = createStage();
    pointer('pointerdown', 500);
    pointer('pointermove', 300);
    pointer('pointercancel', 300);
    expect(stage.view).toMatchObject({ swipeX: 0, dragging: false });
    expect(host.next).not.toHaveBeenCalled();
  });

  it('should not swipe a single image', () => {
    const { stage, pointer } = createStage({ canSwipe: false });
    pointer('pointerdown', 500);
    pointer('pointermove', 300);
    expect(stage.view.swipeX).toBe(0);
  });

  it('should ask to close on a tap beside the image', () => {
    const { element, host, tap } = createStage();
    tap(500);
    expect(host.close).not.toHaveBeenCalled();
    tap(20, element);
    expect(host.close).toHaveBeenCalledOnce();
  });

  it('should say its changes and stop listening', () => {
    const { stage, detach, pointer } = createStage();
    const listener = vi.fn();
    const stop = stage.subscribe(listener);
    stage.reset();
    expect(listener).not.toHaveBeenCalled();
    stage.zoomIn();
    expect(listener).toHaveBeenCalledOnce();
    detach();
    expect(stage.view.zoom).toBe(1);
    pointer('pointerdown', 500);
    pointer('pointermove', 300);
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    stage.zoomIn();
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
