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
 * @file kbd.spec.ts
 * @description Unit tests of KbdComponent: the classes of the inputs, one key
 * from the content, and a combination of keys with its separator.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KbdComponent } from './kbd';

@Component({
  standalone: true,
  imports: [KbdComponent],
  template: `<ohmyui-kbd>Esc</ohmyui-kbd>`,
})
class ContentHostComponent {}

describe('KbdComponent', () => {
  let component: KbdComponent;
  let fixture: ComponentFixture<KbdComponent>;

  function keys(root: HTMLElement): string[] {
    return Array.from(root.querySelectorAll('.ohmyui-kbd__key')).map(
      (key) => key.textContent?.trim() ?? '',
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KbdComponent, ContentHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(KbdComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('variant', 'info');
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    const classes =
      fixture.nativeElement.querySelector('.ohmyui-kbd').classList;
    expect(classes).toContain('ohmyui-kbd--info');
    expect(classes).toContain('ohmyui-kbd--lg');
  });

  it('should render one key from the content', () => {
    const host = TestBed.createComponent(ContentHostComponent);
    host.detectChanges();
    expect(keys(host.nativeElement)).toEqual(['Esc']);
    expect(
      host.nativeElement.querySelector('.ohmyui-kbd__separator'),
    ).toBeNull();
  });

  it('should render a combination of keys in kbd elements', () => {
    fixture.componentRef.setInput('keys', ['Ctrl', 'Shift', 'P']);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(keys(root)).toEqual(['Ctrl', 'Shift', 'P']);
    expect(root.querySelector('kbd.ohmyui-kbd')?.tagName).toBe('KBD');
    expect(root.querySelectorAll('kbd.ohmyui-kbd__key').length).toBe(3);
    const separators = root.querySelectorAll('.ohmyui-kbd__separator');
    expect(separators.length).toBe(2);
    expect(separators[0].textContent).toBe('+');
  });

  it('should use the separator set', () => {
    fixture.componentRef.setInput('keys', ['G', 'D']);
    fixture.componentRef.setInput('separator', 'then');
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.ohmyui-kbd__separator')
        ?.textContent,
    ).toBe('then');
  });
});
