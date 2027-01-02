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
 * @file skeleton-stat.spec.tsx
 * @description Unit tests of SkeletonStat: the status with its message, the
 * hidden placeholders and the props passed to the card.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import {
  OhmyuiSkeletonStat,
  type OhmyuiSkeletonStatProps,
} from './skeleton-stat.js';

/** Renders a placeholder and returns its host element. */
function renderStat(props: OhmyuiSkeletonStatProps = {}): HTMLElement {
  const { container } = render(<OhmyuiSkeletonStat {...props} />);
  return container.querySelector('ohmyui-skeleton-stat') as HTMLElement;
}

describe('SkeletonStat', () => {
  afterEach(() => cleanup());

  it('should be one status with hidden placeholders', () => {
    const host = renderStat();
    expect(
      host.querySelector('.ohmyui-skeleton-stat')?.getAttribute('role'),
    ).toBe('status');
    expect(
      host.querySelector('.ohmyui-skeleton-stat__label')?.textContent,
    ).toBe('Loading content');
    const skeletons = Array.from(host.querySelectorAll('ohmyui-skeleton'));
    expect(skeletons.length).toBe(3);
    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should pass its props to the card', () => {
    const card = renderStat({ shadow: 'none', bordered: false }).querySelector(
      '.ohmyui-card',
    );
    expect(card?.classList.contains('ohmyui-card--shadow-none')).toBe(true);
    expect(card?.classList.contains('ohmyui-card--bordered')).toBe(false);
  });
});
