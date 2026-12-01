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
 * @file toast-container.spec.ts
 * @description Unit tests of ToastContainerComponent: the stacks of the
 * positions in use, their order, the removal of a closed toast and the texts
 * of the polite and urgent live regions.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastContainerComponent } from './toast-container';
import { ToastService } from './toast';
import { OhmyuiI18n } from '../i18n/i18n';

describe('ToastContainerComponent', () => {
  let fixture: ComponentFixture<ToastContainerComponent>;
  let service: ToastService;

  function queryAll(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function texts(selector: string): string[] {
    return queryAll(selector).map((el) => el.textContent?.trim() ?? '');
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [ToastContainerComponent],
    }).compileComponents();
    service = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(ToastContainerComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render no stack without toasts, and both live regions', () => {
    expect(queryAll('.ohmyui-toast-container__region')).toHaveLength(0);
    expect(queryAll('.ohmyui-toast-container__stack')).toHaveLength(0);
    const regions = queryAll('.ohmyui-toast-container__announcer');
    expect(regions.map((el) => el.getAttribute('aria-live'))).toEqual([
      'polite',
      'assertive',
    ]);
  });

  it('should render a stack for each position in use, in one labeled region', () => {
    service.show('One');
    service.show('Two');
    service.show('Three', 'info', { position: 'bottom-center' });
    fixture.detectChanges();
    const stacks = queryAll('.ohmyui-toast-container__stack');
    expect(stacks).toHaveLength(2);
    expect(stacks[0].classList).toContain(
      'ohmyui-toast-container__stack--top-right',
    );
    expect(stacks[1].classList).toContain(
      'ohmyui-toast-container__stack--bottom-center',
    );
    const regions = queryAll('.ohmyui-toast-container__region');
    expect(regions).toHaveLength(1);
    expect(regions[0].getAttribute('role')).toBe('region');
    expect(regions[0].getAttribute('aria-label')).toBe('Notifications');
    expect(stacks.every((stack) => regions[0].contains(stack))).toBe(true);
    expect(stacks[0].getAttribute('role')).toBeNull();
    expect(
      texts('.ohmyui-toast-container__stack--top-right .ohmyui-toast__message'),
    ).toEqual(['One', 'Two']);
  });

  it('should remove a closed toast and its empty stack after the exit', () => {
    const id = service.show('One');
    fixture.detectChanges();
    service.dismiss(id);
    fixture.detectChanges();
    expect(queryAll('.ohmyui-toast-item--leaving')).toHaveLength(1);
    vi.advanceTimersByTime(350);
    fixture.detectChanges();
    expect(queryAll('.ohmyui-toast-container__stack')).toHaveLength(0);
    expect(queryAll('.ohmyui-toast-container__region')).toHaveLength(0);
  });

  it('should read errors and warnings at once and the others politely', () => {
    service.success('Your changes are saved.', { title: 'Saved' });
    service.error('The file is too large.', { title: 'Upload failed!' });
    service.warning('Disk almost full.');
    service.neutral('Synced.');
    fixture.detectChanges();
    const [polite, urgent] = queryAll('.ohmyui-toast-container__announcer');
    expect(
      Array.from(polite.querySelectorAll('p')).map((p) => p.textContent),
    ).toEqual([
      'Success: Saved. Your changes are saved.',
      'Notification: Synced.',
    ]);
    expect(
      Array.from(urgent.querySelectorAll('p')).map((p) => p.textContent),
    ).toEqual([
      'Error: Upload failed! The file is too large.',
      'Warning: Disk almost full.',
    ]);
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    service.info('Nuova versione disponibile.');
    fixture.detectChanges();
    expect(
      queryAll('.ohmyui-toast-container__region')[0].getAttribute('aria-label'),
    ).toBe('Notifiche');
    expect(texts('.ohmyui-toast-container__announcer p')).toEqual([
      'Informazione: Nuova versione disponibile.',
    ]);
  });
});
