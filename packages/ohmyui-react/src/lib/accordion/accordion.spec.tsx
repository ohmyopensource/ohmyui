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
 * @file accordion.spec.tsx
 * @description Unit tests of Accordion: the items open at start, the single
 * and multiple modes, disabled items, the heading, button and region
 * semantics, the keyboard, the classes of the props and the content of the
 * panels.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import {
  OhmyuiAccordion,
  type OhmyuiAccordionItem,
  type OhmyuiAccordionProps,
} from './accordion.js';

const items: OhmyuiAccordionItem[] = [
  { title: 'First', content: 'First content' },
  { title: 'Second', content: 'Second content', disabled: true },
  { title: 'Third', content: 'Third content', badge: 'New' },
  { title: 'Fourth', content: 'Fourth content' },
];

/** Renders an accordion and returns its parts and its open state. */
function renderAccordion(props: OhmyuiAccordionProps = {}) {
  const { container, rerender } = render(
    <OhmyuiAccordion items={items} {...props} />,
  );
  const triggers = Array.from(
    container.querySelectorAll<HTMLButtonElement>(
      'ohmyui-accordion .ohmyui-accordion__trigger',
    ),
  );
  return {
    list: container.querySelector(
      'ohmyui-accordion > .ohmyui-accordion',
    ) as HTMLElement,
    triggers,
    panels: Array.from(
      container.querySelectorAll<HTMLElement>('.ohmyui-accordion__panel'),
    ),
    expanded: () =>
      triggers.map((t) => t.getAttribute('aria-expanded') === 'true'),
    update: (next: OhmyuiAccordionProps) =>
      rerender(<OhmyuiAccordion items={items} {...next} />),
  };
}

describe('Accordion', () => {
  afterEach(() => cleanup());

  it('should start with every item closed and its panel inert', () => {
    const { expanded, panels } = renderAccordion();
    expect(expanded()).toEqual([false, false, false, false]);
    expect(panels.every((panel) => panel.hasAttribute('inert'))).toBe(true);
  });

  it('should open the item of defaultOpenIndex', () => {
    const { expanded, panels, triggers } = renderAccordion({
      defaultOpenIndex: 2,
    });
    expect(expanded()).toEqual([false, false, true, false]);
    expect(panels[2].hasAttribute('inert')).toBe(false);
    expect(triggers[2].closest('.ohmyui-accordion__item')?.className).toBe(
      'ohmyui-accordion__item ohmyui-accordion__item--open',
    );
  });

  it('should open only the first default item outside multiple mode', () => {
    const { expanded } = renderAccordion({ defaultOpenIndex: [0, 3] });
    expect(expanded()).toEqual([true, false, false, false]);
  });

  it('should open every default item in multiple mode', () => {
    const { expanded } = renderAccordion({
      multiple: true,
      defaultOpenIndex: [0, 3],
    });
    expect(expanded()).toEqual([true, false, false, true]);
  });

  it('should close the other items when one opens', () => {
    const { expanded, triggers } = renderAccordion();
    fireEvent.click(triggers[0]);
    fireEvent.click(triggers[2]);
    expect(expanded()).toEqual([false, false, true, false]);
    fireEvent.click(triggers[2]);
    expect(expanded()).toEqual([false, false, false, false]);
  });

  it('should keep several items open in multiple mode', () => {
    const { expanded, triggers } = renderAccordion({ multiple: true });
    fireEvent.click(triggers[0]);
    fireEvent.click(triggers[3]);
    expect(expanded()).toEqual([true, false, false, true]);
    fireEvent.click(triggers[0]);
    expect(expanded()).toEqual([false, false, false, true]);
  });

  it('should keep one item open when multiple mode turns off', () => {
    const { expanded, triggers, update } = renderAccordion({
      multiple: true,
      defaultOpenIndex: [3, 2],
    });
    update({ multiple: false });
    expect(expanded()).toEqual([false, false, true, false]);
    fireEvent.click(triggers[0]);
    expect(expanded()).toEqual([true, false, false, false]);
  });

  it('should call onToggled with the index and the new state', () => {
    const onToggled = vi.fn();
    const { triggers } = renderAccordion({ onToggled });
    fireEvent.click(triggers[0]);
    fireEvent.click(triggers[0]);
    expect(onToggled).toHaveBeenNthCalledWith(1, { index: 0, open: true });
    expect(onToggled).toHaveBeenNthCalledWith(2, { index: 0, open: false });
  });

  it('should not toggle a disabled item', () => {
    const onToggled = vi.fn();
    const { expanded, triggers } = renderAccordion({ onToggled });
    expect(triggers[1].disabled).toBe(true);
    expect(triggers[1].closest('.ohmyui-accordion__item')?.className).toBe(
      'ohmyui-accordion__item ohmyui-accordion__item--disabled',
    );
    fireEvent.click(triggers[1]);
    expect(expanded()[1]).toBe(false);
    expect(onToggled).not.toHaveBeenCalled();
  });

  it('should put each button in a heading that controls a region', () => {
    const { panels, triggers } = renderAccordion({ headingLevel: 4 });
    const heading = triggers[0].closest('.ohmyui-accordion__heading');
    expect(heading?.getAttribute('role')).toBe('heading');
    expect(heading?.getAttribute('aria-level')).toBe('4');
    expect(triggers[0].getAttribute('aria-controls')).toBe(panels[0].id);
    expect(panels[0].getAttribute('role')).toBe('region');
    expect(panels[0].getAttribute('aria-labelledby')).toBe(triggers[0].id);
  });

  it('should move the focus with the arrow keys, Home and End', () => {
    const { triggers } = renderAccordion();
    const [first, , third, fourth] = triggers;
    const press = (key: string) =>
      fireEvent.keyDown(document.activeElement as Element, { key });
    act(() => first.focus());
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
  });

  it('should apply the classes of the props and show the badge', () => {
    const { list, triggers } = renderAccordion({
      variant: 'success',
      size: 'lg',
      radius: 'sm',
    });
    expect(list.className).toBe(
      'ohmyui-accordion ohmyui-accordion--success ohmyui-accordion--lg ohmyui-accordion--radius-sm',
    );
    expect(triggers[2].querySelector('ohmyui-badge')?.textContent).toBe('New');
    expect(triggers[0].querySelector('ohmyui-badge')).toBeNull();
  });

  it('should put a text in a paragraph and show elements as they are', () => {
    const { panels } = renderAccordion({
      items: [
        { title: 'Text', content: 'Some text' },
        { title: 'Elements', content: <span className="custom">Custom</span> },
      ],
    });
    expect(
      panels[0].querySelector('.ohmyui-accordion__text')?.textContent,
    ).toBe('Some text');
    expect(
      panels[1].querySelector('.ohmyui-accordion__body > .custom')?.textContent,
    ).toBe('Custom');
    expect(panels[1].querySelector('.ohmyui-accordion__text')).toBeNull();
  });
});
