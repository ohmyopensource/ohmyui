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
 * @file accordion.spec.ts
 * @description Unit tests of AccordionComponent: the items open at start, the
 * single and multiple modes, disabled items, the heading, button and region
 * semantics, the keyboard, the classes of the inputs and the panel template.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AccordionComponent } from './accordion';
import type { AccordionItem } from './accordion';

const items: AccordionItem[] = [
  { title: 'First', content: 'First content' },
  { title: 'Second', content: 'Second content', disabled: true },
  { title: 'Third', content: 'Third content', badge: 'New' },
  { title: 'Fourth', content: 'Fourth content' },
];

@Component({
  standalone: true,
  imports: [AccordionComponent],
  template: `
    <ohmyui-accordion [items]="items" [contentTemplate]="panel" />
    <ng-template #panel let-item let-index="index">
      <span class="custom">{{ index }}: {{ item.title }}</span>
    </ng-template>
  `,
})
class HostComponent {
  readonly items = items;
}

describe('AccordionComponent', () => {
  let component: AccordionComponent;
  let fixture: ComponentFixture<AccordionComponent>;

  function triggers(): HTMLButtonElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('.ohmyui-accordion__trigger'),
    );
  }

  function panels(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('.ohmyui-accordion__panel'),
    );
  }

  function expanded(): boolean[] {
    return triggers().map((t) => t.getAttribute('aria-expanded') === 'true');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccordionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccordionComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', items);
  });

  it('should start with every item closed and its panel inert', () => {
    fixture.detectChanges();
    expect(expanded()).toEqual([false, false, false, false]);
    expect(panels().every((p) => p.hasAttribute('inert'))).toBe(true);
  });

  it('should open the item of defaultOpenIndex', () => {
    fixture.componentRef.setInput('defaultOpenIndex', 2);
    fixture.detectChanges();
    expect(expanded()).toEqual([false, false, true, false]);
    expect(panels()[2].hasAttribute('inert')).toBe(false);
  });

  it('should open only the first default item outside multiple mode', () => {
    fixture.componentRef.setInput('defaultOpenIndex', [0, 3]);
    fixture.detectChanges();
    expect(expanded()).toEqual([true, false, false, false]);
  });

  it('should open every default item in multiple mode', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('defaultOpenIndex', [0, 3]);
    fixture.detectChanges();
    expect(expanded()).toEqual([true, false, false, true]);
  });

  it('should close the other items when one opens', () => {
    fixture.detectChanges();
    triggers()[0].click();
    triggers()[2].click();
    fixture.detectChanges();
    expect(expanded()).toEqual([false, false, true, false]);
    triggers()[2].click();
    fixture.detectChanges();
    expect(expanded()).toEqual([false, false, false, false]);
  });

  it('should keep several items open in multiple mode', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();
    triggers()[0].click();
    triggers()[3].click();
    fixture.detectChanges();
    expect(expanded()).toEqual([true, false, false, true]);
  });

  it('should keep one item open when multiple mode turns off', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.componentRef.setInput('defaultOpenIndex', [2, 3]);
    fixture.detectChanges();
    fixture.componentRef.setInput('multiple', false);
    fixture.detectChanges();
    expect(expanded()).toEqual([false, false, true, false]);
  });

  it('should emit toggled with the index and the new state', () => {
    const spy = vi.fn();
    component.toggled.subscribe(spy);
    fixture.detectChanges();
    triggers()[0].click();
    triggers()[0].click();
    expect(spy).toHaveBeenNthCalledWith(1, { index: 0, open: true });
    expect(spy).toHaveBeenNthCalledWith(2, { index: 0, open: false });
  });

  it('should not toggle a disabled item', () => {
    const spy = vi.fn();
    component.toggled.subscribe(spy);
    fixture.detectChanges();
    expect(triggers()[1].disabled).toBe(true);
    component.toggle(1);
    fixture.detectChanges();
    expect(expanded()[1]).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should put each button in a heading that controls a region', () => {
    fixture.componentRef.setInput('headingLevel', 4);
    fixture.detectChanges();
    const heading = fixture.nativeElement.querySelector(
      '.ohmyui-accordion__heading',
    );
    expect(heading.getAttribute('role')).toBe('heading');
    expect(heading.getAttribute('aria-level')).toBe('4');
    const trigger = triggers()[0];
    const panel = panels()[0];
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.getAttribute('role')).toBe('region');
    expect(panel.getAttribute('aria-labelledby')).toBe(trigger.id);
  });

  it('should move the focus with the arrow keys, Home and End', () => {
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const [first, , third, fourth] = triggers();
    const press = (key: string) =>
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    first.focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(third);
    press('End');
    expect(document.activeElement).toBe(fourth);
    press('ArrowDown');
    expect(document.activeElement).toBe(first);
    press('ArrowUp');
    expect(document.activeElement).toBe(fourth);
    press('Home');
    expect(document.activeElement).toBe(first);
    fixture.nativeElement.remove();
  });

  it('should apply the classes of the inputs and show the badge', () => {
    fixture.componentRef.setInput('variant', 'success');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('radius', 'sm');
    fixture.detectChanges();
    const classes =
      fixture.nativeElement.querySelector('.ohmyui-accordion').classList;
    expect(classes).toContain('ohmyui-accordion--success');
    expect(classes).toContain('ohmyui-accordion--lg');
    expect(classes).toContain('ohmyui-accordion--radius-sm');
    expect(
      triggers()[2].querySelector('ohmyui-badge')?.textContent?.trim(),
    ).toBe('New');
  });

  it('should render the text of each item in its panel', () => {
    fixture.detectChanges();
    expect(
      panels()[0].querySelector('.ohmyui-accordion__text')?.textContent,
    ).toBe('First content');
  });

  it('should render the panel template with the item and index', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const custom = host.nativeElement.querySelectorAll('.custom');
    expect(custom.length).toBe(4);
    expect(custom[2].textContent).toBe('2: Third');
    expect(host.nativeElement.querySelector('.ohmyui-accordion__text')).toBe(
      null,
    );
  });
});
