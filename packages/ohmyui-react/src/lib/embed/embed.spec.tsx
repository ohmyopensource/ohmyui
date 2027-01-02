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
 * @file embed.spec.tsx
 * @description Unit tests of Embed: the iframe and its attributes, loading,
 * the addresses that are not embedded, a page that cannot load, the sandbox
 * levels, the permissions, a new iframe when they change, the server, the
 * height, the classes, the ref and the texts.
 */

import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiEmbed, type OhmyuiEmbedProps } from './embed.js';

const MAP = 'https://maps.example.com/embed?city=rome';

/** Renders an embed and returns queries inside its host element. */
function renderEmbed(props: OhmyuiEmbedProps = {}, locale: 'en' | 'it' = 'en') {
  const ui = (changes: OhmyuiEmbedProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiEmbed src={MAP} title="Map of Rome" {...props} {...changes} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui({}));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  return {
    query,
    frame: () => query<HTMLIFrameElement>('iframe'),
    frames: () => container.querySelectorAll('iframe').length,
    update: (changes: OhmyuiEmbedProps) => rerender(ui(changes)),
  };
}

describe('Embed', () => {
  afterEach(() => cleanup());

  it('should render a titled, sandboxed iframe that loads lazily', () => {
    const { frame } = renderEmbed();
    expect(frame().getAttribute('src')).toBe(MAP);
    expect(frame().title).toBe('Map of Rome');
    expect(frame().getAttribute('sandbox')).toBe(
      'allow-same-origin allow-scripts',
    );
    expect(frame().getAttribute('allow')).toBe('fullscreen');
    expect(frame().hasAttribute('allowfullscreen')).toBe(true);
    expect(frame().getAttribute('loading')).toBe('lazy');
    expect(frame().getAttribute('referrerpolicy')).toBe(
      'strict-origin-when-cross-origin',
    );
  });

  it('should show a spinner until the page has loaded', () => {
    const onLoaded = vi.fn();
    const { query, frame } = renderEmbed({ onLoaded });
    const overlay = query('.ohmyui-embed__overlay');
    expect(overlay.getAttribute('aria-hidden')).toBe('true');
    expect(overlay.textContent).toBe('Loading content');
    fireEvent.load(frame());
    expect(onLoaded).toHaveBeenCalledTimes(1);
    expect(query('.ohmyui-embed__overlay')).toBeNull();
    expect(query('.ohmyui-embed--loaded')).not.toBeNull();
  });

  it('should not embed addresses other than http and https', () => {
    const { query, frame, update } = renderEmbed();
    for (const src of ['mailto:ada@example.com', 'data:text/html,hi', '']) {
      update({ src });
      expect(frame()).toBeNull();
      expect(query('.ohmyui-embed__text').textContent).toBe(
        'This content could not be loaded.',
      );
      expect(query('.ohmyui-embed__link')).toBeNull();
    }
  });

  it('should offer a link when the page cannot load', () => {
    const onFailed = vi.fn();
    const { query, frame, update } = renderEmbed({ onFailed });
    fireEvent.error(frame());
    expect(onFailed).toHaveBeenCalledTimes(1);
    expect(frame()).toBeNull();
    const link = query<HTMLAnchorElement>('.ohmyui-embed__link');
    expect(link.href).toBe(MAP);
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
    expect(link.textContent).toBe('Open in a new tab');
    update({ errorMessage: 'The map is not available.' });
    expect(query('.ohmyui-embed__text').textContent).toBe(
      'The map is not available.',
    );
  });

  it('should set the sandbox level and the permissions', () => {
    const { frame, update } = renderEmbed({ sandbox: 'strict' });
    expect(frame().getAttribute('sandbox')).toBe('');
    update({ sandbox: 'forms' });
    expect(frame().getAttribute('sandbox')).toContain('allow-forms');
    update({ sandbox: 'none' });
    expect(frame().hasAttribute('sandbox')).toBe(false);
    update({
      allowCamera: true,
      allowMicrophone: true,
      allowAutoplay: true,
      allowFullscreen: false,
    });
    expect(frame().getAttribute('allow')).toBe('camera; microphone; autoplay');
    expect(frame().hasAttribute('allowfullscreen')).toBe(false);
  });

  it('should replace the iframe only when the browser must reload it', () => {
    const { query, frame, frames, update } = renderEmbed();
    const first = frame();
    fireEvent.load(first);
    update({ title: 'Map of Milan' });
    expect(frame()).toBe(first);
    expect(first.title).toBe('Map of Milan');
    update({ sandbox: 'strict' });
    const second = frame();
    expect(second).not.toBe(first);
    update({ sandbox: 'none' });
    expect(frame()).not.toBe(second);
    expect(frames()).toBe(1);
    expect(query('.ohmyui-embed--loading')).not.toBeNull();
  });

  it('should not render the iframe on the server', () => {
    const html = renderToString(<OhmyuiEmbed src={MAP} title="Map of Rome" />);
    expect(html).toContain('ohmyui-embed--loading');
    expect(html).not.toContain('<iframe');
  });

  it('should use a fixed height instead of the aspect ratio', () => {
    const { query } = renderEmbed({ height: 240 });
    const element = query('.ohmyui-embed');
    expect(element.style.height).toBe('240px');
    expect(element.classList).toContain('ohmyui-embed--ratio-auto');
    expect(element.classList).toContain('ohmyui-embed--fixed');
  });

  it('should set the shape, the ratio and the frame', () => {
    const { query } = renderEmbed({
      shape: 'square',
      ratio: '4/3',
      shadow: 'md',
      bordered: false,
    });
    expect(query('.ohmyui-embed').className).toBe(
      'ohmyui-embed ohmyui-embed--square ohmyui-embed--ratio-4-3 ohmyui-embed--shadow-md ohmyui-embed--loading',
    );
  });

  it('should pass the native iframe to the ref', () => {
    const ref = createRef<HTMLIFrameElement>();
    const { frame } = renderEmbed({ ref });
    expect(ref.current).toBe(frame());
  });

  it('should use the texts of the current language', () => {
    const { query, frame } = renderEmbed({ title: '' }, 'it');
    expect(frame().title).toBe('Contenuto incorporato');
    fireEvent.error(frame());
    expect(query('.ohmyui-embed__text').textContent).toBe(
      'Impossibile caricare questo contenuto.',
    );
    expect(query('.ohmyui-embed__link').textContent).toBe(
      'Apri in una nuova scheda',
    );
  });
});
