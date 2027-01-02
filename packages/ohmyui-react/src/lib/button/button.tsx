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
 * @file button.tsx
 * @description Button (`ohmyui-button`): a button, an internal link or an
 * external link with the same look, in eleven variants, four sizes and five
 * corner radii, with icons, a ripple, and loading and succeeded states. It
 * renders the same HTML as ButtonComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { CircleCheck, LoaderCircle } from 'lucide-react';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { classNames } from '../utils/class-names.js';

/** Color variant of a button. */
export type OhmyuiButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'ghost'
  | 'outline'
  | 'outline-error'
  | 'flat';
/** Size of a button. */
export type OhmyuiButtonSize = 'xs' | 'sm' | 'md' | 'lg';
/** Corner radius of a button. */
export type OhmyuiButtonRounded = 'none' | 'sm' | 'md' | 'lg' | 'full';
/**
 * Element rendered by a button: a native `<button>` (`button`), a link to a
 * path of the application (`link-internal`) or a link to another site
 * (`link-external`).
 */
export type OhmyuiButtonMode = 'button' | 'link-internal' | 'link-external';
/** Type of the native `<button>`. */
export type OhmyuiButtonType = 'button' | 'submit' | 'reset';
/** Side of the label where the icon sits. */
export type OhmyuiButtonIconPosition = 'left' | 'right';
/** Look of a button in the succeeded state. */
export type OhmyuiButtonSucceededStyle = 'filled' | 'ghost';

/** Props of Button. */
export interface OhmyuiButtonProps {
  /** Text of the button. */
  label?: string;
  /** Color variant. */
  variant?: OhmyuiButtonVariant;
  /** Size of the button. */
  size?: OhmyuiButtonSize;
  /** Corner radius. */
  rounded?: OhmyuiButtonRounded;
  /** Whether the button fills the width of its container. */
  fullWidth?: boolean;
  /** Icon shown next to the label: a lucide-react icon, such as `<Plus />`. */
  icon?: ReactNode;
  /** Side of the label where the icon sits. */
  iconPosition?: OhmyuiButtonIconPosition;
  /**
   * Whether the button shows only the icon, as a square. Set `ariaLabel` too:
   * the button has no visible text.
   */
  iconOnly?: boolean;
  /** Whether the button is disabled. */
  disabled?: boolean;
  /** Whether the button shows a spinner and ignores clicks. */
  loading?: boolean;
  /**
   * Whether the action of the button completed successfully. The button
   * then shows a check icon and ignores clicks.
   */
  succeeded?: boolean;
  /** Look of the button in the succeeded state. */
  succeededStyle?: OhmyuiButtonSucceededStyle;
  /** Text shown in the succeeded state. When empty, the label is kept. */
  succeededLabel?: string;
  /** Element rendered: a native button, an internal link or an external link. */
  mode?: OhmyuiButtonMode;
  /** Type of the native button, used when `mode` is `button`. */
  type?: OhmyuiButtonType;
  /**
   * Destination of the link: the path of the application, with an optional
   * query string, when `mode` is `link-internal`, or the URL when `mode` is
   * `link-external`. Internal links open with the router of
   * OhmyuiRouterProvider when there is one.
   */
  href?: string;
  /** Browsing context of an external link. */
  target?: '_self' | '_blank';
  /** Accessible label. When empty, the visible text is used. */
  ariaLabel?: string;
  /** Called on click, unless the button is disabled, loading or succeeded. */
  onClicked?: (event: MouseEvent<HTMLElement>) => void;
  /** Native button or link rendered by the component. */
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

/** Ripple of a click: its size and its position inside the button. */
interface Ripple {
  /** Number of the click, so that a new click starts a new ripple. */
  key: number;
  /** Diameter, in pixels. */
  size: number;
  /** Left side, in pixels from the left side of the button. */
  left: number;
  /** Top side, in pixels from the top side of the button. */
  top: number;
}

/** Time after which a ripple is removed if its animation does not end. */
const RIPPLE_TIMEOUT = 600;

/**
 * Button, internal link or external link with the same look.
 *
 * Internal links open with the router of OhmyuiRouterProvider, or load the
 * page as plain links do when there is no provider.
 */
export function OhmyuiButton({
  label = '',
  variant = 'primary',
  size = 'md',
  rounded = 'md',
  fullWidth = false,
  icon,
  iconPosition = 'left',
  iconOnly = false,
  disabled = false,
  loading = false,
  succeeded = false,
  succeededStyle = 'filled',
  succeededLabel = '',
  mode = 'button',
  type = 'button',
  href = '',
  target = '_self',
  ariaLabel = '',
  onClicked,
  ref,
}: OhmyuiButtonProps) {
  const router = useOhmyuiRouter();
  const [ripple, setRipple] = useState<Ripple | null>(null);

  // A ripple whose animation does not end, for example in a hidden button,
  // is removed after a while.
  useEffect(() => {
    if (!ripple) return undefined;
    const timer = setTimeout(() => setRipple(null), RIPPLE_TIMEOUT);
    return () => clearTimeout(timer);
  }, [ripple]);

  /** Whether the button ignores clicks: disabled, loading or succeeded. */
  const isInert = disabled || loading || succeeded;
  /** Visible text: the succeeded label in the succeeded state, if set. */
  const displayLabel = succeeded && succeededLabel ? succeededLabel : label;
  const hasIcon = Boolean(icon);
  const showsIcon = hasIcon && !loading && !succeeded;

  const classes = classNames({
    'ohmyui-btn': true,
    [`ohmyui-btn--${variant}`]: !succeeded,
    'ohmyui-btn--succeeded-filled': succeeded && succeededStyle === 'filled',
    'ohmyui-btn--succeeded-ghost': succeeded && succeededStyle === 'ghost',
    [`ohmyui-btn--${size}`]: true,
    [`ohmyui-btn--rounded-${rounded}`]: true,
    'ohmyui-btn--full-width': fullWidth,
    'ohmyui-btn--disabled': disabled,
    'ohmyui-btn--loading': loading,
    'ohmyui-btn--icon-only': iconOnly,
    'ohmyui-btn--icon-right': hasIcon && iconPosition === 'right' && !iconOnly,
  });

  /**
   * Starts the ripple animation from the click position, unless the button
   * ignores clicks or the user asks the system to reduce motion.
   */
  function startRipple(event: MouseEvent<HTMLElement>): void {
    const element = event.currentTarget;
    const query = '(prefers-reduced-motion: reduce)';
    const reducesMotion =
      element.ownerDocument.defaultView?.matchMedia?.(query).matches ?? false;
    if (isInert || reducesMotion) return;
    const diameter = Math.max(element.clientWidth, element.clientHeight);
    const radius = diameter / 2;
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - radius;
    const y = event.clientY - rect.top - radius;
    setRipple((current) => ({
      key: (current?.key ?? 0) + 1,
      size: diameter,
      left: x,
      top: y,
    }));
  }

  /**
   * Calls `onClicked` and starts the ripple, or stops the click when the
   * button is disabled, loading or succeeded. A plain click on an internal
   * link opens its path with the router, if there is one.
   */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    if (isInert) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClicked?.(event);
    startRipple(event);
    if (mode === 'link-internal' && router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(href);
    }
  }

