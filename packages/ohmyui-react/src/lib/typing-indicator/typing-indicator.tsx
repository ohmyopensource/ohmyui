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
 * @file typing-indicator.tsx
 * @description TypingIndicator (`ohmyui-typing-indicator`): three dots that
 * move while someone is writing a message, in a bubble or alone, with a text
 * that says who is writing, read by screen readers, in eight colors and three
 * sizes. It renders the same HTML as TypingIndicatorComponent of the Angular
 * library.
 */

'use client';

import { createElement, type Ref } from 'react';
import { typingText } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Color of the dots. */
export type OhmyuiTypingIndicatorVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Look of the indicator: dots in a bubble like a message, or alone. */
export type OhmyuiTypingIndicatorAppearance = 'bubble' | 'plain';
/** Size of the dots and of the text. */
export type OhmyuiTypingIndicatorSize = 'sm' | 'md' | 'lg';

/** Props of TypingIndicator. */
export interface OhmyuiTypingIndicatorProps {
  /** Whether someone is writing. */
  active?: boolean;
  /** Names of the people who are writing. */
  names?: readonly string[];
  /** Whether the text is visible next to the dots; screen readers read it. */
  showText?: boolean;
  /** Look of the indicator. */
  appearance?: OhmyuiTypingIndicatorAppearance;
  /** Color of the dots. */
  variant?: OhmyuiTypingIndicatorVariant;
  /** Size of the dots and of the text. */
  size?: OhmyuiTypingIndicatorSize;
  /** Live region with the dots and the text. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Three dots that move while `active`, with a text that says who is writing:
 * "Luca is typing", "Luca and Anna are typing", "3 people are typing", or
 * "Someone is typing" without `names`. The indicator is a live region that
 * stays in the page when it is not active, so screen readers say the text each
 * time someone starts writing: keep it in the page and change `active` and
 * `names`. With less motion the dots fade instead of moving.
 */
export function OhmyuiTypingIndicator({
  active = true,
  names = [],
  showText = true,
  appearance = 'bubble',
  variant = 'primary',
  size = 'md',
  ref,
}: OhmyuiTypingIndicatorProps) {
  const texts = useOhmyuiI18n().messages.typingIndicator;
  return createElement(
    'ohmyui-typing-indicator',
    null,
    <div
      ref={ref}
      className={classNames({
        'ohmyui-typing-indicator': true,
        [`ohmyui-typing-indicator--${appearance}`]: true,
        [`ohmyui-typing-indicator--${variant}`]: true,
        [`ohmyui-typing-indicator--${size}`]: true,
        'ohmyui-typing-indicator--active': active,
      })}
      role="status"
    >
      {active ? (
        <>
          <span className="ohmyui-typing-indicator__dots" aria-hidden="true">
            <span className="ohmyui-typing-indicator__dot" />
            <span className="ohmyui-typing-indicator__dot" />
            <span className="ohmyui-typing-indicator__dot" />
          </span>
          <span
            className={classNames({
              'ohmyui-typing-indicator__text': true,
              'ohmyui-typing-indicator__text--hidden': !showText,
            })}
          >
            {typingText(names, texts)}
          </span>
        </>
      ) : null}
    </div>,
  );
}
