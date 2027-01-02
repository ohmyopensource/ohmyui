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
 * @file popover.spec.tsx
 * @description Unit tests of Popover: the attributes of the trigger and of
 * the dialog, opening and closing from the trigger, the focus, Escape, the
 * close button, a click outside, the focus leaving the popover, the state set
 * by the application, the placement and the ref.
 */

import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiPopover, type OhmyuiPopoverProps } from './popover.js';

/** Renders a popover next to another button and returns its parts. */
function renderPopover(
  props: Partial<OhmyuiPopoverProps> = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: Partial<OhmyuiPopoverProps>) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiPopover
        trigger={<OhmyuiButton label="Share" />}
        title="Share"
        {...next}
      >
        {next.children ?? (
          <button className="copy" type="button">
            Copy the link
          </button>
        )}
      </OhmyuiPopover>
      <button className="outside" type="button">
        Outside
      </button>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const panel = query('.ohmyui-popover');
  const kind = panel.getAttribute('popover');
  // jsdom does not open popovers and keeps the focus out of a closed one:
  // the panel becomes a plain element, as it behaves in a browser once open.
  panel.removeAttribute('popover');
  const trigger = query<HTMLButtonElement>('ohmyui-button button');
  return {
    query,
    panel,
    kind,
    trigger,
    isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
    open: () => {
      act(() => trigger.focus());
      fireEvent.click(trigger);
    },
    update: (next: Partial<OhmyuiPopoverProps>) => rerender(ui(next)),
  };
}

/** Popover whose state is in the application, closed from its content. */
function ControlledPopover() {
  const [visible, setVisible] = useState(false);
  return (
    <OhmyuiPopover
      trigger={<OhmyuiButton label="Rename" />}
      visible={visible}
      onVisibleChange={setVisible}
    >
      <button className="save" type="button" onClick={() => setVisible(false)}>
        Save
      </button>
    </OhmyuiPopover>
  );
}

describe('Popover', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('should describe the trigger to screen readers', () => {
    const { trigger, panel } = renderPopover();
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
  });

  it('should be a dialog named by its title', () => {
    const { query, panel, kind } = renderPopover({ size: 'lg' });
    expect(kind).toBe('manual');
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.className).toBe(
      'ohmyui-popover ohmyui-popover--lg ohmyui-popover--titled',
    );
    expect(panel.getAttribute('aria-labelledby')).toBe(
      query('.ohmyui-popover__title').id,
    );
    expect(panel.hasAttribute('aria-label')).toBe(false);
  });

  it('should have a default name in the current language without a title', () => {
    const { query, panel, update } = renderPopover({ title: '' }, 'it');
    expect(panel.getAttribute('aria-label')).toBe('Dettagli');
    expect(panel.hasAttribute('aria-labelledby')).toBe(false);
    expect(query('.ohmyui-popover__close').getAttribute('aria-label')).toBe(
      'Chiudi',
    );
    update({ title: '', ariaLabel: 'Condivisione', closeLabel: 'Esci' });
    expect(panel.getAttribute('aria-label')).toBe('Condivisione');
    expect(query('.ohmyui-popover__close').getAttribute('aria-label')).toBe(
      'Esci',
    );
  });

  it('should open from the trigger and move the focus into its content', () => {
    const onOpened = vi.fn();
    const onVisibleChange = vi.fn();
    const { query, isOpen, open } = renderPopover({
      onOpened,
      onVisibleChange,
    });
    open();
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(query('.copy'));
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(onVisibleChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('should focus the close button, or itself, when it has no controls', () => {
    const { query, panel, trigger, open, update } = renderPopover({
      children: 'Anyone with the link can see it.',
    });
    open();
    expect(document.activeElement).toBe(query('.ohmyui-popover__close'));
    fireEvent.click(trigger);
    update({ children: 'Anyone with the link can see it.', closable: false });
    expect(query('.ohmyui-popover__close')).toBeNull();
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(panel);
  });

  it('should close from the trigger', () => {
    const onClosed = vi.fn();
    const { trigger, isOpen, open } = renderPopover({ onClosed });
    open();
    expect(onClosed).not.toHaveBeenCalled();
    fireEvent.click(trigger);
    expect(isOpen()).toBe(false);
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it('should close with Escape and give the focus back to the trigger', () => {
    const { query, trigger, isOpen, open } = renderPopover();
    open();
    fireEvent.keyDown(query('.copy'), { key: 'Escape' });
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should close with the close button and give the focus back', () => {
    const { query, trigger, isOpen, open } = renderPopover();
    open();
    fireEvent.click(query('.ohmyui-popover__close'));
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should close on a click outside but not on a click inside', () => {
    const { query, isOpen, open } = renderPopover();
    open();
    fireEvent.click(query('.copy'));
    expect(isOpen()).toBe(true);
    fireEvent.click(query('.outside'));
    expect(isOpen()).toBe(false);
  });

  it('should close when the focus leaves the popover and its trigger', () => {
    const { query, trigger, isOpen, open } = renderPopover();
    open();
    act(() => trigger.focus());
    expect(isOpen()).toBe(true);
    act(() => query('.outside').focus());
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(query('.outside'));
  });

  it('should leave its state to the application', () => {
    const onVisibleChange = vi.fn();
    const { trigger, isOpen, open, update } = renderPopover({
      visible: false,
      onVisibleChange,
    });
    open();
    expect(onVisibleChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(isOpen()).toBe(false);
    update({ visible: true, onVisibleChange });
    expect(isOpen()).toBe(true);
    fireEvent.click(trigger);
    expect(onVisibleChange).toHaveBeenLastCalledWith(false);
  });

  it('should give the focus back when the application closes it', () => {
    const { container } = render(<ControlledPopover />);
    container.querySelector('.ohmyui-popover')?.removeAttribute('popover');
    const trigger = container.querySelector('button') as HTMLButtonElement;
    const save = container.querySelector('.save') as HTMLButtonElement;
    fireEvent.click(trigger);
    expect(document.activeElement).toBe(save);
    fireEvent.click(save);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('should start open with defaultVisible', () => {
    const { isOpen } = renderPopover({ defaultVisible: true });
    expect(isOpen()).toBe(true);
  });

  it('should follow its trigger while the page scrolls', () => {
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
      callback();
      return 1;
    });
    let top = 100;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(300, top, 100, 40),
    );
    const { panel, open } = renderPopover();
    open();
    expect(panel.getAttribute('data-side')).toBe('bottom');
    expect(panel.style.top).toBe('148px');
    expect(panel.style.left).toBe('350px');
    top = 60;
    fireEvent.scroll(window);
    expect(panel.style.top).toBe('108px');
  });

  it('should give its dialog through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { panel } = renderPopover({ ref });
    expect(ref.current).toBe(panel);
  });
});
