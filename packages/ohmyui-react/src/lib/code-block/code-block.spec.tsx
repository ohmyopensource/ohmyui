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
 * @file code-block.spec.tsx
 * @description Unit tests of CodeBlock: the text and the colors of the lines,
 * the header, the copy, the line numbers, the highlighted lines, the region
 * when the code scrolls, the classes, the texts and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiCodeBlock, type OhmyuiCodeBlockProps } from './code-block.js';

const text = 'const a = 1;\nlet b = "x";';

/** Renders a block of code and returns functions that read its parts. */
function renderBlock(
  props: OhmyuiCodeBlockProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiCodeBlockProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiCodeBlock
        code={'const a = 1;\r\nlet b = "x";\n'}
        language="ts"
        {...next}
      />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  return {
    query,
    queryAll: (selector: string) =>
      Array.from(container.querySelectorAll<HTMLElement>(selector)),
    frame: query('.ohmyui-code-block__scroll'),
    update: (next: OhmyuiCodeBlockProps) => rerender(ui(next)),
  };
}

/**
 * Puts a ResizeObserver on the page, which jsdom does not have, and returns a
 * function that calls it, as a change of size does.
 */
function stubResizeObserver(): () => void {
  let resize: () => void = () => undefined;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
      constructor(callback: () => void) {
        resize = callback;
      }
    },
  );
  return () => act(() => resize());
}

describe('CodeBlock', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should show the code with its colors, without the last line break', () => {
    const { query, queryAll } = renderBlock();
    expect(query('code').textContent).toBe(text);
    expect(queryAll('.ohmyui-code-block__line').length).toBe(2);
    expect(query('.ohmyui-code-block__keyword').textContent).toBe('const');
    expect(query('.ohmyui-code-block__string').textContent).toBe('"x"');
    expect(queryAll('.ohmyui-code-block__gutter').length).toBe(0);
  });

  it('should show the language, or the file and the language', () => {
    const { query, update } = renderBlock();
    const title = query('.ohmyui-code-block__title');
    expect(title.textContent).toBe('TypeScript');
    expect(query('.ohmyui-code-block__language')).toBeNull();
    update({ filename: 'main.ts' });
    expect(title.textContent).toBe('main.ts');
    expect(title.classList.contains('ohmyui-code-block__title--file')).toBe(
      true,
    );
    expect(query('.ohmyui-code-block__language').textContent).toBe(
      'TypeScript',
    );
  });

  it('should copy the code shown', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const onCopied = vi.fn();
    const { query } = renderBlock({ onCopied });
    expect(query('ohmyui-copy-button').className).toBe(
      'ohmyui-code-block__copy',
    );
    const button = query('ohmyui-copy-button button');
    expect(button.getAttribute('aria-label')).toBe('Copy code');
    await act(async () => {
      fireEvent.click(button);
    });
    expect(writeText).toHaveBeenCalledExactlyOnceWith(text);
    expect(onCopied).toHaveBeenCalledExactlyOnceWith(text);
    Reflect.deleteProperty(window.navigator, 'clipboard');
  });

  it('should have no header without a title and without copying', () => {
    const { query } = renderBlock({ language: '', copyable: false });
    expect(query('.ohmyui-code-block__header')).toBeNull();
    expect(query('code').textContent).toBe(text);
  });

  it('should number the lines from startLine and highlight some', () => {
    const { query, queryAll } = renderBlock({
      lineNumbers: true,
      startLine: 9,
      highlight: [10],
    });
    const gutters = queryAll('.ohmyui-code-block__gutter');
    expect(gutters.map(({ dataset }) => dataset['line'])).toEqual(['9', '10']);
    expect(
      gutters.every((gutter) => gutter.getAttribute('aria-hidden') === 'true'),
    ).toBe(true);
    // The numbers are not in the text that a selection copies.
    expect(query('code').textContent).toBe(text);
    expect(
      queryAll('.ohmyui-code-block__line').map(({ classList }) =>
        classList.contains('ohmyui-code-block__line--highlighted'),
      ),
    ).toEqual([false, true]);
    expect(
      query('code').style.getPropertyValue('--ohmyui-code-block-digits'),
    ).toBe('2');
  });

  it('should be a focusable region only when it scrolls', () => {
    const resize = stubResizeObserver();
    const { frame, update } = renderBlock({ maxHeight: '200px' });
    expect(frame.style.maxHeight).toBe('200px');
    resize();
    expect(frame.hasAttribute('role')).toBe(false);
    expect(frame.hasAttribute('tabindex')).toBe(false);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(900);
    resize();
    expect(frame.getAttribute('role')).toBe('region');
    expect(frame.tabIndex).toBe(0);
    expect(frame.getAttribute('aria-label')).toBe('Code: TypeScript');
    update({ filename: 'main.ts' });
    expect(frame.getAttribute('aria-label')).toBe('Code: main.ts');
    update({ label: 'Example' });
    expect(frame.getAttribute('aria-label')).toBe('Example');
  });

  it('should set the classes and the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { query } = renderBlock({ ref, wrap: true, lineNumbers: true });
    expect(ref.current).toBe(query('ohmyui-code-block > div'));
    expect(ref.current?.className).toBe(
      'ohmyui-code-block ohmyui-code-block--wrap ohmyui-code-block--numbers',
    );
  });

  it('should use the texts of the current language', () => {
    const resize = stubResizeObserver();
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(900);
    const { query, frame } = renderBlock({ language: '' }, 'it');
    resize();
    expect(frame.getAttribute('aria-label')).toBe('Codice');
    expect(query('ohmyui-copy-button button').getAttribute('aria-label')).toBe(
      'Copia il codice',
    );
  });
});
