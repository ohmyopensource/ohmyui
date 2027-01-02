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
 * @file alert.spec.tsx
 * @description Unit tests of Alert: the classes of the props, the icon of each
 * variant, the live region role, the kind of message for screen readers, the
 * content and the actions, and the dismiss button of an alert that hides
 * itself or that the application controls.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiAlert, type OhmyuiAlertProps } from './alert.js';

/** Renders an alert and returns queries inside its host element. */
function renderAlert(props: OhmyuiAlertProps = {}, locale: 'en' | 'it' = 'en') {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiAlert {...props} />
    </OhmyuiI18nProvider>,
  );
  const host = container.querySelector('ohmyui-alert') as HTMLElement;
  const query = (selector: string) => host.querySelector<HTMLElement>(selector);
  return {
    host,
    query,
    alert: () => query('.ohmyui-alert'),
    role: () => query('.ohmyui-alert')?.getAttribute('role'),
    close: () => query('.ohmyui-alert__close') as HTMLButtonElement,
  };
}

describe('Alert', () => {
  afterEach(() => cleanup());

  it('should apply the classes of the props', () => {
    expect(renderAlert().alert()?.className).toBe(
      'ohmyui-alert ohmyui-alert--info ohmyui-alert--soft',
    );
    cleanup();
    const { alert } = renderAlert({
      variant: 'tertiary',
      appearance: 'filled',
      dismissible: true,
    });
    expect(alert()?.className).toBe(
      'ohmyui-alert ohmyui-alert--tertiary ohmyui-alert--filled ohmyui-alert--dismissible',
    );
  });

  it('should use the icon of the variant or the icon set', () => {
    const icon = (props: OhmyuiAlertProps) => {
      const { query } = renderAlert(props);
      const markup = query('ohmyui-card-icon svg')?.innerHTML;
      cleanup();
      return markup;
    };
    const kinds = ['info', 'success', 'warning', 'error'] as const;
    const icons = kinds.map((variant) => icon({ variant }));
    expect(new Set(icons).size).toBe(4);
    expect(icon({ variant: 'primary' })).toBe(icons[0]);
    const { query } = renderAlert({ icon: <i className="rocket" /> });
    expect(query('ohmyui-card-icon.ohmyui-alert__icon .rocket')).not.toBeNull();
    expect(query('ohmyui-card-icon svg')).toBeNull();
  });

  it('should hide the icon tile', () => {
    const { query } = renderAlert({ hideIcon: true });
    expect(query('ohmyui-card-icon')).toBeNull();
  });

  it('should be assertive for errors and warnings and polite otherwise', () => {
    for (const [variant, role] of [
      ['info', 'status'],
      ['error', 'alert'],
      ['warning', 'alert'],
    ] as const) {
      expect(renderAlert({ variant }).role()).toBe(role);
      cleanup();
    }
  });

  it('should follow the live prop', () => {
    expect(renderAlert({ live: 'assertive' }).role()).toBe('alert');
    cleanup();
    expect(renderAlert({ variant: 'error', live: 'polite' }).role()).toBe(
      'status',
    );
    cleanup();
    expect(renderAlert({ live: 'off' }).role()).toBeNull();
  });

  it('should read the kind of message in the current language', () => {
    const kind = (props: OhmyuiAlertProps, locale: 'en' | 'it') => {
      const { query } = renderAlert(props, locale);
      const text = query('.ohmyui-alert__kind')?.textContent;
      cleanup();
      return text;
    };
    expect(kind({ variant: 'error' }, 'en')).toBe('Error: ');
    expect(kind({ variant: 'primary' }, 'it')).toBe('Nota: ');
  });

  it('should render the title, the content and the actions', () => {
    const { host, query } = renderAlert({
      title: 'Update ready',
      children: 'Version 2.4 is ready to install.',
      actions: <button type="button">Install</button>,
    });
    expect(query('.ohmyui-alert__title')?.textContent).toBe('Update ready');
    expect(query('.ohmyui-alert__message')?.textContent).toBe(
      'Version 2.4 is ready to install.',
    );
    expect(query('.ohmyui-alert__actions button')?.textContent).toBe('Install');
    expect(host.hasAttribute('title')).toBe(false);
  });

  it('should leave out the title, the actions and the dismiss button', () => {
    const { query, close } = renderAlert({ children: 'Saved' });
    expect(query('.ohmyui-alert__title')).toBeNull();
    expect(query('.ohmyui-alert__actions')).toBeNull();
    expect(close()).toBeNull();
  });

  it('should label the dismiss button', () => {
    expect(
      renderAlert({ dismissible: true }).close().getAttribute('aria-label'),
    ).toBe('Dismiss alert');
    cleanup();
    expect(
      renderAlert({ dismissible: true, closeLabel: 'Hide the tip' })
        .close()
        .getAttribute('aria-label'),
    ).toBe('Hide the tip');
  });

  it('should hide itself when it is dismissed', () => {
    const onVisibleChange = vi.fn();
    const onDismissed = vi.fn();
    const { alert, close } = renderAlert({
      dismissible: true,
      onVisibleChange,
      onDismissed,
    });
    fireEvent.click(close());
    expect(alert()).toBeNull();
    expect(onVisibleChange).toHaveBeenCalledWith(false);
    expect(onDismissed).toHaveBeenCalledTimes(1);
  });

  it('should follow visible when the application controls it', () => {
    const onVisibleChange = vi.fn();
    const { alert, close } = renderAlert({
      dismissible: true,
      visible: true,
      onVisibleChange,
    });
    fireEvent.click(close());
    expect(onVisibleChange).toHaveBeenCalledWith(false);
    expect(alert()).not.toBeNull();
    cleanup();
    expect(renderAlert({ visible: false }).alert()).toBeNull();
  });
});
