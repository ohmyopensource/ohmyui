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
 * @file breadcrumb.spec.ts
 * @description Unit tests of BreadcrumbComponent: the landmark and the list,
 * the current page, router and external links, pages without a link, icons,
 * the classes, the collapsed pages, the click output and the texts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideHouse } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { BreadcrumbComponent } from './breadcrumb';
import type { BreadcrumbClickEvent, BreadcrumbItem } from './breadcrumb';

const path: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'OhMyUI!', href: '/projects/ohmyui' },
  { label: 'Settings' },
];

const long: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'University', href: '/university' },
  { label: 'Courses', href: '/courses' },
  { label: 'Computer science', href: '/courses/cs' },
  { label: 'Algorithms', href: '/courses/cs/algorithms' },
  { label: 'Lesson 4' },
];

describe('BreadcrumbComponent', () => {
  let fixture: ComponentFixture<BreadcrumbComponent>;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll<T extends HTMLElement = HTMLElement>(
    selector: string,
  ): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function labels(): string[] {
    return queryAll('.ohmyui-breadcrumb__item').map(
      (item) => item.textContent?.trim() ?? '',
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(BreadcrumbComponent);
    set({ items: path });
  });

  it('should render a landmark with an ordered list of the pages', () => {
    const nav = query('nav');
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(query('ol.ohmyui-breadcrumb__list')).not.toBeNull();
    expect(labels()).toEqual(['Home', 'Projects', 'OhMyUI!', 'Settings']);
    const separators = queryAll('.ohmyui-breadcrumb__separator');
    expect(separators.length).toBe(4);
    expect(separators.every((s) => s.getAttribute('aria-hidden'))).toBe(true);
  });

  it('should mark the last page as the current one, without a link', () => {
    set({ items: [...path.slice(0, 3)] });
    const current = query('[aria-current="page"]');
    expect(current.tagName).toBe('SPAN');
    expect(current.textContent?.trim()).toBe('OhMyUI!');
    expect(queryAll('a').length).toBe(2);
  });

  it('should render router links with the query string and the fragment', () => {
    set({
      items: [
        { label: 'Reports', href: '/reports?month=11&year=2026#summary' },
        { label: 'November' },
      ],
    });
    const link = query<HTMLAnchorElement>('a');
    expect(link.getAttribute('href')).toBe(
      '/reports?month=11&year=2026#summary',
    );
  });

  it('should render external links with their URL', () => {
    set({
      items: [
        {
          label: 'GitHub',
          href: 'https://github.com/ohmyopensource',
          external: true,
        },
        { label: 'ohmyui' },
      ],
    });
    expect(query('a').getAttribute('href')).toBe(
      'https://github.com/ohmyopensource',
    );
  });

  it('should render a page without href as text', () => {
    set({
      items: [{ label: 'Home', href: '/' }, { label: 'Archive' }, path[3]],
    });
    const pages = queryAll('.ohmyui-breadcrumb__page');
    expect(pages[1].tagName).toBe('SPAN');
    expect(pages[1].hasAttribute('aria-current')).toBe(false);
  });

  it('should show icons and keep the label of an icon-only page for screen readers', () => {
    set({
      items: [
        { label: 'Home', href: '/', icon: LucideHouse.icon, iconOnly: true },
        { label: 'Projects' },
      ],
    });
    const home = query('a');
    expect(home.querySelector('.ohmyui-breadcrumb__icon svg')).not.toBeNull();
    const label = home.querySelector('.ohmyui-breadcrumb__label');
    expect(label?.classList).toContain('ohmyui-breadcrumb__label--hidden');
    expect(home.textContent?.trim()).toBe('Home');
  });

  it('should set the classes of the color, the look, the size and the separator', () => {
    set({ variant: 'success', appearance: 'pill', size: 'lg' });
    const classes = query('nav').classList;
    expect(classes).toContain('ohmyui-breadcrumb--success');
    expect(classes).toContain('ohmyui-breadcrumb--pill');
    expect(classes).toContain('ohmyui-breadcrumb--lg');
    expect(classes).toContain('ohmyui-breadcrumb--directional');
    set({ separator: 'slash' });
    expect(query('nav').classList).not.toContain(
      'ohmyui-breadcrumb--directional',
    );
  });

  it('should collapse the middle pages and show them with the button', async () => {
    set({ items: long, maxItems: 4 });
    expect(labels()).toEqual(['Home', '', 'Algorithms', 'Lesson 4']);
    const more = query<HTMLButtonElement>('.ohmyui-breadcrumb__more');
    expect(more.getAttribute('aria-label')).toBe('Show the full path');
    more.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(labels()).toEqual(long.map((item) => item.label));
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    expect(document.activeElement?.textContent?.trim()).toBe('University');
  });

  it('should keep the path whole when it fits or nothing would collapse', () => {
    set({ items: long, maxItems: 6 });
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    set({ maxItems: 3, itemsBeforeCollapse: 3, itemsAfterCollapse: 3 });
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    set({ itemsBeforeCollapse: 2, itemsAfterCollapse: 1 });
    expect(labels()).toEqual(['Home', 'University', '', 'Lesson 4']);
  });

  it('should collapse a new path again', () => {
    set({ items: long, maxItems: 4 });
    query<HTMLButtonElement>('.ohmyui-breadcrumb__more').click();
    fixture.detectChanges();
    expect(query('.ohmyui-breadcrumb__more')).toBeNull();
    set({ items: [...long] });
    expect(query('.ohmyui-breadcrumb__more')).not.toBeNull();
  });

  it('should emit clicked with the page and its index', () => {
    const events: BreadcrumbClickEvent[] = [];
    fixture.componentInstance.clicked.subscribe((event) => events.push(event));
    queryAll('a')[1].click();
    expect(events.length).toBe(1);
    expect(events[0].item).toBe(path[1]);
    expect(events[0].index).toBe(1);
    query('[aria-current="page"]').click();
    expect(events.length).toBe(1);
  });

  it('should use the texts of the language and the ariaLabel input', () => {
    set({ items: long, maxItems: 4 });
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ variant: 'info' });
    expect(query('nav').getAttribute('aria-label')).toBe('Percorso');
    expect(query('.ohmyui-breadcrumb__more').getAttribute('aria-label')).toBe(
      'Mostra il percorso completo',
    );
    set({ ariaLabel: 'Course path' });
    expect(query('nav').getAttribute('aria-label')).toBe('Course path');
  });
});
