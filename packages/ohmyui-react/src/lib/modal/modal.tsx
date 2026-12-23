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
 * @file modal.tsx
 * @description Modal (`ohmyui-modal`): a dialog over a backdrop, centered, as
 * a drawer on one side or fullscreen, opened with the `visible` prop, with
 * focus kept inside while it is open, a header with title, subtitle and close
 * button, a body that takes the focus when it scrolls, and a custom or
 * predefined footer. It renders the same HTML as ModalComponent of the Angular
 * library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { X } from 'lucide-react';
import {
  focusFirstElement,
  keepTabInside,
  lockPageScroll,
  unlockPageScroll,
} from '@ohmyopensource/ohmyui-core-js';
import { Button, type ButtonVariant } from '../button/button.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Layout of a modal: centered, as a drawer on one side, or fullscreen. */
export type ModalType =
  | 'center'
  | 'drawer-right'
  | 'drawer-left'
  | 'drawer-bottom'
  | 'drawer-top'
  | 'fullscreen';
/** Maximum width of a centered modal. */
export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** What closed a modal. */
export type ModalCloseReason =
  'backdrop' | 'esc' | 'button' | 'cancel' | 'confirm' | 'programmatic';

/** Props of Modal. */
export interface ModalProps {
  /**
   * Whether the modal is open, set by the application together with
   * `onVisibleChange`.
   */
  visible?: boolean;
  /** Layout. */
  type?: ModalType;
  /** Maximum width of the centered layout. */
  size?: ModalSize;
  /** Width of the side drawers: pixels or a CSS length. */
  drawerSize?: number | string;
  /** Height of the top and bottom drawers: pixels, a CSS length or `auto`. */
  sheetSize?: number | string;
  /** Title. Without title and close button there is no header. */
  title?: string;
  /** Text under the title. */
  subtitle?: string;
  /** Accessible name of a modal without title. */
  ariaLabel?: string;
  /** Whether the header shows the close button. */
  showCloseButton?: boolean;
  /** Whether a click on the backdrop closes the modal. */
  closeOnBackdrop?: boolean;
  /** Whether the Escape key closes the modal. */
  closeOnEsc?: boolean;
  /**
   * Whether the backdrop and the Escape key leave the modal open, whatever
   * `closeOnBackdrop` and `closeOnEsc` say.
   */
  persistent?: boolean;
  /** Whether the modal shakes when the backdrop or Escape cannot close it. */
  shakeOnPersist?: boolean;
  /** Whether the page under the modal stops scrolling while it is open. */
  lockScroll?: boolean;
  /**
   * Text of the confirm button. When set, the footer shows the cancel and
   * confirm buttons.
   */
  confirmLabel?: string;
  /** Text of the cancel button. "Cancel" in the current language when empty. */
  cancelLabel?: string;
  /** Variant of the confirm button. */
  confirmVariant?: ButtonVariant;
  /** Whether the confirm button closes the modal after `onConfirmed`. */
  closeOnConfirm?: boolean;
  /** Content of the footer, in a row aligned to the end. */
  footer?: ReactNode;
  /**
   * Called with `false` when the user asks to close the modal: it closes once
   * the application sets `visible` to `false`.
   */
  onVisibleChange?: (visible: boolean) => void;
  /** Called once the modal is open. */
  onOpened?: () => void;
  /** Called with what closed the modal, once it is closed. */
  onClosed?: (reason: ModalCloseReason) => void;
  /** Called when the confirm button is pressed. */
  onConfirmed?: () => void;
  /** Content of the body. */
  children?: ReactNode;
  /** Dialog inside the host element, while the modal is in the page. */
  ref?: Ref<HTMLDivElement>;
}

/** Time between the start of the exit animation and the removal. */
const CLOSE_DELAY_MS = 300;
/** Length of the shake animation. */
const SHAKE_MS = 400;

/** Pixels for numbers, the value itself for CSS lengths. */
function toCssSize(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

/** Whether the user asks the system to reduce motion. */
function reducesMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  return window.matchMedia?.(query).matches ?? false;
}

