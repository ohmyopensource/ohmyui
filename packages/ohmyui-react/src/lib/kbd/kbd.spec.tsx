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
 * @file kbd.spec.tsx
 * @description Unit tests of Kbd: the classes of the props, one key from the
 * content, and a combination of keys with its separator.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiKbd, type OhmyuiKbdProps } from './kbd.js';

/** Renders the keys and returns their texts. */
function renderKeys(props: OhmyuiKbdProps) {
  const { container } = render(<OhmyuiKbd {...props} />);
  const texts = (selector: string) =>
    Array.from(container.querySelectorAll(selector), (el) => el.textContent);
  return {
    root: container.querySelector('ohmyui-kbd > kbd') as HTMLElement,
    keys: texts('kbd.ohmyui-kbd__key'),
    separators: texts('.ohmyui-kbd__separator'),
  };
}

describe('Kbd', () => {
  afterEach(() => cleanup());

  it('should apply the classes of the props', () => {
    expect(renderKeys({ children: 'Esc' }).root.className).toBe(
      'ohmyui-kbd ohmyui-kbd--neutral ohmyui-kbd--md',
    );
    cleanup();
    const { root } = renderKeys({
      children: 'Esc',
      variant: 'info',
      size: 'lg',
    });
    expect(root.className).toBe('ohmyui-kbd ohmyui-kbd--info ohmyui-kbd--lg');
  });

  it('should render one key from the content', () => {
    const { keys, separators } = renderKeys({ children: 'Esc' });
    expect(keys).toEqual(['Esc']);
    expect(separators).toEqual([]);
  });

  it('should render a combination of keys in kbd elements', () => {
    const { keys, separators } = renderKeys({ keys: ['Ctrl', 'Shift', 'P'] });
    expect(keys).toEqual(['Ctrl', 'Shift', 'P']);
    expect(separators).toEqual(['+', '+']);
  });

  it('should use the separator set', () => {
    const { separators } = renderKeys({ keys: ['G', 'D'], separator: 'then' });
    expect(separators).toEqual(['then']);
  });
});
