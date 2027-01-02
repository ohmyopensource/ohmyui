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
 * @file lightbox.tsx
 * @description Lightbox (`ohmyui-lightbox`): images shown one at a time over the
 * whole page in a native modal dialog, with arrows, swipes, keys, thumbnails,
 * captions and zoom with buttons, a double click, the wheel or two fingers, then
 * moved by dragging. It renders the same HTML as LightboxComponent of the
 * Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  LightboxStage,
  interpolate,
  lightboxAction,
  lightboxTransform,
  lockPageScroll,
  preloadNeighbors,
  unlockPageScroll,
  wrapIndex,
  type LightboxAction,
  type LightboxImage,
  type LightboxStageHost,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiSpinner } from '../spinner/spinner.js';
import { classNames } from '../utils/class-names.js';
import { isRtl } from '../utils/direction.js';
import { useMissedImageEvents } from '../utils/image-events.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { restoreFocus } from '../utils/restore-focus.js';

export type { LightboxImage as OhmyuiLightboxImage } from '@ohmyopensource/ohmyui-core-js';

/** State of the image shown. */
export type OhmyuiLightboxImageStatus = 'loading' | 'loaded' | 'error';

/** Props of Lightbox. */
export interface OhmyuiLightboxProps {
  /** Images to show. Without images the lightbox stays closed. */
  images?: readonly LightboxImage[];
  /**
   * Whether the lightbox is open, set by the application together with
   * `onVisibleChange`.
   */
  visible?: boolean;
  /**
   * Image shown, from 0, set by the application together with `onIndexChange`.
   * Leave it out to let the lightbox keep it.
   */
  index?: number;
  /** Image shown each time the lightbox opens when `index` is left out. */
  defaultIndex?: number;
  /** Name of the dialog; "Image viewer" without it. */
  label?: string;
  /** Whether the arrows go from the last image to the first. */
  loop?: boolean;
  /** Whether the thumbnails show under the image. */
  thumbnails?: boolean;
  /** Whether the image can be zoomed. */
  zoomable?: boolean;
  /** Largest zoom, as a factor of the image fitted to the page. */
  maxZoom?: number;
  /**
   * Called with `false` when the user asks to close the lightbox: it closes once
   * the application sets `visible` to `false`.
   */
  onVisibleChange?: (visible: boolean) => void;
  /** Called with the position of the image that the user moves to. */
  onIndexChange?: (index: number) => void;
  /** Called once the lightbox is open. */
  onOpened?: () => void;
  /** Called once the lightbox is closed. */
  onClosed?: () => void;
  /** Native dialog, inside the host element. */
  ref?: Ref<HTMLDialogElement>;
}

/** How the loading of an image ended. */
interface ImageResult {
  page: number;
  src: string;
  status: 'loaded' | 'error';
}

/** Images of a lightbox without `images`, the same at every render. */
const NO_IMAGES: readonly LightboxImage[] = [];

/** Time after which the first image is said, after the dialog name, in ms. */
const ANNOUNCE_MS = 150;

/**
 * Images over the whole page, one at a time, in a native modal dialog that keeps
 * the focus and closes with Escape, the close button or a click beside the
 * image. The application opens it with `visible`, at `index` or `defaultIndex`,
 * and closes it from `onVisibleChange`. The arrows, Left and Right, a swipe and
 * the thumbnails change image; `loop` goes from the last to the first. With
 * `zoomable` the buttons, `+` and `-`, a double click, Ctrl and the wheel, or two
 * fingers zoom up to `maxZoom`, and a drag moves the zoomed image. A live region
 * says which image is shown; the page does not scroll under the lightbox.
 */
