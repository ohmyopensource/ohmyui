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
 * @file toast-item.spec.ts
 * @description Unit tests of ToastItemComponent: the content and its
 * labels, the close button, the action and Escape, the pause under the mouse
 * and with the focus, and the swipe that closes the toast.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, computed, inject } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastItemComponent } from './toast-item';
import { ToastService } from './toast';
import type { ToastOptions } from './toast';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [ToastItemComponent],
  template: `
    @if (toast(); as toast) {
      <ohmyui-toast-item [toast]="toast" />
    }
  `,
})
class HostComponent {
  private readonly service = inject(ToastService);
  readonly toast = computed(() => this.service.toasts()[0]);
}

describe('ToastItemComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let service: ToastService;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  function toastEl(): HTMLElement {
    return query('.ohmyui-toast') as HTMLElement;
  }

  function show(options: ToastOptions = {}): string {
    const id = service.success('Your changes are saved.', {
      title: 'Saved',
      ...options,
    });
    fixture.detectChanges();
    return id;
  }

  function pointer(
    type: string,
    init: PointerEventInit = {},
    target: HTMLElement = toastEl(),
  ): void {
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        pointerType: 'mouse',
        button: 0,
        ...init,
      }),
    );
    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    service = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render the icon, the title, the message and the time bar', () => {
    show();
    const icon = query('.ohmyui-toast__icon');
    expect(toastEl().classList).toContain('ohmyui-toast--success');
    expect(icon?.getAttribute('role')).toBe('img');
    expect(icon?.getAttribute('aria-label')).toBe('Success');
    expect(query('.ohmyui-toast__title')?.textContent?.trim()).toBe('Saved');
    expect(query('.ohmyui-toast__message')?.textContent?.trim()).toBe(
      'Your changes are saved.',
    );
    const bar = query('.ohmyui-toast__progress-bar');
    expect(bar?.style.animationDuration).toBe('4000ms');
    expect(query('.ohmyui-toast__progress')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('should leave out the title, the close button and the time bar', () => {
    show({ title: undefined, dismissible: false, duration: 0 });
    expect(query('.ohmyui-toast__title')).toBeNull();
    expect(query('.ohmyui-toast__close')).toBeNull();
    expect(query('.ohmyui-toast__progress')).toBeNull();
    expect(toastEl().classList).not.toContain('ohmyui-toast--dismissible');
  });

  it('should label the close button and close the toast with it', () => {
    show();
    const close = query('.ohmyui-toast__close') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Dismiss notification');
    close.click();
    fixture.detectChanges();
    expect(query('.ohmyui-toast-item')?.classList).toContain(
      'ohmyui-toast-item--leaving',
    );
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    show();
    expect(query('.ohmyui-toast__icon')?.getAttribute('aria-label')).toBe(
      'Successo',
    );
    expect(query('.ohmyui-toast__close')?.getAttribute('aria-label')).toBe(
      'Chiudi notifica',
    );
  });

  it('should run the action and close the toast', () => {
    const onClick = vi.fn();
    const id = show({ action: { label: 'Undo', onClick } });
    const action = query('.ohmyui-toast__action') as HTMLButtonElement;
    expect(action.textContent?.trim()).toBe('Undo');
    action.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(service.toasts().find((t) => t.id === id)?.leaving).toBe(true);
  });

  it('should close a dismissible toast with Escape', () => {
    const id = show();
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
    });
    query('.ohmyui-toast__close')?.dispatchEvent(event);
    expect(service.toasts().find((t) => t.id === id)?.leaving).toBe(true);
  });

  it('should keep a toast that is not dismissible on Escape', () => {
    const id = show({ dismissible: false });
    toastEl().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(service.toasts().find((t) => t.id === id)?.leaving).toBe(false);
  });

  it('should stop the time under the mouse only', () => {
    show();
    pointer('pointerenter', { pointerType: 'touch' });
    expect(toastEl().classList).not.toContain('ohmyui-toast--paused');
    pointer('pointerenter');
    expect(toastEl().classList).toContain('ohmyui-toast--paused');
    vi.advanceTimersByTime(10000);
    expect(service.toasts()[0].leaving).toBe(false);
    pointer('pointerleave');
    expect(toastEl().classList).not.toContain('ohmyui-toast--paused');
  });

  it('should stop the time while the focus is inside', () => {
    show({ action: { label: 'Undo', onClick: () => undefined } });
    const action = query('.ohmyui-toast__action') as HTMLButtonElement;
    const close = query('.ohmyui-toast__close') as HTMLButtonElement;
    action.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    fixture.detectChanges();
    expect(toastEl().classList).toContain('ohmyui-toast--paused');
    action.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: close }),
    );
    fixture.detectChanges();
    expect(toastEl().classList).toContain('ohmyui-toast--paused');
    close.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
    );
    fixture.detectChanges();
    expect(toastEl().classList).not.toContain('ohmyui-toast--paused');
  });

  it('should follow a drag and bring the toast back below the threshold', () => {
    const id = show();
    pointer('pointerdown', { clientX: 100 });
    expect(toastEl().classList).toContain('ohmyui-toast--dragging');
    expect(toastEl().classList).toContain('ohmyui-toast--paused');
    pointer('pointermove', { clientX: 160 });
    expect(toastEl().style.translate).toBe('60px');
    expect(Number(toastEl().style.opacity)).toBeCloseTo(0.6);
    pointer('pointerup', { clientX: 160 });
    expect(toastEl().style.translate).toBe('');
    expect(toastEl().classList).not.toContain('ohmyui-toast--paused');
    expect(service.toasts().find((t) => t.id === id)?.leaving).toBe(false);
  });

  it('should close the toast when it is swiped beyond the threshold', () => {
    const id = show();
    pointer('pointerdown', { clientX: 100 });
    pointer('pointermove', { clientX: 10 });
    pointer('pointerup', { clientX: 10 });
    expect(toastEl().classList).toContain('ohmyui-toast--swiped');
    expect(toastEl().style.translate).toBe('-110%');
    expect(service.toasts().find((t) => t.id === id)?.leaving).toBe(true);
  });

  it('should not drag from a button or a toast that is not dismissible', () => {
    show();
    pointer('pointerdown', {}, query('.ohmyui-toast__close') as HTMLElement);
    expect(toastEl().classList).not.toContain('ohmyui-toast--dragging');
    service.dismissAll();
    vi.advanceTimersByTime(350);
    show({ dismissible: false });
    pointer('pointerdown', { clientX: 100 });
    expect(toastEl().classList).not.toContain('ohmyui-toast--dragging');
  });
});
