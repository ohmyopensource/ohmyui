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
 * @file modal.spec.ts
 * @description Unit tests of ModalComponent: opening and closing with the
 * input and the methods, the close reasons, the persistent modal, the dialog
 * semantics, the focus, the body that scrolls, the scroll lock and the
 * predefined footer.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalComponent } from './modal';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [ModalComponent],
  template: `
    <button id="trigger" type="button">Open</button>
    <ohmyui-modal title="Settings" [(visible)]="visible">
      <input id="field" />
      <button id="action" type="button">Save</button>
    </ohmyui-modal>
  `,
})
class HostComponent {
  readonly visible = signal(false);
}

describe('ModalComponent', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  async function openModal(): Promise<void> {
    component.open();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function finishClose(): void {
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [ModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Settings');
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.style.overflow = '';
  });

  it('should render nothing while closed', () => {
    expect(query('.ohmyui-modal')).toBeNull();
    expect(query('.ohmyui-modal__backdrop')).toBeNull();
  });

  it('should open with open() and emit opened and visibleChange', async () => {
    const opened = vi.fn();
    const visibleChange = vi.fn();
    component.opened.subscribe(opened);
    component.visibleChange.subscribe(visibleChange);
    await openModal();
    expect(query('.ohmyui-modal')?.classList).toContain(
      'ohmyui-modal--visible',
    );
    expect(opened).toHaveBeenCalledTimes(1);
    expect(visibleChange).toHaveBeenCalledWith(true);
  });

  it('should open and close with the visible input', async () => {
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(query('.ohmyui-modal')).not.toBeNull();
    fixture.componentRef.setInput('visible', false);
    fixture.detectChanges();
    finishClose();
    expect(query('.ohmyui-modal')).toBeNull();
  });

  it('should emit closed with the reason after the animation', async () => {
    const closed = vi.fn();
    component.closed.subscribe(closed);
    await openModal();
    component.close();
    fixture.detectChanges();
    expect(query('.ohmyui-modal')).not.toBeNull();
    expect(closed).not.toHaveBeenCalled();
    finishClose();
    expect(query('.ohmyui-modal')).toBeNull();
    expect(closed).toHaveBeenCalledWith('programmatic');
  });

  it('should close with the button, the backdrop and Escape', async () => {
    const closed = vi.fn();
    component.closed.subscribe(closed);
    for (const [target, reason] of [
      ['.ohmyui-modal__close', 'button'],
      ['.ohmyui-modal__backdrop', 'backdrop'],
      ['escape', 'esc'],
    ]) {
      await openModal();
      if (target === 'escape') {
        query('.ohmyui-modal')?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        );
      } else {
        query(target)?.click();
      }
      finishClose();
      expect(closed).toHaveBeenLastCalledWith(reason);
    }
  });

  it('should toggle between open and closed', async () => {
    component.toggle();
    fixture.detectChanges();
    expect(query('.ohmyui-modal')).not.toBeNull();
    component.toggle();
    finishClose();
    expect(query('.ohmyui-modal')).toBeNull();
  });

  it('should shake instead of closing when persistent', async () => {
    fixture.componentRef.setInput('persistent', true);
    await openModal();
    query('.ohmyui-modal__backdrop')?.click();
    fixture.detectChanges();
    expect(query('.ohmyui-modal')?.classList).toContain('ohmyui-modal--shake');
    vi.advanceTimersByTime(400);
    fixture.detectChanges();
    expect(query('.ohmyui-modal')?.classList).not.toContain(
      'ohmyui-modal--shake',
    );
    query('.ohmyui-modal__close')?.click();
    finishClose();
    expect(query('.ohmyui-modal')).toBeNull();
  });

  it('should shake when the backdrop cannot close it', async () => {
    fixture.componentRef.setInput('closeOnBackdrop', false);
    await openModal();
    query('.ohmyui-modal__backdrop')?.click();
    fixture.detectChanges();
    expect(query('.ohmyui-modal')?.classList).toContain('ohmyui-modal--shake');
  });

  it('should be a modal dialog labeled by its title and subtitle', async () => {
    fixture.componentRef.setInput('subtitle', 'Account and privacy');
    await openModal();
    const dialog = query('.ohmyui-modal');
    const title = query('.ohmyui-modal__title');
    const subtitle = query('.ohmyui-modal__subtitle');
    expect(dialog?.getAttribute('role')).toBe('dialog');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.getAttribute('aria-labelledby')).toBe(title?.id);
    expect(dialog?.getAttribute('aria-describedby')).toBe(subtitle?.id);
    expect(dialog?.hasAttribute('aria-label')).toBe(false);
  });

  it('should use ariaLabel or the default label without a title', async () => {
    fixture.componentRef.setInput('title', '');
    await openModal();
    expect(query('.ohmyui-modal')?.getAttribute('aria-label')).toBe('Dialog');
    expect(query('.ohmyui-modal__header')?.classList).toContain(
      'ohmyui-modal__header--bare',
    );
    fixture.componentRef.setInput('ariaLabel', 'Image preview');
    fixture.detectChanges();
    expect(query('.ohmyui-modal')?.getAttribute('aria-label')).toBe(
      'Image preview',
    );
  });

  it('should label the close button in the current language', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    await openModal();
    expect(query('.ohmyui-modal__close')?.getAttribute('aria-label')).toBe(
      'Chiudi',
    );
  });

  it('should hide the header without title and close button', async () => {
    fixture.componentRef.setInput('title', '');
    fixture.componentRef.setInput('showCloseButton', false);
    await openModal();
    expect(query('.ohmyui-modal__header')).toBeNull();
  });

  it('should put the body in the Tab order while it scrolls', async () => {
    let resize: () => void = () => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: () => void) {
          resize = callback;
        }
      },
    );
    await openModal();
    const body = query('.ohmyui-modal__body') as HTMLElement;
    const setHeights = (scroll: number, client: number) => {
      Object.defineProperty(body, 'scrollHeight', {
        configurable: true,
        value: scroll,
      });
      Object.defineProperty(body, 'clientHeight', {
        configurable: true,
        value: client,
      });
    };
    setHeights(600, 200);
    resize();
    expect(body.getAttribute('tabindex')).toBe('0');
    setHeights(200, 200);
    resize();
    expect(body.getAttribute('tabindex')).toBeNull();
    component.close();
    finishClose();
    expect(disconnect).toHaveBeenCalled();
  });

  it('should lock the page scroll while open', async () => {
    await openModal();
    expect(document.body.style.overflow).toBe('hidden');
    component.close();
    finishClose();
    expect(document.body.style.overflow).toBe('');
  });

  it('should not lock the page scroll when lockScroll is off', async () => {
    fixture.componentRef.setInput('lockScroll', false);
    await openModal();
    expect(document.body.style.overflow).toBe('');
  });

  it('should show confirm and cancel buttons with confirmLabel', async () => {
    const confirmed = vi.fn();
    const closed = vi.fn();
    component.confirmed.subscribe(confirmed);
    component.closed.subscribe(closed);
    fixture.componentRef.setInput('confirmLabel', 'Delete');
    await openModal();
    const buttons = fixture.nativeElement.querySelectorAll(
      '.ohmyui-modal__footer button',
    );
    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain('Cancel');
    expect(buttons[1].textContent).toContain('Delete');
    buttons[1].click();
    finishClose();
    expect(confirmed).toHaveBeenCalledTimes(1);
    expect(closed).toHaveBeenCalledWith('confirm');
  });

  it('should stay open after confirm when closeOnConfirm is off', async () => {
    fixture.componentRef.setInput('confirmLabel', 'Save');
    fixture.componentRef.setInput('closeOnConfirm', false);
    await openModal();
    const buttons = fixture.nativeElement.querySelectorAll(
      '.ohmyui-modal__footer button',
    );
    buttons[1].click();
    finishClose();
    expect(query('.ohmyui-modal')).not.toBeNull();
  });

  it('should set the drawer and sheet sizes as CSS values', async () => {
    fixture.componentRef.setInput('type', 'drawer-right');
    fixture.componentRef.setInput('drawerSize', 360);
    fixture.componentRef.setInput('sheetSize', '40vh');
    await openModal();
    const dialog = query('.ohmyui-modal');
    expect(dialog?.classList).toContain('ohmyui-modal--drawer-right');
    expect(dialog?.style.getPropertyValue('--ohmyui-modal-drawer-size')).toBe(
      '360px',
    );
    expect(dialog?.style.getPropertyValue('--ohmyui-modal-sheet-size')).toBe(
      '40vh',
    );
  });
});

