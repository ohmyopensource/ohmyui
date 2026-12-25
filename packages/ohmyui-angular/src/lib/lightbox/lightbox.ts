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
  signal,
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
import type {
  LightboxAction,
  LightboxImage,
  OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';
import {
  LightboxStage,
  lightboxAction,
  lightboxTransform,
  lockPageScroll,
  preloadNeighbors,
  unlockPageScroll,
  wrapIndex,
} from '@ohmyopensource/ohmyui-core-js';
import { SpinnerComponent } from '../spinner/spinner';

export type { LightboxImage } from '@ohmyopensource/ohmyui-core-js';

/** State of the image shown. */
export type LightboxImageStatus = 'loading' | 'loaded' | 'error';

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
  private detachStage: (() => void) | null = null;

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

  private readonly stage = new LightboxStage(() => ({
    canZoom: this.zoomable && this.status === 'loaded',
    maxZoom: this.maxZoom,
    canSwipe: this.images.length > 1,
    previous: () => this.previous(),
    next: () => this.next(),
    close: () => this.close(),
  }));
  private readonly view = signal(this.stage.view);

  /** Whether the lightbox is open. */
  active = false;
  /** Image shown, from 0. */
  current = 0;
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
    this.stage.subscribe(() => this.view.set(this.stage.view));
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.clearAnnounceTimer();
      this.detachStage?.();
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
    return lightboxTransform(this.view());
  }

  /** Zoom of the image, 1 when it fits the page. */
  get zoom(): number {
    return this.view().zoom;
  }

  /** Whether a pointer moves the image. */
  get dragging(): boolean {
    return this.view().dragging;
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
    const page = wrapIndex(index, count, this.loop);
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

  /** Zooms in by a step, once the image has loaded. */
  zoomIn(): void {
    this.stage.zoomIn();
  }

  /** Zooms out by a step. */
  zoomOut(): void {
    this.stage.zoomOut();
  }

  /** Fits the image to the page again. */
  resetZoom(): void {
    this.stage.reset();
  }

  /** Ends the closing when the dialog closes, also with Escape. */
  onClose(): void {
    if (!this.active) return;
    this.active = false;
    this.clearAnnounceTimer();
    this.announcement = '';
    this.detachStage?.();
    this.detachStage = null;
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
    this.cdr.markForCheck();
  }

  /**
   * Handles the keys of the lightbox. Escape, which closes the dialog, and Tab
   * stop here, so that a Modal around the lightbox does not handle them too.
   */
  private onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' || event.key === 'Tab') event.stopPropagation();
    const action = lightboxAction(event, this.isRtl());
    if (!action) return;
    const actions: Record<LightboxAction, () => void> = {
      previous: () => this.previous(),
      next: () => this.next(),
      first: () => this.show(0),
      last: () => this.show(this.images.length - 1),
      zoomIn: () => this.zoomIn(),
      zoomOut: () => this.zoomOut(),
      fit: () => this.resetZoom(),
    };
    event.preventDefault();
    actions[action]();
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
    this.detachStage?.();
    if (this.stageRef) {
      this.detachStage = this.stage.attach(this.stageRef.nativeElement);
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
    if (this.active) preloadNeighbors(this.images, this.current);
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
