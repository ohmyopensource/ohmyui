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
 * @file timeline.spec.ts
 * @description Unit tests of TimelineComponent: the list of the events, the
 * markers, the dates, the states, the alternate layout, the template of the
 * events, the classes and the texts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideTruck } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { TimelineComponent } from './timeline';
import type { TimelineItem } from './timeline';

const items: TimelineItem[] = [
  { title: 'Ordered', date: '2026-12-01', status: 'done' },
  {
    title: 'Shipped',
    description: 'The parcel left the warehouse.',
    date: '2026-12-02T09:30:00',
    icon: LucideTruck.icon,
    status: 'current',
  },
  { title: 'Delivered', dateLabel: 'Tomorrow', status: 'upcoming' },
];

describe('TimelineComponent', () => {
  let fixture: ComponentFixture<TimelineComponent>;

  function queryAll<T extends HTMLElement = HTMLElement>(
    selector: string,
  ): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function list(): HTMLElement {
    return fixture.nativeElement.querySelector('ol');
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimelineComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TimelineComponent);
    set({ items });
  });

  it('should list the events in an ordered list', () => {
    expect(list().getAttribute('aria-label')).toBe('Timeline');
    const titles = queryAll('.ohmyui-timeline__title').map((t) =>
      t.textContent?.trim(),
    );
    expect(titles).toEqual(['Ordered', 'Shipped', 'Delivered']);
    expect(
      queryAll('.ohmyui-timeline__description')[0].textContent?.trim(),
    ).toBe('The parcel left the warehouse.');
    const rails = queryAll('.ohmyui-timeline__rail');
    expect(rails.every((r) => r.getAttribute('aria-hidden'))).toBe(true);
  });

  it('should draw a dot or the icon of each event', () => {
    const markers = queryAll('.ohmyui-timeline__marker');
    expect(markers[0].querySelector('.ohmyui-timeline__dot')).not.toBeNull();
    expect(markers[1].classList).toContain('ohmyui-timeline__marker--icon');
    expect(markers[1].querySelector('svg')).not.toBeNull();
  });

  it('should write the dates in the language of the page', () => {
    const dates = queryAll<HTMLTimeElement>('time');
    expect(dates[0].getAttribute('datetime')).toBe('2026-12-01');
    expect(dates[0].textContent?.trim()).toBe('Dec 1, 2026');
    expect(dates[1].textContent).toContain('Dec 2, 2026');
    expect(dates[2].getAttribute('datetime')).toBeNull();
    expect(dates[2].textContent?.trim()).toBe('Tomorrow');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(dates[0].textContent?.trim()).toBe('1 dic 2026');
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should keep a date it cannot read as it is', () => {
    set({ items: [{ title: 'Spring', date: 'Spring 2027' }] });
    expect(queryAll('time')[0].textContent?.trim()).toBe('Spring 2027');
  });

  it('should mark the state of each event', () => {
    const entries = queryAll('.ohmyui-timeline__item');
    expect(entries[0].classList).toContain('ohmyui-timeline__item--done');
    expect(entries[1].getAttribute('aria-current')).toBe('step');
    expect(entries[0].getAttribute('aria-current')).toBeNull();
    const states = queryAll('.ohmyui-timeline__status').map((s) =>
      s.textContent?.trim(),
    );
    expect(states).toEqual(['Completed', 'In progress', 'Upcoming']);
  });

  it('should color one event on its own', () => {
    set({ items: [{ title: 'Failed', variant: 'error' }] });
    expect(queryAll('.ohmyui-timeline__item')[0].classList).toContain(
      'ohmyui-timeline__item--error',
    );
    expect(queryAll('.ohmyui-timeline__status')[0].textContent?.trim()).toBe(
      '',
    );
  });

  it('should put the dates on the other side when alternate', () => {
    set({ align: 'alternate' });
    expect(list().classList).toContain('ohmyui-timeline--alternate');
    const opposite = queryAll('.ohmyui-timeline__opposite');
    expect(opposite.length).toBe(3);
    expect(opposite[0].querySelector('time')).not.toBeNull();
    expect(queryAll('.ohmyui-timeline__body time').length).toBe(0);
    set({ orientation: 'horizontal' });
    expect(list().classList).not.toContain('ohmyui-timeline--alternate');
    expect(queryAll('.ohmyui-timeline__opposite').length).toBe(0);
  });

  it('should apply the color, the size and the orientation', () => {
    set({ variant: 'success', size: 'lg', orientation: 'horizontal' });
    expect(list().classList).toContain('ohmyui-timeline--success');
    expect(list().classList).toContain('ohmyui-timeline--lg');
    expect(list().classList).toContain('ohmyui-timeline--horizontal');
  });

  it('should use the name of the page and the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(list().getAttribute('aria-label')).toBe('Cronologia');
    expect(queryAll('.ohmyui-timeline__status')[1].textContent?.trim()).toBe(
      'In corso',
    );
    TestBed.inject(OhmyuiI18n).setLocale('en');
    set({ ariaLabel: 'Order history' });
    expect(list().getAttribute('aria-label')).toBe('Order history');
  });
});
