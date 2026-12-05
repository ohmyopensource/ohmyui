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
 * @file description-list.spec.ts
 * @description Unit tests of DescriptionListComponent: the native
 * description list, the values, the pairs without a value, the templates,
 * the title and the actions, the rows of a grid, the classes and the texts.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideMail } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { DescriptionListComponent } from './description-list';
import type { DescriptionItem } from './description-list';
import { DescriptionValueDirective } from './description-value';

const items: DescriptionItem[] = [
  { term: 'Name', value: 'Ada Lovelace' },
  { term: 'Email', value: 'ada@example.org', icon: LucideMail.icon },
  { term: 'Courses', value: ['Analysis', 'Algebra'] },
  { term: 'Phone' },
  { term: 'Status', value: 'active', key: 'status' },
];

@Component({
  standalone: true,
  imports: [DescriptionListComponent, DescriptionValueDirective],
  template: `
    <ohmyui-description-list title="Student" [items]="items">
      <ng-template
        ohmyuiDescriptionValue="status"
        let-item
        let-value="value"
        let-index="index"
      >
        <b class="status">{{ item.term }}: {{ value }} at {{ index }}</b>
      </ng-template>
      <button ohmyuiDescriptionListActions type="button">Edit</button>
    </ohmyui-description-list>
  `,
})
class HostComponent {
  readonly items = items;
}

describe('DescriptionListComponent', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;

  function queryAll<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(DescriptionListComponent);
    set({ items });
  });

  afterEach(() => TestBed.inject(OhmyuiI18n).setLocale('en'));

  it('should render each pair as a term and its values in a native list', () => {
    const groups = queryAll('dl > div');
    expect(groups.length).toBe(5);
    expect(groups.every((g) => g.firstElementChild?.tagName === 'DT')).toBe(
      true,
    );
    expect(queryAll('dt').map((t) => t.textContent?.trim())).toEqual([
      'Name',
      'Email',
      'Courses',
      'Phone',
      'Status',
    ]);
    const courses = groups[2].querySelectorAll('dd');
    expect(Array.from(courses).map((d) => d.textContent?.trim())).toEqual([
      'Analysis',
      'Algebra',
    ]);
    expect(groups[4].querySelector('dd')?.textContent?.trim()).toBe('active');
  });

  it('should say when a pair has no value', () => {
    const empty = queryAll('dl > div')[3].querySelector('dd');
    expect(empty?.classList).toContain('ohmyui-description-list__value--empty');
    expect(empty?.querySelector('[aria-hidden="true"]')?.textContent).toBe('—');
    expect(empty?.textContent).toContain('Not provided');

    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(empty?.textContent).toContain('Non indicato');

    set({ emptyText: 'N/A', items: [{ term: 'Phone', value: '' }] });
    expect(query('dd').textContent?.trim()).toBe('N/A');
  });

  it('should put the icon in a tile hidden from screen readers', () => {
    const tiles = queryAll('.ohmyui-description-list__tile');
    expect(tiles.length).toBe(1);
    expect(tiles[0].getAttribute('aria-hidden')).toBe('true');
    expect(tiles[0].closest('dt')?.textContent?.trim()).toBe('Email');
  });

  it('should draw values with the template of their key', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const root: HTMLElement = host.nativeElement;
    expect(root.querySelector('.status')?.textContent).toBe(
      'Status: active at 4',
    );
    expect(root.querySelectorAll('.status').length).toBe(1);
    expect(
      root.querySelector('.ohmyui-description-list__actions button')
        ?.textContent,
    ).toBe('Edit');
  });

  it('should show the title as a heading and the subtitle', () => {
    expect(query('.ohmyui-description-list__header')).toBeNull();
    set({ title: 'Student', subtitle: 'Personal details', headingLevel: 9 });
    const title = query('.ohmyui-description-list__title');
    expect(title.getAttribute('role')).toBe('heading');
    expect(title.getAttribute('aria-level')).toBe('6');
    expect(title.textContent?.trim()).toBe('Student');
    expect(
      query('.ohmyui-description-list__subtitle').textContent?.trim(),
    ).toBe('Personal details');
    expect(fixture.nativeElement.hasAttribute('title')).toBe(false);
  });

  it('should start a line only after the first row', () => {
    const first = () =>
      queryAll('dl > div').map((g) =>
        g.classList.contains('ohmyui-description-list__item--first'),
      );
    expect(first()).toEqual([true, false, false, false, false]);

    set({ layout: 'grid', columns: 3 });
    fixture.componentInstance.shownColumns.set(3);
    fixture.detectChanges();
    expect(first()).toEqual([true, true, true, false, false]);

    set({
      items: [
        { term: 'Name', value: 'Ada' },
        { term: 'Address', value: 'London', span: 2 },
        { term: 'Email', value: 'ada@example.org' },
      ],
    });
    fixture.componentInstance.shownColumns.set(2);
    fixture.detectChanges();
    expect(first()).toEqual([true, false, false]);
    expect(
      queryAll('dl > div')[1].style.getPropertyValue(
        '--ohmyui-description-list-span',
      ),
    ).toBe('2');
  });

  it('should keep the columns of a grid within 1 and 6', () => {
    const list = fixture.componentInstance;
    set({ columns: 0 });
    expect(list.maxColumns).toBe(1);
    set({ columns: 12 });
    expect(list.maxColumns).toBe(6);
    expect(list.shownColumns()).toBe(6);
  });

  it('should set the classes of the layout, look, color and size', () => {
    set({
      layout: 'grid',
      appearance: 'striped',
      variant: 'success',
      size: 'lg',
      framed: true,
    });
    const classes = query('.ohmyui-description-list').classList;
    expect(classes).toContain('ohmyui-description-list--grid');
    expect(classes).toContain('ohmyui-description-list--striped');
    expect(classes).toContain('ohmyui-description-list--success');
    expect(classes).toContain('ohmyui-description-list--lg');
    expect(classes).toContain('ohmyui-description-list--framed');
  });
});
