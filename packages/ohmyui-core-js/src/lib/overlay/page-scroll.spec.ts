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
 * @file page-scroll.spec.ts
 * @description Unit tests of the scroll lock of the page: the styles kept
 * and given back, and the locks of several overlays at once.
 */

import { describe, it, expect, afterEach } from 'vitest';
import { lockPageScroll, unlockPageScroll } from './page-scroll.js';

describe('page scroll lock', () => {
  afterEach(() => {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  });

  it('should stop the scroll and give back the styles of the page', () => {
    document.body.style.overflow = 'auto';
    lockPageScroll(document);
    expect(document.body.style.overflow).toBe('hidden');
    unlockPageScroll(document);
    expect(document.body.style.overflow).toBe('auto');
  });

  it('should keep the lock until the last overlay closes', () => {
    lockPageScroll(document);
    lockPageScroll(document);
    unlockPageScroll(document);
    expect(document.body.style.overflow).toBe('hidden');
    unlockPageScroll(document);
    expect(document.body.style.overflow).toBe('');
    unlockPageScroll(document);
    expect(document.body.style.overflow).toBe('');
  });
});
