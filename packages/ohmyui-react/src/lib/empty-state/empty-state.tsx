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
 * @file empty-state.tsx
 * @description EmptyState (`ohmyui-empty-state`): the message shown in place
 * of a list, a table or search results with nothing to show, with an icon
 * tile, a title, a description and actions, in eight colors, three sizes and
 * two appearances. It renders the same HTML as EmptyStateComponent of the
 * Angular library.
 */

import { createElement, type ReactNode, type Ref } from 'react';
import { Inbox } from 'lucide-react';
import { clampHeadingLevel } from '@ohmyopensource/ohmyui-core-js';

/** Color of the icon tile. */
export type EmptyStateVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the tile and of the text. */
export type EmptyStateSize = 'sm' | 'md' | 'lg';
/** Look of the area: on the page (`plain`) or inside a dashed border. */
export type EmptyStateAppearance = 'plain' | 'dashed';

/** Props of EmptyState. */
export interface EmptyStateProps {
  /**
   * Icon in the tile, such as `<SearchX />` from lucide-react, an inbox by
   * default. `null` leaves the tile out.
   */
  icon?: ReactNode;
  /** Title of the message. */
  title?: string;
  /** Text under the title. */
  description?: string;
  /** Color of the icon tile. */
  variant?: EmptyStateVariant;
  /** Size of the tile and of the text. */
  size?: EmptyStateSize;
  /** Look of the area. */
  appearance?: EmptyStateAppearance;
  /** Level of the heading of the title, from 1 to 6. */
  headingLevel?: number;
  /** Actions in a row at the end, such as a Button. */
  actions?: ReactNode;
  /** More content, between the description and the actions. */
  children?: ReactNode;
  /** Area inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Message shown in place of content that is not there: an empty list, a table
 * without rows, a search without results. It has an icon in a colored tile, a
 * title, a description, more content and actions, centered in the width of
 * its container. The title is a heading of `headingLevel`.
 */
export function EmptyState({
  icon = <Inbox />,
  title = '',
  description = '',
  variant = 'primary',
  size = 'md',
  appearance = 'plain',
  headingLevel = 3,
  actions,
  children,
  ref,
}: EmptyStateProps) {
  return createElement(
    'ohmyui-empty-state',
    null,
    <div
      ref={ref}
      className={`ohmyui-empty-state ohmyui-empty-state--${variant} ohmyui-empty-state--${size} ohmyui-empty-state--${appearance}`}
    >
      {icon ? (
        <span className="ohmyui-empty-state__tile" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className="ohmyui-empty-state__text">
        {title ? (
          <p
            className="ohmyui-empty-state__title"
            role="heading"
            aria-level={clampHeadingLevel(headingLevel)}
          >
            {title}
          </p>
        ) : null}
        {description ? (
          <p className="ohmyui-empty-state__description">{description}</p>
        ) : null}
      </div>
      {children}
      <div className="ohmyui-empty-state__actions">{actions}</div>
    </div>,
  );
}
