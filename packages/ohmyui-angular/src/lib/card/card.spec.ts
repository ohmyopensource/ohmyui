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
 * @file card.spec.ts
 * @description Unit tests of CardComponent: classes, the element rendered for
 * each mode, the button behavior of a clickable card with mouse and keyboard,
 * the accessible label, the link attributes and the hidden note of a link
 * that opens a new tab.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CardComponent } from './card';

describe('CardComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;

  function card(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-card');
  }

  function key(type: 'keydown' | 'keyup', value: string): KeyboardEvent {
    const event = new KeyboardEvent(type, { key: value, cancelable: true });
    card().dispatchEvent(event);
    return event;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should use the default variant and md sizes by default', () => {
    fixture.detectChanges();
    expect(card().tagName).toBe('DIV');
    expect(card().classList).toContain('ohmyui-card--default');
    expect(card().classList).toContain('ohmyui-card--pad-md');
    expect(card().classList).toContain('ohmyui-card--shadow-md');
    expect(card().classList).toContain('ohmyui-card--radius-md');
    expect(card().classList).toContain('ohmyui-card--bordered');
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('variant', 'success');
    fixture.componentRef.setInput('padding', 'lg');
    fixture.componentRef.setInput('shadow', 'none');
    fixture.componentRef.setInput('radius', 'sm');
    fixture.componentRef.setInput('bordered', false);
    fixture.componentRef.setInput('accentBar', true);
    fixture.componentRef.setInput('stretchHeight', true);
    fixture.detectChanges();
    const classes = card().classList;
    expect(classes).toContain('ohmyui-card--success');
    expect(classes).toContain('ohmyui-card--pad-lg');
    expect(classes).toContain('ohmyui-card--shadow-none');
    expect(classes).toContain('ohmyui-card--radius-sm');
    expect(classes).not.toContain('ohmyui-card--bordered');
    expect(classes).toContain('ohmyui-card--accent-bar');
    expect(classes).toContain('ohmyui-card--stretch');
  });

  it('should be a plain container when it is not interactive', () => {
    fixture.componentRef.setInput('ariaLabel', 'Report');
    fixture.detectChanges();
    expect(card().getAttribute('role')).toBeNull();
    expect(card().getAttribute('tabindex')).toBeNull();
    expect(card().getAttribute('aria-label')).toBeNull();
    expect(card().classList).not.toContain('ohmyui-card--hoverable');
  });

  it('should rise on hover when hoverable, without becoming a button', () => {
    fixture.componentRef.setInput('hoverable', true);
    fixture.detectChanges();
    expect(card().classList).toContain('ohmyui-card--hoverable');
    expect(card().classList).not.toContain('ohmyui-card--clickable');
    expect(card().getAttribute('role')).toBeNull();
  });

  describe('clickable', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('clickable', true);
      fixture.componentRef.setInput('ariaLabel', 'Open the report');
      fixture.detectChanges();
    });

    it('should act as a button', () => {
      expect(card().getAttribute('role')).toBe('button');
      expect(card().getAttribute('tabindex')).toBe('0');
      expect(card().getAttribute('aria-label')).toBe('Open the report');
      expect(card().classList).toContain('ohmyui-card--clickable');
      expect(card().classList).toContain('ohmyui-card--hoverable');
    });

    it('should emit clicked on click', () => {
      const spy = vi.spyOn(component.clicked, 'emit');
      card().click();
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit clicked on Enter', () => {
      const spy = vi.spyOn(component.clicked, 'emit');
      const event = key('keydown', 'Enter');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(event.defaultPrevented).toBe(true);
    });

    it('should emit clicked when Space is released, without scrolling', () => {
      const spy = vi.spyOn(component.clicked, 'emit');
      const down = key('keydown', ' ');
      expect(down.defaultPrevented).toBe(true);
      expect(spy).not.toHaveBeenCalled();
      key('keyup', ' ');
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should not emit clicked when it is not clickable', () => {
    fixture.detectChanges();
    const spy = vi.spyOn(component.clicked, 'emit');
    card().click();
    const event = key('keydown', 'Enter');
    key('keyup', ' ');
    expect(spy).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it('should render an external link with a safe rel for a new tab', () => {
    fixture.componentRef.setInput('mode', 'link-external');
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.componentRef.setInput('target', '_blank');
    fixture.componentRef.setInput('ariaLabel', 'Example, opens in a new tab');
    fixture.detectChanges();
    expect(card().tagName).toBe('A');
    expect(card().getAttribute('href')).toBe('https://example.com');
    expect(card().getAttribute('target')).toBe('_blank');
    expect(card().getAttribute('rel')).toBe('noopener noreferrer');
    expect(card().getAttribute('aria-label')).toBe(
      'Example, opens in a new tab',
    );
    expect(card().getAttribute('role')).toBeNull();
    expect(card().classList).toContain('ohmyui-card--clickable');
  });

  it('should add a hidden note to a link that opens a new tab', () => {
    fixture.componentRef.setInput('mode', 'link-external');
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.detectChanges();
    expect(card().querySelector('.ohmyui-card__hint')).toBeNull();
    fixture.componentRef.setInput('target', '_blank');
    fixture.detectChanges();
    expect(card().getAttribute('aria-label')).toBeNull();
    expect(card().querySelector('.ohmyui-card__hint')?.textContent).toBe(
      '(opens in a new tab)',
    );
  });

  it('should render an internal link with the query string as params', () => {
    fixture.componentRef.setInput('mode', 'link-internal');
    fixture.componentRef.setInput('href', '/reports?month=11&year=2026');
    fixture.detectChanges();
    expect(card().tagName).toBe('A');
    expect(card().getAttribute('href')).toBe('/reports?month=11&year=2026');
    expect(component.routerPath).toBe('/reports');
    expect(component.routerQueryParams).toEqual({ month: '11', year: '2026' });
  });

  it('should have no query params when href has no query string', () => {
    component.href = '/reports';
    expect(component.routerQueryParams).toBeNull();
  });
});
