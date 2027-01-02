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
 * @file copy-button.tsx
 * @description CopyButton (`ohmyui-copy-button`): a button that copies a text
 * to the clipboard, shows for a moment that it did and says so to screen
 * readers, in three looks, eight colors and four sizes. It renders the same
 * HTML as CopyButtonComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type Ref,
} from 'react';
import { Check, Copy, X } from 'lucide-react';
import { copyText, type ClipboardView } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Color of the button. */
export type OhmyuiCopyButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Look of the button: no background, a border, or a tinted background. */
export type OhmyuiCopyButtonAppearance = 'ghost' | 'outline' | 'filled';
/** Size of the button. */
export type OhmyuiCopyButtonSize = 'xs' | 'sm' | 'md' | 'lg';
/** What the button shows: ready to copy, copied, or failed to copy. */
export type OhmyuiCopyButtonState = 'idle' | 'copied' | 'failed';

/** Props of CopyButton. */
export interface OhmyuiCopyButtonProps {
  /** Text to copy. */
  value?: string;
  /** Text of the button; "Copy" by default. */
  label?: string;
  /** Text of the button after a copy; "Copied" by default. */
  copiedLabel?: string;
  /** Whether the text of the button is visible next to the icon. */
  showLabel?: boolean;
  /** Look of the button. */
  appearance?: OhmyuiCopyButtonAppearance;
  /** Color of the button. */
  variant?: OhmyuiCopyButtonVariant;
  /** Size of the button. */
  size?: OhmyuiCopyButtonSize;
  /** Time during which the button shows the result, in milliseconds. */
  timeout?: number;
  /** Whether the button cannot be used. */
  disabled?: boolean;
  /** CSS class of the host element, for the layout around the button. */
  className?: string;
  /** Called with the text copied. */
  onCopied?: (value: string) => void;
  /** Called with the error when the copy fails. */
  onFailed?: (error: unknown) => void;
  /** Native button. */
  ref?: Ref<HTMLButtonElement>;
}

/** Icons of the states of the button. */
const ICONS = { idle: <Copy />, copied: <Check />, failed: <X /> };

/**
 * A button that copies `value` to the clipboard. After a click it shows a
 * check, and "Copied" when its text is visible, for `timeout` milliseconds; a
 * live region says "Copied to the clipboard", or that the copy failed, as the
 * name of the button does not change. Without `showLabel` only the icon shows
 * and the text is the name of the button. `onCopied` and `onFailed` say how it
 * went.
 */
export function OhmyuiCopyButton({
  value = '',
  label = '',
  copiedLabel = '',
  showLabel = false,
  appearance = 'ghost',
  variant = 'neutral',
  size = 'sm',
  timeout = 2000,
  disabled = false,
  className,
  onCopied,
  onFailed,
  ref,
}: OhmyuiCopyButtonProps) {
  const texts = useOhmyuiI18n().messages.copyButton;
  const [state, setState] = useState<OhmyuiCopyButtonState>('idle');
  const [announced, setAnnounced] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Shows a result for `timeout` milliseconds and announces it. */
  function show(result: OhmyuiCopyButtonState): void {
    clearTimeout(timer.current);
    setState(result);
    // Clear first, so the same message is announced again.
    setAnnounced(false);
    timer.current = setTimeout(() => {
      setAnnounced(true);
      timer.current = setTimeout(
        () => {
          setState('idle');
          setAnnounced(false);
        },
        Math.max(timeout, 0),
      );
    });
  }

  /** Copies the text and shows the result. */
  async function copy(view: ClipboardView): Promise<void> {
    try {
      await copyText(value, view);
    } catch (error) {
      show('failed');
      onFailed?.(error);
      return;
    }
    show('copied');
    onCopied?.(value);
  }

  /** Copies on a click. */
  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    void copy(event.currentTarget.ownerDocument.defaultView);
  }

  const name = label || texts.copy;
  const visibleTexts = {
    idle: name,
    copied: copiedLabel || texts.copied,
    failed: texts.failedShort,
  };
  const messages = {
    idle: '',
    copied: texts.copiedMessage,
    failed: texts.failed,
  };
  const classes = classNames({
    'ohmyui-copy-button': true,
    [`ohmyui-copy-button--${appearance}`]: true,
    [`ohmyui-copy-button--${variant}`]: true,
    [`ohmyui-copy-button--${size}`]: true,
    [`ohmyui-copy-button--${state}`]: state !== 'idle',
    'ohmyui-copy-button--icon-only': !showLabel,
  });
  return createElement(
    'ohmyui-copy-button',
    className ? { className } : null,
    <>
      <button
        ref={ref}
        type="button"
        className={classes}
        disabled={disabled}
        aria-label={showLabel ? undefined : name}
        onClick={handleClick}
      >
        <span className="ohmyui-copy-button__icon" aria-hidden="true">
          {ICONS[state]}
        </span>
        {showLabel ? (
          <span className="ohmyui-copy-button__label">
            {visibleTexts[state]}
          </span>
        ) : null}
      </button>
      <span className="ohmyui-copy-button__status" role="status">
        {announced ? messages[state] : ''}
      </span>
    </>,
  );
}
