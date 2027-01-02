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
 * @file card-status.spec.tsx
 * @description Unit tests of CardStatus: the accent bar and colors of the
 * state, the default and custom icons, the optional title and description,
 * the content and the click.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Bell } from 'lucide-react';
import {
  OhmyuiCardStatus,
  type OhmyuiCardStatusProps,
  type OhmyuiCardStatusVariant,
} from './card-status.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(props: OhmyuiCardStatusProps = {}) {
  const { container } = render(<OhmyuiCardStatus {...props} />);
  const host = container.querySelector('ohmyui-card-status') as HTMLElement;
  return {
    host,
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('CardStatus', () => {
  afterEach(() => cleanup());

  it('should show the accent bar and the colors of the state', () => {
    const { query } = renderCard({ variant: 'error' });
    const card = query('.ohmyui-card');
    expect(card?.classList.contains('ohmyui-card--error')).toBe(true);
    expect(card?.classList.contains('ohmyui-card--accent-bar')).toBe(true);
    expect(
      query('.ohmyui-card-icon')?.classList.contains('ohmyui-card-icon--error'),
    ).toBe(true);
  });

  it('should use the icon of the state when no icon is set', () => {
    const icons: Record<OhmyuiCardStatusVariant, string> = {
      success: 'lucide-circle-check',
      warning: 'lucide-triangle-exclamation-point',
      error: 'lucide-circle-x',
      info: 'lucide-info',
      neutral: 'lucide-info',
    };
    for (const [variant, icon] of Object.entries(icons)) {
      const { query } = renderCard({
        variant: variant as OhmyuiCardStatusVariant,
      });
      expect(query('svg')?.classList.contains(icon)).toBe(true);
    }
  });

  it('should use the icon that is set', () => {
    const { query } = renderCard({ icon: <Bell /> });
    expect(query('svg')?.classList.contains('lucide-bell')).toBe(true);
  });

  it('should render the title, the description and the content', () => {
    const { host, query } = renderCard({
      title: 'Payment received',
      description: 'The invoice is paid.',
      children: <button type="button">Open</button>,
    });
    expect(query('.ohmyui-card-status__title')?.textContent).toBe(
      'Payment received',
    );
    expect(query('.ohmyui-card-status__description')?.textContent).toBe(
      'The invoice is paid.',
    );
    expect(query('.ohmyui-card-status__content > button')).not.toBeNull();
    expect(host.hasAttribute('title')).toBe(false);
  });

  it('should leave out the title and the description when empty', () => {
    const { query } = renderCard();
    expect(query('.ohmyui-card-status__title')).toBeNull();
    expect(query('.ohmyui-card-status__description')).toBeNull();
  });

  it('should call onClicked when the clickable card is clicked', () => {
    const onClicked = vi.fn();
    const { query } = renderCard({ clickable: true, onClicked });
    fireEvent.click(query('.ohmyui-card') as HTMLElement);
    expect(onClicked).toHaveBeenCalledTimes(1);
  });
});
