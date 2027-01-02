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
 * @file skeleton.spec.tsx
 * @description Unit tests of Skeleton: the number of placeholders, the classes
 * of the props, the sizes from the props and the last line of a text, the
 * spinner, the layout, the loading message in each language and the skeleton
 * hidden from screen readers.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiSkeleton, type OhmyuiSkeletonProps } from './skeleton.js';

/** Renders a skeleton and returns its host, its group and its placeholders. */
function renderSkeleton(
  props: OhmyuiSkeletonProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiSkeleton {...props} />
    </OhmyuiI18nProvider>,
  );
  const host = container.querySelector('ohmyui-skeleton') as HTMLElement;
  return {
    host,
    group: host.querySelector('.ohmyui-skeleton') as HTMLElement,
    label: host.querySelector('.ohmyui-skeleton__label'),
    items: Array.from(
      host.querySelectorAll<HTMLElement>('.ohmyui-skeleton__item'),
    ),
  };
}

describe('Skeleton', () => {
  afterEach(() => cleanup());

  it('should render one line of text by default', () => {
    const { group, items } = renderSkeleton();
    expect(items.length).toBe(1);
    expect(group.className).toBe(
      'ohmyui-skeleton ohmyui-skeleton--text ohmyui-skeleton--md ohmyui-skeleton--rounded-md ohmyui-skeleton--shimmer',
    );
  });

  it('should render one placeholder per count, at least one', () => {
    expect(renderSkeleton({ count: 3 }).items.length).toBe(3);
    cleanup();
    expect(renderSkeleton({ count: 0 }).items.length).toBe(1);
  });

  it('should apply the classes of the props', () => {
    const { group } = renderSkeleton({
      variant: 'rect',
      size: 'lg',
      rounded: 'full',
      animation: 'wave',
      inline: true,
    });
    expect(group.className).toBe(
      'ohmyui-skeleton ohmyui-skeleton--rect ohmyui-skeleton--lg ohmyui-skeleton--rounded-full ohmyui-skeleton--wave ohmyui-skeleton--inline',
    );
  });

  it('should keep circles round whatever rounded says', () => {
    const { group } = renderSkeleton({ variant: 'circle', rounded: 'none' });
    expect(group.classList.contains('ohmyui-skeleton--circle')).toBe(true);
    expect(group.classList.contains('ohmyui-skeleton--rounded-none')).toBe(
      false,
    );
  });

  it('should set width and height from numbers and CSS lengths', () => {
    const { items } = renderSkeleton({ width: 120, height: '2rem' });
    expect(items[0].style.width).toBe('120px');
    expect(items[0].style.height).toBe('2rem');
  });

  it('should shorten the last line of a text with more lines', () => {
    const { items } = renderSkeleton({ count: 3, lastLineWidth: '40%' });
    expect(items[0].style.width).toBe('');
    expect(items[2].style.width).toBe('40%');
  });

  it('should keep the last line full for shapes other than text', () => {
    const { items } = renderSkeleton({ variant: 'rect', count: 2 });
    expect(items[1].style.width).toBe('');
  });

  it('should render a spinner in place of the placeholders', () => {
    const { host, group, items } = renderSkeleton({
      animation: 'spinner',
      count: 3,
      size: 'sm',
    });
    expect(items.length).toBe(0);
    expect(host.querySelectorAll('.ohmyui-skeleton__spinner').length).toBe(1);
    expect(group.className).toBe(
      'ohmyui-skeleton ohmyui-skeleton--sm ohmyui-skeleton--spinner',
    );
  });

  it('should set the gap only when given', () => {
    expect(renderSkeleton().group.style.gap).toBe('');
    cleanup();
    expect(renderSkeleton({ gap: '4px' }).group.style.gap).toBe('4px');
  });

  it('should be a status with a hidden message and hidden shapes', () => {
    const { host, group, label, items } = renderSkeleton();
    expect(group.getAttribute('role')).toBe('status');
    expect(label?.textContent).toBe('Loading content');
    expect(items[0].getAttribute('aria-hidden')).toBe('true');
    expect(host.hasAttribute('aria-hidden')).toBe(false);
  });

  it('should read the message in the current language or ariaLabel', () => {
    expect(renderSkeleton({}, 'it').label?.textContent).toBe(
      'Caricamento contenuto in corso',
    );
    cleanup();
    expect(
      renderSkeleton({ ariaLabel: 'Loading the profile' }).label?.textContent,
    ).toBe('Loading the profile');
  });

  it('should hide the whole skeleton with ariaHidden', () => {
    const { host } = renderSkeleton({ ariaHidden: true });
    expect(host.getAttribute('aria-hidden')).toBe('true');
  });
});
