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
 * @file card-nav.spec.tsx
 * @description Unit tests of CardNav: the title, the optional subtitle and
 * icon, the decorative arrow, the button and link modes and the click.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Settings } from 'lucide-react';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiCardNav, type OhmyuiCardNavProps } from './card-nav.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(props: OhmyuiCardNavProps = {}, navigate = vi.fn()) {
  const { container } = render(
    <OhmyuiRouterProvider navigate={navigate}>
      <OhmyuiCardNav title="Settings" {...props} />
    </OhmyuiRouterProvider>,
  );
  const host = container.querySelector('ohmyui-card-nav') as HTMLElement;
  return {
    host,
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('CardNav', () => {
  afterEach(() => cleanup());

  it('should render the title and a decorative arrow', () => {
    const { host, query } = renderCard();
    expect(query('.ohmyui-card-nav__title')?.textContent).toBe('Settings');
    expect(query('.ohmyui-card-nav__arrow')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(query('.ohmyui-card-nav__subtitle')).toBeNull();
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(host.hasAttribute('title')).toBe(false);
  });

  it('should render the subtitle and the icon tile when set', () => {
    const { query } = renderCard({
      subtitle: 'Account and privacy',
      icon: <Settings />,
      variant: 'info',
    });
    expect(query('.ohmyui-card-nav__subtitle')?.textContent).toBe(
      'Account and privacy',
    );
    expect(
      query('.ohmyui-card-icon')?.classList.contains('ohmyui-card-icon--info'),
    ).toBe(true);
  });

  it('should be a button that calls onClicked in default mode', () => {
    const onClicked = vi.fn();
    const { query } = renderCard({ onClicked });
    const card = query('.ohmyui-card') as HTMLElement;
    expect(card.getAttribute('role')).toBe('button');
    expect(card.classList.contains('ohmyui-card--hoverable')).toBe(true);
    fireEvent.click(card);
    expect(onClicked).toHaveBeenCalledTimes(1);
  });

  it('should open an internal link with the router', () => {
    const navigate = vi.fn();
    const { query } = renderCard(
      { mode: 'link-internal', href: '/settings' },
      navigate,
    );
    const card = query('.ohmyui-card') as HTMLElement;
    expect(card.tagName).toBe('A');
    expect(card.getAttribute('role')).toBeNull();
    fireEvent.click(card);
    expect(navigate).toHaveBeenCalledWith('/settings');
  });

  it('should be an external link with a safe rel for a new tab', () => {
    const { query } = renderCard({
      mode: 'link-external',
      href: 'https://example.com',
      target: '_blank',
    });
    const card = query('.ohmyui-card');
    expect(card?.tagName).toBe('A');
    expect(card?.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
