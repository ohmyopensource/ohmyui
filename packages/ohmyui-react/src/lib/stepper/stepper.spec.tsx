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
 * @file stepper.spec.tsx
 * @description Unit tests of Stepper: the list of the steps, the active
 * content, the buttons, the headers, the completed, optional and failed steps,
 * linear steppers, the focus after a move, the index set by the application,
 * the vertical layout, the circles alone without room, the texts and the ref.
 */

import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiStepper,
  type OhmyuiStepItem,
  type OhmyuiStepperProps,
} from './stepper.js';

/** Three steps, with other fields for the first one. */
function stepsWith(first: Partial<OhmyuiStepItem> = {}): OhmyuiStepItem[] {
  return [
    {
      label: 'Account',
      description: 'Email and password',
      content: <input className="email" aria-label="Email" />,
      ...first,
    },
    { label: 'Profile', optional: true, content: <p>Profile</p> },
    { label: 'Review', content: <p>Review</p> },
  ];
}

/** Renders a stepper and returns functions that read its parts. */
function renderStepper(
  props: OhmyuiStepperProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiStepperProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiStepper steps={stepsWith()} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const buttons = () => queryAll('.ohmyui-stepper__footer button');
  return {
    query,
    queryAll,
    root: query('ohmyui-stepper > .ohmyui-stepper'),
    items: () => queryAll('.ohmyui-stepper__item'),
    header: (index: number) => queryAll('.ohmyui-stepper__header')[index],
    panel: (index: number) => queryAll('.ohmyui-stepper__panel')[index],
    buttonTexts: () => buttons().map((button) => button.textContent),
    press: (label: string) => {
      const button = buttons().find((other) => other.textContent === label);
      if (!button) throw new Error(`No button "${label}"`);
      act(() => button.focus());
      fireEvent.click(button);
    },
    update: (next: OhmyuiStepperProps) => rerender(ui(next)),
  };
}

/** Whether a step has the class of a state. */
function has(item: HTMLElement, state: string): boolean {
  return item.classList.contains(`ohmyui-stepper__item--${state}`);
}

