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
 * @file card-stat.spec.tsx
 * @description Unit tests of CardStat: the figure with prefix and suffix, the
 * optional label and icon, the trend with its direction for screen readers in
 * each language, and the props passed to the card.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { User } from 'lucide-react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiCardStat, type OhmyuiCardStatProps } from './card-stat.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(
  props: OhmyuiCardStatProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiCardStat {...props} />
    </OhmyuiI18nProvider>,
  );
  const host = container.querySelector('ohmyui-card-stat') as HTMLElement;
  return (selector: string) => host.querySelector<HTMLElement>(selector);
}

describe('CardStat', () => {
  afterEach(() => cleanup());

  it('should render the figure with its prefix, suffix and label', () => {
    const query = renderCard({
      value: '48.2',
      prefix: '€',
      suffix: 'k',
      label: 'Revenue',
    });
    expect(query('.ohmyui-card-stat__figure')?.textContent).toBe('€48.2k');
    expect(query('.ohmyui-card-stat__label')?.textContent).toBe('Revenue');
  });

  it('should show only the figure when the rest is empty', () => {
    const query = renderCard();
    expect(query('.ohmyui-card-stat__value')?.textContent).toBe('0');
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(query('.ohmyui-card-stat__affix')).toBeNull();
    expect(query('.ohmyui-card-stat__label')).toBeNull();
    expect(query('.ohmyui-card-stat__trend')).toBeNull();
  });

  it('should render the icon tile in the colors of the variant', () => {
    const query = renderCard({ icon: <User />, variant: 'warning' });
    expect(
      query('.ohmyui-card-icon')?.classList.contains(
        'ohmyui-card-icon--warning',
      ),
    ).toBe(true);
    expect(query('ohmyui-card-icon')?.getAttribute('class')).toBe(
      'ohmyui-card-stat__icon',
    );
    expect(
      query('.ohmyui-card')?.classList.contains('ohmyui-card--warning'),
    ).toBe(true);
  });

  it('should pass its props to the card', () => {
    const query = renderCard({
      padding: 'lg',
      shadow: 'sm',
      bordered: false,
      accentBar: true,
      stretchHeight: true,
    });
    expect(query('.ohmyui-card')?.className).toBe(
      'ohmyui-card ohmyui-card--default ohmyui-card--pad-lg ohmyui-card--shadow-sm ohmyui-card--radius-md ohmyui-card--accent-bar ohmyui-card--stretch',
    );
  });

  it('should announce the trend direction instead of the arrow', () => {
    const query = renderCard({ trend: { direction: 'down', value: '-4%' } });
    const trend = query('.ohmyui-card-stat__trend');
    expect(trend?.classList.contains('ohmyui-card-stat__trend--down')).toBe(
      true,
    );
    expect(trend?.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(query('.ohmyui-card-stat__sr-only')?.textContent).toBe('Decrease');
    expect(trend?.textContent).toBe('Decrease -4%');
  });

  it('should announce each direction in the current language', () => {
    const label = (direction: 'up' | 'down' | 'neutral', locale: 'en' | 'it') =>
      renderCard(
        { trend: { direction, value: '1' } },
        locale,
      )('.ohmyui-card-stat__sr-only')?.textContent;
    expect(label('up', 'en')).toBe('Increase');
    expect(label('neutral', 'en')).toBe('No change');
    expect(label('up', 'it')).toBe('In aumento');
    expect(label('down', 'it')).toBe('In calo');
    expect(label('neutral', 'it')).toBe('Invariato');
  });
});
