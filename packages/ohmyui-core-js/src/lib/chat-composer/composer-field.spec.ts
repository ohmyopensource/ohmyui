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
 * @file composer-field.spec.ts
 * @description Unit tests of the field where a message is written: its height
 * with the text and its new width. The sizes are simulated, as jsdom has no
 * layout.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitField, followWidth } from './composer-field.js';

/** Sets the height of the text, or the width, of the elements. */
function mockSize(name: 'scrollHeight' | 'clientWidth', value: number): void {
  vi.spyOn(Element.prototype, name, 'get').mockReturnValue(value);
}

describe('fitField', () => {
  const field = document.createElement('textarea');

  beforeEach(() => {
    field.style.cssText = 'line-height: 20px; padding: 4px; border: 1px solid';
    document.body.append(field);
  });

  afterEach(() => {
    field.remove();
    vi.restoreAllMocks();
  });

  it('should grow with the text', () => {
    mockSize('scrollHeight', 48);
    fitField(field, 6);
    expect(field.style.height).toBe('50px');
    expect(field.style.overflowY).toBe('hidden');
  });

  it('should scroll after the last line', () => {
    mockSize('scrollHeight', 208);
    fitField(field, 3);
    expect(field.style.height).toBe('70px');
    expect(field.style.overflowY).toBe('auto');
  });

  it('should keep the rows of a hidden field', () => {
    fitField(field, 3);
    expect(field.style.height).toBe('');
  });
});

describe('followWidth', () => {
  let resize: () => void = () => undefined;
  const disconnect = vi.fn();

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: () => void) {
          resize = callback;
        }
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('should tell the new widths and not the new heights', () => {
    mockSize('clientWidth', 300);
    const onChange = vi.fn();
    const stop = followWidth(document.createElement('div'), onChange);
    resize();
    expect(onChange).not.toHaveBeenCalled();
    mockSize('clientWidth', 200);
    resize();
    resize();
    expect(onChange).toHaveBeenCalledOnce();
    stop();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
