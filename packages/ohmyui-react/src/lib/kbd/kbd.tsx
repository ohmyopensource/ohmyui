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
 * @file kbd.tsx
 * @description Kbd (`ohmyui-kbd`): a keyboard key, or a combination of keys
 * joined by a separator, drawn as key caps in eight colors and four sizes. It
 * renders the same HTML as KbdComponent of the Angular library.
 */

import { createElement, type ReactNode } from 'react';

/** Color of the key caps. */
export type OhmyuiKbdVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the key caps: 16, 20, 24 or 28 pixels high. */
export type OhmyuiKbdSize = 'xs' | 'sm' | 'md' | 'lg';

/** Props of Kbd. */
export interface OhmyuiKbdProps {
  /**
   * Keys of a combination, such as `['Ctrl', 'K']`. Empty for one key taken
   * from the content.
   */
  keys?: string[];
  /** Text between the keys of a combination. */
  separator?: string;
  /** Color of the key caps. */
  variant?: OhmyuiKbdVariant;
  /** Size of the key caps. */
  size?: OhmyuiKbdSize;
  /** Name of the key, when `keys` is empty. */
  children?: ReactNode;
}

/**
 * Keyboard input, in `kbd` elements as HTML defines them: one key from the
 * content, or a combination of keys from `keys`.
 */
export function OhmyuiKbd({
  keys = [],
  separator = '+',
  variant = 'neutral',
  size = 'md',
  children,
}: OhmyuiKbdProps) {
  return createElement(
    'ohmyui-kbd',
    null,
    <kbd className={`ohmyui-kbd ohmyui-kbd--${variant} ohmyui-kbd--${size}`}>
      {keys.length > 0 ? (
        keys.map((key, index) => (
          <span key={index} className="ohmyui-kbd__item">
            {index > 0 ? (
              <span className="ohmyui-kbd__separator">{separator}</span>
            ) : null}
            <kbd className="ohmyui-kbd__key">{key}</kbd>
          </span>
        ))
      ) : (
        <kbd className="ohmyui-kbd__key">{children}</kbd>
      )}
    </kbd>,
  );
}
