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
 * @file lightbox-stage.ts
 * @description LightboxStage: the state of the image of a lightbox under the
 * pointer. It zooms the image with two fingers, a double tap, the wheel or the
 * buttons, moves the zoomed image, follows a swipe to another image and says
 * when the user taps beside the image. The component libraries draw its view
 * and follow it with `subscribe()`.
 */

/** What the stage reads from its lightbox, and what it asks it to do. */
export interface LightboxStageHost {
  /** Whether the image can be zoomed now. */
  canZoom: boolean;
  /** Largest zoom, as a factor of the image fitted to the page. */
  maxZoom: number;
  /** Whether a swipe changes image. */
  canSwipe: boolean;
  /** Called when a swipe asks the previous image. */
  previous: () => void;
  /** Called when a swipe asks the next image. */
  next: () => void;
  /** Called on a tap beside the image. */
  close: () => void;
}

/** Place of the image on the stage. */
export interface LightboxStageView {
  /** Zoom of the image, 1 when it fits the page. */
  zoom: number;
  /** Horizontal move of the zoomed image, in pixels. */
  panX: number;
  /** Vertical move of the zoomed image, in pixels. */
  panY: number;
  /** Horizontal move of the image during a swipe, in pixels. */
  swipeX: number;
  /** Whether a pointer moves the image. */
  dragging: boolean;
}

/** A point, in pixels. */
interface Point {
  x: number;
  y: number;
}

/** Start of a drag with one pointer. */
interface Drag extends Point {
  panX: number;
  panY: number;
}

/** Start of a pinch with two pointers. */
interface Pinch {
  distance: number;
  zoom: number;
}

/** Factor of a click on the zoom buttons. */
const ZOOM_STEP = 1.5;
/** Zoom of a double tap. */
const DOUBLE_TAP_ZOOM = 2;
/** Horizontal drag after which a swipe changes image, in pixels. */
const SWIPE_PX = 60;
/** Movement after which a press is a drag and not a tap, in pixels. */
const DRAG_PX = 4;
/** Longest time between the two taps of a double tap, in ms. */
const DOUBLE_TAP_MS = 300;
/** Longest distance between the two taps of a double tap, in pixels. */
const DOUBLE_TAP_PX = 30;
/** Movement of the wheel that changes the zoom by a factor of e. */
const WHEEL_PX = 200;

/** Image fitted to the page. */
const FITTED = { zoom: 1, panX: 0, panY: 0 };

/** Number kept between two opposite limits. */
const within = (value: number, limit: number) =>
  Math.min(Math.max(value, -limit), limit);

/** Distance between two points, in pixels. */
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * CSS transform of the image on the stage.
 *
 * @param view Place of the image.
 */
export function lightboxTransform(view: LightboxStageView): string {
  const x = view.panX + view.swipeX;
  return `translate3d(${x}px, ${view.panY}px, 0) scale(${view.zoom})`;
}

/**
 * State of the image of a lightbox. `attach()` gives it the element around the
 * image, which listens to the pointers and the wheel. A change of `view` calls
 * the functions of `subscribe()`.
 */
export class LightboxStage {
  private readonly host: () => LightboxStageHost;
  private state: LightboxStageView = { ...FITTED, swipeX: 0, dragging: false };
  private readonly listeners = new Set<() => void>();
  private stage: HTMLElement | null = null;
  private readonly pointers = new Map<number, Point>();
  private drag: Drag | null = null;
  private pinch: Pinch | null = null;
  private moved = false;
  private pressTarget: EventTarget | null = null;
  private lastTap: (Point & { time: number }) | null = null;

  /**
   * Creates the state of an image fitted to the page.
   *
   * @param host Function that gives the state and the functions of the lightbox,
   * called at each event.
   */
  constructor(host: () => LightboxStageHost) {
    this.host = host;
  }

  /** Place of the image. Every change makes a new object. */
  get view(): LightboxStageView {
    return this.state;
  }

  /**
   * Calls a function after every change of the view.
   *
   * @param listener The function.
   * @returns A function that ends the calls.
   */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /**
   * Listens to the pointers and the wheel on the element around the image.
   *
   * @param stage The element, on the page, with the image inside.
   * @returns A function that stops listening and fits the image again.
   */
  attach(stage: HTMLElement): () => void {
    const onDown = (event: PointerEvent) => this.onPointerDown(event);
    const onMove = (event: PointerEvent) => this.onPointerMove(event);
    const onUp = (event: PointerEvent) => this.onPointerUp(event);
    const onWheel = (event: WheelEvent) => this.onWheel(event);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    // The zoom of the page must not follow the one of the image.
    stage.addEventListener('wheel', onWheel, { passive: false });
    this.stage = stage;
    return () => {
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('wheel', onWheel);
      this.stage = null;
      this.pointers.clear();
      this.drag = null;
      this.pinch = null;
      this.lastTap = null;
      this.set({ ...FITTED, swipeX: 0, dragging: false });
    };
  }

  /** Zooms in by a step. */
  zoomIn(): void {
    if (this.host().canZoom) this.setZoom(this.state.zoom * ZOOM_STEP);
  }

  /** Zooms out by a step. */
  zoomOut(): void {
    this.setZoom(this.state.zoom / ZOOM_STEP);
  }

  /** Fits the image to the page again. */
  reset(): void {
    this.set(FITTED);
  }

  /** Changes the view, and says if it changed. */
  private set(changes: Partial<LightboxStageView>): void {
    const next = { ...this.state, ...changes };
    const keys = Object.keys(next) as (keyof LightboxStageView)[];
    if (keys.every((key) => next[key] === this.state[key])) return;
    this.state = next;
    for (const listener of this.listeners) listener();
  }

