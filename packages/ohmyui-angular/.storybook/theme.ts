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
 * @file theme.ts
 * @description Theme selector of the Storybook toolbar: the `theme` global and
 * the decorator that applies the light or the dark theme to the preview.
 */

import type { Decorator, Preview } from '@storybook/angular-vite';

/** Class that turns on the dark theme of the tokens and of the components. */
const DARK_THEME_CLASS = 'dark-theme';

/** `theme` global, shown as a menu in the toolbar. */
export const themeGlobalTypes: Preview['globalTypes'] = {
  theme: {
    description: 'Color theme of the components',
    toolbar: {
      title: 'Theme',
      icon: 'contrast',
      items: [
        { value: 'light', title: 'Light', icon: 'sun' },
        { value: 'dark', title: 'Dark', icon: 'moon' },
      ],
      dynamicTitle: true,
    },
  },
};

/** Decorators that apply the `theme` global to the body of the preview. */
export const themeDecorators: Decorator[] = [
  (storyFn, { globals }) => {
    document.body.classList.toggle(
      DARK_THEME_CLASS,
      globals['theme'] === 'dark',
    );
    return storyFn();
  },
];
