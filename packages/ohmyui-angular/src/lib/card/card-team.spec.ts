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
 * @file card-team.spec.ts
 * @description Unit tests of CardTeamComponent: the name, the role and the
 * avatar of the member, the optional description and the inputs passed to
 * the card.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardTeamComponent } from './card-team';

describe('CardTeamComponent', () => {
  let component: CardTeamComponent;
  let fixture: ComponentFixture<CardTeamComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardTeamComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CardTeamComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('member', {
      name: 'Grace Hopper',
      role: 'Product designer',
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the name, the role and a hidden avatar', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-team__name')?.textContent?.trim()).toBe(
      'Grace Hopper',
    );
    expect(query('.ohmyui-card-team__role')?.textContent?.trim()).toBe(
      'Product designer',
    );
    expect(
      query('.ohmyui-avatar__initials')?.getAttribute('data-initials'),
    ).toBe('GH');
    expect(query('ohmyui-avatar')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render the description only when set', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-team__description')).toBeNull();
    fixture.componentRef.setInput('description', 'Designs the components.');
    fixture.detectChanges();
    expect(query('.ohmyui-card-team__description')?.textContent?.trim()).toBe(
      'Designs the components.',
    );
  });

  it('should pass its inputs to the card', () => {
    fixture.componentRef.setInput('padding', 'lg');
    fixture.componentRef.setInput('shadow', 'sm');
    fixture.componentRef.setInput('hoverable', true);
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.classList).toContain('ohmyui-card--pad-lg');
    expect(card?.classList).toContain('ohmyui-card--shadow-sm');
    expect(card?.classList).toContain('ohmyui-card--hoverable');
  });
});
