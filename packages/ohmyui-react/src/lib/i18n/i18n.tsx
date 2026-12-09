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
 * @file i18n.tsx
 * @description Language of the texts of the components: OhmyuiI18nProvider,
 * which sets the language and replaces single texts for the components inside
 * it, and useOhmyuiI18n, which the components use to read their texts.
 * Without a provider the texts are in English.
 */

'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  OHMYUI_TRANSLATIONS,
  mergeMessages,
  type OhmyuiLocale,
  type OhmyuiMessages,
  type OhmyuiMessagesOverride,
} from '@ohmyopensource/ohmyui-core-js';

/** Current language and its texts. */
export interface OhmyuiI18nValue {
  /** Current language. */
  locale: OhmyuiLocale;
  /** Texts of the current language, with the replaced texts applied. */
  messages: OhmyuiMessages;
}

/** Props of OhmyuiI18nProvider. */
export interface OhmyuiI18nProviderProps {
  /** Language of the texts. English when not set. */
  locale?: OhmyuiLocale;
  /** Texts that replace the default ones, for each language. */
  messages?: Partial<Record<OhmyuiLocale, OhmyuiMessagesOverride>>;
  /** Part of the application whose components use this language. */
  children?: ReactNode;
}

const OhmyuiI18nContext = createContext<OhmyuiI18nValue>({
  locale: 'en',
  messages: OHMYUI_TRANSLATIONS.en,
});

/**
 * Sets the language of the texts of the components inside it and the texts
 * that replace the default ones. Changing `locale` updates every component
 * inside it.
 */
export function OhmyuiI18nProvider({
  locale = 'en',
  messages,
  children,
}: OhmyuiI18nProviderProps) {
  const override = messages?.[locale];
  const value = useMemo(
    () => ({
      locale,
      messages: mergeMessages(OHMYUI_TRANSLATIONS[locale], override),
    }),
    [locale, override],
  );
  return <OhmyuiI18nContext value={value}>{children}</OhmyuiI18nContext>;
}

/**
 * Current language and its texts: the ones of the closest
 * OhmyuiI18nProvider, or English without a provider.
 */
export function useOhmyuiI18n(): OhmyuiI18nValue {
  return useContext(OhmyuiI18nContext);
}
