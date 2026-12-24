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
 * @file collapsed-pages.spec.ts
 * @description Unit tests of the pages hidden in the middle of a path.
 */

import { describe, expect, it } from 'vitest';
import { collapsedPages } from './collapsed-pages.js';

describe('collapsedPages', () => {
  it('should hide the pages between the first and the last ones', () => {
    expect(collapsedPages(6, 4, 1, 2)).toEqual({ start: 1, end: 4 });
    expect(collapsedPages(6, 3, 2, 1)).toEqual({ start: 2, end: 5 });
  });

  it('should keep the path whole when it fits or never collapses', () => {
    expect(collapsedPages(6, 6, 1, 2)).toBeNull();
    expect(collapsedPages(6, 0, 1, 2)).toBeNull();
  });

  it('should keep the path whole when no page would be hidden', () => {
    expect(collapsedPages(6, 3, 3, 3)).toBeNull();
    expect(collapsedPages(6, 3, 5, 4)).toBeNull();
  });

  it('should read negative numbers as 0 and drop the decimals', () => {
    expect(collapsedPages(6, 4, -1, 2.9)).toEqual({ start: 0, end: 4 });
  });
});
