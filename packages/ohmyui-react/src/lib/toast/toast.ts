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
 * @file toast.ts
 * @description ohmyuiToast: shows success, error, warning, info and neutral
 * toasts from anywhere in the application, also outside of the components, and
 * closes them. ToastContainer renders them. It has the methods of ToastService
 * of the Angular library.
 */

'use client';

import type { ToastStore } from '@ohmyopensource/ohmyui-core-js';
import { toastStore } from './toast-store.js';

export { TOAST_POSITIONS as OHMYUI_TOAST_POSITIONS } from '@ohmyopensource/ohmyui-core-js';
export type {
  Toast as OhmyuiToast,
  ToastAction as OhmyuiToastAction,
  ToastOptions as OhmyuiToastOptions,
  ToastPosition as OhmyuiToastPosition,
  ToastVariant as OhmyuiToastVariant,
} from '@ohmyopensource/ohmyui-core-js';

/** What `ohmyuiToast` does. */
export type OhmyuiToastController = Pick<
  ToastStore,
  | 'show'
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'neutral'
  | 'dismiss'
  | 'dismissAll'
  | 'dismissPosition'
  | 'pause'
  | 'resume'
>;

/**
 * Toasts of the application: `ohmyuiToast.success('Saved')` shows one and
 * returns its identifier, `ohmyuiToast.dismiss(id)` closes it. Call it in the
 * browser, from a component or from any other code, with one
 * `<OhmyuiToastContainer />` in the application. A toast closes when its time
 * runs out, with its close button, Escape or a swipe, or with `dismiss()`. Its
 * time stops while the pointer is over it, while it has the focus and while it
 * is dragged.
 */
export const ohmyuiToast: OhmyuiToastController = toastStore;