describe('ModalComponent in a host', () => {
  let fixture: ComponentFixture<HostComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    fixture.nativeElement.remove();
    document.body.style.overflow = '';
  });

  async function openFromTrigger(): Promise<void> {
    query('#trigger')?.focus();
    fixture.componentInstance.visible.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('should move the focus into the dialog and back on close', async () => {
    await openFromTrigger();
    expect(document.activeElement?.className).toContain('ohmyui-modal__close');
    query('.ohmyui-modal__close')?.click();
    vi.advanceTimersByTime(300);
    fixture.detectChanges();
    expect(document.activeElement?.id).toBe('trigger');
    expect(fixture.componentInstance.visible()).toBe(false);
  });

  it('should keep Tab and Shift+Tab inside the dialog', async () => {
    await openFromTrigger();
    const dialog = query('.ohmyui-modal') as HTMLElement;
    const action = query('#action') as HTMLElement;
    action.focus();
    const tab = new KeyboardEvent('keydown', {
      key: 'Tab',
      bubbles: true,
      cancelable: true,
    });
    action.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement?.className).toContain('ohmyui-modal__close');
    const shiftTab = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.activeElement?.dispatchEvent(shiftTab);
    expect(shiftTab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(action);
    expect(dialog.contains(document.activeElement)).toBe(true);
  });
});
