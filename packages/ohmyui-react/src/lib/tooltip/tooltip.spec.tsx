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
 * @file tooltip.spec.tsx
 * @description Unit tests of Tooltip: the text and the description of the
 * element, the delays on mouse over, the pointer moving onto the tooltip, the
 * keyboard focus, Escape, the disabled tooltip and the placement.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiTooltip, type OhmyuiTooltipProps } from './tooltip.js';

/** Elements in the top layer, which jsdom does not have. */
const topLayer = new Set<Element>();

const mouse = { pointerType: 'mouse' };

/** Renders a button with a tooltip and returns its parts. */
function renderTooltip(props: Partial<OhmyuiTooltipProps> = {}) {
  const ui = (next: Partial<OhmyuiTooltipProps>) => (
    <OhmyuiTooltip text="Publish the release" {...next}>
      {next.children ?? (
        <button type="button" aria-describedby="hint">
          Publish
        </button>
      )}
    </OhmyuiTooltip>
  );
  const { container, rerender, unmount } = render(ui(props));
  const tooltip = () =>
    container.querySelector('[role="tooltip"]') as HTMLElement;
  return {
    button: container.querySelector('button') as HTMLButtonElement,
    tooltip,
    visible: () => topLayer.has(tooltip()),
    update: (next: Partial<OhmyuiTooltipProps>) => rerender(ui(next)),
    unmount,
  };
}

/** Lets the time pass, with the changes that it brings to the page. */
function wait(time: number): void {
  act(() => {
    vi.advanceTimersByTime(time);
  });
}

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(HTMLElement.prototype, {
      showPopover(this: HTMLElement) {
        topLayer.add(this);
      },
      hidePopover(this: HTMLElement) {
        topLayer.delete(this);
      },
    });
  });

  afterEach(() => {
    cleanup();
    topLayer.clear();
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should describe the element and keep its other descriptions', () => {
    const { button, tooltip, update } = renderTooltip({ variant: 'info' });
    expect(tooltip().textContent).toBe('Publish the release');
    expect(tooltip().getAttribute('popover')).toBe('manual');
    expect(tooltip().className).toBe('ohmyui-tooltip ohmyui-tooltip--info');
    expect(button.getAttribute('aria-describedby')).toBe(
      `hint ${tooltip().id}`,
    );
    update({ text: 'Publish now' });
    expect(tooltip().textContent).toBe('Publish now');
    expect(button.getAttribute('aria-describedby')).toBe(
      `hint ${tooltip().id}`,
    );
  });

  it('should describe the native button of a Button', () => {
    const { button, tooltip } = renderTooltip({
      children: <OhmyuiButton label="Publish" />,
    });
    expect(button.getAttribute('aria-describedby')).toBe(tooltip().id);
  });

  it('should show after a delay on mouse over and hide after the mouse leaves', () => {
    const { button, visible } = renderTooltip();
    fireEvent.pointerOver(button, mouse);
    wait(299);
    expect(visible()).toBe(false);
    wait(1);
    expect(visible()).toBe(true);
    fireEvent.pointerOut(button, mouse);
    wait(99);
    expect(visible()).toBe(true);
    wait(1);
    expect(visible()).toBe(false);
  });

  it('should not show when the mouse leaves before the delay', () => {
    const { button, visible } = renderTooltip({ showDelay: 500 });
    fireEvent.pointerOver(button, mouse);
    wait(400);
    fireEvent.pointerOut(button, mouse);
    wait(1000);
    expect(visible()).toBe(false);
  });

  it('should stay while the mouse is over the tooltip', () => {
    const { button, tooltip, visible } = renderTooltip();
    fireEvent.pointerOver(button, mouse);
    wait(300);
    fireEvent.pointerOut(button, mouse);
    fireEvent.pointerOver(tooltip(), mouse);
    wait(1000);
    expect(visible()).toBe(true);
    fireEvent.pointerOut(tooltip(), mouse);
    wait(100);
    expect(visible()).toBe(false);
  });

  it('should ignore touch pointers', () => {
    const { button, visible } = renderTooltip();
    fireEvent.pointerOver(button, { pointerType: 'touch' });
    wait(1000);
    expect(visible()).toBe(false);
  });

  it('should show on keyboard focus and hide on blur', () => {
    const { button, visible } = renderTooltip();
    act(() => button.focus());
    expect(visible()).toBe(true);
    act(() => button.blur());
    expect(visible()).toBe(false);
  });

  it('should hide with Escape and keep the key from a dialog around it', () => {
    const { button, visible } = renderTooltip();
    const onKeyDown = vi.fn();
    document.body.addEventListener('keydown', onKeyDown);
    act(() => button.focus());
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(visible()).toBe(false);
    expect(onKeyDown).not.toHaveBeenCalled();
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    document.body.removeEventListener('keydown', onKeyDown);
  });

  it('should not show and not describe the element when disabled or empty', () => {
    const { button, tooltip, update } = renderTooltip();
    act(() => button.focus());
    update({ disabled: true });
    expect(tooltip()).toBeNull();
    expect(topLayer.size).toBe(0);
    expect(button.getAttribute('aria-describedby')).toBe('hint');
    update({ text: '' });
    expect(tooltip()).toBeNull();
  });

  it('should open on the side with room', () => {
    let top = 400;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement): DOMRect {
        return this.tagName === 'BUTTON'
          ? new DOMRect(300, top, 100, 40)
          : new DOMRect(0, 0, 60, 30);
      },
    );
    const { button, tooltip } = renderTooltip();
    act(() => button.focus());
    expect(tooltip().getAttribute('data-side')).toBe('top');
    expect(tooltip().style.top).toBe('362px');
    expect(tooltip().style.left).toBe('320px');
    act(() => button.blur());
    top = 0;
    act(() => button.focus());
    expect(tooltip().getAttribute('data-side')).toBe('bottom');
    expect(tooltip().style.top).toBe('48px');
  });
});
