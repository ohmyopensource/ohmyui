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
 * @file card.spec.tsx
 * @description Unit tests of Card: classes, the element rendered for each
 * mode, the button behavior of a clickable card with mouse and keyboard, the
 * accessible label, the internal link with and without a router, the link
 * attributes and the hidden note of a link that opens a new tab.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';

/** Renders a card and returns its element. */
function renderCard(props: OhmyuiCardProps = {}): HTMLElement {
  const { container } = render(<OhmyuiCard {...props} />);
  return container.querySelector('ohmyui-card > .ohmyui-card') as HTMLElement;
}

describe('Card', () => {
  afterEach(() => cleanup());

  it('should use the default variant and md sizes by default', () => {
    const card = renderCard({ children: 'Report' });
    expect(card.tagName).toBe('DIV');
    expect(card.textContent).toBe('Report');
    expect(card.className).toBe(
      'ohmyui-card ohmyui-card--default ohmyui-card--pad-md ohmyui-card--shadow-md ohmyui-card--radius-md ohmyui-card--bordered',
    );
  });

  it('should apply the classes of the props', () => {
    const card = renderCard({
      variant: 'success',
      padding: 'lg',
      shadow: 'none',
      radius: 'sm',
      bordered: false,
      accentBar: true,
      stretchHeight: true,
    });
    expect(card.className).toBe(
      'ohmyui-card ohmyui-card--success ohmyui-card--pad-lg ohmyui-card--shadow-none ohmyui-card--radius-sm ohmyui-card--accent-bar ohmyui-card--stretch',
    );
  });

  it('should be a plain container when it is not interactive', () => {
    const onClicked = vi.fn();
    const card = renderCard({ ariaLabel: 'Report', onClicked });
    expect(card.getAttribute('role')).toBeNull();
    expect(card.getAttribute('tabindex')).toBeNull();
    expect(card.getAttribute('aria-label')).toBeNull();
    fireEvent.click(card);
    expect(fireEvent.keyDown(card, { key: 'Enter' })).toBe(true);
    expect(onClicked).not.toHaveBeenCalled();
  });

  it('should rise on hover when hoverable, without becoming a button', () => {
    const card = renderCard({ hoverable: true });
    expect(card.classList.contains('ohmyui-card--hoverable')).toBe(true);
    expect(card.classList.contains('ohmyui-card--clickable')).toBe(false);
    expect(card.getAttribute('role')).toBeNull();
  });

  it('should act as a button when clickable', () => {
    const onClicked = vi.fn();
    const card = renderCard({
      clickable: true,
      ariaLabel: 'Open the report',
      onClicked,
    });
    expect(card.getAttribute('role')).toBe('button');
    expect(card.getAttribute('tabindex')).toBe('0');
    expect(card.getAttribute('aria-label')).toBe('Open the report');
    expect(card.classList.contains('ohmyui-card--clickable')).toBe(true);
    expect(card.classList.contains('ohmyui-card--hoverable')).toBe(true);
    fireEvent.click(card);
    expect(onClicked).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyDown(card, { key: 'Enter' })).toBe(false);
    expect(onClicked).toHaveBeenCalledTimes(2);
    // Space does not scroll the page, and activates when released.
    expect(fireEvent.keyDown(card, { key: ' ' })).toBe(false);
    expect(onClicked).toHaveBeenCalledTimes(2);
    fireEvent.keyUp(card, { key: ' ' });
    expect(onClicked).toHaveBeenCalledTimes(3);
  });

  it('should render an external link with a safe rel for a new tab', () => {
    const card = renderCard({
      mode: 'link-external',
      href: 'https://example.com',
      target: '_blank',
      children: 'Example',
    });
    expect(card.tagName).toBe('A');
    expect(card.getAttribute('href')).toBe('https://example.com');
    expect(card.getAttribute('target')).toBe('_blank');
    expect(card.getAttribute('rel')).toBe('noopener noreferrer');
    expect(card.getAttribute('role')).toBeNull();
    expect(card.getAttribute('aria-label')).toBeNull();
    expect(card.classList.contains('ohmyui-card--clickable')).toBe(true);
    expect(card.querySelector('.ohmyui-card__hint')?.textContent).toBe(
      '(opens in a new tab)',
    );
  });

  it('should have no note when an external link opens in the same tab', () => {
    const card = renderCard({
      mode: 'link-external',
      href: 'https://example.com',
      children: 'Example',
    });
    expect(card.querySelector('.ohmyui-card__hint')).toBeNull();
    expect(card.hasAttribute('rel')).toBe(false);
  });

  it('should open an internal href with the router on a plain click', () => {
    const navigate = vi.fn();
    const { container } = render(
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiCard mode="link-internal" href="/reports?month=11#summary">
          Report
        </OhmyuiCard>
      </OhmyuiRouterProvider>,
    );
    const card = container.querySelector('.ohmyui-card') as HTMLElement;
    expect(card.tagName).toBe('A');
    expect(card.getAttribute('href')).toBe('/reports?month=11#summary');
    expect(fireEvent.click(card)).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/reports?month=11#summary');
  });

  it('should pass the card element to ref', () => {
    const ref = createRef<HTMLElement>();
    expect(renderCard({ ref })).toBe(ref.current);
  });
});
