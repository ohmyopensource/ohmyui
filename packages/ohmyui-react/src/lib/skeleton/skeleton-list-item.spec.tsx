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
 * @file skeleton-list-item.spec.tsx
 * @description Unit tests of SkeletonListItem: the status with its message,
 * the hidden placeholders and the size of the avatar circle.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import {
  OhmyuiSkeletonListItem,
  type OhmyuiSkeletonListItemProps,
} from './skeleton-list-item.js';

/** Renders a placeholder and returns its host element. */
function renderItem(props: OhmyuiSkeletonListItemProps = {}): HTMLElement {
  const { container } = render(<OhmyuiSkeletonListItem {...props} />);
  return container.querySelector('ohmyui-skeleton-list-item') as HTMLElement;
}

describe('SkeletonListItem', () => {
  afterEach(() => cleanup());

  it('should be one status with hidden placeholders', () => {
    const host = renderItem();
    expect(
      host.querySelector('.ohmyui-skeleton-list-item')?.getAttribute('role'),
    ).toBe('status');
    expect(
      host.querySelector('.ohmyui-skeleton-list-item__label')?.textContent,
    ).toBe('Loading content');
    const skeletons = Array.from(host.querySelectorAll('ohmyui-skeleton'));
    expect(skeletons.length).toBe(3);
    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should size the avatar circle', () => {
    const circle = renderItem({ avatarSize: 'lg' }).querySelector(
      '.ohmyui-skeleton--circle',
    );
    expect(circle?.classList.contains('ohmyui-skeleton--lg')).toBe(true);
  });
});
