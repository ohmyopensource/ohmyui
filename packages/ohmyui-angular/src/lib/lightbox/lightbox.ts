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
 * @file lightbox.ts
 * @description LightboxComponent (`ohmyui-lightbox`): images shown one at a
 * time over the whole page in a native modal dialog, with arrows, swipes,
 * keys, thumbnails, captions and zoom with buttons, a double click, the
 * wheel or two fingers, then moved by dragging.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
  LucideImageOff,
  LucideX,
  LucideZoomIn,
  LucideZoomOut,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  lockPageScroll,
  unlockPageScroll,
} from '@ohmyopensource/ohmyui-core-js';
import { SpinnerComponent } from '../spinner/spinner';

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

/** State of the image shown. */
export type LightboxImageStatus = 'loading' | 'loaded' | 'error';

/** Factor of a click on the zoom buttons. */
const ZOOM_STEP = 1.5;
/** Horizontal drag after which a swipe changes image, in pixels. */
const SWIPE_PX = 60;
/** Movement after which a press is a drag and not a click, in pixels. */
const DRAG_PX = 4;
/** Longest time between the two taps of a double tap, in ms. */
const DOUBLE_TAP_MS = 300;

/** Start of a drag with one pointer. */
interface Drag {
  x: number;
  y: number;
  panX: number;
  panY: number;
}

/** Start of a pinch with two pointers. */
interface Pinch {
  distance: number;
  zoom: number;
}

/**
 * Images over the whole page, one at a time, in a native modal dialog that
 * keeps the focus and closes with Escape, the close button or a click
 * beside the image. `open()` or `visible` show it at `index`. The arrows,
 * Left and Right, a swipe and the thumbnails change image; `loop` goes from
 * the last to the first. With `zoomable` the buttons, `+` and `-`, a double
 * click, Ctrl and the wheel, or two fingers zoom up to `maxZoom`, and a
 * drag moves the zoomed image. A live region says which image is shown;
 * the page does not scroll under the lightbox.
 */
