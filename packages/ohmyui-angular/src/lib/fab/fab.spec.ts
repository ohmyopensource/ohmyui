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
 * @file fab.spec.ts
 * @description Unit tests of FabComponent: the button and its name, the
 * extended look, the classes, the placement, the popup attributes, the click
 * output and the focus.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FabComponent } from './fab';

describe('FabComponent', () => {
  let fixture: ComponentFixture<FabComponent>;

  function button(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button');
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FabComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FabComponent);
    set({ label: 'New message' });
  });

  it('should render a button named by its label, with the plus icon', () => {
    expect(button().type).toBe('button');
    expect(button().textContent?.trim()).toBe('New message');
    expect(button().getAttribute('aria-label')).toBeNull();
    const icon = button().querySelector('.ohmyui-fab__icon');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.querySelector('svg')).not.toBeNull();
  });

  it('should show the label only when extended', () => {
    expect(button().classList).not.toContain('ohmyui-fab--extended');
    set({ extended: true });
    expect(button().classList).toContain('ohmyui-fab--extended');
  });

  it('should render without an icon', () => {
    set({ icon: null, extended: true });
    expect(button().querySelector('.ohmyui-fab__icon')).toBeNull();
  });

  it('should apply the color and the size', () => {
    expect(button().classList).toContain('ohmyui-fab--primary');
    expect(button().classList).toContain('ohmyui-fab--md');
    set({ variant: 'success', size: 'lg' });
    expect(button().classList).toContain('ohmyui-fab--success');
    expect(button().classList).toContain('ohmyui-fab--lg');
  });

  it('should set the placement on the host', () => {
    const host: HTMLElement = fixture.nativeElement;
    expect(host.getAttribute('data-placement')).toBe('inline');
    set({ placement: 'bottom-end' });
    expect(host.getAttribute('data-placement')).toBe('bottom-end');
  });

  it('should describe the popup it opens', () => {
    expect(button().hasAttribute('aria-expanded')).toBe(false);
    expect(button().hasAttribute('aria-controls')).toBe(false);
    expect(button().hasAttribute('aria-haspopup')).toBe(false);
    set({ ariaExpanded: false, ariaControls: 'menu', ariaHaspopup: 'menu' });
    expect(button().getAttribute('aria-expanded')).toBe('false');
    expect(button().getAttribute('aria-controls')).toBe('menu');
    expect(button().getAttribute('aria-haspopup')).toBe('menu');
  });

  it('should emit clicked unless disabled', () => {
    const clicks: MouseEvent[] = [];
    fixture.componentInstance.clicked.subscribe((e) => clicks.push(e));
    button().click();
    expect(clicks.length).toBe(1);
    set({ disabled: true });
    expect(button().disabled).toBe(true);
    fixture.componentInstance.onClick(new MouseEvent('click'));
    expect(clicks.length).toBe(1);
  });

  it('should move the focus to the button', () => {
    fixture.componentInstance.focus();
    expect(document.activeElement).toBe(button());
  });
});
