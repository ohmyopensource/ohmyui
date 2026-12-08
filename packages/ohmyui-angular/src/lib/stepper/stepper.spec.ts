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
 * @file stepper.spec.ts
 * @description Unit tests of StepperComponent and StepComponent: the list of
 * the steps, the active content, the buttons, the headers, the completed,
 * optional and failed steps, linear steppers, the focus after a move, the
 * vertical layout, the methods and the texts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component, ViewChild, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { StepComponent } from './step';
import { StepperComponent } from './stepper';
import type { StepperOrientation } from './stepper';

@Component({
  standalone: true,
  imports: [StepperComponent, StepComponent],
  template: `
    <ohmyui-stepper
      [activeIndex]="active()"
      [linear]="linear()"
      [orientation]="orientation()"
      [showNavigation]="navigation()"
      [backLabel]="backLabel()"
      [nextLabel]="nextLabel()"
      (activeIndexChange)="active.set($event); changes.push($event)"
      (finished)="finished = finished + 1"
      (blocked)="blocked.push($event)"
    >
      <ohmyui-step
        label="Account"
        description="Email and password"
        [completed]="accountDone()"
      >
        <input id="email" />
      </ohmyui-step>
      <ohmyui-step label="Profile" [optional]="true" [errorMessage]="error()">
        <p id="profile">Profile</p>
      </ohmyui-step>
      <ohmyui-step label="Review">
        <p id="review">Review</p>
      </ohmyui-step>
    </ohmyui-stepper>
  `,
})
class HostComponent {
  @ViewChild(StepperComponent, { static: true }) stepper!: StepperComponent;
  readonly active = signal(0);
  readonly linear = signal(false);
  readonly orientation = signal<StepperOrientation>('horizontal');
  readonly navigation = signal(true);
  readonly accountDone = signal<boolean | null>(null);
  readonly error = signal('');
  readonly backLabel = signal('');
  readonly nextLabel = signal('');
  readonly changes: number[] = [];
  readonly blocked: number[] = [];
  finished = 0;
}

@Component({
  standalone: true,
  imports: [StepperComponent, StepComponent],
  template: `
    <ohmyui-stepper [activeIndex]="2">
      @for (label of labels(); track label) {
        <ohmyui-step [label]="label">{{ label }}</ohmyui-step>
      }
    </ohmyui-stepper>
  `,
})
class DynamicHostComponent {
  readonly labels = signal(['One', 'Two', 'Three']);
}

