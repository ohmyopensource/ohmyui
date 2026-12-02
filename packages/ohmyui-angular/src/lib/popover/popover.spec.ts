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
 * @file popover.spec.ts
 * @description Unit tests of PopoverComponent and PopoverTriggerDirective:
 * the attributes of the trigger and of the dialog, opening and closing from
 * the trigger, the focus, Escape, the close button, a click outside and the
 * focus leaving the popover.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component, ViewChild, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopoverComponent } from './popover';
import { PopoverTriggerDirective } from './popover-trigger';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [PopoverComponent, PopoverTriggerDirective],
  template: `
    <button type="button" class="trigger" [ohmyuiPopoverTrigger]="popover">
      Share
    </button>
    <ohmyui-popover
      #popover
      [title]="title()"
      [closable]="closable()"
      size="lg"
      (opened)="opened()"
      (closed)="closed()"
    >
      <p>Share the link of the project.</p>
      <button type="button" class="copy">Copy the link</button>
    </ohmyui-popover>
    <button type="button" class="outside">Outside</button>
  `,
})
class HostComponent {
  @ViewChild('popover', { static: true }) popover!: PopoverComponent;
  readonly title = signal('Share');
  readonly closable = signal(true);
  opened = vi.fn();
  closed = vi.fn();
}

describe('PopoverComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function trigger(): HTMLButtonElement {
    return query<HTMLButtonElement>('.trigger');
  }

  function panel(): HTMLElement {
    return query<HTMLElement>('.ohmyui-popover');
  }

  async function openFromTrigger(): Promise<void> {
    trigger().focus();
    trigger().click();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should describe the trigger to screen readers', () => {
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(panel().id);
  });

  it('should be a dialog named by its title', () => {
    expect(panel().getAttribute('role')).toBe('dialog');
    expect(panel().getAttribute('popover')).toBe('manual');
    expect(panel().classList).toContain('ohmyui-popover--lg');
    const titleId = query('.ohmyui-popover__title').id;
    expect(panel().getAttribute('aria-labelledby')).toBe(titleId);
    expect(panel().hasAttribute('aria-label')).toBe(false);
  });

  it('should have a default name in the current language without a title', () => {
    host.title.set('');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(panel().getAttribute('aria-label')).toBe('Dettagli');
    expect(panel().hasAttribute('aria-labelledby')).toBe(false);
  });

  it('should open from the trigger and move the focus into the popover', async () => {
    const focus = vi.spyOn(query('.copy'), 'focus');
    await openFromTrigger();
    expect(host.popover.isOpen()).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(host.opened).toHaveBeenCalledTimes(1);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('should close from the trigger', async () => {
    await openFromTrigger();
    trigger().click();
    fixture.detectChanges();
    expect(host.popover.isOpen()).toBe(false);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(host.closed).toHaveBeenCalledTimes(1);
  });

  it('should close with Escape and give the focus back to the trigger', async () => {
    await openFromTrigger();
    const focus = vi.spyOn(trigger(), 'focus');
    query('.copy').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    fixture.detectChanges();
    expect(host.popover.isOpen()).toBe(false);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('should close with the close button and give the focus back', async () => {
    await openFromTrigger();
    const focus = vi.spyOn(trigger(), 'focus');
    query<HTMLButtonElement>('.ohmyui-popover__close').click();
    fixture.detectChanges();
    expect(host.popover.isOpen()).toBe(false);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('should label the close button in the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(query('.ohmyui-popover__close').getAttribute('aria-label')).toBe(
      'Chiudi',
    );
  });

  it('should have no close button when it is not closable', () => {
    host.closable.set(false);
    fixture.detectChanges();
    expect(query('.ohmyui-popover__close')).toBeNull();
  });

  it('should close on a click outside but not on a click inside', async () => {
    await openFromTrigger();
    query('.copy').dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(host.popover.isOpen()).toBe(true);
    query('.outside').dispatchEvent(
      new Event('pointerdown', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(host.popover.isOpen()).toBe(false);
  });

  it('should close when the focus leaves the popover and its trigger', async () => {
    await openFromTrigger();
    query('.copy').dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: trigger(),
      }),
    );
    expect(host.popover.isOpen()).toBe(true);
    query('.copy').dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: query('.outside'),
      }),
    );
    fixture.detectChanges();
    expect(host.popover.isOpen()).toBe(false);
  });
});
