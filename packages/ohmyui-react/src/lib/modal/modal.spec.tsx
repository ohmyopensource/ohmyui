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
 * @file modal.spec.tsx
 * @description Unit tests of Modal: opening and closing with the prop, the
 * close reasons, the persistent modal, the dialog semantics, the focus, the
 * body that scrolls, the scroll lock, the custom and the predefined footer,
 * and a modal inside another one.
 */

import { createElement, useState, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiModal, type OhmyuiModalProps } from './modal.js';

/** Modal with the button that opens it, as in an application. */
function Example({ onVisibleChange, ...props }: OhmyuiModalProps) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <button id="trigger" type="button" onClick={() => setVisible(true)}>
        Open
      </button>
      <OhmyuiModal
        title="Settings"
        {...props}
        visible={visible}
        onVisibleChange={(next) => {
          onVisibleChange?.(next);
          setVisible(next);
        }}
      >
        {props.children ?? (
          <button id="action" type="button">
            Save
          </button>
        )}
      </OhmyuiModal>
    </>
  );
}

/** Element of the page that matches the selector. */
function query(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector);
}

/** Element of the page that matches the selector and must be there. */
function get(selector: string): HTMLElement {
  const element = query(selector);
  if (!element) throw new Error(`No element matches ${selector}`);
  return element;
}

/** Moves the focus to the trigger and opens the modal with it. */
function openModal(): void {
  const trigger = get('#trigger');
  act(() => trigger.focus());
  fireEvent.click(trigger);
}

/** Renders the example and opens its modal. */
function renderOpen(props: OhmyuiModalProps = {}) {
  const view = render(<Example {...props} />);
  openModal();
  return view;
}

/** Lets the time pass, for the exit and the shake animations. */
function wait(milliseconds: number): void {
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });
}

