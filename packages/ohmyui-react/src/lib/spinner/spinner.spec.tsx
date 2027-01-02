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
 * @file spinner.spec.tsx
 * @description Unit tests of Spinner: the classes of the props, the status
 * role, the loading message in each language or from `ariaLabel`, the visible
 * label, and the decorative spinner hidden from screen readers.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiSpinner, type OhmyuiSpinnerProps } from './spinner.js';

/** Renders a spinner and returns its parts. */
function renderSpinner(
  props: OhmyuiSpinnerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiSpinner {...props} />
    </OhmyuiI18nProvider>,
  );
  const query = (selector: string) => container.querySelector(selector);
  return {
    spinner: query('ohmyui-spinner > .ohmyui-spinner') as HTMLElement,
    ring: query('.ohmyui-spinner__ring'),
    message: query('.ohmyui-spinner__message'),
    label: query('.ohmyui-spinner__label'),
  };
}

describe('Spinner', () => {
  afterEach(() => cleanup());

  it('should apply the classes of the props', () => {
    expect(renderSpinner({ labelPosition: 'bottom' }).spinner.className).toBe(
      'ohmyui-spinner ohmyui-spinner--primary ohmyui-spinner--md',
    );
    cleanup();
    const { spinner } = renderSpinner({
      variant: 'current',
      size: 'xl',
      label: 'Loading',
      labelPosition: 'bottom',
    });
    expect(spinner.className).toBe(
      'ohmyui-spinner ohmyui-spinner--current ohmyui-spinner--xl ohmyui-spinner--label-bottom',
    );
  });

  it('should be a status with a hidden loading message', () => {
    const { spinner, ring, message } = renderSpinner();
    expect(spinner.getAttribute('role')).toBe('status');
    expect(message?.textContent).toBe('Loading');
    expect(ring?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should read the message in the current language or ariaLabel', () => {
    expect(renderSpinner({}, 'it').message?.textContent).toBe(
      'Caricamento in corso',
    );
    cleanup();
    expect(
      renderSpinner({ ariaLabel: 'Loading the invoices' }).message?.textContent,
    ).toBe('Loading the invoices');
  });

  it('should show the label in place of the hidden message', () => {
    const { label, message } = renderSpinner({ label: 'Saving the changes' });
    expect(label?.textContent).toBe('Saving the changes');
    expect(message).toBeNull();
  });

  it('should hide a decorative spinner from screen readers', () => {
    const { spinner, message } = renderSpinner({ decorative: true });
    expect(spinner.getAttribute('aria-hidden')).toBe('true');
    expect(spinner.hasAttribute('role')).toBe(false);
    expect(message).toBeNull();
  });

  it('should pass the class to the host element', () => {
    const { spinner } = renderSpinner({ className: 'page-spinner' });
    expect(spinner.parentElement?.className).toBe('page-spinner');
  });
});