  /** Starts a drag, a swipe or a pinch. */
  private onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.stage?.setPointerCapture?.(event.pointerId);
    const point = { x: event.clientX, y: event.clientY };
    this.pointers.set(event.pointerId, point);
    if (this.pointers.size === 1) {
      this.moved = false;
      this.pressTarget = event.target;
      this.startDrag(point);
    } else {
      this.moved = true;
      this.drag = null;
      this.set({ swipeX: 0 });
      if (this.pointers.size === 2 && this.host().canZoom) {
        const [a, b] = this.pointers.values();
        this.pinch = { distance: distance(a, b), zoom: this.state.zoom };
      }
    }
  }

  /** Moves the zoomed image, the swiped image or the pinch. */
  private onPointerMove(event: PointerEvent): void {
    if (!this.pointers.has(event.pointerId)) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pinch && this.pointers.size === 2) {
      const [a, b] = this.pointers.values();
      const factor = distance(a, b) / (this.pinch.distance || 1);
      const center = this.fromCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
      this.setZoom(this.pinch.zoom * factor, center);
      return;
    }
    if (!this.drag) return;
    const x = event.clientX - this.drag.x;
    const y = event.clientY - this.drag.y;
    if (!this.moved && Math.abs(x) + Math.abs(y) < DRAG_PX) return;
    this.moved = true;
    if (this.state.zoom > 1) {
      const panX = this.drag.panX + x;
      const panY = this.drag.panY + y;
      this.set({ dragging: true, ...this.clampPan(panX, panY) });
    } else {
      this.set({ dragging: true, swipeX: this.host().canSwipe ? x : 0 });
    }
  }

  /** Ends a drag, a swipe or a pinch. */
  private onPointerUp(event: PointerEvent): void {
    if (!this.pointers.delete(event.pointerId)) return;
    if (this.pointers.size < 2) this.pinch = null;
    if (this.pointers.size > 0) {
      const [rest] = this.pointers.values();
      this.startDrag(rest);
      return;
    }
    const { swipeX } = this.state;
    this.drag = null;
    this.set({ dragging: false, swipeX: 0 });
    if (event.type !== 'pointerup') return;
    if (Math.abs(swipeX) >= SWIPE_PX) {
      const forward = this.isRtl() ? swipeX > 0 : swipeX < 0;
      if (forward) this.host().next();
      else this.host().previous();
    } else if (!this.moved) {
      this.onTap(event);
    }
  }

  /**
   * Closes the lightbox on a tap beside the image; on the image, a second tap
   * zooms in at its point, or fits the zoomed image again.
   */
  private onTap(event: PointerEvent): void {
    const tap = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    const last = this.lastTap;
    this.lastTap = null;
    if (this.pressTarget === this.stage) {
      this.host().close();
      return;
    }
    const { canZoom, maxZoom } = this.host();
    if (!canZoom) return;
    const double =
      !!last &&
      tap.time - last.time < DOUBLE_TAP_MS &&
      distance(tap, last) < DOUBLE_TAP_PX;
    if (!double) this.lastTap = tap;
    else if (this.state.zoom > 1) this.reset();
    else {
      const zoom = Math.min(DOUBLE_TAP_ZOOM, maxZoom);
      this.setZoom(zoom, this.fromCenter(tap.x, tap.y));
    }
  }

  /** Zooms with Ctrl and the wheel, or with two fingers on a touchpad. */
  private onWheel(event: WheelEvent): void {
    if (!event.ctrlKey || !this.host().canZoom) return;
    event.preventDefault();
    const factor = Math.exp(-event.deltaY / WHEEL_PX);
    const point = this.fromCenter(event.clientX, event.clientY);
    this.setZoom(this.state.zoom * factor, point);
  }

  /** Starts a drag of the image as it is now. */
  private startDrag({ x, y }: Point): void {
    const { panX, panY } = this.state;
    this.drag = { x, y, panX, panY };
  }

  /**
   * Sets the zoom within its limits, keeping in place the point at a distance
   * from the center of the stage.
   */
  private setZoom(value: number, point: Point = { x: 0, y: 0 }): void {
    const zoom = Math.min(value, this.host().maxZoom);
    if (zoom <= 1) {
      this.reset();
      return;
    }
    const { panX, panY, zoom: before } = this.state;
    const ratio = zoom / before;
    const x = point.x - (point.x - panX) * ratio;
    const y = point.y - (point.y - panY) * ratio;
    this.set({ zoom, ...this.clampPan(x, y, zoom) });
  }

  /** Move of the zoomed image that keeps it over the stage. */
  private clampPan(panX: number, panY: number, zoom = this.state.zoom) {
    const { stage } = this;
    const image = stage?.querySelector('img');
    if (!stage || !image) return { panX, panY };
    const x = (image.offsetWidth * zoom - stage.clientWidth) / 2;
    const y = (image.offsetHeight * zoom - stage.clientHeight) / 2;
    return {
      panX: within(panX, Math.max(x, 0)),
      panY: within(panY, Math.max(y, 0)),
    };
  }

  /** Point of the page as a distance from the center of the stage. */
  private fromCenter(clientX: number, clientY: number): Point {
    const box = this.stage?.getBoundingClientRect();
    if (!box) return { x: 0, y: 0 };
    return {
      x: clientX - (box.left + box.width / 2),
      y: clientY - (box.top + box.height / 2),
    };
  }

  /** Whether the lightbox goes from right to left. */
  private isRtl(): boolean {
    return !!this.stage && getComputedStyle(this.stage).direction === 'rtl';
  }
}
