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
 * @file tooltip.spec.ts
 * @description Unit tests of TooltipDirective: the tooltip and the
 * description of the element, the delays on mouse over, the pointer moving
 * onto the tooltip, the keyboard focus, Escape, and the disabled tooltip.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, ViewChild, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TooltipDirective } from './tooltip';

@Component({
  standalone: true,
  imports: [TooltipDirective],
  template: `
    <button
      type="button"
      aria-describedby="hint"
      [ohmyuiTooltip]="text()"
      tooltipVariant="info"
      [tooltipDisabled]="disabled()"
    >
      Publish
    </button>
    <p id="hint">The release goes to npm.</p>
  `,
})
class HostComponent {
  @ViewChild(TooltipDirective, { static: true }) tooltip!: TooltipDirective;
  readonly text = signal('Publish the release');
  readonly disabled = signal(false);
}

/** Pointer event of a mouse, which jsdom does not build. */
function mouse(type: string): Event {
  const event = new Event(type, { bubbles: false });
  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  return event;
}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function button(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button');
  }

  function tooltip(): HTMLElement {
    return fixture.nativeElement.querySelector('[role="tooltip"]');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create a tooltip that describes the element', () => {
    expect(tooltip().textContent?.trim()).toBe('Publish the release');
    expect(tooltip().getAttribute('popover')).toBe('manual');
    expect(tooltip().classList).toContain('ohmyui-tooltip--info');
    expect(button().getAttribute('aria-describedby')).toBe(
      `hint ${tooltip().id}`,
    );
  });

  it('should show after the delay on mouse over and hide when the mouse leaves', () => {
    vi.useFakeTimers();
    button().dispatchEvent(mouse('pointerenter'));
    vi.advanceTimersByTime(299);
    expect(host.tooltip.isVisible).toBe(false);
    vi.advanceTimersByTime(1);
    expect(host.tooltip.isVisible).toBe(true);
    button().dispatchEvent(mouse('pointerleave'));
    vi.advanceTimersByTime(100);
    expect(host.tooltip.isVisible).toBe(false);
  });

  it('should stay while the mouse is over the tooltip', () => {
    vi.useFakeTimers();
    host.tooltip.show();
    button().dispatchEvent(mouse('pointerleave'));
    tooltip().dispatchEvent(mouse('pointerenter'));
    vi.advanceTimersByTime(500);
    expect(host.tooltip.isVisible).toBe(true);
    tooltip().dispatchEvent(mouse('pointerleave'));
    vi.advanceTimersByTime(100);
    expect(host.tooltip.isVisible).toBe(false);
  });

  it('should ignore touch pointers', () => {
    vi.useFakeTimers();
    const touch = new Event('pointerenter');
    Object.defineProperty(touch, 'pointerType', { value: 'touch' });
    button().dispatchEvent(touch);
    vi.advanceTimersByTime(1000);
    expect(host.tooltip.isVisible).toBe(false);
  });

  it('should show on keyboard focus and hide on blur', () => {
    button().focus();
    expect(host.tooltip.isVisible).toBe(true);
    button().blur();
    expect(host.tooltip.isVisible).toBe(false);
  });

  it('should hide with Escape', () => {
    host.tooltip.show();
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(host.tooltip.isVisible).toBe(false);
  });

  it('should not show and not describe the element when disabled', () => {
    host.disabled.set(true);
    fixture.detectChanges();
    host.tooltip.show();
    expect(host.tooltip.isVisible).toBe(false);
    expect(button().getAttribute('aria-describedby')).toBe('hint');
  });

  it('should follow a change of the text', () => {
    host.text.set('Publish now');
    fixture.detectChanges();
    expect(tooltip().textContent?.trim()).toBe('Publish now');
  });
});
