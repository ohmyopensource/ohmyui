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
 * @file i18n.spec.tsx
 * @description Unit tests of the translations: English without a provider,
 * the language set with OhmyuiI18nProvider, the replaced texts and the change
 * of language.
 */

import { afterEach, describe, expect, it } from 'vitest';
import type { ReactNode } from 'react';
import { cleanup, render, renderHook } from '@testing-library/react';
import { OHMYUI_TRANSLATIONS } from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiI18nProvider, useOhmyuiI18n } from './i18n.js';

/** Shows the language and two texts of the pagination. */
function Probe() {
  const { locale, messages } = useOhmyuiI18n();
  return (
    <output>{`${locale}: ${messages.pagination.rows}, ${messages.pagination.goTo}`}</output>
  );
}

describe('OhmyuiI18nProvider', () => {
  afterEach(() => cleanup());

  it('should use English without a provider', () => {
    const { result } = renderHook(() => useOhmyuiI18n());
    expect(result.current.locale).toBe('en');
    expect(result.current.messages).toEqual(OHMYUI_TRANSLATIONS.en);
  });

  it('should use the language of the provider', () => {
    const { result } = renderHook(() => useOhmyuiI18n(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <OhmyuiI18nProvider locale="it">{children}</OhmyuiI18nProvider>
      ),
    });
    expect(result.current.locale).toBe('it');
    expect(result.current.messages.pagination.rows).toBe('Righe');
  });

  it('should replace only the given texts of the current language', () => {
    const messages = { it: { pagination: { rows: 'Elementi' } } };
    const { container, rerender } = render(
      <OhmyuiI18nProvider locale="it" messages={messages}>
        <Probe />
      </OhmyuiI18nProvider>,
    );
    expect(container.textContent).toBe('it: Elementi, Vai a');
    rerender(
      <OhmyuiI18nProvider locale="en" messages={messages}>
        <Probe />
      </OhmyuiI18nProvider>,
    );
    expect(container.textContent).toBe('en: Rows, Go to');
  });
});
