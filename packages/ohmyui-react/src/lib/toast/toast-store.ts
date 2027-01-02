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
 * @file toast-store.ts
 * @description Toasts of the application, shared by `ohmyuiToast`, which shows
 * and closes them, and by ToastContainer, which renders them. It is not part of
 * the public API.
 */

import { ToastStore } from '@ohmyopensource/ohmyui-core-js';

/** Toasts of the application, in the browser. */
export const toastStore = new ToastStore();