/** Gives the focus back to the element that had it before the modal. */
function restoreFocus(previous: RefObject<HTMLElement | null>): void {
  const target = previous.current;
  previous.current = null;
  if (target?.isConnected) target.focus();
}

/**
 * Dialog over a backdrop. The application opens it with `visible` and closes
 * it from `onVisibleChange`, which the close button, the backdrop, the Escape
 * key and the buttons of the footer call. The modal is positioned against the
 * viewport: elements with a `transform`, `filter` or `contain` property around
 * it change that, so it belongs outside of them.
 */
export function Modal({
  visible = false,
  type = 'center',
  size = 'md',
  drawerSize = 480,
  sheetSize = 'auto',
  title = '',
  subtitle = '',
  ariaLabel = '',
  showCloseButton = true,
  closeOnBackdrop = true,
  closeOnEsc = true,
  persistent = false,
  shakeOnPersist = true,
  lockScroll = true,
  confirmLabel = '',
  cancelLabel = '',
  confirmVariant = 'primary',
  closeOnConfirm = true,
  footer,
  onVisibleChange,
  onOpened,
  onClosed,
  onConfirmed,
  children,
  ref,
}: ModalProps) {
  const texts = useOhmyuiI18n().messages.modal;
  const id = `ohmyui-modal-${useId()}`;
  const titleId = `${id}-title`;
  const subtitleId = `${id}-subtitle`;

  const dialog = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const dialogRef = useMemo(() => mergeRefs(dialog, ref), [ref]);

  /** Whether the modal is in the page: also during the exit animation. */
  const [rendered, setRendered] = useState(false);
  /** Whether the enter animation has started. */
  const [entered, setEntered] = useState(false);
  const [shaking, setShaking] = useState(false);
  /** Element that had the focus before the modal. */
  const previousFocus = useRef<HTMLElement>(null);
  /** Last way the user asked to close the modal. */
  const closeReason = useRef<ModalCloseReason>('programmatic');

  // The effects below call the callbacks of the last render.
  const callbacks = useRef({ onOpened, onClosed });
  useLayoutEffect(() => {
    callbacks.current = { onOpened, onClosed };
  });

  // Puts the modal in the page when it opens, and takes it away once the exit
  // animation ends.
  useLayoutEffect(() => {
    if (visible) {
      if (!dialog.current) {
        const focused = document.activeElement;
        previousFocus.current = focused instanceof HTMLElement ? focused : null;
      }
      closeReason.current = 'programmatic';
      setRendered(true);
      return undefined;
    }
    if (!dialog.current) return undefined;
    const timer = setTimeout(
      () => {
        setRendered(false);
        setEntered(false);
        restoreFocus(previousFocus);
        callbacks.current.onClosed?.(closeReason.current);
      },
      reducesMotion() ? 0 : CLOSE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [visible]);

  // Gives the focus back when the application removes an open modal. The
  // cleanup runs after the removal, so a modal inside another one that is
  // removed too does not move the focus to an element that is going away.
  useEffect(() => () => restoreFocus(previousFocus), []);

  useLayoutEffect(() => {
    if (!rendered || !lockScroll) return undefined;
    lockPageScroll(document);
    return () => unlockPageScroll(document);
  }, [rendered, lockScroll]);

  // Starts the enter animation, from the closed state that the browser has
  // measured, and moves the focus inside.
  useLayoutEffect(() => {
    const container = dialog.current;
    if (!visible || !rendered || !container) return;
    container.getBoundingClientRect();
    setEntered(true);
    if (!container.contains(document.activeElement)) {
      focusFirstElement(container);
    }
    callbacks.current.onOpened?.();
  }, [visible, rendered]);

  // Puts the body in the Tab order while its content overflows it.
  useEffect(() => {
    const box = body.current;
    const inner = content.current;
    if (!rendered || !box || !inner) return undefined;
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      if (box.scrollHeight > box.clientHeight) {
        box.setAttribute('tabindex', '0');
      } else {
        box.removeAttribute('tabindex');
      }
    });
    observer.observe(box);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [rendered]);

  useEffect(() => {
    if (!shaking) return undefined;
    const timer = setTimeout(() => setShaking(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shaking]);

  /** Shakes a modal that stays open. */
  function shake(): void {
    if (shakeOnPersist) setShaking(true);
  }

  /**
   * Asks the application to close the modal. A persistent modal stays open
   * when the reason is the backdrop or the Escape key, and shakes instead.
   */
  function requestClose(reason: ModalCloseReason): void {
    if (!visible) return;
    if (persistent && (reason === 'backdrop' || reason === 'esc')) {
      shake();
      return;
    }
    closeReason.current = reason;
    onVisibleChange?.(false);
  }

  /** Closes the modal on a click on the backdrop, or shakes it. */
  function handleBackdropClick(): void {
    if (closeOnBackdrop) requestClose('backdrop');
    else shake();
  }

  /** Calls `onConfirmed` and closes the modal, unless `closeOnConfirm` is off. */
  function handleConfirm(): void {
    onConfirmed?.();
    if (closeOnConfirm) requestClose('confirm');
  }

  /**
   * Closes the modal with Escape, or shakes it, and keeps Tab and Shift+Tab
   * inside the dialog. A modal opened inside another one handles the keys
   * first and stops them there.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (!visible) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (closeOnEsc) requestClose('esc');
      else shake();
    } else if (event.key === 'Tab') {
      event.stopPropagation();
      if (dialog.current) keepTabInside(event, dialog.current);
    }
  }

  const shown = visible && entered;
  const dialogClasses = classNames({
    'ohmyui-modal': true,
    [`ohmyui-modal--${type}`]: true,
    [`ohmyui-modal--${size}`]: type === 'center',
    'ohmyui-modal--visible': shown,
    'ohmyui-modal--shake': shaking,
  });
  const dialogStyle = {
    '--ohmyui-modal-drawer-size': toCssSize(drawerSize),
    '--ohmyui-modal-sheet-size': toCssSize(sheetSize),
  } as CSSProperties;

  // The host listens to the keys in place of the dialog, which is not a
  // control for the accessibility rules of JSX.
  return createElement(
    'ohmyui-modal',
    { onKeyDown: handleKeyDown },
    rendered ? (
      <>
        <div
          className={classNames({
            'ohmyui-modal__backdrop': true,
            'ohmyui-modal__backdrop--visible': shown,
          })}
          aria-hidden="true"
          // The focus stays inside the dialog while the backdrop is clicked.
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleBackdropClick}
        />
        <div
          ref={dialogRef}
          className={dialogClasses}
          style={dialogStyle}
          role="dialog"
          aria-modal="true"
          tabIndex={-1}
          aria-label={title ? undefined : ariaLabel || texts.label}
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={title && subtitle ? subtitleId : undefined}
        >
          {title || showCloseButton ? (
            <div
              className={classNames({
                'ohmyui-modal__header': true,
                'ohmyui-modal__header--bare': !title && !subtitle,
              })}
            >
              <div className="ohmyui-modal__heading">
                {title ? (
                  <h2 className="ohmyui-modal__title" id={titleId}>
                    {title}
                  </h2>
                ) : null}
                {subtitle ? (
                  <p className="ohmyui-modal__subtitle" id={subtitleId}>
                    {subtitle}
                  </p>
                ) : null}
              </div>
              {showCloseButton ? (
                <button
                  className="ohmyui-modal__close"
                  type="button"
                  aria-label={texts.close}
                  onClick={() => requestClose('button')}
                >
                  <X aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}
          <div ref={body} className="ohmyui-modal__body">
            <div ref={content} className="ohmyui-modal__content">
              {children}
            </div>
          </div>
          <div className="ohmyui-modal__footer">
            {footer}
            {confirmLabel ? (
              <div className="ohmyui-modal__actions">
                <span className="ohmyui-modal__action">
                  <Button
                    variant="ghost"
                    label={cancelLabel || texts.cancel}
                    onClicked={() => requestClose('cancel')}
                  />
                </span>
                <span className="ohmyui-modal__action">
                  <Button
                    variant={confirmVariant}
                    label={confirmLabel}
                    onClicked={handleConfirm}
                  />
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </>
    ) : null,
  );
}
