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
 * @file preview.ts
 * @description Storybook preview parameters of the React library, the same as
 * the Angular library: the control matchers, the order of the sidebar
 * sections, Components before Drafts, the rules of the Accessibility panel,
 * and the language and theme selectors of the toolbar.
 */

import type { Preview } from '@storybook/react-vite';
import { localeDecorators, localeGlobalTypes } from './locale';
import { themeDecorators, themeGlobalTypes } from './theme';

const preview: Preview = {
  globalTypes: { ...localeGlobalTypes, ...themeGlobalTypes },
  initialGlobals: { locale: 'en', theme: 'light' },
  decorators: [...themeDecorators, ...localeDecorators],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: ['Components', 'Drafts'],
      },
    },
    a11y: {
      // Same rules as tools/storybook-a11y.mjs, the check of the CI.
      options: {
        runOnly: {
          type: 'tag',
          values: [
            'wcag2a',
            'wcag2aa',
            'wcag21a',
            'wcag21aa',
            'wcag22aa',
            'best-practice',
          ],
        },
      },
    },
  },
};

export default preview;
