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
 * @file link.spec.tsx
 * @description Unit tests of Link: the host element and the defaults, the
 * internal links with and without a router, the external link icon, the rel
 * and the accessible label of links that open a new tab, and the label.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiLink, type OhmyuiLinkProps } from './link.js';

/** Renders a link and returns the link element. */
function renderLink(props: Partial<OhmyuiLinkProps> = {}): HTMLAnchorElement {
  const { container } = render(<OhmyuiLink href="/docs" {...props} />);
  return container.querySelector('ohmyui-link > a') as HTMLAnchorElement;
}

/** Stops the navigation of a clicked link, which jsdom does not implement. */
function stopNavigation(event: Event): void {
  event.preventDefault();
}

describe('Link', () => {
  afterEach(() => cleanup());

  it('should default to an internal link, primary variant, md size', () => {
    const link = renderLink();
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.className).toBe(
      'ohmyui-inline-link ohmyui-inline-link--primary ohmyui-inline-link--md',
    );
    expect(link.hasAttribute('target')).toBe(false);
    expect(link.hasAttribute('aria-label')).toBe(false);
  });

  it('should render the label text', () => {
    expect(renderLink({ label: 'Leggi la documentazione' }).textContent).toBe(
      'Leggi la documentazione',
    );
  });

  it('should keep the query string and the fragment of an internal href', () => {
    expect(
      renderLink({ href: '/docs?tab=api#install' }).getAttribute('href'),
    ).toBe('/docs?tab=api#install');
  });

  it('should not render an icon for internal links', () => {
    expect(
      renderLink({ mode: 'internal' }).querySelector(
        '.ohmyui-inline-link__icon',
      ),
    ).toBeNull();
  });

  it('should render an icon for external links', () => {
    expect(
      renderLink({ mode: 'external' }).querySelector(
        '.ohmyui-inline-link__icon',
      ),
    ).not.toBeNull();
  });

  it('should not render the icon when showExternalIcon is false', () => {
    expect(
      renderLink({
        mode: 'external',
        showExternalIcon: false,
      }).querySelector('.ohmyui-inline-link__icon'),
    ).toBeNull();
  });

  it('should use noopener noreferrer rel only when target is _blank', () => {
    const blank = renderLink({ mode: 'external' });
    expect(blank.getAttribute('target')).toBe('_blank');
    expect(blank.getAttribute('rel')).toBe('noopener noreferrer');
    cleanup();
    const self = renderLink({ mode: 'external', target: '_self' });
    expect(self.getAttribute('target')).toBe('_self');
    expect(self.hasAttribute('rel')).toBe(false);
  });

  it('should say that an external link opens a new tab', () => {
    expect(
      renderLink({ mode: 'external', label: 'GitHub' }).getAttribute(
        'aria-label',
      ),
    ).toBe('GitHub (opens in a new tab)');
  });

  it('should say it in the language of the provider', () => {
    const { container } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiLink href="https://github.com" mode="external" label="GitHub" />
      </OhmyuiI18nProvider>,
    );
    expect(container.querySelector('a')?.getAttribute('aria-label')).toBe(
      'GitHub (si apre in una nuova scheda)',
    );
  });

  it('should have no accessible label for external links in the same tab', () => {
    expect(
      renderLink({ mode: 'external', target: '_self' }).hasAttribute(
        'aria-label',
      ),
    ).toBe(false);
  });

  it('should open an internal href with the router on a plain click', () => {
    const navigate = vi.fn();
    const { container } = render(
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiLink href="/docs?tab=api" label="Docs" />
      </OhmyuiRouterProvider>,
    );
    const link = container.querySelector('a') as HTMLAnchorElement;
    expect(fireEvent.click(link)).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/docs?tab=api');
  });

  it('should leave a click with a modifier key to the browser', () => {
    const navigate = vi.fn();
    const { container } = render(
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiLink href="/docs" label="Docs" />
      </OhmyuiRouterProvider>,
    );
    document.addEventListener('click', stopNavigation);
    fireEvent.click(container.querySelector('a') as HTMLAnchorElement, {
      ctrlKey: true,
    });
    document.removeEventListener('click', stopNavigation);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should not use the router for external links', () => {
    const navigate = vi.fn();
    const { container } = render(
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiLink href="https://github.com" mode="external" label="GitHub" />
      </OhmyuiRouterProvider>,
    );
    document.addEventListener('click', stopNavigation);
    fireEvent.click(container.querySelector('a') as HTMLAnchorElement);
    document.removeEventListener('click', stopNavigation);
    expect(navigate).not.toHaveBeenCalled();
  });
});
