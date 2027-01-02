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
 * @file skeleton-card.spec.tsx
 * @description Unit tests of SkeletonCard: the status with its message, the
 * hidden placeholders, the optional icon tile and the props passed to the
 * card.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import {
  OhmyuiSkeletonCard,
  type OhmyuiSkeletonCardProps,
} from './skeleton-card.js';

/** Renders a placeholder and returns its host element. */
function renderCard(props: OhmyuiSkeletonCardProps = {}): HTMLElement {
  const { container } = render(<OhmyuiSkeletonCard {...props} />);
  return container.querySelector('ohmyui-skeleton-card') as HTMLElement;
}

describe('SkeletonCard', () => {
  afterEach(() => cleanup());

  it('should be one status with the loading message', () => {
    const host = renderCard();
    expect(
      host.querySelector('.ohmyui-skeleton-card')?.getAttribute('role'),
    ).toBe('status');
    expect(
      host.querySelector('.ohmyui-skeleton-card__label')?.textContent,
    ).toBe('Loading content');
    cleanup();
    expect(
      renderCard({ ariaLabel: 'Loading the courses' }).querySelector(
        '.ohmyui-skeleton-card__label',
      )?.textContent,
    ).toBe('Loading the courses');
  });

  it('should hide the placeholders from screen readers', () => {
    const skeletons = Array.from(
      renderCard().querySelectorAll('ohmyui-skeleton'),
    );
    expect(skeletons.length).toBe(3);
    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should leave out the icon tile when withIcon is false', () => {
    const host = renderCard({ withIcon: false });
    expect(host.querySelectorAll('ohmyui-skeleton').length).toBe(2);
    expect(host.querySelector('.ohmyui-skeleton--rect')).toBeNull();
  });

  it('should pass its props to the card', () => {
    const card = renderCard({ padding: 'lg', shadow: 'sm' }).querySelector(
      '.ohmyui-card',
    );
    expect(card?.classList.contains('ohmyui-card--pad-lg')).toBe(true);
    expect(card?.classList.contains('ohmyui-card--shadow-sm')).toBe(true);
  });
});
