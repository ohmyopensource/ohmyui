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
 * @file alert.spec.ts
 * @description Unit tests of AlertComponent: the classes of the inputs, the
 * icon of each variant, the live region role, the kind of message for screen
 * readers, the projected content and actions, and the dismiss button.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  LucideCircleX,
  LucideInfo,
  LucideRocket,
  LucideTriangleExclamationPoint,
} from '@lucide/angular';
import { AlertComponent } from './alert';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [AlertComponent],
  template: `
    <ohmyui-alert title="Update ready" variant="success">
      Version 2.4 is ready to install.
      <span ohmyuiAlertActions><button type="button">Install</button></span>
    </ohmyui-alert>
  `,
})
class ProjectionHostComponent {}

describe('AlertComponent', () => {
  let component: AlertComponent;
  let fixture: ComponentFixture<AlertComponent>;

  function alert(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.ohmyui-alert');
  }

  function closeButton(): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector('.ohmyui-alert__close');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertComponent, ProjectionHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AlertComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('variant', 'tertiary');
    fixture.componentRef.setInput('appearance', 'filled');
    fixture.componentRef.setInput('dismissible', true);
    fixture.detectChanges();
    const classes = alert()?.classList;
    expect(classes).toContain('ohmyui-alert--tertiary');
    expect(classes).toContain('ohmyui-alert--filled');
    expect(classes).toContain('ohmyui-alert--dismissible');
  });

  it('should use the icon of the variant or the icon set', () => {
    expect(component.tileIcon).toBe(LucideInfo.icon);
    fixture.componentRef.setInput('variant', 'error');
    expect(component.tileIcon).toBe(LucideCircleX.icon);
    fixture.componentRef.setInput('variant', 'warning');
    expect(component.tileIcon).toBe(LucideTriangleExclamationPoint.icon);
    fixture.componentRef.setInput('icon', LucideRocket.icon);
    expect(component.tileIcon).toBe(LucideRocket.icon);
  });

  it('should hide the icon tile', () => {
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('ohmyui-card-icon'),
    ).not.toBeNull();
    fixture.componentRef.setInput('hideIcon', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ohmyui-card-icon')).toBeNull();
  });

  it('should be assertive for errors and warnings and polite otherwise', () => {
    fixture.detectChanges();
    expect(alert()?.getAttribute('role')).toBe('status');
    fixture.componentRef.setInput('variant', 'error');
    fixture.detectChanges();
    expect(alert()?.getAttribute('role')).toBe('alert');
    fixture.componentRef.setInput('variant', 'warning');
    fixture.detectChanges();
    expect(alert()?.getAttribute('role')).toBe('alert');
  });

  it('should follow the live input', () => {
    fixture.componentRef.setInput('live', 'assertive');
    fixture.detectChanges();
    expect(alert()?.getAttribute('role')).toBe('alert');
    fixture.componentRef.setInput('variant', 'error');
    fixture.componentRef.setInput('live', 'polite');
    fixture.detectChanges();
    expect(alert()?.getAttribute('role')).toBe('status');
    fixture.componentRef.setInput('live', 'off');
    fixture.detectChanges();
    expect(alert()?.hasAttribute('role')).toBe(false);
  });

  it('should read the kind of message in the current language', () => {
    fixture.componentRef.setInput('variant', 'error');
    fixture.detectChanges();
    const kind = () =>
      fixture.nativeElement.querySelector('.ohmyui-alert__kind')?.textContent;
    expect(kind()).toBe('Error: ');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.componentRef.setInput('variant', 'primary');
    fixture.detectChanges();
    expect(kind()).toBe('Nota: ');
  });

  it('should render the title only when it is set', () => {
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.ohmyui-alert__title'),
    ).toBeNull();
    fixture.componentRef.setInput('title', 'Payment failed');
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.ohmyui-alert__title')?.textContent,
    ).toBe('Payment failed');
  });

  it('should project the content and the actions', () => {
    const host = TestBed.createComponent(ProjectionHostComponent);
    host.detectChanges();
    const root: HTMLElement = host.nativeElement;
    expect(root.querySelector('.ohmyui-alert__message')?.textContent).toContain(
      'Version 2.4 is ready to install.',
    );
    expect(
      root.querySelector('.ohmyui-alert__actions button')?.textContent,
    ).toBe('Install');
    expect(root.querySelector('ohmyui-alert')?.hasAttribute('title')).toBe(
      false,
    );
  });

  it('should have a dismiss button only when dismissible', () => {
    fixture.detectChanges();
    expect(closeButton()).toBeNull();
    fixture.componentRef.setInput('dismissible', true);
    fixture.detectChanges();
    expect(closeButton()?.getAttribute('aria-label')).toBe('Dismiss alert');
    fixture.componentRef.setInput('closeLabel', 'Hide the tip');
    fixture.detectChanges();
    expect(closeButton()?.getAttribute('aria-label')).toBe('Hide the tip');
  });

  it('should hide the alert and emit when it is dismissed', () => {
    const visibleChange = vi.fn();
    const dismissed = vi.fn();
    component.visibleChange.subscribe(visibleChange);
    component.dismissed.subscribe(dismissed);
    fixture.componentRef.setInput('dismissible', true);
    fixture.detectChanges();
    closeButton()?.click();
    fixture.detectChanges();
    expect(alert()).toBeNull();
    expect(visibleChange).toHaveBeenCalledWith(false);
    expect(dismissed).toHaveBeenCalledTimes(1);
  });

  it('should render nothing when it is not visible', () => {
    fixture.componentRef.setInput('visible', false);
    fixture.detectChanges();
    expect(alert()).toBeNull();
  });
});