describe('StepperComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll<T extends HTMLElement = HTMLElement>(
    selector: string,
  ): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function items(): HTMLElement[] {
    return queryAll('.ohmyui-stepper__item');
  }

  function header(index: number): HTMLElement {
    return items()[index].querySelector(
      '.ohmyui-stepper__header',
    ) as HTMLElement;
  }

  function panel(index: number): HTMLElement {
    return queryAll('.ohmyui-stepper__panel')[index];
  }

  function footerButtons(): HTMLButtonElement[] {
    return queryAll<HTMLButtonElement>('.ohmyui-stepper__footer button');
  }

  function press(label: string): void {
    const button = footerButtons().find((b) => b.textContent?.trim() === label);
    if (!button) throw new Error(`No button "${label}"`);
    button.focus();
    button.click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should list the steps in an ordered list', () => {
    const list = query('ol.ohmyui-stepper__list');
    expect(list.getAttribute('aria-label')).toBe('Steps');
    const labels = queryAll('.ohmyui-stepper__label').map((l) =>
      l.textContent?.trim(),
    );
    expect(labels).toEqual(['Account', 'Profile', 'Review']);
    const numbers = queryAll('.ohmyui-stepper__number').map((n) =>
      n.textContent?.trim(),
    );
    expect(numbers).toEqual(['1', '2', '3']);
    const indicators = queryAll('.ohmyui-stepper__indicator');
    expect(indicators.every((i) => i.getAttribute('aria-hidden'))).toBe(true);
  });

  it('should mark the active step as the current one, without a button', () => {
    expect(header(0).tagName).toBe('SPAN');
    expect(header(0).getAttribute('aria-current')).toBe('step');
    expect(header(1).tagName).toBe('BUTTON');
    expect(header(1).getAttribute('aria-current')).toBeNull();
    expect(items()[0].classList).toContain('ohmyui-stepper__item--current');
  });

  it('should show only the content of the active step', () => {
    expect(panel(0).hidden).toBe(false);
    expect(panel(1).hidden).toBe(true);
    expect(panel(2).hidden).toBe(true);
    expect(panel(0).querySelector('#email')).not.toBeNull();
  });

  it('should name the content of a step with its position and label', () => {
    expect(panel(1).getAttribute('role')).toBe('group');
    expect(panel(1).getAttribute('aria-label')).toBe('Step 2 of 3: Profile');
    expect(panel(1).getAttribute('tabindex')).toBe('-1');
  });

  it('should show the description, the optional text and the error', () => {
    const notes = items()[0].querySelectorAll('.ohmyui-stepper__note');
    expect(notes[0].textContent?.trim()).toBe('Email and password');
    const optional = items()[1].querySelector('.ohmyui-stepper__note');
    expect(optional?.textContent?.trim()).toBe('Optional');
    host.error.set('Missing photo');
    fixture.detectChanges();
    const error = items()[1].querySelector('.ohmyui-stepper__error');
    expect(error?.textContent?.trim()).toBe('Missing photo');
    expect(items()[1].classList).toContain('ohmyui-stepper__item--error');
    const status = items()[1].querySelector('.ohmyui-stepper__status');
    expect(status?.textContent?.trim()).toBe('Error');
  });

  it('should move with the buttons and finish on the last step', () => {
    expect(footerButtons().map((b) => b.textContent?.trim())).toEqual(['Next']);
    press('Next');
    expect(host.active()).toBe(1);
    expect(panel(1).hidden).toBe(false);
    expect(footerButtons().map((b) => b.textContent?.trim())).toEqual([
      'Back',
      'Next',
    ]);
    press('Next');
    expect(footerButtons()[1].textContent?.trim()).toBe('Finish');
    press('Finish');
    expect(host.finished).toBe(1);
    press('Back');
    expect(host.active()).toBe(1);
    expect(host.changes).toEqual([1, 2, 1]);
  });

  it('should open a step from its header', () => {
    (header(2) as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.active()).toBe(2);
    expect(header(2).getAttribute('aria-current')).toBe('step');
  });

  it('should mark the steps the user moved past as completed', () => {
    press('Next');
    expect(items()[0].classList).toContain('ohmyui-stepper__item--completed');
    expect(header(0).textContent).toContain('Completed');
    expect(items()[0].querySelector('.ohmyui-stepper__number')).toBeNull();
    const line = items()[0].querySelector('.ohmyui-stepper__connector');
    expect(line?.classList).toContain('ohmyui-stepper__connector--done');
    expect(items()[1].classList).not.toContain(
      'ohmyui-stepper__item--completed',
    );
  });

  it('should follow an explicit completed state', () => {
    host.accountDone.set(true);
    fixture.detectChanges();
    expect(
      items()[0].querySelector('.ohmyui-stepper__status')?.textContent,
    ).toBe('Completed');
    host.accountDone.set(false);
    host.active.set(2);
    fixture.detectChanges();
    expect(items()[0].classList).not.toContain(
      'ohmyui-stepper__item--completed',
    );
  });

  it('should keep the content when the user comes back to a step', () => {
    query<HTMLInputElement>('#email').value = 'ada@example.com';
    press('Next');
    press('Back');
    expect(query<HTMLInputElement>('#email').value).toBe('ada@example.com');
  });

  it('should give the focus to the new content after a move', () => {
    press('Next');
    expect(document.activeElement).toBe(panel(1));
  });

  it('should not take the focus when the page moves the stepper', () => {
    host.stepper.next();
    fixture.detectChanges();
    expect(host.active()).toBe(1);
    expect(document.activeElement).not.toBe(panel(1));
  });

  it('should open only the reachable steps when linear', () => {
    host.linear.set(true);
    fixture.detectChanges();
    expect(header(1).tagName).toBe('BUTTON');
    expect(header(2).tagName).toBe('SPAN');
    expect(header(2).getAttribute('aria-current')).toBeNull();
    press('Next');
    expect(header(2).tagName).toBe('BUTTON');
    press('Back');
    // Visiting a step does not complete it: moving past it does.
    expect(header(2).tagName).toBe('SPAN');
    press('Next');
    press('Next');
    press('Back');
    press('Back');
    expect(header(2).tagName).toBe('BUTTON');
  });

  it('should block a linear stepper on a step that is not completed', () => {
    host.linear.set(true);
    host.accountDone.set(false);
    fixture.detectChanges();
    expect(header(1).tagName).toBe('SPAN');
    press('Next');
    expect(host.active()).toBe(0);
    expect(host.blocked).toEqual([0]);
    expect(host.stepper.goTo(2)).toBe(false);
    expect(host.blocked).toEqual([0, 0]);
    host.accountDone.set(true);
    fixture.detectChanges();
    press('Next');
    expect(host.active()).toBe(1);
  });

  it('should block the end of a linear stepper on any step', () => {
    host.linear.set(true);
    host.active.set(2);
    host.accountDone.set(false);
    fixture.detectChanges();
    press('Finish');
    expect(host.finished).toBe(0);
    expect(host.blocked).toEqual([0]);
    host.linear.set(false);
    fixture.detectChanges();
    press('Finish');
    expect(host.finished).toBe(1);
  });

  it('should open a step set by the page and complete the ones before', () => {
    host.active.set(2);
    fixture.detectChanges();
    expect(panel(2).hidden).toBe(false);
    expect(items()[0].classList).toContain('ohmyui-stepper__item--completed');
    expect(items()[1].classList).toContain('ohmyui-stepper__item--completed');
    host.active.set(9);
    fixture.detectChanges();
    expect(host.stepper.current).toBe(2);
  });

  it('should open the first step and forget the progress on reset', () => {
    host.active.set(2);
    fixture.detectChanges();
    host.stepper.reset();
    fixture.detectChanges();
    expect(host.active()).toBe(0);
    expect(
      queryAll('.ohmyui-stepper__item--completed').map((i) => i.textContent),
    ).toEqual([]);
  });

  it('should show the content under the active step when vertical', () => {
    host.orientation.set('vertical');
    fixture.detectChanges();
    expect(query('.ohmyui-stepper--vertical')).not.toBeNull();
    expect(query('.ohmyui-stepper__panels')).toBeNull();
    const collapses = queryAll('.ohmyui-stepper__collapse');
    expect(collapses.length).toBe(3);
    expect(collapses[0].hasAttribute('inert')).toBe(false);
    expect(collapses[1].hasAttribute('inert')).toBe(true);
    expect(items()[0].querySelector('#email')).not.toBeNull();
    expect(items()[0].querySelector('.ohmyui-stepper__footer')).not.toBeNull();
    press('Next');
    expect(collapses[0].hasAttribute('inert')).toBe(true);
    expect(collapses[1].hasAttribute('inert')).toBe(false);
  });

  it('should hide the buttons without navigation', () => {
    host.navigation.set(false);
    fixture.detectChanges();
    expect(query('.ohmyui-stepper__footer')).toBeNull();
  });

  it('should follow steps added and removed by the page', () => {
    const dynamic = TestBed.createComponent(DynamicHostComponent);
    dynamic.detectChanges();
    const labels = (): string[] =>
      Array.from(
        dynamic.nativeElement.querySelectorAll('.ohmyui-stepper__label'),
        (label: Element) => label.textContent?.trim() ?? '',
      );
    expect(labels()).toEqual(['One', 'Two', 'Three']);
    dynamic.componentInstance.labels.set(['One', 'Two', 'Three', 'Four']);
    dynamic.detectChanges();
    expect(labels()).toEqual(['One', 'Two', 'Three', 'Four']);
    dynamic.componentInstance.labels.set(['One', 'Two']);
    dynamic.detectChanges();
    expect(labels()).toEqual(['One', 'Two']);
    const current = dynamic.nativeElement.querySelector('[aria-current]');
    expect(current?.textContent).toContain('Two');
  });

  it('should use the texts of the current language and the own labels', () => {
    const i18n = TestBed.inject(OhmyuiI18n);
    i18n.setLocale('it');
    host.active.set(1);
    fixture.detectChanges();
    expect(footerButtons().map((b) => b.textContent?.trim())).toEqual([
      'Indietro',
      'Avanti',
    ]);
    expect(query('ol').getAttribute('aria-label')).toBe('Passaggi');
    expect(panel(1).getAttribute('aria-label')).toBe(
      'Passaggio 2 di 3: Profile',
    );
    expect(query('.ohmyui-stepper__summary-count').textContent?.trim()).toBe(
      'Passaggio 2 di 3',
    );
    i18n.setLocale('en');
    host.nextLabel.set('Continue');
    host.backLabel.set('Previous');
    fixture.detectChanges();
    expect(footerButtons().map((b) => b.textContent?.trim())).toEqual([
      'Previous',
      'Continue',
    ]);
  });
});