  /**
   * Activates a link with Space, as a button: Enter already activates a
   * link. Space does not scroll the page, and a held key activates the link
   * once.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLAnchorElement>): void {
    if (event.key !== ' ') return;
    event.preventDefault();
    if (!isInert && !event.repeat) event.currentTarget.click();
  }

  const content = (
    <>
      {loading && (
        <span className="ohmyui-btn__spinner" aria-hidden="true">
          <LoaderCircle />
        </span>
      )}
      {succeeded && !loading && (
        <span
          className="ohmyui-btn__icon ohmyui-btn__icon--left"
          aria-hidden="true"
        >
          <CircleCheck />
        </span>
      )}
      {showsIcon && iconPosition === 'left' && (
        <span
          className="ohmyui-btn__icon ohmyui-btn__icon--left"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      {!iconOnly && <span className="ohmyui-btn__label">{displayLabel}</span>}
      {showsIcon && iconPosition === 'right' && (
        <span
          className="ohmyui-btn__icon ohmyui-btn__icon--right"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      {ripple && (
        <span
          key={ripple.key}
          className="ohmyui-btn__ripple"
          style={{
            width: ripple.size,
            height: ripple.size,
            left: ripple.left,
            top: ripple.top,
          }}
          onAnimationEnd={() => setRipple(null)}
        />
      )}
    </>
  );

  /** Attributes shared by the native button and the links. */
  const shared = {
    className: classes,
    'aria-label': ariaLabel || displayLabel || undefined,
    'aria-busy': loading || undefined,
    'aria-disabled': isInert || undefined,
    'aria-pressed': succeeded || undefined,
    onClick: handleClick,
  };

  if (mode === 'button') {
    return createElement(
      'ohmyui-button',
      null,
      <button
        ref={ref as Ref<HTMLButtonElement> | undefined}
        type={type}
        disabled={isInert}
        {...shared}
      >
        {content}
      </button>,
    );
  }

  const external = mode === 'link-external';
  const linkHref = isInert ? undefined : href;
  return createElement(
    'ohmyui-button',
    null,
    <a
      ref={ref as Ref<HTMLAnchorElement> | undefined}
      role="button"
      href={linkHref}
      target={external ? target : undefined}
      rel={external && target === '_blank' ? 'noopener noreferrer' : undefined}
      tabIndex={isInert ? -1 : 0}
      onKeyDown={handleKeyDown}
      {...shared}
    >
      {content}
    </a>,
  );
}
