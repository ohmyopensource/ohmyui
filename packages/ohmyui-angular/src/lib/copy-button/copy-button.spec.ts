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
 * @file copy-button.spec.ts
 * @description Unit tests of CopyButtonComponent: the name and the text,
 * the copy, the result shown and announced, the failure, the disabled
 * button, the classes and the texts. The clipboard is simulated.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { CopyButtonComponent } from './copy-button';

describe('CopyButtonComponent', () => {
  let fixture: ComponentFixture<CopyButtonComponent>;
  let writeText: ReturnType<typeof vi.fn>;

  function button(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button');
  }

  function status(): string {
    return (
      fixture.nativeElement.querySelector('[role="status"]')?.textContent ?? ''
    ).trim();
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    fixture = TestBed.createComponent(CopyButtonComponent);
    set({ value: 'pnpm add @ohmyopensource/ohmyui-angular' });
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should be an icon button named by its text', () => {
    expect(button().getAttribute('type')).toBe('button');
    expect(button().getAttribute('aria-label')).toBe('Copy');
    expect(button().textContent?.trim()).toBe('');
    set({ showLabel: true, label: 'Copy command' });
    expect(button().hasAttribute('aria-label')).toBe(false);
    expect(button().textContent?.trim()).toBe('Copy command');
  });

  it('should copy the value and show the result for a while', async () => {
    const copied: string[] = [];
    fixture.componentInstance.copied.subscribe((v) => copied.push(v));
    set({ showLabel: true, timeout: 1000 });
    button().click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith(
      'pnpm add @ohmyopensource/ohmyui-angular',
    );
    expect(copied).toEqual(['pnpm add @ohmyopensource/ohmyui-angular']);
    expect(button().classList).toContain('ohmyui-copy-button--copied');
    expect(button().textContent?.trim()).toBe('Copied');
    expect(status()).toBe('Copied to the clipboard');

    await vi.advanceTimersByTimeAsync(1000);
    fixture.detectChanges();
    expect(button().classList).not.toContain('ohmyui-copy-button--copied');
    expect(button().textContent?.trim()).toBe('Copy');
    expect(status()).toBe('');
  });

  it('should keep the name of an icon button after a copy', async () => {
    await fixture.componentInstance.copy();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(button().getAttribute('aria-label')).toBe('Copy');
    expect(status()).toBe('Copied to the clipboard');
  });

  it('should say when the copy fails', async () => {
    const errors: unknown[] = [];
    fixture.componentInstance.failed.subscribe((e) => errors.push(e));
    writeText.mockImplementation(() => Promise.reject(new Error('denied')));
    expect(await fixture.componentInstance.copy()).toBe(false);
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(errors.length).toBe(1);
    expect(button().classList).toContain('ohmyui-copy-button--failed');
    expect(status()).toBe('Copy failed');
  });

  it('should not copy when disabled', async () => {
    set({ disabled: true });
    expect(button().disabled).toBe(true);
    fixture.componentInstance.onClick();
    await vi.advanceTimersByTimeAsync(0);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('should use the texts of the current language', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ showLabel: true });
    expect(button().textContent?.trim()).toBe('Copia');
    await fixture.componentInstance.copy();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(button().textContent?.trim()).toBe('Copiato');
    expect(status()).toBe('Copiato negli appunti');
  });

  it('should set the classes of the look, color and size', () => {
    set({ appearance: 'filled', variant: 'success', size: 'lg' });
    const classes = button().classList;
    expect(classes).toContain('ohmyui-copy-button--filled');
    expect(classes).toContain('ohmyui-copy-button--success');
    expect(classes).toContain('ohmyui-copy-button--lg');
    expect(classes).toContain('ohmyui-copy-button--icon-only');
  });
});
