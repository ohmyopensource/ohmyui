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
 * @file focus.spec.ts
 * @description Unit tests of the focus of the overlays: the elements that take
 * the focus, the first one to focus, Tab and Shift+Tab at the two ends, and
 * Tab that leaves the page.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  focusFirstElement,
  focusableElements,
  keepTabInside,
  onTabOut,
} from './focus.js';

/** Adds an overlay with the given content to the page. */
function overlay(content: string): HTMLElement {
  const container = document.createElement('div');
  container.tabIndex = -1;
  container.innerHTML = content;
  document.body.appendChild(container);
  return container;
}

/** Ids of the elements. */
function ids(elements: HTMLElement[]): string[] {
  return elements.map((element) => element.id);
}

const buttons =
  '<button id="first"></button><a id="middle" href="#"></a><button id="last"></button>';

describe('focus of the overlays', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should list the elements that take the focus, in order', () => {
    const container = overlay(`
      <a id="link" href="#"></a>
      <a id="anchor"></a>
      <button id="disabled" disabled></button>
      <input id="hidden" type="hidden" />
      <input id="field" />
      <div id="scrolling" tabindex="0"></div>
      <div id="skipped" tabindex="-1"></div>
    `);
    expect(ids(focusableElements(container))).toEqual([
      'link',
      'field',
      'scrolling',
    ]);
  });

  it('should focus the autofocus element first', () => {
    const container = overlay(`${buttons}<input id="field" autofocus />`);
    focusFirstElement(container);
    expect(document.activeElement?.id).toBe('field');
  });

  it('should focus the first element, or the overlay without elements', () => {
    focusFirstElement(overlay(buttons));
    expect(document.activeElement?.id).toBe('first');
    const empty = overlay('<p>Text</p>');
    focusFirstElement(empty);
    expect(document.activeElement).toBe(empty);
  });

  it('should go from the last element to the first one and back', () => {
    const container = overlay(buttons);
    const preventDefault = vi.fn();
    container.querySelector<HTMLElement>('#last')?.focus();
    keepTabInside({ shiftKey: false, preventDefault }, container);
    expect(document.activeElement?.id).toBe('first');
    keepTabInside({ shiftKey: true, preventDefault }, container);
    expect(document.activeElement?.id).toBe('last');
    container.focus();
    keepTabInside({ shiftKey: true, preventDefault }, container);
    expect(document.activeElement?.id).toBe('last');
    expect(preventDefault).toHaveBeenCalledTimes(3);
  });

  it('should leave the other moves to the browser', () => {
    const container = overlay(buttons);
    const preventDefault = vi.fn();
    container.querySelector<HTMLElement>('#middle')?.focus();
    keepTabInside({ shiftKey: false, preventDefault }, container);
    keepTabInside({ shiftKey: true, preventDefault }, container);
    expect(document.activeElement?.id).toBe('middle');
    expect(preventDefault).not.toHaveBeenCalled();
  });

  it('should keep the focus on an overlay without elements', () => {
    const container = overlay('<p>Text</p>');
    const preventDefault = vi.fn();
    keepTabInside({ shiftKey: false, preventDefault }, container);
    expect(document.activeElement).toBe(container);
    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it('should tell when Tab leaves the page, until it is stopped', () => {
    const container = overlay(buttons);
    const last = container.querySelector('#last') as HTMLElement;
    const onLeave = vi.fn();
    const stop = onTabOut(container, onLeave);
    const press = (key: string) =>
      last.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    const leave = (relatedTarget: EventTarget | null = null) =>
      last.dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget }),
      );
    // The window loses the focus.
    leave();
    press('Tab');
    press('Alt');
    leave();
    // Tab goes to another element of the page.
    press('Tab');
    leave(document.body);
    expect(onLeave).not.toHaveBeenCalled();
    press('Tab');
    leave();
    expect(onLeave).toHaveBeenCalledTimes(1);
    stop();
    press('Tab');
    leave();
    expect(onLeave).toHaveBeenCalledTimes(1);
  });
});
