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
 * @file fab.spec.tsx
 * @description Unit tests of Fab: the button and its name, the extended look,
 * the icon, the classes, the placement, the popup attributes, the click
 * callback and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiFab, type OhmyuiFabProps } from './fab.js';

/** Renders a floating action button and returns its host and its button. */
function renderFab(props: Partial<OhmyuiFabProps> = {}) {
  const { container } = render(<OhmyuiFab label="New message" {...props} />);
  return {
    host: container.querySelector('ohmyui-fab') as HTMLElement,
    button: container.querySelector('button') as HTMLButtonElement,
  };
}

describe('Fab', () => {
  afterEach(() => cleanup());

  it('should render a button named by its label, with the plus icon', () => {
    const { button } = renderFab();
    expect(button.type).toBe('button');
    expect(button.textContent).toBe('New message');
    expect(button.hasAttribute('aria-label')).toBe(false);
    const icon = button.querySelector('.ohmyui-fab__icon');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.querySelector('.lucide-plus')).not.toBeNull();
  });

  it('should render another icon, or none', () => {
    const { button } = renderFab({ icon: <svg className="pencil" /> });
    expect(button.querySelector('.ohmyui-fab__icon .pencil')).not.toBeNull();
    cleanup();
    expect(
      renderFab({ icon: null }).button.querySelector('.ohmyui-fab__icon'),
    ).toBeNull();
  });

  it('should set the classes of the color, the size and the look', () => {
    expect(renderFab().button.className).toBe(
      'ohmyui-fab ohmyui-fab--primary ohmyui-fab--md',
    );
    cleanup();
    const { button } = renderFab({
      variant: 'success',
      size: 'lg',
      extended: true,
    });
    expect(button.className).toBe(
      'ohmyui-fab ohmyui-fab--success ohmyui-fab--lg ohmyui-fab--extended',
    );
  });

  it('should set the placement on the host element', () => {
    expect(renderFab().host.getAttribute('data-placement')).toBe('inline');
    cleanup();
    expect(
      renderFab({ placement: 'bottom-end' }).host.getAttribute(
        'data-placement',
      ),
    ).toBe('bottom-end');
  });

  it('should describe the popup it opens', () => {
    const { button } = renderFab();
    expect(button.hasAttribute('aria-expanded')).toBe(false);
    expect(button.hasAttribute('aria-controls')).toBe(false);
    expect(button.hasAttribute('aria-haspopup')).toBe(false);
    cleanup();
    const { button: menuButton } = renderFab({
      ariaExpanded: false,
      ariaControls: 'menu',
      ariaHaspopup: 'menu',
    });
    expect(menuButton.getAttribute('aria-expanded')).toBe('false');
    expect(menuButton.getAttribute('aria-controls')).toBe('menu');
    expect(menuButton.getAttribute('aria-haspopup')).toBe('menu');
  });

  it('should call onClicked unless it is disabled', () => {
    const onClicked = vi.fn();
    fireEvent.click(renderFab({ onClicked }).button);
    expect(onClicked).toHaveBeenCalledTimes(1);
    cleanup();
    const { button } = renderFab({ onClicked, disabled: true });
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onClicked).toHaveBeenCalledTimes(1);
  });

  it('should give its button through the ref', () => {
    const ref = createRef<HTMLButtonElement>();
    const { button } = renderFab({ ref });
    expect(ref.current).toBe(button);
  });
});
