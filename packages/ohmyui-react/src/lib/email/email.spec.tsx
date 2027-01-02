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
 * @file email.spec.tsx
 * @description Unit tests of Email: the host element and the defaults, the
 * mailto URL with subject and body, the visible text, the accessible label
 * in English and Italian, and the icon.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiEmail, type OhmyuiEmailProps } from './email.js';

const ADDRESS = 'ciao@ohmyopensource.dev';

/** Renders an email link and returns the link element. */
function renderEmail(props: Partial<OhmyuiEmailProps> = {}): HTMLAnchorElement {
  const { container } = render(<OhmyuiEmail email={ADDRESS} {...props} />);
  return container.querySelector('ohmyui-email > a') as HTMLAnchorElement;
}

describe('Email', () => {
  afterEach(() => cleanup());

  it('should render a link in the host element', () => {
    expect(renderEmail()).not.toBeNull();
  });

  it('should default to primary variant, md size, icon and underline', () => {
    const link = renderEmail();
    expect(link.className).toBe(
      'ohmyui-email-link ohmyui-email-link--primary ohmyui-email-link--md ohmyui-email-link--underline',
    );
    expect(link.querySelector('.ohmyui-email-link__icon')).not.toBeNull();
  });

  it('should build a plain mailto href with no subject and body', () => {
    expect(renderEmail().getAttribute('href')).toBe(`mailto:${ADDRESS}`);
  });

  it('should include the subject in the mailto href', () => {
    expect(
      renderEmail({ subject: 'Richiesta di supporto' }).getAttribute('href'),
    ).toBe(`mailto:${ADDRESS}?subject=Richiesta%20di%20supporto`);
  });

  it('should include the subject and the body in the mailto href', () => {
    expect(
      renderEmail({ subject: 'Ciao', body: 'Ho una domanda' }).getAttribute(
        'href',
      ),
    ).toBe(`mailto:${ADDRESS}?subject=Ciao&body=Ho%20una%20domanda`);
  });

  it('should show the address when there is no label', () => {
    expect(renderEmail().textContent).toBe(ADDRESS);
  });

  it('should show the custom label', () => {
    expect(renderEmail({ label: 'Scrivici' }).textContent).toBe('Scrivici');
  });

  it('should name the link with the full address', () => {
    expect(renderEmail().getAttribute('aria-label')).toBe(
      `Send an email to ${ADDRESS}`,
    );
  });

  it('should start the name with the custom label and add the address', () => {
    expect(
      renderEmail({ label: 'Contattaci' }).getAttribute('aria-label'),
    ).toBe(`Contattaci, send an email to ${ADDRESS}`);
  });

  it('should name the link in the language of the provider', () => {
    const { container } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiEmail email={ADDRESS} />
      </OhmyuiI18nProvider>,
    );
    expect(container.querySelector('a')?.getAttribute('aria-label')).toBe(
      `Invia email a ${ADDRESS}`,
    );
  });

  it('should not render the icon when showIcon is false', () => {
    expect(
      renderEmail({ showIcon: false }).querySelector(
        '.ohmyui-email-link__icon',
      ),
    ).toBeNull();
  });

  it('should leave out the underline class when underline is false', () => {
    expect(renderEmail({ underline: false }).classList).not.toContain(
      'ohmyui-email-link--underline',
    );
  });
});
