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
 * @file toast-item.tsx
 * @description ToastItem (`ohmyui-toast-item`): one toast, with the icon of
 * its variant, a title, a message, an optional action, a close button and a
 * bar with the time left. Its time stops under the pointer, with the focus
 * inside and while it is dragged; a horizontal swipe or Escape closes it. It
 * renders the same HTML as ToastItemComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  CircleCheck,
  CircleX,
  Info,
  MessageSquare,
  TriangleExclamationPoint,
  X,
} from 'lucide-react';
import type { Toast, ToastVariant } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { toastStore } from './toast-store.js';

/** Props of ToastItem. */
export interface OhmyuiToastItemProps {
  /** The toast to show. */
  toast: Toast;
}

/** Distance in pixels that closes a dragged toast when it is released. */
const SWIPE_THRESHOLD = 80;
/** Distance in pixels at which a dragged toast is fully transparent. */
const SWIPE_FADE_DISTANCE = 150;

/** Icons of the variants. */
const VARIANT_ICONS: Record<ToastVariant, ReactNode> = {
  success: <CircleCheck aria-hidden="true" />,
  error: <CircleX aria-hidden="true" />,
  warning: <TriangleExclamationPoint aria-hidden="true" />,
  info: <Info aria-hidden="true" />,
  neutral: <MessageSquare aria-hidden="true" />,
};

/** Drag of a toast: the pointer, where it started and how far it is. */
interface Drag {
  pointerId: number;
  startX: number;
  offset: number;
}

/**
 * One toast. ToastContainer renders it for each toast of `ohmyuiToast`; it can
 * also show a toast object on its own, for example in documentation. It fills
 * the width of its container.
 */
export function OhmyuiToastItem({ toast }: OhmyuiToastItemProps) {
  const texts = useOhmyuiI18n().messages.toast;
  const { id, dismissible, leaving } = toast;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** Direction in which a swipe threw the toast out. */
  const [swipedOut, setSwipedOut] = useState<-1 | 1 | 0>(0);

  // The time of the toast stops while the user reads or handles it.
  const held = hovered || focused || drag !== null;
  useEffect(() => {
    if (!held) return undefined;
    toastStore.pause(id);
    return () => toastStore.resume(id);
  }, [held, id]);

  /** Closes the toast. */
  function dismiss(): void {
    toastStore.dismiss(id);
  }

  /** Closes a dismissible toast with Escape. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key !== 'Escape' || !dismissible) return;
    event.stopPropagation();
    dismiss();
  }

  /** Follows the focus, which can move between the buttons of the toast. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    setFocused(event.currentTarget.contains(event.relatedTarget));
  }

  /** Follows the mouse over the toast; touches only drag it. */
  function handleHover(event: PointerEvent<HTMLElement>, over: boolean): void {
    if (event.pointerType === 'mouse') setHovered(over);
  }

  /** Starts dragging a dismissible toast, outside of its buttons. */
  function handlePointerDown(event: PointerEvent<HTMLElement>): void {
    if (!dismissible || leaving || drag || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('button')) {
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDrag({ pointerId: event.pointerId, startX: event.clientX, offset: 0 });
  }

  /** Moves the dragged toast with the pointer. */
  function handlePointerMove(event: PointerEvent<HTMLElement>): void {
    if (event.pointerId !== drag?.pointerId) return;
    setDrag({ ...drag, offset: event.clientX - drag.startX });
  }

  /**
   * Closes the toast when it is released beyond the threshold, otherwise
   * brings it back.
   */
  function handlePointerUp(event: PointerEvent<HTMLElement>): void {
    if (event.pointerId !== drag?.pointerId) return;
    const offset = event.clientX - drag.startX;
    setDrag(null);
    if (Math.abs(offset) <= SWIPE_THRESHOLD) return;
    setSwipedOut(offset > 0 ? 1 : -1);
    dismiss();
  }

  /** Brings the toast back when the system cancels the drag. */
  function handlePointerCancel(event: PointerEvent<HTMLElement>): void {
    if (event.pointerId === drag?.pointerId) setDrag(null);
  }

  /** Runs the action and closes the toast. */
  function handleAction(): void {
    toast.action?.onClick();
    dismiss();
  }

  let translate: string | undefined;
  let opacity: number | undefined;
  if (swipedOut !== 0) {
    translate = `${swipedOut * 110}%`;
    opacity = 0;
  } else if (drag && drag.offset !== 0) {
    translate = `${drag.offset}px`;
    opacity = Math.max(0, 1 - Math.abs(drag.offset) / SWIPE_FADE_DISTANCE);
  }

  return createElement(
    'ohmyui-toast-item',
    { onKeyDown: handleKeyDown },
    <div
      className={classNames({
        'ohmyui-toast-item': true,
        'ohmyui-toast-item--leaving': leaving,
      })}
    >
      <div className="ohmyui-toast-item__clip">
        <div
          className={classNames({
            'ohmyui-toast': true,
            [`ohmyui-toast--${toast.variant}`]: true,
            'ohmyui-toast--dismissible': dismissible,
            'ohmyui-toast--paused': toast.paused,
            'ohmyui-toast--dragging': drag !== null,
            'ohmyui-toast--swiped': swipedOut !== 0,
          })}
          style={{ translate, opacity }}
          onPointerEnter={(event) => handleHover(event, true)}
          onPointerLeave={(event) => handleHover(event, false)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
        >
          <span
            className="ohmyui-toast__icon"
            role="img"
            aria-label={texts[toast.variant]}
          >
            {VARIANT_ICONS[toast.variant]}
          </span>
          <div className="ohmyui-toast__content">
            {toast.title ? (
              <p className="ohmyui-toast__title">{toast.title}</p>
            ) : null}
            <p className="ohmyui-toast__message">{toast.message}</p>
            {toast.action ? (
              <button
                className="ohmyui-toast__action"
                type="button"
                onClick={handleAction}
              >
                {toast.action.label}
              </button>
            ) : null}
          </div>
          {dismissible ? (
            <button
              className="ohmyui-toast__close"
              type="button"
              aria-label={texts.close}
              onClick={dismiss}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
          {toast.duration > 0 ? (
            <div className="ohmyui-toast__progress" aria-hidden="true">
              <div
                className="ohmyui-toast__progress-bar"
                style={{ animationDuration: `${toast.duration}ms` }}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>,
  );
}
