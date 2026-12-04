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
 * @file avatar-group.spec.ts
 * @description Unit tests of AvatarGroupComponent: the classes of the inputs,
 * the avatars shown up to `max`, the "+N" counter and its text for screen
 * readers, and the list semantics.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarGroupComponent, type AvatarGroupItem } from './avatar-group';
import { OhmyuiI18n } from '../i18n/i18n';

const TEAM: AvatarGroupItem[] = [
  { name: 'Ada Lovelace' },
  { name: 'Alan Turing', variant: 'secondary' },
  { name: 'Grace Hopper', variant: 'tertiary' },
  { name: 'Linus Torvalds', variant: 'success' },
  { name: 'Margaret Hamilton', variant: 'info' },
  { name: 'Tim Berners-Lee', variant: 'warning' },
];

describe('AvatarGroupComponent', () => {
  let component: AvatarGroupComponent;
  let fixture: ComponentFixture<AvatarGroupComponent>;

  function root(): HTMLElement {
    return fixture.nativeElement;
  }

  function counter(): HTMLElement | null {
    return root().querySelector('.ohmyui-avatar-group__more');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvatarGroupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AvatarGroupComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('size', 'xl');
    fixture.componentRef.setInput('shape', 'rounded');
    fixture.detectChanges();
    const classes = root().querySelector('.ohmyui-avatar-group')?.classList;
    expect(classes).toContain('ohmyui-avatar-group--xl');
    expect(classes).toContain('ohmyui-avatar-group--rounded');
  });

  it('should show the avatars up to max and count the others', () => {
    fixture.componentRef.setInput('avatars', TEAM);
    fixture.componentRef.setInput('max', 3);
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('shape', 'square');
    fixture.detectChanges();
    const avatars = root().querySelectorAll('ohmyui-avatar');
    expect(avatars.length).toBe(3);
    expect(
      avatars[0].querySelector('[role="img"]')?.getAttribute('aria-label'),
    ).toBe('Ada Lovelace');
    expect(avatars[1].querySelector('.ohmyui-avatar--lg')).not.toBeNull();
    expect(avatars[1].querySelector('.ohmyui-avatar--square')).not.toBeNull();
    expect(
      avatars[1].querySelector('.ohmyui-avatar--secondary'),
    ).not.toBeNull();
    expect(counter()?.textContent).toContain('+3');
  });

  it('should have no counter when every avatar is shown', () => {
    fixture.componentRef.setInput('avatars', TEAM.slice(0, 4));
    fixture.detectChanges();
    expect(root().querySelectorAll('ohmyui-avatar').length).toBe(4);
    expect(counter()).toBeNull();
    expect(component.hiddenCount).toBe(0);
  });

  it('should be a list with one item for each avatar and the counter', () => {
    fixture.componentRef.setInput('avatars', TEAM);
    fixture.componentRef.setInput('ariaLabel', 'Maintainers');
    fixture.detectChanges();
    const list = root().querySelector('[role="list"]');
    expect(list?.getAttribute('aria-label')).toBe('Maintainers');
    expect(list?.querySelectorAll('[role="listitem"]').length).toBe(5);
  });

  it('should read the number of hidden avatars in the current language', () => {
    fixture.componentRef.setInput('avatars', TEAM);
    fixture.componentRef.setInput('max', 2);
    fixture.detectChanges();
    const label = () =>
      root().querySelector('.ohmyui-avatar-group__label')?.textContent;
    expect(label()).toBe('4 more');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(label()).toBe('Altri 4');
  });

  it('should show only the counter when max is 0', () => {
    fixture.componentRef.setInput('avatars', TEAM);
    fixture.componentRef.setInput('max', 0);
    fixture.detectChanges();
    expect(root().querySelectorAll('ohmyui-avatar').length).toBe(0);
    expect(counter()?.textContent).toContain('+6');
  });
});
