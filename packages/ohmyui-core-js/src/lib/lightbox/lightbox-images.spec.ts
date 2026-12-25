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
 * @file lightbox-images.spec.ts
 * @description Unit tests of the keys of a lightbox and of the loading of the
 * images next to the one shown.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  lightboxAction,
  preloadNeighbors,
  type LightboxImage,
} from './lightbox-images.js';

/** Key pressed with some modifiers. */
const press = (key: string, modifiers: Partial<KeyboardEvent> = {}) => ({
  key,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...modifiers,
});

describe('lightboxAction', () => {
  it('should follow the direction of the text with the arrows', () => {
    expect(lightboxAction(press('ArrowLeft'), false)).toBe('previous');
    expect(lightboxAction(press('ArrowRight'), false)).toBe('next');
    expect(lightboxAction(press('ArrowLeft'), true)).toBe('next');
    expect(lightboxAction(press('ArrowRight'), true)).toBe('previous');
  });

  it('should know the other keys', () => {
    const actions = ['Home', 'End', '+', '=', '-', '0', 'a'].map((key) =>
      lightboxAction(press(key), false),
    );
    expect(actions).toEqual([
      'first',
      'last',
      'zoomIn',
      'zoomIn',
      'zoomOut',
      'fit',
      null,
    ]);
  });

  it('should leave the shortcuts of the browser', () => {
    expect(lightboxAction(press('+', { ctrlKey: true }), false)).toBeNull();
    expect(lightboxAction(press('ArrowLeft', { altKey: true }), false)).toBe(
      null,
    );
  });
});

describe('preloadNeighbors', () => {
  const images: LightboxImage[] = ['a', 'b', 'c', 'd'].map((name) => ({
    src: `/${name}.jpg`,
    alt: name,
  }));

  /** Addresses of the images that a call loads. */
  function loaded(list: LightboxImage[], current: number): string[] {
    const created: HTMLImageElement[] = [];
    const create = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((name: string) => {
      const element = create(name);
      if (element instanceof HTMLImageElement) created.push(element);
      return element;
    });
    preloadNeighbors(list, current);
    return created.map((image) => image.getAttribute('src') ?? '');
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should load the images on the two sides', () => {
    expect(loaded(images, 1)).toEqual(['/c.jpg', '/a.jpg']);
  });

  it('should go on from the other side at the ends', () => {
    expect(loaded(images, 0)).toEqual(['/b.jpg', '/d.jpg']);
  });

  it('should load each image once', () => {
    expect(loaded(images.slice(0, 2), 0)).toEqual(['/b.jpg']);
    vi.restoreAllMocks();
    expect(loaded(images.slice(0, 1), 0)).toEqual([]);
  });
});
