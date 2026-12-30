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
 * @file merge-refs.ts
 * @description mergeRefs: one ref callback that gives an element to several
 * refs, so a component keeps its own ref to an element and passes the same
 * element to the `ref` prop of the application.
 */

import type { Ref, RefCallback } from 'react';

/**
 * Ref callback that gives the element to every ref, and clears them when
 * React removes the element. Create it once per set of refs, with `useMemo`:
 * a new callback at every render makes React detach and attach the refs
 * again.
 *
 * @param refs Refs that receive the element; `undefined` and `null` are
 * skipped.
 */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (element) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') {
        const cleanup = ref(element);
        return typeof cleanup === 'function' ? cleanup : () => ref(null);
      }
      if (ref) {
        ref.current = element;
        return () => {
          ref.current = null;
        };
      }
      return undefined;
    });
    return () => {
      for (const cleanup of cleanups) cleanup?.();
    };
  };
}
