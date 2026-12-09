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
 * @file locale.tsx
 * @description Language selector of the Storybook toolbar: the `locale` global
 * and the decorator that wraps every story in OhmyuiI18nProvider with the
 * chosen language.
 */

import type { Decorator, Preview } from '@storybook/react-vite';
import { OhmyuiI18nProvider, type OhmyuiLocale } from '../src';

/** `locale` global, shown as a menu in the toolbar. */
export const localeGlobalTypes: Preview['globalTypes'] = {
  locale: {
    description: 'Language of the texts of the components',
    toolbar: {
      title: 'Language',
      icon: 'globe',
      items: [
        { value: 'en', title: 'English' },
        { value: 'it', title: 'Italiano' },
      ],
      dynamicTitle: true,
    },
  },
};

/** Decorators that apply the `locale` global to every story. */
export const localeDecorators: Decorator[] = [
  (Story, { globals }) => (
    <OhmyuiI18nProvider
      locale={(globals['locale'] as OhmyuiLocale | undefined) ?? 'en'}
    >
      <Story />
    </OhmyuiI18nProvider>
  ),
];
