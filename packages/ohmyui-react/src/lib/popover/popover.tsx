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
 * @file popover.tsx
 * @description Popover (`ohmyui-popover`): a non-modal dialog that opens next
 * to its trigger, in the top layer of the page, with an optional title and
 * close button. It opens on any side of the trigger, moves to the opposite
 * side when there is no room, and closes with Escape, the close button, a
 * click outside or when the focus leaves it. It renders the same HTML as
 * PopoverComponent of the Angular library, with the trigger inside.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { X } from 'lucide-react';
import {
  focusableElements,
  placeOverlay,
  type OverlayAlign,
  type OverlaySide,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { anchorBox, anchorControl } from '../utils/anchor.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';
import { moveOverlay, useTopLayer, viewportSize } from '../utils/top-layer.js';

/** Side of the trigger where the popover opens. */
export type OhmyuiPopoverSide = OverlaySide;
/** Alignment of the popover along the side of the trigger. */
export type OhmyuiPopoverAlign = OverlayAlign;
/** Width of the popover: 240, 320 or 400 pixels. */
export type OhmyuiPopoverSize = 'sm' | 'md' | 'lg';

/** Props of Popover. */
export interface OhmyuiPopoverProps {
  /** Button that opens and closes the popover, such as a Button. */
  trigger: ReactElement;
  /** Title of the popover, which names the dialog. */
  title?: string;
  /** Side of the trigger where the popover opens. */
  side?: OhmyuiPopoverSide;
  /** Alignment of the popover along the side of the trigger. */
  align?: OhmyuiPopoverAlign;
  /** Width of the popover. */
  size?: OhmyuiPopoverSize;
  /** Whether the popover has a close button. */
  closable?: boolean;
  /**
   * Name of the dialog for screen readers when there is no title, in place of
   * the default one.
   */
  ariaLabel?: string;
  /** Label of the close button, in place of the default one. */
  closeLabel?: string;
  /**
   * Whether the popover is open, set by the application together with
   * `onVisibleChange`. Leave it out to let the popover open and close itself.
   */
  visible?: boolean;
  /** Whether the popover starts open when `visible` is left out. */
  defaultVisible?: boolean;
  /** Called with the new open state when the user opens or closes it. */
  onVisibleChange?: (visible: boolean) => void;
  /** Called when the popover opens. */
  onOpened?: () => void;
  /** Called when the popover closes. */
  onClosed?: () => void;
  /** Content of the popover. */
  children?: ReactNode;
  /** Dialog of the popover. */
  ref?: Ref<HTMLDivElement>;
}

/** Distance in pixels between the trigger and the popover. */
const OFFSET = 8;
/** Minimum distance in pixels between the popover and the viewport edges. */
const MARGIN = 8;

/**
 * Non-modal dialog next to its trigger. When it opens, the focus moves to the
 * first control of its content, or else to the close button, or else to the
 * popover itself; when it closes with the focus inside, the focus goes back to
 * the trigger.
 */
export function OhmyuiPopover({
  trigger,
  title = '',
  side = 'bottom',
  align = 'center',
  size = 'md',
  closable = true,
  ariaLabel = '',
  closeLabel = '',
  visible,
  defaultVisible = false,
  onVisibleChange,
  onOpened,
  onClosed,
  children,
  ref,
}: OhmyuiPopoverProps) {
  const texts = useOhmyuiI18n().messages.popover;
  const id = `ohmyui-popover-${useId()}`;
  const titleId = `${id}-title`;
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelRef = useMemo(() => mergeRefs(panel, ref), [ref]);
  const [open, setOwnVisible] = useFieldValue(visible, defaultVisible);

  // The trigger is not part of this component: describe it after each render.
  useLayoutEffect(() => {
    const control = anchorControl(root.current);
    control?.setAttribute('aria-haspopup', 'dialog');
    control?.setAttribute('aria-expanded', String(open));
    control?.setAttribute('aria-controls', id);
  });

  /** Moves the focus to the trigger. */
  const focusTrigger = useLatest(() => {
    const control = anchorControl(root.current);
    if (control instanceof HTMLElement) control.focus();
  });

  useTopLayer(panel, open, () => {
    const anchor = anchorBox(root.current);
    const element = panel.current;
    if (!anchor || !element) return;
    moveOverlay(
      element,
      placeOverlay(
        anchor,
        // The layout size: the enter animation scales the popover.
        { width: element.offsetWidth, height: element.offsetHeight },
        viewportSize(),
        side,
        align,
        OFFSET,
        MARGIN,
        getComputedStyle(element).direction === 'rtl',
      ),
    );
  });

  const wasOpen = useRef(false);
  const callbacks = useLatest({ onOpened, onClosed });
  useLayoutEffect(() => {
    const element = panel.current;
    if (open === wasOpen.current || !element) return;
    wasOpen.current = open;
    if (!open) {
      // The application can close the popover while the focus is inside it.
      if (element.contains(document.activeElement)) focusTrigger.current();
      callbacks.current.onClosed?.();
      return;
    }
    const controls = focusableElements(element);
    const first =
      controls.find((control) => control.closest('.ohmyui-popover__body')) ??
      controls[0] ??
      element;
    first.focus({ preventScroll: true });
    callbacks.current.onOpened?.();
  }, [open, callbacks, focusTrigger]);

  /** Opens or closes the popover. */
  function setOpen(next: boolean): void {
    if (next === open) return;
    setOwnVisible(next);
    onVisibleChange?.(next);
  }

  useOutsideClick(root, open, () => setOpen(false));

  /** Opens or closes the popover on a click on the trigger. */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (anchorControl(root.current)?.contains(target)) setOpen(!open);
  }

  /** Closes the popover and gives the focus back to the trigger. */
  function dismiss(): void {
    focusTrigger.current();
    setOpen(false);
  }

  /** Closes the popover with Escape, from inside it or from the trigger. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (event.key !== 'Escape' || !open) return;
    event.stopPropagation();
    dismiss();
  }

  /** Closes the popover when the focus moves outside it and its trigger. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (next && !root.current?.contains(next)) setOpen(false);
  }

  const classes = classNames({
    'ohmyui-popover': true,
    [`ohmyui-popover--${size}`]: true,
    'ohmyui-popover--titled': !!title,
  });
  return createElement(
    'ohmyui-popover',
    {
      ref: root,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      onBlur: handleBlur,
    },
    trigger,
    <div
      ref={panelRef}
      className={classes}
      popover="manual"
      role="dialog"
      tabIndex={-1}
      id={id}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : ariaLabel || texts.label}
    >
      {title || closable ? (
        <div className="ohmyui-popover__header">
          <p className="ohmyui-popover__title" id={titleId}>
            {title}
          </p>
          {closable ? (
            <button
              className="ohmyui-popover__close"
              type="button"
              aria-label={closeLabel || texts.close}
              onClick={dismiss}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="ohmyui-popover__body">{children}</div>
    </div>,
  );
}
