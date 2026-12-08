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
 * @file carousel.spec.ts
 * @description Unit tests of CarouselComponent and CarouselSlideComponent:
 * the names of the carousel and of the slides, the arrows, the dots, the
 * keys, looping, the slides in view, the automatic rotation and the texts
 * in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { CarouselComponent } from './carousel';
import { CarouselSlideComponent } from './carousel-slide';

/** ResizeObserver whose calls the test makes. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];

  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(): void {
    // The test calls the observers itself.
  }

  disconnect(): void {
    // Nothing to stop.
  }

  /** Calls the observer. */
  fire(): void {
    this.callback([], this as unknown as ResizeObserver);
  }
}

@Component({
  standalone: true,
  imports: [CarouselComponent, CarouselSlideComponent],
  template: `
    <ohmyui-carousel
      label="Campus"
      [loop]="loop"
      [autoplay]="autoplay"
      (indexChange)="changes.push($event)"
    >
      <ohmyui-carousel-slide label="Library">Library</ohmyui-carousel-slide>
      <ohmyui-carousel-slide>Lab</ohmyui-carousel-slide>
      <ohmyui-carousel-slide>Canteen</ohmyui-carousel-slide>
      <ohmyui-carousel-slide>Gym</ohmyui-carousel-slide>
    </ohmyui-carousel>
  `,
})
class HostComponent {
  loop = false;
  autoplay = 0;
  changes: number[] = [];
}

describe('CarouselComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function all(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function current(): number {
    return all('.ohmyui-carousel__dot').findIndex(
      (dot) => dot.getAttribute('aria-current') === 'true',
    );
  }

  function status(): string {
    return query('[role="status"]').textContent ?? '';
  }

  function hover(type: 'pointerenter' | 'pointerleave'): void {
    const event = new Event(type);
    Object.defineProperty(event, 'pointerType', { value: 'mouse' });
    query('section').dispatchEvent(event);
  }

  async function create(inputs: Partial<HostComponent> = {}): Promise<void> {
    fixture = TestBed.createComponent(HostComponent);
    Object.assign(fixture.componentInstance, inputs);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    FakeResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should name the carousel and its slides', async () => {
    await create();
    const section = query('section');
    expect(section.getAttribute('aria-roledescription')).toBe('carousel');
    expect(section.getAttribute('aria-label')).toBe('Campus');
    const slides = all('ohmyui-carousel-slide');
    expect(slides.map((s) => s.getAttribute('aria-label'))).toEqual([
      'Library, 1 of 4',
      '2 of 4',
      '3 of 4',
      '4 of 4',
    ]);
    expect(slides[0].getAttribute('role')).toBe('group');
    expect(slides[0].getAttribute('aria-roledescription')).toBe('slide');
    const track = query('.ohmyui-carousel__track');
    expect(track.getAttribute('tabindex')).toBe('0');
    expect(track.getAttribute('aria-label')).toBe('Slides');
    expect(query('.ohmyui-carousel__rotation')).toBeNull();
  });

  it('should move with the arrows and stop at the ends', async () => {
    await create();
    const [previous, next] = all(
      '.ohmyui-carousel__arrow',
    ) as HTMLButtonElement[];
    expect(previous.getAttribute('aria-label')).toBe('Previous slide');
    expect(previous.disabled).toBe(true);
    next.click();
    fixture.detectChanges();
    expect(current()).toBe(1);
    expect(status()).toBe('Slide 2 of 4');
    expect(fixture.componentInstance.changes).toEqual([1]);
    next.click();
    next.click();
    fixture.detectChanges();
    expect(current()).toBe(3);
    expect(next.disabled).toBe(true);
  });

  it('should go from the first position to the last with loop', async () => {
    await create({ loop: true });
    const previous = query<HTMLButtonElement>(
      '.ohmyui-carousel__arrow--previous',
    );
    expect(previous.disabled).toBe(false);
    previous.click();
    fixture.detectChanges();
    expect(current()).toBe(3);
  });

  it('should move with the dots and the keys of the row', async () => {
    await create();
    const dots = all('.ohmyui-carousel__dot');
    expect(dots.map((d) => d.getAttribute('aria-label'))).toEqual([
      'Go to slide 1',
      'Go to slide 2',
      'Go to slide 3',
      'Go to slide 4',
    ]);
    dots[2].click();
    fixture.detectChanges();
    expect(current()).toBe(2);
    const track = query('.ohmyui-carousel__track');
    const key = (name: string) => {
      track.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true }),
      );
      fixture.detectChanges();
    };
    key('ArrowLeft');
    expect(current()).toBe(1);
    key('End');
    expect(current()).toBe(3);
    key('Home');
    expect(current()).toBe(0);
    key('ArrowRight');
    expect(current()).toBe(1);
  });

  it('should count the positions from the slides in view', async () => {
    await create();
    const track = query('.ohmyui-carousel__track');
    let width = 600;
    Object.defineProperty(track, 'clientWidth', { get: () => width });
    for (const slide of all('ohmyui-carousel-slide')) {
      slide.getBoundingClientRect = () => ({ width: 300 }) as DOMRect;
    }
    FakeResizeObserver.instances[0].fire();
    fixture.detectChanges();
    expect(all('.ohmyui-carousel__dot')).toHaveLength(3);
    width = 1200;
    FakeResizeObserver.instances[0].fire();
    fixture.detectChanges();
    expect(all('.ohmyui-carousel__dot')).toHaveLength(0);
    expect(query('.ohmyui-carousel__arrow')).toBeNull();
    expect(track.getAttribute('tabindex')).toBeNull();
  });

  it('should rotate, pause on hover and stop on focus', async () => {
    vi.useFakeTimers();
    await create({ autoplay: 3000 });
    const rotation = query<HTMLButtonElement>('.ohmyui-carousel__rotation');
    expect(rotation.getAttribute('aria-label')).toBe(
      'Stop automatic slide show',
    );
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(current()).toBe(1);
    expect(status()).toBe('');
    hover('pointerenter');
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(current()).toBe(1);
    hover('pointerleave');
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(current()).toBe(3);
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(current()).toBe(0);
    query('.ohmyui-carousel__arrow--next').dispatchEvent(
      new FocusEvent('focusin', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(rotation.getAttribute('aria-label')).toBe(
      'Start automatic slide show',
    );
    vi.advanceTimersByTime(9000);
    fixture.detectChanges();
    expect(current()).toBe(0);
    rotation.click();
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(current()).toBe(1);
  });

  it('should not rotate when the user asks for less motion', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true }) as MediaQueryList),
    );
    await create({ autoplay: 3000 });
    expect(query('.ohmyui-carousel__rotation').getAttribute('aria-label')).toBe(
      'Start automatic slide show',
    );
  });

  it('should use the texts of the current language', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    await create();
    expect(query('section').getAttribute('aria-roledescription')).toBe(
      'carosello',
    );
    expect(
      all('ohmyui-carousel-slide').map((s) => s.getAttribute('aria-label')),
    ).toEqual(['Library, 1 di 4', '2 di 4', '3 di 4', '4 di 4']);
    expect(
      query('.ohmyui-carousel__arrow--next').getAttribute('aria-label'),
    ).toBe('Diapositiva successiva');
  });
});