@Component({
  selector: 'ohmyui-lightbox',
  standalone: true,
  imports: [LucideDynamicIcon, SpinnerComponent],
  templateUrl: './lightbox.html',
  styleUrl: './lightbox.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LightboxComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private previousFocus: HTMLElement | null = null;
  private scrollLocked = false;
  private announceTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private drag: Drag | null = null;
  private pinch: Pinch | null = null;
  private moved = false;
  private pressTarget: EventTarget | null = null;
  private lastTap: { time: number; x: number; y: number } | null = null;

  /** Images to show. */
  @Input() images: readonly LightboxImage[] = [];
  /** Whether the lightbox is open. */
  @Input() visible = false;
  /** Image shown, from 0. */
  @Input() index = 0;
  /** Name of the dialog; "Image viewer" without it. */
  @Input() label = '';
  /** Whether the arrows go from the last image to the first. */
  @Input() loop = true;
  /** Whether the thumbnails show under the image. */
  @Input() thumbnails = true;
  /** Whether the image can be zoomed. */
  @Input() zoomable = true;
  /** Largest zoom, as a factor of the image fitted to the page. */
  @Input() maxZoom = 4;

  /** Emitted when the lightbox opens or closes. */
  @Output() visibleChange = new EventEmitter<boolean>();
  /** Emitted with the new image shown. */
  @Output() indexChange = new EventEmitter<number>();
  /** Emitted when the lightbox has opened. */
  @Output() opened = new EventEmitter<void>();
  /** Emitted when the lightbox has closed. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dialog', { static: true })
  private dialogRef!: ElementRef<HTMLDialogElement>;

  @ViewChild('stage')
  private stageRef?: ElementRef<HTMLElement>;

  @ViewChild('image')
  private imageRef?: ElementRef<HTMLImageElement>;

  /** Whether the lightbox is open. */
  active = false;
  /** Image shown, from 0. */
  current = 0;
  /** Zoom of the image, 1 when it fits the page. */
  zoom = 1;
  /** Horizontal move of the zoomed image, in pixels. */
  panX = 0;
  /** Vertical move of the zoomed image, in pixels. */
  panY = 0;
  /** Horizontal move of the image during a swipe, in pixels. */
  swipeX = 0;
  /** Whether a pointer moves the image. */
  dragging = false;
  /** State of the image shown. */
  status: LightboxImageStatus = 'loading';
  /** Text of the live region. */
  announcement = '';

  readonly closeIcon: LucideIconData = LucideX.icon;
  readonly previousIcon: LucideIconData = LucideChevronLeft.icon;
  readonly nextIcon: LucideIconData = LucideChevronRight.icon;
  readonly zoomInIcon: LucideIconData = LucideZoomIn.icon;
  readonly zoomOutIcon: LucideIconData = LucideZoomOut.icon;
  readonly errorIcon: LucideIconData = LucideImageOff.icon;

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.clearAnnounceTimer();
      this.unlock();
    });
    afterNextRender(
      () => {
        const dialog = this.dialogRef.nativeElement;
        const keydown = (event: KeyboardEvent): void => this.onKeydown(event);
        dialog.addEventListener('keydown', keydown);
        destroyRef.onDestroy(() =>
          dialog.removeEventListener('keydown', keydown),
        );
      },
      { injector: this.injector },
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['images'] && this.active) {
      if (!this.images.length) this.close();
      else this.current = Math.min(this.current, this.images.length - 1);
    }
    if (changes['visible']) {
      if (this.visible) this.open(this.index);
      else this.close();
    } else if (changes['index'] && this.active) {
      this.show(this.index);
    }
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['lightbox'] {
    return this.i18n.messages().lightbox;
  }

  /** Image shown. */
  get image(): LightboxImage | null {
    return this.images[this.current] ?? null;
  }

  /**
   * The image shown in a list keyed by its position, so that each image
   * gets a new element and its own load event.
   */
  get shown(): { index: number; image: LightboxImage }[] {
    const image = this.image;
    return image ? [{ index: this.current, image }] : [];
  }

  /** Transform of the image for its zoom, its move and the swipe. */
  get transform(): string {
    const x = this.panX + this.swipeX;
    return `translate3d(${x}px, ${this.panY}px, 0) scale(${this.zoom})`;
  }

  /** Whether the previous image can be shown. */
  get canPrevious(): boolean {
    return this.loop || this.current > 0;
  }

  /** Whether the next image can be shown. */
  get canNext(): boolean {
    return this.loop || this.current < this.images.length - 1;
  }

  /** Whether the image can be zoomed more. */
  get canZoomIn(): boolean {
    return this.status === 'loaded' && this.zoom < this.maxZoom - 0.001;
  }

  /** Whether the image is zoomed. */
  get canZoomOut(): boolean {
    return this.zoom > 1;
  }

  /** Name of the thumbnail of an image. */
  thumbnailLabel(index: number): string {
    return interpolate(this.messages.thumbnail, { index: index + 1 });
  }

  /**
   * Opens the lightbox.
   *
   * @param index Image to show, from 0.
   */
  open(index = this.index): void {
    if (this.active || !this.images.length) return;
    const focused = this.document.activeElement;
    this.previousFocus = focused instanceof HTMLElement ? focused : null;
    this.active = true;
    this.status = 'loading';
    this.resetZoom();
    this.show(index, false);
    this.setVisible(true);
    this.cdr.markForCheck();
    afterNextRender(() => this.enter(), { injector: this.injector });
  }

  /** Closes the lightbox. */
  close(): void {
    if (!this.active) return;
    const dialog = this.dialogRef.nativeElement;
    if (dialog.open && typeof dialog.close === 'function') {
      // The close event of the dialog ends the closing.
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      this.onClose();
    }
  }

  /** Shows the previous image. */
  previous(): void {
    if (this.canPrevious) this.show(this.current - 1);
  }

  /** Shows the next image. */
  next(): void {
    if (this.canNext) this.show(this.current + 1);
  }

  /**
   * Shows an image. Out of range, it wraps with `loop` and stops at the
   * ends without it.
   *
   * @param index Image to show, from 0.
   * @param announce Whether the live region says the new image.
   */
  show(index: number, announce = true): void {
    const count = this.images.length;
    if (!count) return;
    const page = this.loop
      ? ((index % count) + count) % count
      : Math.min(Math.max(index, 0), count - 1);
    if (page !== this.current || !this.image) {
      this.current = page;
      this.status = 'loading';
      this.resetZoom();
      this.indexChange.emit(page);
      this.preload();
    }
    if (announce) this.announce();
    this.cdr.markForCheck();
    if (this.active) {
      afterNextRender(() => this.revealThumbnail(), {
        injector: this.injector,
      });
    }
  }

  /** Zooms in by a step. */
  zoomIn(): void {
    this.setZoom(this.zoom * ZOOM_STEP);
  }

  /** Zooms out by a step. */
  zoomOut(): void {
    this.setZoom(this.zoom / ZOOM_STEP);
  }

  /** Fits the image to the page again. */
  resetZoom(): void {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.cdr.markForCheck();
  }

  /** Ends the closing when the dialog closes, also with Escape. */
  onClose(): void {
    if (!this.active) return;
    this.active = false;
    this.clearAnnounceTimer();
    this.announcement = '';
    this.pointers.clear();
    this.drag = null;
    this.pinch = null;
    this.dragging = false;
    this.swipeX = 0;
    this.unlock();
    this.setVisible(false);
    this.closed.emit();
    this.cdr.markForCheck();
    const target = this.previousFocus;
    this.previousFocus = null;
    if (target?.isConnected) target.focus();
  }

  /** Keeps the state of the image shown. */
  onImageLoad(): void {
    this.status = 'loaded';
    this.cdr.markForCheck();
  }

  /** Shows that the image could not load. */
  onImageError(): void {
    this.status = 'error';
    this.resetZoom();
  }

  /** Starts a drag, a swipe or a pinch. */
  onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size === 1) {
      this.moved = false;
      this.pressTarget = event.target;
      this.drag = {
        x: event.clientX,
        y: event.clientY,
        panX: this.panX,
        panY: this.panY,
      };
    } else if (this.pointers.size === 2 && this.zoomable) {
      this.drag = null;
      this.swipeX = 0;
      this.moved = true;
      this.pinch = { distance: this.distance(), zoom: this.zoom };
    }
  }

  /** Moves the zoomed image, the swiped image or the pinch. */
  onPointerMove(event: PointerEvent): void {
    if (!this.pointers.has(event.pointerId)) return;
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pinch && this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      const center = this.fromCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
      const factor = this.distance() / (this.pinch.distance || 1);
      this.setZoom(this.pinch.zoom * factor, center.x, center.y);
      return;
    }
    if (!this.drag) return;
    const dx = event.clientX - this.drag.x;
    const dy = event.clientY - this.drag.y;
    if (!this.moved && Math.abs(dx) + Math.abs(dy) < DRAG_PX) return;
    this.moved = true;
    this.dragging = true;
    if (this.zoom > 1) {
      this.panX = this.drag.panX + dx;
      this.panY = this.drag.panY + dy;
      this.clampPan();
    } else if (this.images.length > 1) {
      this.swipeX = dx;
    }
    this.cdr.markForCheck();
  }

  /** Ends a drag, a swipe or a pinch. */
  onPointerUp(event: PointerEvent): void {
    if (!this.pointers.delete(event.pointerId)) return;
    if (this.pointers.size < 2) this.pinch = null;
    if (this.pointers.size > 0) {
      const [rest] = [...this.pointers.values()];
      this.drag = { x: rest.x, y: rest.y, panX: this.panX, panY: this.panY };
      return;
    }
    const swipe = this.swipeX;
    const tap = !this.moved && event.type === 'pointerup';
    this.drag = null;
    this.dragging = false;
    this.swipeX = 0;
    if (Math.abs(swipe) >= SWIPE_PX) {
      const forward = this.isRtl() ? swipe > 0 : swipe < 0;
      if (forward) this.next();
      else this.previous();
    } else if (tap) {
      this.onTap(event);
    }
    this.cdr.markForCheck();
  }

  /** Zooms with Ctrl and the wheel, or with two fingers on a touchpad. */
  onWheel(event: WheelEvent): void {
    if (!this.zoomable || !event.ctrlKey || this.status !== 'loaded') return;
    event.preventDefault();
    const point = this.fromCenter(event.clientX, event.clientY);
    this.setZoom(this.zoom * Math.exp(-event.deltaY / 200), point.x, point.y);
  }

  /** Handles the keys of the lightbox. */
  private onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const rtl = this.isRtl();
    const keys: Record<string, () => void> = {
      ArrowLeft: () => (rtl ? this.next() : this.previous()),
      ArrowRight: () => (rtl ? this.previous() : this.next()),
      Home: () => this.show(0),
      End: () => this.show(this.images.length - 1),
      '+': () => this.zoomable && this.zoomIn(),
      '=': () => this.zoomable && this.zoomIn(),
      '-': () => this.zoomable && this.zoomOut(),
      '0': () => this.resetZoom(),
    };
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  /**
   * Closes the lightbox on a tap beside the image; on the image, a second
   * tap zooms in at its point, or fits the zoomed image again.
   */
  private onTap(event: PointerEvent): void {
    const stage = this.stageRef?.nativeElement;
    if (this.pressTarget === stage) {
      this.lastTap = null;
      this.close();
      return;
    }
    if (!this.zoomable || this.status !== 'loaded') return;
    const last = this.lastTap;
    const double =
      !!last &&
      event.timeStamp - last.time < DOUBLE_TAP_MS &&
      Math.hypot(event.clientX - last.x, event.clientY - last.y) < 30;
    if (!double) {
      this.lastTap = {
        time: event.timeStamp,
        x: event.clientX,
        y: event.clientY,
      };
      return;
    }
    this.lastTap = null;
    if (this.zoom > 1) {
      this.resetZoom();
      return;
    }
    const point = this.fromCenter(event.clientX, event.clientY);
    this.setZoom(Math.min(2, this.maxZoom), point.x, point.y);
  }

  /** Shows the dialog as modal once its content is drawn. */
  private enter(): void {
    if (!this.active) return;
    const dialog = this.dialogRef.nativeElement;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    if (!this.scrollLocked) {
      this.scrollLocked = true;
      lockPageScroll(this.document);
    }
    this.revealThumbnail();
    this.preload();
    this.opened.emit();
    // The live region exists now; say the image after the dialog name.
    this.clearAnnounceTimer();
    this.announceTimer = setTimeout(() => {
      this.announceTimer = null;
      this.announce();
      this.cdr.markForCheck();
    }, 150);
  }

  /**
   * Sets the zoom, keeping in place the point at a distance from the
   * center of the stage.
   */
  private setZoom(zoom: number, x = 0, y = 0): void {
    const next = Math.min(Math.max(zoom, 1), Math.max(this.maxZoom, 1));
    if (next === 1) {
      this.resetZoom();
      return;
    }
    const ratio = next / this.zoom;
    this.panX = x - (x - this.panX) * ratio;
    this.panY = y - (y - this.panY) * ratio;
    this.zoom = next;
    this.clampPan();
    this.cdr.markForCheck();
  }

  /** Keeps the zoomed image over the stage. */
  private clampPan(): void {
    const stage = this.stageRef?.nativeElement;
    const image = this.imageRef?.nativeElement;
    if (!stage || !image) return;
    const maxX = Math.max(
      (image.offsetWidth * this.zoom - stage.clientWidth) / 2,
      0,
    );
    const maxY = Math.max(
      (image.offsetHeight * this.zoom - stage.clientHeight) / 2,
      0,
    );
    this.panX = Math.min(Math.max(this.panX, -maxX), maxX);
    this.panY = Math.min(Math.max(this.panY, -maxY), maxY);
  }

  /** Point of the page as a distance from the center of the stage. */
  private fromCenter(
    clientX: number,
    clientY: number,
  ): {
    x: number;
    y: number;
  } {
    const rect = this.stageRef?.nativeElement.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clientX - (rect.left + rect.width / 2),
      y: clientY - (rect.top + rect.height / 2),
    };
  }

  /** Distance between the two pointers of a pinch. */
  private distance(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  /** Says the image shown in the live region. */
  private announce(): void {
    const image = this.image;
    if (!image) return;
    this.announcement = interpolate(this.messages.image, {
      index: this.current + 1,
      count: this.images.length,
      alt: image.alt,
    });
  }

  /** Loads the images next to the one shown. */
  private preload(): void {
    const view = this.document.defaultView;
    if (!view || !this.active || this.images.length < 2) return;
    for (const offset of [1, -1]) {
      const count = this.images.length;
      const image = this.images[(this.current + offset + count) % count];
      if (!image) continue;
      const loader = new view.Image();
      if (image.srcset) loader.srcset = image.srcset;
      if (image.sizes) loader.sizes = image.sizes;
      loader.src = image.src;
    }
  }

  /** Scrolls the thumbnail of the image shown into view. */
  private revealThumbnail(): void {
    const thumbnail = this.dialogRef.nativeElement.querySelector<HTMLElement>(
      '.ohmyui-lightbox__thumbnail--current',
    );
    thumbnail?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  /** Keeps and emits whether the lightbox is open. */
  private setVisible(visible: boolean): void {
    if (this.visible === visible) return;
    this.visible = visible;
    this.visibleChange.emit(visible);
  }

  /** Gives back the scroll of the page. */
  private unlock(): void {
    if (!this.scrollLocked) return;
    this.scrollLocked = false;
    unlockPageScroll(this.document);
  }

  /** Stops the timer of the first announcement. */
  private clearAnnounceTimer(): void {
    if (this.announceTimer !== null) clearTimeout(this.announceTimer);
    this.announceTimer = null;
  }

  /** Whether the page goes from right to left. */
  private isRtl(): boolean {
    const view = this.document.defaultView;
    const dialog = this.dialogRef.nativeElement;
    return view?.getComputedStyle(dialog).direction === 'rtl';
  }
}