export function OhmyuiLightbox({
  images = NO_IMAGES,
  visible = false,
  index,
  defaultIndex = 0,
  label = '',
  loop = true,
  thumbnails = true,
  zoomable = true,
  maxZoom = 4,
  onVisibleChange,
  onIndexChange,
  onOpened,
  onClosed,
  ref,
}: OhmyuiLightboxProps) {
  const texts = useOhmyuiI18n().messages.lightbox;
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogRef = useMemo(() => mergeRefs(dialog, ref), [ref]);
  const stageElement = useRef<HTMLDivElement>(null);
  const imageElement = useRef<HTMLImageElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  /** Element that had the focus before the lightbox. */
  const previousFocus = useRef<HTMLElement>(null);
  /** Whether the dialog is over the page. */
  const shown = useRef(false);

  const count = images.length;
  const active = visible && count > 0;
  const [position, setPosition] = useFieldValue(index, defaultIndex);
  const [result, setResult] = useState<ImageResult | null>(null);
  const [announced, setAnnounced] = useState(false);

  // The lightbox starts again each time it opens.
  const [wasActive, setWasActive] = useState(false);
  if (active !== wasActive) {
    setWasActive(active);
    setPosition(defaultIndex);
    setResult(null);
    setAnnounced(false);
  }

  const page = wrapIndex(position, count, false);
  const image: LightboxImage | undefined = images[page];
  let status: OhmyuiLightboxImageStatus = 'loading';
  if (result?.page === page && result.src === image?.src) {
    status = result.status;
  }

  const host = useLatest<LightboxStageHost>({
    canZoom: zoomable && status === 'loaded',
    maxZoom,
    canSwipe: count > 1,
    previous: () => goTo(page - 1),
    next: () => goTo(page + 1),
    close: requestClose,
  });
  const [stage] = useState(() => new LightboxStage(() => host.current));
  const view = useSyncExternalStore(
    stage.subscribe,
    () => stage.view,
    () => stage.view,
  );

  // The effects below call the callbacks of the last render.
  const callbacks = useLatest({ onOpened, onClosed });

  // Stops the scroll of the page while the lightbox is open.
  useLayoutEffect(() => {
    if (!active) return undefined;
    lockPageScroll(document);
    return () => unlockPageScroll(document);
  }, [active]);

  // Shows the dialog over the page when the lightbox opens, with the focus on
  // its close button, and gives the focus back when it closes.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || active === shown.current) return;
    shown.current = active;
    if (active) {
      const focused = document.activeElement;
      previousFocus.current = focused instanceof HTMLElement ? focused : null;
      if (typeof element.showModal === 'function') element.showModal();
      else element.setAttribute('open', '');
      closeButton.current?.focus();
      callbacks.current.onOpened?.();
    } else {
      if (typeof element.close === 'function') element.close();
      else element.removeAttribute('open');
      restoreFocus(previousFocus);
      callbacks.current.onClosed?.();
    }
  }, [active, callbacks]);

  // Gives the focus back when the application removes an open lightbox.
  useEffect(() => () => restoreFocus(previousFocus), []);

  useLayoutEffect(() => {
    if (!active || !stageElement.current) return undefined;
    return stage.attach(stageElement.current);
  }, [stage, active]);

  // An image starts fitted to the page, also when the application changes it.
  useLayoutEffect(() => {
    stage.reset();
  }, [stage, page]);

  useMissedImageEvents(imageElement);

  // Says the first image once screen readers have said the name of the dialog.
  useEffect(() => {
    if (!active) return undefined;
    const timer = setTimeout(() => setAnnounced(true), ANNOUNCE_MS);
    return () => clearTimeout(timer);
  }, [active]);

  // Loads the images next to the one shown, and scrolls to its thumbnail.
  const latestImages = useLatest(images);
  useEffect(() => {
    if (!active) return;
    preloadNeighbors(latestImages.current, page);
    dialog.current
      ?.querySelector('.ohmyui-lightbox__thumbnail--current')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [active, page, latestImages]);

  /** Asks the application to close the lightbox. */
  function requestClose(): void {
    onVisibleChange?.(false);
  }

  /**
   * Shows an image. Out of range, it wraps with `loop` and stops at the ends
   * without it.
   */
  function goTo(target: number): void {
    const next = wrapIndex(target, count, loop);
    if (next === page) return;
    stage.reset();
    setPosition(next);
    onIndexChange?.(next);
  }

  /**
   * Handles the keys of the lightbox. Escape, which closes the dialog, and Tab
   * stop here, so that a Modal around the lightbox does not handle them too.
   */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' || event.key === 'Tab') event.stopPropagation();
    const action = lightboxAction(event, isRtl(dialog.current));
    if (!active || !action) return;
    const actions: Record<LightboxAction, () => void> = {
      previous: () => goTo(page - 1),
      next: () => goTo(page + 1),
      first: () => goTo(0),
      last: () => goTo(count - 1),
      zoomIn: () => stage.zoomIn(),
      zoomOut: () => stage.zoomOut(),
      fit: () => stage.reset(),
    };
    event.preventDefault();
    actions[action]();
  }

  /** Keeps how the loading of an image ended. */
  function handleResult(src: string, end: ImageResult['status']): void {
    setResult({ page, src, status: end });
    if (end === 'error') stage.reset();
  }

  /** The counter, the zoom buttons and the close button. */
  function renderBar(): ReactNode {
    const canZoomIn = status === 'loaded' && view.zoom < maxZoom - 0.001;
    return (
      <div className="ohmyui-lightbox__bar">
        <span className="ohmyui-lightbox__counter" aria-hidden="true">
          {`${page + 1} / ${count}`}
        </span>
        <div className="ohmyui-lightbox__actions">
          {zoomable ? (
            <>
              <button
                type="button"
                className="ohmyui-lightbox__button"
                aria-label={texts.zoomOut}
                disabled={view.zoom <= 1}
                onClick={() => stage.zoomOut()}
              >
                <ZoomOut aria-hidden="true" />
              </button>
              <button
                type="button"
                className="ohmyui-lightbox__button"
                aria-label={texts.zoomIn}
                disabled={!canZoomIn}
                onClick={() => stage.zoomIn()}
              >
                <ZoomIn aria-hidden="true" />
              </button>
            </>
          ) : null}
          <button
            ref={closeButton}
            type="button"
            className="ohmyui-lightbox__button"
            aria-label={texts.close}
            onClick={requestClose}
          >
            <X aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /** The image with its spinner or its error. */
  function renderStage({ src, srcset, sizes, alt }: LightboxImage): ReactNode {
    return (
      <div
        ref={stageElement}
        className={classNames({
          'ohmyui-lightbox__stage': true,
          'ohmyui-lightbox__stage--zoomable': zoomable && status === 'loaded',
          'ohmyui-lightbox__stage--zoomed': view.zoom > 1,
          'ohmyui-lightbox__stage--dragging': view.dragging,
        })}
      >
        <img
          // Each image has its own element, with its own load event.
          key={page}
          ref={imageElement}
          className={classNames({
            'ohmyui-lightbox__image': true,
            'ohmyui-lightbox__image--loaded': status === 'loaded',
          })}
          draggable={false}
          sizes={sizes || undefined}
          srcSet={srcset || undefined}
          src={src}
          alt={alt}
          style={{ transform: lightboxTransform(view) }}
          onLoad={() => handleResult(src, 'loaded')}
          onError={() => handleResult(src, 'error')}
        />
        {status === 'loading' ? (
          <OhmyuiSpinner
            className="ohmyui-lightbox__spinner"
            size="lg"
            variant="current"
            decorative
          />
        ) : null}
        {status === 'error' ? (
          <p className="ohmyui-lightbox__error">
            <ImageOff aria-hidden="true" />
            <span>{texts.error}</span>
          </p>
        ) : null}
      </div>
    );
  }

  /** The buttons that show the previous and the next image. */
  function renderArrows(): ReactNode {
    return (
      <>
        <button
          type="button"
          className="ohmyui-lightbox__button ohmyui-lightbox__arrow ohmyui-lightbox__arrow--previous"
          aria-label={texts.previous}
          disabled={!loop && page === 0}
          onClick={() => goTo(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ohmyui-lightbox__button ohmyui-lightbox__arrow ohmyui-lightbox__arrow--next"
          aria-label={texts.next}
          disabled={!loop && page === count - 1}
          onClick={() => goTo(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </>
    );
  }

  /** One button for each image. */
  function renderThumbnails(): ReactNode {
    return (
      <div
        className="ohmyui-lightbox__thumbnails"
        role="group"
        aria-label={texts.thumbnails}
      >
        {images.map((item, target) => (
          <button
            key={target}
            type="button"
            className={classNames({
              'ohmyui-lightbox__thumbnail': true,
              'ohmyui-lightbox__thumbnail--current': target === page,
            })}
            aria-label={interpolate(texts.thumbnail, { index: target + 1 })}
            aria-current={target === page ? 'true' : undefined}
            onClick={() => goTo(target)}
          >
            <img
              alt=""
              loading="lazy"
              draggable={false}
              src={item.thumbnail || item.src}
            />
          </button>
        ))}
      </div>
    );
  }

  /** The content of the dialog while the lightbox is open. */
  function renderContent(shownImage: LightboxImage): ReactNode {
    const { alt, caption } = shownImage;
    const hasThumbnails = thumbnails && count > 1;
    return (
      <>
        {renderBar()}
        {renderStage(shownImage)}
        {count > 1 ? renderArrows() : null}
        {caption || hasThumbnails ? (
          <div className="ohmyui-lightbox__footer">
            {caption ? (
              <p className="ohmyui-lightbox__caption">{caption}</p>
            ) : null}
            {hasThumbnails ? renderThumbnails() : null}
          </div>
        ) : null}
        <span className="ohmyui-lightbox__status" role="status">
          {announced
            ? interpolate(texts.image, { index: page + 1, count, alt })
            : ''}
        </span>
      </>
    );
  }

  return createElement(
    'ohmyui-lightbox',
    { onKeyDown: handleKeyDown },
    <dialog
      ref={dialogRef}
      className="ohmyui-lightbox"
      aria-label={label || texts.label}
      onCancel={(event) => {
        // The dialog closes when the application sets `visible` to false.
        event.preventDefault();
        requestClose();
      }}
      onClose={() => {
        // The browser can close the dialog without asking.
        if (visible) requestClose();
      }}
    >
      {active && image ? renderContent(image) : null}
    </dialog>,
  );
}