describe('Stepper', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should list the steps in an ordered list', () => {
    const { query, queryAll } = renderStepper();
    expect(query('ol').getAttribute('aria-label')).toBe('Steps');
    const texts = (selector: string) =>
      queryAll(selector).map((element) => element.textContent);
    expect(texts('.ohmyui-stepper__label')).toEqual([
      'Account',
      'Profile',
      'Review',
    ]);
    expect(texts('.ohmyui-stepper__number')).toEqual(['1', '2', '3']);
    expect(
      query('.ohmyui-stepper__indicator').getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('should mark the active step as the current one, without a button', () => {
    const { header, items } = renderStepper();
    expect(header(0).tagName).toBe('SPAN');
    expect(header(0).getAttribute('aria-current')).toBe('step');
    expect(header(1).tagName).toBe('BUTTON');
    expect(header(1).hasAttribute('aria-current')).toBe(false);
    expect(has(items()[0], 'current')).toBe(true);
  });

  it('should show and name the content of the active step', () => {
    const { panel } = renderStepper();
    expect(panel(0).hidden).toBe(false);
    expect(panel(1).hidden).toBe(true);
    expect(panel(2).hidden).toBe(true);
    expect(panel(1).getAttribute('role')).toBe('group');
    expect(panel(1).getAttribute('aria-label')).toBe('Step 2 of 3: Profile');
    expect(panel(1).tabIndex).toBe(-1);
  });

  it('should show the description, the optional text, the icon and the error', () => {
    const { items, update } = renderStepper({
      steps: stepsWith({ icon: <svg className="cart" /> }),
    });
    const text = (index: number, part: string) =>
      items()[index].querySelector(`.ohmyui-stepper__${part}`)?.textContent;
    expect(text(0, 'note')).toBe('Email and password');
    expect(items()[0].querySelector('.cart')).not.toBeNull();
    expect(text(1, 'note')).toBe('Optional');
    update({ steps: stepsWith({ errorMessage: 'Missing email' }) });
    expect(text(0, 'error')).toBe('Missing email');
    expect(text(0, 'note')).toBeUndefined();
    expect(text(0, 'status')).toBe('Error');
    expect(has(items()[0], 'error')).toBe(true);
  });

  it('should move with the buttons and finish on the last step', () => {
    const onActiveIndexChange = vi.fn();
    const onFinished = vi.fn();
    const { panel, items, buttonTexts, press } = renderStepper({
      onActiveIndexChange,
      onFinished,
    });
    expect(buttonTexts()).toEqual(['Next']);
    press('Next');
    expect(panel(1).hidden).toBe(false);
    expect(buttonTexts()).toEqual(['Back', 'Next']);
    press('Next');
    expect(buttonTexts()).toEqual(['Back', 'Finish']);
    press('Finish');
    expect(onFinished).toHaveBeenCalledExactlyOnceWith();
    press('Back');
    expect(has(items()[2], 'completed')).toBe(true);
    expect(onActiveIndexChange.mock.calls).toEqual([[1], [2], [1]]);
  });

  it('should open a step from its header', () => {
    const { header, panel } = renderStepper();
    fireEvent.click(header(2));
    expect(header(2).getAttribute('aria-current')).toBe('step');
    expect(panel(2).hidden).toBe(false);
  });

  it('should mark the steps the user moved past as completed', () => {
    const { header, items, press } = renderStepper();
    press('Next');
    expect(has(items()[0], 'completed')).toBe(true);
    expect(has(items()[1], 'completed')).toBe(false);
    expect(header(0).textContent).toContain('Completed');
    expect(items()[0].querySelector('.ohmyui-stepper__number')).toBeNull();
    expect(
      items()[0].querySelector('.ohmyui-stepper__connector')?.className,
    ).toBe('ohmyui-stepper__connector ohmyui-stepper__connector--done');
  });

  it('should follow an explicit completed state', () => {
    const { items, update } = renderStepper({
      steps: stepsWith({ completed: true }),
    });
    expect(
      items()[0].querySelector('.ohmyui-stepper__status')?.textContent,
    ).toBe('Completed');
    update({ steps: stepsWith({ completed: false }), activeIndex: 2 });
    expect(has(items()[0], 'completed')).toBe(false);
    expect(has(items()[1], 'completed')).toBe(true);
  });

  it('should keep the content when the user comes back to a step', () => {
    const { query, press } = renderStepper();
    query<HTMLInputElement>('.email').value = 'ada@example.com';
    press('Next');
    press('Back');
    expect(query<HTMLInputElement>('.email').value).toBe('ada@example.com');
  });

  it('should give the focus to the new content after a move', () => {
    const { panel, press } = renderStepper();
    press('Next');
    expect(document.activeElement).toBe(panel(1));
  });

  it('should not take the focus when the application moves it', () => {
    const { panel, update } = renderStepper({ activeIndex: 0 });
    update({ activeIndex: 1 });
    expect(panel(1).hidden).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('should leave the active step to the application', () => {
    const onActiveIndexChange = vi.fn();
    const { header, panel, press, update } = renderStepper({
      activeIndex: 0,
      onActiveIndexChange,
    });
    press('Next');
    expect(onActiveIndexChange).toHaveBeenCalledExactlyOnceWith(1);
    expect(panel(0).hidden).toBe(false);
    update({ activeIndex: 9 });
    expect(header(2).getAttribute('aria-current')).toBe('step');
  });

  it('should open only the reachable steps when linear', () => {
    const { header, press } = renderStepper({ linear: true });
    expect(header(1).tagName).toBe('BUTTON');
    expect(header(2).tagName).toBe('SPAN');
    expect(header(2).hasAttribute('aria-current')).toBe(false);
    press('Next');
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
    const onBlocked = vi.fn();
    const { header, panel, press, update } = renderStepper({
      linear: true,
      steps: stepsWith({ completed: false }),
      onBlocked,
    });
    expect(header(1).tagName).toBe('SPAN');
    press('Next');
    expect(panel(0).hidden).toBe(false);
    expect(onBlocked).toHaveBeenCalledExactlyOnceWith(0);
    update({ linear: true, steps: stepsWith({ completed: true }), onBlocked });
    press('Next');
    expect(panel(1).hidden).toBe(false);
  });

  it('should block the end of a linear stepper on any step', () => {
    const onBlocked = vi.fn();
    const onFinished = vi.fn();
    const props: OhmyuiStepperProps = {
      defaultActiveIndex: 2,
      steps: stepsWith({ completed: false }),
      onBlocked,
      onFinished,
    };
    const { press, update } = renderStepper({ ...props, linear: true });
    press('Finish');
    expect(onBlocked).toHaveBeenCalledExactlyOnceWith(0);
    expect(onFinished).not.toHaveBeenCalled();
    update(props);
    press('Finish');
    expect(onFinished).toHaveBeenCalledTimes(1);
  });

  it('should show the content under the active step when vertical', () => {
    const { root, items, query, queryAll, press } = renderStepper({
      orientation: 'vertical',
    });
    expect(root.className).toBe(
      'ohmyui-stepper ohmyui-stepper--primary ohmyui-stepper--md ohmyui-stepper--vertical',
    );
    expect(query('.ohmyui-stepper__panels')).toBeNull();
    expect(items()[0].querySelector('.email')).not.toBeNull();
    const inert = () =>
      queryAll('.ohmyui-stepper__collapse').map((collapse) =>
        collapse.hasAttribute('inert'),
      );
    expect(inert()).toEqual([false, true, true]);
    press('Next');
    expect(inert()).toEqual([true, false, true]);
  });

  it('should show only the circles without room for the labels', () => {
    const width = vi.spyOn(Element.prototype, 'scrollWidth', 'get');
    width.mockReturnValue(600);
    const { root, query, update } = renderStepper({ defaultActiveIndex: 1 });
    const compact = 'ohmyui-stepper--compact';
    expect(root.classList.contains(compact)).toBe(true);
    expect(query('.ohmyui-stepper__summary').textContent).toBe(
      'Step 2 of 3Profile',
    );
    update({ orientation: 'vertical' });
    expect(root.classList.contains(compact)).toBe(false);
    width.mockReturnValue(0);
    update({});
    expect(root.classList.contains(compact)).toBe(false);
  });

  it('should hide the buttons without navigation', () => {
    const { query } = renderStepper({ showNavigation: false });
    expect(query('.ohmyui-stepper__footer')).toBeNull();
  });

  it('should work with buttons of the application', () => {
    function OwnButtons() {
      const [active, setActive] = useState(0);
      return (
        <>
          <OhmyuiStepper
            steps={stepsWith()}
            showNavigation={false}
            activeIndex={active}
            onActiveIndexChange={setActive}
          />
          <button
            className="next"
            type="button"
            onClick={() => setActive(active + 1)}
          >
            Next
          </button>
        </>
      );
    }
    const { container } = render(<OwnButtons />);
    const next = container.querySelector('.next') as HTMLButtonElement;
    act(() => next.focus());
    fireEvent.click(next);
    expect(
      container.querySelector('[aria-current="step"]')?.textContent,
    ).toContain('Profile');
    expect(document.activeElement).toBe(next);
  });

  it('should use the texts of the language and its own labels', () => {
    const { panel, query, buttonTexts, update } = renderStepper(
      { defaultActiveIndex: 1 },
      'it',
    );
    expect(buttonTexts()).toEqual(['Indietro', 'Avanti']);
    expect(query('ol').getAttribute('aria-label')).toBe('Passaggi');
    expect(panel(1).getAttribute('aria-label')).toBe(
      'Passaggio 2 di 3: Profile',
    );
    update({
      backLabel: 'Previous',
      nextLabel: 'Continue',
      ariaLabel: 'Enrollment',
    });
    expect(buttonTexts()).toEqual(['Previous', 'Continue']);
    expect(query('ol').getAttribute('aria-label')).toBe('Enrollment');
  });

  it('should give its root element through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { root } = renderStepper({ ref });
    expect(ref.current).toBe(root);
  });
});
