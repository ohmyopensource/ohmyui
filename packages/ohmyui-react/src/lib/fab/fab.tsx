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
 * @file fab.tsx
 * @description Fab (`ohmyui-fab`): a floating action button, round with an
 * icon or extended with its label, inline or fixed to a corner of the
 * viewport, in eight colors and three sizes. It renders the same HTML as
 * FabComponent of the Angular library.
 */

'use client';

import {
  createElement,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Plus } from 'lucide-react';
import { classNames } from '../utils/class-names.js';

/** Color of a floating action button. */
export type OhmyuiFabVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of a floating action button: 40, 56 or 64 pixels. */
export type OhmyuiFabSize = 'sm' | 'md' | 'lg';
/**
 * Place of a floating action button: in the flow of the page (`inline`) or
 * fixed to a corner of the viewport, on the side where lines start or end.
 */
export type OhmyuiFabPlacement =
  'inline' | 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start';
/** Kind of popup that a floating action button opens. */
export type OhmyuiFabPopup = 'menu' | 'dialog' | 'listbox';

/** Props of Fab. */
export interface OhmyuiFabProps {
  /**
   * Icon of the button, such as `<Pencil />` from lucide-react, a plus by
   * default. `null` leaves it out.
   */
  icon?: ReactNode;
  /**
   * Name of the action. It is the accessible name of the button, and the
   * visible text with `extended`.
   */
  label: string;
  /** Whether the button shows its label beside the icon. */
  extended?: boolean;
  /** Color of the button. */
  variant?: OhmyuiFabVariant;
  /** Size of the button. */
  size?: OhmyuiFabSize;
  /** Place of the button. */
  placement?: OhmyuiFabPlacement;
  /** Whether the button is disabled. */
  disabled?: boolean;
  /** Type of the native button. */
  type?: 'button' | 'submit' | 'reset';
  /**
   * Whether the popup that the button opens is open (`aria-expanded`). Leave
   * it out when the button opens nothing.
   */
  ariaExpanded?: boolean;
  /** Id of the element that the button opens (`aria-controls`). */
  ariaControls?: string;
  /** Kind of popup that the button opens (`aria-haspopup`). */
  ariaHaspopup?: OhmyuiFabPopup;
  /** Called when the button is clicked. */
  onClicked?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Native button. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Floating action button: the main action of a page, as a round button with
 * an icon or, with `extended`, a pill with the icon and the label. The label
 * is always the accessible name, hidden on screen when the button is round.
 * It sits in the flow of the page or, with `placement`, in a corner of the
 * viewport above the content, away from the safe areas of the screen.
 */
export function OhmyuiFab({
  icon = <Plus />,
  label,
  extended = false,
  variant = 'primary',
  size = 'md',
  placement = 'inline',
  disabled = false,
  type = 'button',
  ariaExpanded,
  ariaControls = '',
  ariaHaspopup,
  onClicked,
  ref,
}: OhmyuiFabProps) {
  const host: HTMLAttributes<HTMLElement> & {
    'data-placement': OhmyuiFabPlacement;
  } = { 'data-placement': placement };
  const classes = classNames({
    'ohmyui-fab': true,
    [`ohmyui-fab--${variant}`]: true,
    [`ohmyui-fab--${size}`]: true,
    'ohmyui-fab--extended': extended,
  });
  return createElement(
    'ohmyui-fab',
    host,
    <button
      ref={ref}
      className={classes}
      type={type}
      disabled={disabled}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls || undefined}
      aria-haspopup={ariaHaspopup}
      onClick={onClicked}
    >
      {icon ? (
        <span className="ohmyui-fab__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="ohmyui-fab__label">{label}</span>
    </button>,
  );
}
