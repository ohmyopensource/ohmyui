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
 * @file copy-button.spec.tsx
 * @description Unit tests of CopyButton: the name and the text, the copy, the
 * result shown and announced, the failure, the disabled button, the classes,
 * the texts and the ref. The clipboard is simulated.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiCopyButton, type OhmyuiCopyButtonProps } from './copy-button.js';

/** Renders a button and returns functions that read its parts. */
function renderButton(
  props: OhmyuiCopyButtonProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiCopyButton value="pnpm add ohmyui" {...props} />
    </OhmyuiI18nProvider>,
  );
  const button = container.querySelector('button') as HTMLButtonElement;
  return {
    host: container.querySelector('ohmyui-copy-button') as HTMLElement,
    button,
    status: () => container.querySelector('[role="status"]')?.textContent,
    /** Clicks the button and waits for the copy. */
    copy: () => {
      fireEvent.click(button);
      return wait(0);
    },
  };
}

/** Lets some time pass, with the promises that end meanwhile. */
const wait = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });

describe('CopyButton', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>();

  beforeEach(() => {
    // React waits for the end of an async act with the real setImmediate.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    writeText.mockResolvedValue();
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(window.navigator, 'clipboard');
    writeText.mockReset();
    vi.useRealTimers();
  });

  it('should be an icon button named by its text', () => {
    const { button } = renderButton();
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Copy');
    expect(button.textContent).toBe('');
    cleanup();
    const visible = renderButton({ showLabel: true, label: 'Copy command' });
    expect(visible.button.hasAttribute('aria-label')).toBe(false);
    expect(visible.button.textContent).toBe('Copy command');
  });

  it('should copy the value and show the result for a while', async () => {
    const onCopied = vi.fn();
    const { button, status, copy } = renderButton({
      showLabel: true,
      timeout: 1000,
      onCopied,
    });
    await copy();
    expect(writeText).toHaveBeenCalledExactlyOnceWith('pnpm add ohmyui');
    expect(onCopied).toHaveBeenCalledExactlyOnceWith('pnpm add ohmyui');
    expect(button.classList.contains('ohmyui-copy-button--copied')).toBe(true);
    expect(button.textContent).toBe('Copied');
    expect(status()).toBe('Copied to the clipboard');
    await wait(1000);
    expect(button.classList.contains('ohmyui-copy-button--copied')).toBe(false);
    expect(button.textContent).toBe('Copy');
    expect(status()).toBe('');
  });

  it('should keep the name of an icon button after a copy', async () => {
    const { button, status, copy } = renderButton({ label: 'Copy the ID' });
    await copy();
    expect(button.getAttribute('aria-label')).toBe('Copy the ID');
    expect(status()).toBe('Copied to the clipboard');
  });

  it('should start again when it is used twice', async () => {
    const { status, copy } = renderButton({ timeout: 1000 });
    await copy();
    await wait(900);
    await copy();
    await wait(900);
    expect(status()).toBe('Copied to the clipboard');
    await wait(100);
    expect(status()).toBe('');
  });

  it('should say when the copy fails', async () => {
    const onFailed = vi.fn();
    const onCopied = vi.fn();
    const error = new Error('denied');
    writeText.mockRejectedValue(error);
    const { button, status, copy } = renderButton({
      showLabel: true,
      onFailed,
      onCopied,
    });
    await copy();
    expect(onFailed).toHaveBeenCalledExactlyOnceWith(error);
    expect(onCopied).not.toHaveBeenCalled();
    expect(button.classList.contains('ohmyui-copy-button--failed')).toBe(true);
    expect(button.textContent).toBe('Failed');
    expect(status()).toBe('Copy failed');
  });

  it('should fail in a browser without a clipboard', async () => {
    Reflect.deleteProperty(window.navigator, 'clipboard');
    const { status, copy } = renderButton();
    await copy();
    expect(status()).toBe('Copy failed');
  });

  it('should not copy when disabled', async () => {
    const { button, copy } = renderButton({ disabled: true });
    expect(button.disabled).toBe(true);
    await copy();
    expect(writeText).not.toHaveBeenCalled();
  });

  it('should use the texts of the current language', async () => {
    const { button, status, copy } = renderButton({ showLabel: true }, 'it');
    expect(button.textContent).toBe('Copia');
    await copy();
    expect(button.textContent).toBe('Copiato');
    expect(status()).toBe('Copiato negli appunti');
  });

  it('should set the classes and the ref', () => {
    const ref = createRef<HTMLButtonElement>();
    const { host, button } = renderButton({
      ref,
      className: 'toolbar-copy',
      appearance: 'filled',
      variant: 'success',
      size: 'lg',
    });
    expect(ref.current).toBe(button);
    expect(host.className).toBe('toolbar-copy');
    expect(button.className).toBe(
      'ohmyui-copy-button ohmyui-copy-button--filled ohmyui-copy-button--success ohmyui-copy-button--lg ohmyui-copy-button--icon-only',
    );
  });
});
