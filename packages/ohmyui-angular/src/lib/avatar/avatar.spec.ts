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
 * @file avatar.spec.ts
 * @description Unit tests of AvatarComponent: the image and its fallbacks,
 * the initials, the classes of the inputs, the accessible label with the
 * presence in each language, and the button behavior when clickable.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarComponent } from './avatar';
import { OhmyuiI18n } from '../i18n/i18n';

describe('AvatarComponent', () => {
  let component: AvatarComponent;
  let fixture: ComponentFixture<AvatarComponent>;

  function avatar(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-avatar');
  }

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AvatarComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the image with an empty alt when src is set', () => {
    fixture.componentRef.setInput('src', 'photo.png');
    fixture.componentRef.setInput('name', 'Ada Lovelace');
    fixture.detectChanges();
    const img = query('.ohmyui-avatar__img');
    expect(img?.getAttribute('src')).toBe('photo.png');
    expect(img?.getAttribute('alt')).toBe('');
    expect(query('.ohmyui-avatar__initials')).toBeNull();
  });

  it('should show the initials when the image fails to load', () => {
    fixture.componentRef.setInput('src', 'missing.png');
    fixture.componentRef.setInput('name', 'Ada Lovelace');
    fixture.detectChanges();
    query('.ohmyui-avatar__img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(query('.ohmyui-avatar__img')).toBeNull();
    expect(
      query('.ohmyui-avatar__initials')?.getAttribute('data-initials'),
    ).toBe('AL');
    expect(query('.ohmyui-avatar__initials')?.textContent).toBe('');
  });

  it('should try a new src again after an error', () => {
    fixture.componentRef.setInput('src', 'missing.png');
    fixture.detectChanges();
    query('.ohmyui-avatar__img')?.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    fixture.componentRef.setInput('src', 'photo.png');
    fixture.detectChanges();
    expect(query('.ohmyui-avatar__img')?.getAttribute('src')).toBe('photo.png');
  });

  it('should show the user icon without image and name', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-avatar__icon svg')).not.toBeNull();
    expect(query('.ohmyui-avatar__initials')).toBeNull();
  });

  it('should take the initials of the first and last word', () => {
    component.name = '  Ada   King Lovelace ';
    expect(component.initials).toBe('AL');
    component.name = 'ada';
    expect(component.initials).toBe('A');
    component.name = '   ';
    expect(component.initials).toBe('');
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('size', '2xl');
    fixture.componentRef.setInput('shape', 'rounded');
    fixture.componentRef.setInput('variant', 'tertiary');
    fixture.componentRef.setInput('showRing', true);
    fixture.componentRef.setInput('ringSize', 'lg');
    fixture.detectChanges();
    const classes = avatar().classList;
    expect(classes).toContain('ohmyui-avatar--2xl');
    expect(classes).toContain('ohmyui-avatar--rounded');
    expect(classes).toContain('ohmyui-avatar--tertiary');
    expect(classes).toContain('ohmyui-avatar--ring-lg');
    expect(classes).toContain('ohmyui-avatar--ring-gap');
  });

  it('should leave out the ring gap when ringGap is false', () => {
    fixture.componentRef.setInput('showRing', true);
    fixture.componentRef.setInput('ringGap', false);
    fixture.detectChanges();
    expect(avatar().classList).toContain('ohmyui-avatar--ring-md');
    expect(avatar().classList).not.toContain('ohmyui-avatar--ring-gap');
  });

  it('should set the custom ring color as a custom property', () => {
    fixture.componentRef.setInput('showRing', true);
    fixture.componentRef.setInput('ringColor', 'rgb(232, 168, 56)');
    fixture.detectChanges();
    expect(avatar().style.getPropertyValue('--ohmyui-avatar-ring-color')).toBe(
      'rgb(232, 168, 56)',
    );
  });

  it('should be an image labeled by ariaLabel, alt or name', () => {
    fixture.detectChanges();
    expect(avatar().getAttribute('role')).toBe('img');
    expect(avatar().getAttribute('tabindex')).toBeNull();
    expect(avatar().getAttribute('aria-label')).toBe('Avatar');
    fixture.componentRef.setInput('name', 'Ada Lovelace');
    fixture.detectChanges();
    expect(avatar().getAttribute('aria-label')).toBe('Ada Lovelace');
    fixture.componentRef.setInput('alt', 'Portrait of Ada');
    fixture.detectChanges();
    expect(avatar().getAttribute('aria-label')).toBe('Portrait of Ada');
    fixture.componentRef.setInput('ariaLabel', 'Profile');
    fixture.detectChanges();
    expect(avatar().getAttribute('aria-label')).toBe('Profile');
  });

  it('should add the presence to the label in the current language', () => {
    fixture.componentRef.setInput('name', 'Ada Lovelace');
    fixture.componentRef.setInput('dotStatus', 'busy');
    fixture.detectChanges();
    expect(query('.ohmyui-avatar__dot')?.classList).toContain(
      'ohmyui-avatar__dot--busy',
    );
    expect(avatar().getAttribute('aria-label')).toBe('Ada Lovelace, busy');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(avatar().getAttribute('aria-label')).toBe('Ada Lovelace, occupato');
  });

  describe('clickable', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('clickable', true);
      fixture.detectChanges();
    });

    it('should act as a button', () => {
      expect(avatar().getAttribute('role')).toBe('button');
      expect(avatar().getAttribute('tabindex')).toBe('0');
      expect(avatar().classList).toContain('ohmyui-avatar--clickable');
    });

    it('should emit clicked on click, Enter and Space', () => {
      const spy = vi.spyOn(component.clicked, 'emit');
      avatar().click();
      avatar().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }),
      );
      const space = new KeyboardEvent('keydown', {
        key: ' ',
        cancelable: true,
      });
      avatar().dispatchEvent(space);
      expect(space.defaultPrevented).toBe(true);
      avatar().dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
      expect(spy).toHaveBeenCalledTimes(3);
    });
  });

  it('should not emit clicked when it is not clickable', () => {
    fixture.detectChanges();
    const spy = vi.spyOn(component.clicked, 'emit');
    avatar().click();
    expect(spy).not.toHaveBeenCalled();
  });
});
