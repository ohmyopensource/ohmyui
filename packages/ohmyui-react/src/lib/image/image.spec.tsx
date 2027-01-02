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
 * @file image.spec.tsx
 * @description Unit tests of Image: loading, the loaded image, the
 * placeholder with and without a text alternative, the description and the
 * caption, the loading attributes, the classes, the ref, the texts and an
 * image that ended loading before React was listening.
 */

import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiImage, type OhmyuiImageProps } from './image.js';

/** Renders an image and returns queries inside its host element. */
function renderImage(props: OhmyuiImageProps = {}, locale: 'en' | 'it' = 'en') {
  const ui = (changes: OhmyuiImageProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiImage src="photo.jpg" alt="A lake" {...props} {...changes} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui({}));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  return {
    query,
    img: () => query<HTMLImageElement>('img'),
    has: (name: string) =>
      query('.ohmyui-image').classList.contains(`ohmyui-image--${name}`),
    update: (changes: OhmyuiImageProps) => rerender(ui(changes)),
  };
}

describe('Image', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should show a spinner while the image loads', () => {
    const { query, img, has } = renderImage();
    expect(img().getAttribute('src')).toBe('photo.jpg');
    expect(img().alt).toBe('A lake');
    expect(img().getAttribute('loading')).toBe('lazy');
    expect(img().getAttribute('decoding')).toBe('async');
    expect(query('.ohmyui-image__overlay').getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(query('.ohmyui-image__spinner')).not.toBeNull();
    expect(has('loading')).toBe(true);
  });

  it('should show the image once it has loaded', () => {
    const onLoaded = vi.fn();
    const { query, img, has } = renderImage({ onLoaded });
    fireEvent.load(img());
    fireEvent.load(img());
    expect(onLoaded).toHaveBeenCalledTimes(1);
    expect(query('.ohmyui-image__overlay')).toBeNull();
    expect(has('loaded')).toBe(true);
  });

  it('should replace an image that cannot load with a placeholder', () => {
    const onFailed = vi.fn();
    const { query, img, update } = renderImage({ onFailed });
    fireEvent.error(img());
    expect(onFailed).toHaveBeenCalledTimes(1);
    expect(img()).toBeNull();
    const placeholder = query('.ohmyui-image__placeholder');
    expect(placeholder.getAttribute('role')).toBe('img');
    expect(placeholder.getAttribute('aria-label')).toBe(
      'A lake, Image unavailable',
    );
    expect(placeholder.textContent).toBe('Image unavailable');
    update({ src: 'other.jpg' });
    expect(img().getAttribute('src')).toBe('other.jpg');
    expect(query('.ohmyui-image__placeholder')).toBeNull();
  });

  it('should keep the placeholder of a decorative image silent', () => {
    const { query, img } = renderImage({ src: '', alt: '' });
    expect(img()).toBeNull();
    const placeholder = query('.ohmyui-image__placeholder');
    expect(placeholder.getAttribute('role')).toBeNull();
    expect(placeholder.getAttribute('aria-hidden')).toBe('true');
  });

  it('should link the description and make a captioned image a figure', () => {
    const { query, img, update } = renderImage();
    expect(query('figure').getAttribute('role')).toBe('none');
    update({ description: 'A still lake', caption: 'Lago di Braies' });
    const description = query('.ohmyui-image__description');
    expect(description.textContent).toBe('A still lake');
    expect(img().getAttribute('aria-describedby')).toBe(description.id);
    expect(query('figure').getAttribute('role')).toBeNull();
    expect(query('figcaption').textContent).toBe('Lago di Braies');
  });

  it('should load eagerly and pass the intrinsic size', () => {
    const { img } = renderImage({ lazy: false, width: '800', height: '600' });
    expect(img().getAttribute('loading')).toBe('eager');
    expect(img().getAttribute('width')).toBe('800');
    expect(img().getAttribute('height')).toBe('600');
  });

  it('should set the shape, the ratio, the fit and the frame', () => {
    const { query } = renderImage({
      shape: 'circle',
      ratio: '3/2',
      fit: 'contain',
      shadow: 'lg',
      bordered: true,
    });
    expect(query('.ohmyui-image').className).toBe(
      'ohmyui-image ohmyui-image--circle ohmyui-image--ratio-3-2 ohmyui-image--shadow-lg ohmyui-image--contain ohmyui-image--loading ohmyui-image--bordered',
    );
  });

  it('should pass the native image to the ref', () => {
    const ref = createRef<HTMLImageElement>();
    const { img } = renderImage({ ref });
    expect(ref.current).toBe(img());
  });

  it('should use the texts of the current language', () => {
    const { query } = renderImage({ src: '' }, 'it');
    expect(query('.ohmyui-image__placeholder-text').textContent).toBe(
      'Immagine non disponibile',
    );
  });

  it('should show an image that loaded before React was listening', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<OhmyuiImage src="photo.jpg" />);
    document.body.appendChild(container);
    const prototype = HTMLImageElement.prototype;
    vi.spyOn(prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(prototype, 'src', 'set').mockImplementation(function (
      this: HTMLImageElement,
    ) {
      this.dispatchEvent(new Event('load'));
    });
    render(<OhmyuiImage src="photo.jpg" />, { container, hydrate: true });
    expect(container.querySelector('.ohmyui-image--loaded')).not.toBeNull();
  });
});