describe('Modal', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('should render nothing while closed', () => {
    render(<OhmyuiModal title="Settings" />);
    expect(get('ohmyui-modal').childElementCount).toBe(0);
  });

  it('should open with visible and call onOpened', () => {
    const onOpened = vi.fn();
    renderOpen({ onOpened });
    expect(get('.ohmyui-modal').className).toBe(
      'ohmyui-modal ohmyui-modal--center ohmyui-modal--md ohmyui-modal--visible',
    );
    expect(get('.ohmyui-modal__backdrop').className).toBe(
      'ohmyui-modal__backdrop ohmyui-modal__backdrop--visible',
    );
    expect(onOpened).toHaveBeenCalledTimes(1);
  });

  it('should close with visible, after the exit animation', () => {
    const onClosed = vi.fn();
    const { rerender } = render(
      <OhmyuiModal title="Settings" visible onClosed={onClosed} />,
    );
    rerender(
      <OhmyuiModal title="Settings" visible={false} onClosed={onClosed} />,
    );
    expect(
      get('.ohmyui-modal').classList.contains('ohmyui-modal--visible'),
    ).toBe(false);
    expect(onClosed).not.toHaveBeenCalled();
    wait(300);
    expect(query('.ohmyui-modal')).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(onClosed).toHaveBeenCalledWith('programmatic');
  });

  it('should open again during the exit animation', () => {
    const onClosed = vi.fn();
    const { rerender } = render(
      <OhmyuiModal title="Settings" visible onClosed={onClosed} />,
    );
    rerender(
      <OhmyuiModal title="Settings" visible={false} onClosed={onClosed} />,
    );
    wait(100);
    rerender(<OhmyuiModal title="Settings" visible onClosed={onClosed} />);
    wait(300);
    expect(
      get('.ohmyui-modal').classList.contains('ohmyui-modal--visible'),
    ).toBe(true);
    expect(onClosed).not.toHaveBeenCalled();
  });

  it('should close with the button, the backdrop and Escape', () => {
    const onVisibleChange = vi.fn();
    const onClosed = vi.fn();
    render(<Example onVisibleChange={onVisibleChange} onClosed={onClosed} />);

    openModal();
    fireEvent.click(get('.ohmyui-modal__close'));
    wait(300);
    expect(onClosed).toHaveBeenLastCalledWith('button');

    openModal();
    fireEvent.click(get('.ohmyui-modal__backdrop'));
    wait(300);
    expect(onClosed).toHaveBeenLastCalledWith('backdrop');

    openModal();
    fireEvent.keyDown(get('.ohmyui-modal'), { key: 'Escape' });
    wait(300);
    expect(onClosed).toHaveBeenLastCalledWith('esc');

    expect(onVisibleChange.mock.calls).toEqual([[false], [false], [false]]);
    expect(query('.ohmyui-modal')).toBeNull();
  });

  it('should stay open when the application keeps visible', () => {
    const onVisibleChange = vi.fn();
    render(
      <OhmyuiModal
        title="Settings"
        visible
        onVisibleChange={onVisibleChange}
      />,
    );
    fireEvent.click(get('.ohmyui-modal__close'));
    wait(300);
    expect(onVisibleChange).toHaveBeenCalledWith(false);
    expect(query('.ohmyui-modal')).not.toBeNull();
  });

  it('should shake instead of closing when persistent', () => {
    renderOpen({ persistent: true });
    fireEvent.click(get('.ohmyui-modal__backdrop'));
    expect(get('.ohmyui-modal').classList.contains('ohmyui-modal--shake')).toBe(
      true,
    );
    wait(400);
    expect(get('.ohmyui-modal').classList.contains('ohmyui-modal--shake')).toBe(
      false,
    );
    fireEvent.click(get('.ohmyui-modal__close'));
    wait(300);
    expect(query('.ohmyui-modal')).toBeNull();
  });

  it('should shake when the backdrop or Escape cannot close it', () => {
    renderOpen({ closeOnBackdrop: false, closeOnEsc: false });
    fireEvent.click(get('.ohmyui-modal__backdrop'));
    expect(get('.ohmyui-modal').classList.contains('ohmyui-modal--shake')).toBe(
      true,
    );
    wait(400);
    fireEvent.keyDown(get('.ohmyui-modal'), { key: 'Escape' });
    expect(get('.ohmyui-modal').classList.contains('ohmyui-modal--shake')).toBe(
      true,
    );
  });

  it('should be a modal dialog labeled by its title and subtitle', () => {
    renderOpen({ subtitle: 'Account and privacy' });
    const dialog = get('.ohmyui-modal');
    expect(dialog.getAttribute('role')).toBe('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-labelledby')).toBe(
      get('.ohmyui-modal__title').id,
    );
    expect(dialog.getAttribute('aria-describedby')).toBe(
      get('.ohmyui-modal__subtitle').id,
    );
    expect(dialog.hasAttribute('aria-label')).toBe(false);
  });

  it('should use ariaLabel or the default label without a title', () => {
    const { rerender } = render(<OhmyuiModal visible />);
    expect(get('.ohmyui-modal').getAttribute('aria-label')).toBe('Dialog');
    expect(get('.ohmyui-modal__header').className).toBe(
      'ohmyui-modal__header ohmyui-modal__header--bare',
    );
    rerender(<OhmyuiModal visible ariaLabel="Image preview" />);
    expect(get('.ohmyui-modal').getAttribute('aria-label')).toBe(
      'Image preview',
    );
  });

  it('should label the close button in the current language', () => {
    render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiModal visible />
      </OhmyuiI18nProvider>,
    );
    expect(get('.ohmyui-modal__close').getAttribute('aria-label')).toBe(
      'Chiudi',
    );
  });

  it('should hide the header without title and close button', () => {
    render(<OhmyuiModal visible showCloseButton={false} />);
    expect(query('.ohmyui-modal__header')).toBeNull();
  });

  it('should put the body in the Tab order while it scrolls', () => {
    let resize: () => void = () => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: () => void) {
          resize = callback;
        }
      },
    );
    renderOpen();
    const body = get('.ohmyui-modal__body');
    const setHeights = (scroll: number, client: number) => {
      Object.defineProperty(body, 'scrollHeight', {
        configurable: true,
        value: scroll,
      });
      Object.defineProperty(body, 'clientHeight', {
        configurable: true,
        value: client,
      });
    };
    setHeights(600, 200);
    resize();
    expect(body.getAttribute('tabindex')).toBe('0');
    setHeights(200, 200);
    resize();
    expect(body.hasAttribute('tabindex')).toBe(false);
    fireEvent.click(get('.ohmyui-modal__close'));
    wait(300);
    expect(disconnect).toHaveBeenCalled();
  });

  it('should lock the page scroll while open', () => {
    renderOpen();
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.click(get('.ohmyui-modal__close'));
    wait(300);
    expect(document.body.style.overflow).toBe('');
  });

  it('should not lock the page scroll when lockScroll is off', () => {
    renderOpen({ lockScroll: false });
    expect(document.body.style.overflow).toBe('');
  });

  it('should show confirm and cancel buttons with confirmLabel', () => {
    const onConfirmed = vi.fn();
    const onClosed = vi.fn();
    renderOpen({ confirmLabel: 'Delete', onConfirmed, onClosed });
    const buttons = document.querySelectorAll('.ohmyui-modal__footer button');
    expect(buttons.length).toBe(2);
    expect(buttons[0].textContent).toContain('Cancel');
    expect(buttons[1].textContent).toContain('Delete');
    fireEvent.click(buttons[1]);
    wait(300);
    expect(onConfirmed).toHaveBeenCalledTimes(1);
    expect(onClosed).toHaveBeenCalledWith('confirm');
  });

  it('should stay open after confirm when closeOnConfirm is off', () => {
    const onConfirmed = vi.fn();
    renderOpen({ confirmLabel: 'Save', closeOnConfirm: false, onConfirmed });
    const buttons = document.querySelectorAll('.ohmyui-modal__footer button');
    fireEvent.click(buttons[1]);
    wait(300);
    expect(onConfirmed).toHaveBeenCalledTimes(1);
    expect(query('.ohmyui-modal')).not.toBeNull();
  });

  it('should render the custom footer, or an empty one', () => {
    const { rerender } = render(
      <OhmyuiModal visible footer={<span className="custom">Step 1</span>} />,
    );
    expect(query('.ohmyui-modal__footer > .custom')?.textContent).toBe(
      'Step 1',
    );
    rerender(<OhmyuiModal visible />);
    expect(get('.ohmyui-modal__footer').childNodes.length).toBe(0);
  });

  it('should set the drawer and sheet sizes as CSS values', () => {
    renderOpen({ type: 'drawer-right', drawerSize: 360, sheetSize: '40vh' });
    const dialog = get('.ohmyui-modal');
    expect(dialog.classList.contains('ohmyui-modal--drawer-right')).toBe(true);
    expect(dialog.classList.contains('ohmyui-modal--md')).toBe(false);
    expect(dialog.style.getPropertyValue('--ohmyui-modal-drawer-size')).toBe(
      '360px',
    );
    expect(dialog.style.getPropertyValue('--ohmyui-modal-sheet-size')).toBe(
      '40vh',
    );
  });

  describe('focus', () => {
    it('should move into the dialog and back on close', () => {
      renderOpen();
      expect(document.activeElement).toBe(get('.ohmyui-modal__close'));
      fireEvent.click(get('.ohmyui-modal__close'));
      wait(300);
      expect(document.activeElement?.id).toBe('trigger');
    });

    it('should stay on the element with autoFocus', () => {
      renderOpen({
        children: createElement('input', { id: 'field', autoFocus: true }),
      });
      expect(document.activeElement?.id).toBe('field');
      fireEvent.click(get('.ohmyui-modal__close'));
      wait(300);
      expect(document.activeElement?.id).toBe('trigger');
    });

    it('should go back when the open modal is removed', () => {
      const page = (modal: ReactNode) => (
        <>
          <button id="before" type="button">
            Before
          </button>
          {modal}
        </>
      );
      const { rerender } = render(page(<OhmyuiModal title="Settings" />));
      act(() => get('#before').focus());
      rerender(page(<OhmyuiModal title="Settings" visible />));
      expect(document.activeElement).toBe(get('.ohmyui-modal__close'));
      rerender(page(null));
      expect(query('.ohmyui-modal')).toBeNull();
      expect(document.activeElement?.id).toBe('before');
    });

    it('should keep Tab and Shift+Tab inside the dialog', () => {
      renderOpen();
      const close = get('.ohmyui-modal__close');
      const action = get('#action');
      act(() => action.focus());
      expect(fireEvent.keyDown(action, { key: 'Tab' })).toBe(false);
      expect(document.activeElement).toBe(close);
      expect(fireEvent.keyDown(close, { key: 'Tab', shiftKey: true })).toBe(
        false,
      );
      expect(document.activeElement).toBe(action);
    });
  });

  it('should close the inner modal first with Escape', () => {
    function Nested() {
      const [outer, setOuter] = useState(true);
      const [inner, setInner] = useState(true);
      return (
        <OhmyuiModal title="Outer" visible={outer} onVisibleChange={setOuter}>
          <OhmyuiModal
            title="Inner"
            visible={inner}
            onVisibleChange={setInner}
          />
        </OhmyuiModal>
      );
    }
    render(<Nested />);
    const titles = () =>
      Array.from(
        document.querySelectorAll('.ohmyui-modal__title'),
        (title) => title.textContent,
      );
    expect(titles()).toEqual(['Outer', 'Inner']);
    fireEvent.keyDown(get('.ohmyui-modal .ohmyui-modal'), { key: 'Escape' });
    wait(300);
    expect(titles()).toEqual(['Outer']);
  });
});
