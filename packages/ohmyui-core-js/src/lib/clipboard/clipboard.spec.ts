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
 * @file clipboard.spec.ts
 * @description Unit tests of the copy of a text and of an image. The clipboard
 * is simulated.
 */

import { describe, expect, it, vi } from 'vitest';
import { copyImage, copyText, type ClipboardView } from './clipboard.js';

/** Item of the clipboard that keeps what it receives. */
class FakeItem {
  constructor(readonly parts: Record<string, Promise<Blob>>) {}
}

/** Window with only a clipboard and its items. */
const viewWith = (clipboard?: object, ClipboardItem?: unknown) =>
  ({ navigator: { clipboard }, ClipboardItem }) as unknown as ClipboardView;

describe('copyText', () => {
  it('should write the text', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    await copyText('Hello', viewWith({ writeText }));
    expect(writeText).toHaveBeenCalledExactlyOnceWith('Hello');
  });

  it('should fail without a clipboard or when the browser refuses', async () => {
    await expect(copyText('Hello', null)).rejects.toThrow('not available');
    await expect(copyText('Hello', viewWith())).rejects.toThrow();
    const writeText = () => Promise.reject(new Error('denied'));
    await expect(copyText('Hello', viewWith({ writeText }))).rejects.toThrow(
      'denied',
    );
  });
});

describe('copyImage', () => {
  it('should write the image while it is being made', async () => {
    const image = Promise.resolve(new Blob());
    const write = vi.fn<(items: FakeItem[]) => Promise<void>>();
    await copyImage(() => image, viewWith({ write }, FakeItem));
    const [[item]] = write.mock.calls[0];
    expect(item.parts).toEqual({ 'image/png': image });
  });

  it('should not make the image without a clipboard for images', async () => {
    const makeImage = vi.fn(() => Promise.resolve(new Blob()));
    await expect(copyImage(makeImage, viewWith({}))).rejects.toThrow();
    await expect(
      copyImage(makeImage, viewWith(undefined, FakeItem)),
    ).rejects.toThrow('not available');
    expect(makeImage).not.toHaveBeenCalled();
  });
});
