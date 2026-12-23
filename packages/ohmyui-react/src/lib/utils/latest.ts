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
 * @file latest.ts
 * @description useLatest: a ref that holds the value of the last render, for
 * the effects, the timers and the listeners that read props and state without
 * starting again when they change.
 */

import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Ref that holds the value of the last render. Read it in effects, timers and
 * listeners, not while rendering.
 *
 * @param value Value of the current render.
 */
export function useLatest<T>(value: T): RefObject<T> {
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  });
  return latest;
}
