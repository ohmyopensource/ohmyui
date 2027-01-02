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
 * @file toast-container.tsx
 * @description ToastContainer (`ohmyui-toast-container`): the stacks of the
 * toasts of `ohmyuiToast`, one for each screen position in use, inside one
 * region named "Notifications", and the live regions that read each new toast
 * to screen readers, politely or, for errors and warnings, at once. Its props
 * are the defaults of every toast. It renders the same HTML as
 * ToastContainerComponent of the Angular library.
 */

'use client';

import { createElement, useLayoutEffect, useSyncExternalStore } from 'react';
import {
  TOAST_POSITIONS,
  isUrgentToast,
  toastAnnouncement,
  type OhmyuiToastConfig,
  type Toast,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiToastItem } from './toast-item.js';
import { toastStore } from './toast-store.js';

/** Props of ToastContainer: the defaults of every toast. */
export type OhmyuiToastContainerProps = OhmyuiToastConfig;

/** Toasts of the page that the server renders. */
const NO_TOASTS: readonly Toast[] = [];

/**
 * Shows the toasts of `ohmyuiToast`. Place it once, at the root of the
 * application. Each position in use has its own fixed stack; at the bottom
 * positions the stack grows upwards. Below 480px the stacks take the whole
 * width of the screen.
 */
export function OhmyuiToastContainer({
  duration,
  errorDuration,
  position,
  maxPerPosition,
}: OhmyuiToastContainerProps) {
  const texts = useOhmyuiI18n().messages.toast;
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    () => toastStore.toasts,
    () => NO_TOASTS,
  );

  useLayoutEffect(() => {
    toastStore.configure({ duration, errorDuration, position, maxPerPosition });
    return () => toastStore.configure({});
  }, [duration, errorDuration, position, maxPerPosition]);

  /** Texts of the toasts for one of the live regions. */
  const announcements = (urgent: boolean) =>
    toasts
      .filter((toast) => isUrgentToast(toast) === urgent)
      .map((toast) => <p key={toast.id}>{toastAnnouncement(toast, texts)}</p>);

  return createElement(
    'ohmyui-toast-container',
    null,
    <>
      {toasts.length > 0 ? (
        <div
          className="ohmyui-toast-container__region"
          role="region"
          aria-label={texts.label}
        >
          {TOAST_POSITIONS.map((stack) => {
            const stacked = toasts.filter((toast) => toast.position === stack);
            return stacked.length > 0 ? (
              <div
                key={stack}
                className={`ohmyui-toast-container__stack ohmyui-toast-container__stack--${stack}`}
              >
                {stacked.map((toast) => (
                  <OhmyuiToastItem key={toast.id} toast={toast} />
                ))}
              </div>
            ) : null;
          })}
        </div>
      ) : null}
      <div className="ohmyui-toast-container__announcer" aria-live="polite">
        {announcements(false)}
      </div>
      <div className="ohmyui-toast-container__announcer" aria-live="assertive">
        {announcements(true)}
      </div>
    </>,
  );
}
