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
 * @file empty-state.spec.ts
 * @description Unit tests of EmptyStateComponent: the tile, the heading and
 * its level, the description, the projected content and actions, and the
 * classes.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideInbox, type LucideIconData } from '@lucide/angular';
import { EmptyStateComponent } from './empty-state';

@Component({
  standalone: true,
  imports: [EmptyStateComponent],
  template: `
    <ohmyui-empty-state
      title="No messages"
      [description]="description()"
      [icon]="icon()"
      [headingLevel]="level()"
      variant="info"
      size="lg"
      appearance="dashed"
    >
      <p id="extra">Messages from your teachers show up here.</p>
      @if (withActions()) {
        <button ohmyuiEmptyStateActions id="action">Write one</button>
      }
    </ohmyui-empty-state>
  `,
})
class HostComponent {
  readonly description = signal('Your inbox is empty.');
  readonly icon = signal<LucideIconData | null>(LucideInbox.icon);
  readonly level = signal(3);
  readonly withActions = signal(true);
}

describe('EmptyStateComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render the tile, the heading and the description', () => {
    const tile = query('.ohmyui-empty-state__tile');
    expect(tile.getAttribute('aria-hidden')).toBe('true');
    expect(tile.querySelector('svg')).not.toBeNull();
    const title = query('.ohmyui-empty-state__title');
    expect(title.getAttribute('role')).toBe('heading');
    expect(title.getAttribute('aria-level')).toBe('3');
    expect(title.textContent?.trim()).toBe('No messages');
    expect(query('.ohmyui-empty-state__description').textContent).toBe(
      'Your inbox is empty.',
    );
  });

  it('should keep the heading level between 1 and 6', () => {
    host.level.set(9);
    fixture.detectChanges();
    expect(query('.ohmyui-empty-state__title').getAttribute('aria-level')).toBe(
      '6',
    );
    host.level.set(2);
    fixture.detectChanges();
    expect(query('.ohmyui-empty-state__title').getAttribute('aria-level')).toBe(
      '2',
    );
  });

  it('should render without a tile or a description', () => {
    host.icon.set(null);
    host.description.set('');
    fixture.detectChanges();
    expect(query('.ohmyui-empty-state__tile')).toBeNull();
    expect(query('.ohmyui-empty-state__description')).toBeNull();
  });

  it('should project the content and the actions', () => {
    expect(query('#extra')).not.toBeNull();
    const actions = query('.ohmyui-empty-state__actions');
    expect(actions.querySelector('#action')).not.toBeNull();
    host.withActions.set(false);
    fixture.detectChanges();
    expect(actions.children.length).toBe(0);
  });

  it('should apply the color, the size and the appearance', () => {
    const root = query('.ohmyui-empty-state');
    expect(root.classList).toContain('ohmyui-empty-state--info');
    expect(root.classList).toContain('ohmyui-empty-state--lg');
    expect(root.classList).toContain('ohmyui-empty-state--dashed');
    const hostElement = query('ohmyui-empty-state');
    expect(hostElement.hasAttribute('title')).toBe(false);
  });
});
