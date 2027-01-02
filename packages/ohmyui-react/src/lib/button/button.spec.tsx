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
 * @file button.spec.tsx
 * @description Unit tests of Button: the host element and the defaults, the
 * label, the inert states (disabled, loading, succeeded), the onClicked
 * callback, the succeeded label, the icons, the internal links with and
 * without a router, the external links and the ripple.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Plus } from 'lucide-react';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiButton } from './button.js';

/** Element of the button inside the host element. */
function button(container: HTMLElement): HTMLElement {
  return container.querySelector('ohmyui-button > .ohmyui-btn') as HTMLElement;
}

describe('Button', () => {
  afterEach(() => cleanup());

  it('should render a native button in the host element', () => {
    const { container } = render(<OhmyuiButton label="Save" />);
    const element = button(container);
    expect(element.tagName).toBe('BUTTON');
    expect(element.getAttribute('type')).toBe('button');
  });

  it('should default to primary variant, md size, md rounded', () => {
    const { container } = render(<OhmyuiButton label="Save" />);
    expect(button(container).className).toBe(
      'ohmyui-btn ohmyui-btn--primary ohmyui-btn--md ohmyui-btn--rounded-md',
    );
  });

  it('should render the label', () => {
    const { container } = render(<OhmyuiButton label="Save" />);
    expect(container.querySelector('.ohmyui-btn__label')?.textContent).toBe(
      'Save',
    );
    expect(button(container).getAttribute('aria-label')).toBe('Save');
  });

  it('should be inert when disabled, loading, or succeeded', () => {
    for (const props of [
      { disabled: true },
      { loading: true },
      { succeeded: true },
    ]) {
      const { container, unmount } = render(
        <OhmyuiButton label="Save" {...props} />,
      );
      const element = button(container) as HTMLButtonElement;
      expect(element.disabled).toBe(true);
      expect(element.getAttribute('aria-disabled')).toBe('true');
      unmount();
    }
  });

  it('should show a spinner and be busy while loading', () => {
    const { container } = render(
      <OhmyuiButton label="Save" icon={<Plus />} loading />,
    );
    expect(button(container).getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('.ohmyui-btn__spinner')).not.toBeNull();
    expect(container.querySelector('.ohmyui-btn__icon')).toBeNull();
  });

  it('should call onClicked when interactive', () => {
    const onClicked = vi.fn();
    const { container } = render(
      <OhmyuiButton label="Save" onClicked={onClicked} />,
    );
    fireEvent.click(button(container));
    expect(onClicked).toHaveBeenCalledTimes(1);
  });

  it('should not call onClicked when inert', () => {
    const onClicked = vi.fn();
    const { container } = render(
      <OhmyuiButton label="Save" disabled onClicked={onClicked} />,
    );
    fireEvent.click(button(container));
    expect(onClicked).not.toHaveBeenCalled();
  });

  it('should prefer succeededLabel over label when succeeded', () => {
    const { container, rerender } = render(
      <OhmyuiButton label="Save" succeededLabel="Saved!" />,
    );
    expect(button(container).textContent).toBe('Save');
    rerender(<OhmyuiButton label="Save" succeededLabel="Saved!" succeeded />);
    expect(button(container).textContent).toBe('Saved!');
    expect(button(container).getAttribute('aria-pressed')).toBe('true');
    expect(button(container).classList).toContain(
      'ohmyui-btn--succeeded-filled',
    );
    expect(button(container).classList).not.toContain('ohmyui-btn--primary');
  });

  it('should fall back to label when succeeded without succeededLabel', () => {
    const { container } = render(<OhmyuiButton label="Save" succeeded />);
    expect(button(container).textContent).toBe('Save');
  });

  it('should place the icon on the chosen side', () => {
    const { container, rerender } = render(
      <OhmyuiButton label="Add" icon={<Plus />} />,
    );
    expect(
      container.querySelector('.ohmyui-btn__icon--left svg'),
    ).not.toBeNull();
    rerender(<OhmyuiButton label="Add" icon={<Plus />} iconPosition="right" />);
    expect(
      container.querySelector('.ohmyui-btn__icon--right svg'),
    ).not.toBeNull();
    expect(button(container).classList).toContain('ohmyui-btn--icon-right');
  });

  it('should show only the icon, named by ariaLabel, when iconOnly', () => {
    const { container } = render(
      <OhmyuiButton icon={<Plus />} iconOnly ariaLabel="Add item" />,
    );
    expect(container.querySelector('.ohmyui-btn__label')).toBeNull();
    expect(button(container).getAttribute('aria-label')).toBe('Add item');
  });

  describe('internal link', () => {
    it('should render a link with the href', () => {
      const { container } = render(
        <OhmyuiButton
          label="Products"
          mode="link-internal"
          href="/products?page=2"
        />,
      );
      const link = button(container);
      expect(link.tagName).toBe('A');
      expect(link.getAttribute('role')).toBe('button');
      expect(link.getAttribute('href')).toBe('/products?page=2');
      expect(link.getAttribute('tabindex')).toBe('0');
      expect(link.hasAttribute('target')).toBe(false);
    });

    it('should open the href with the router on a plain click', () => {
      const navigate = vi.fn();
      const onClicked = vi.fn();
      const { container } = render(
        <OhmyuiRouterProvider navigate={navigate}>
          <OhmyuiButton
            label="Products"
            mode="link-internal"
            href="/products?page=2"
            onClicked={onClicked}
          />
        </OhmyuiRouterProvider>,
      );
      fireEvent.click(button(container));
      expect(onClicked).toHaveBeenCalledTimes(1);
      expect(navigate).toHaveBeenCalledWith('/products?page=2');
    });

    it('should leave a click with a modifier key to the browser', () => {
      const navigate = vi.fn();
      const { container } = render(
        <OhmyuiRouterProvider navigate={navigate}>
          <OhmyuiButton
            label="Products"
            mode="link-internal"
            href="/products"
          />
        </OhmyuiRouterProvider>,
      );
      // Keep jsdom from following the link, after the component has seen the
      // click: jsdom cannot load pages.
      const stopNavigation = (event: Event) => event.preventDefault();
      document.addEventListener('click', stopNavigation);
      fireEvent.click(button(container), { ctrlKey: true });
      document.removeEventListener('click', stopNavigation);
      expect(navigate).not.toHaveBeenCalled();
    });

    it('should open the href with Space', () => {
      const navigate = vi.fn();
      const { container } = render(
        <OhmyuiRouterProvider navigate={navigate}>
          <OhmyuiButton
            label="Products"
            mode="link-internal"
            href="/products"
          />
        </OhmyuiRouterProvider>,
      );
      fireEvent.keyDown(button(container), { key: ' ' });
      expect(navigate).toHaveBeenCalledWith('/products');
    });

    it('should ignore the repeated keydowns of a held Space', () => {
      const navigate = vi.fn();
      const { container } = render(
        <OhmyuiRouterProvider navigate={navigate}>
          <OhmyuiButton
            label="Products"
            mode="link-internal"
            href="/products"
          />
        </OhmyuiRouterProvider>,
      );
      fireEvent.keyDown(button(container), { key: ' ', repeat: true });
      expect(navigate).not.toHaveBeenCalled();
    });

    it('should drop the href and leave the tab order when inert', () => {
      const { container } = render(
        <OhmyuiButton
          label="Products"
          mode="link-internal"
          href="/products"
          loading
        />,
      );
      const link = button(container);
      expect(link.hasAttribute('href')).toBe(false);
      expect(link.getAttribute('tabindex')).toBe('-1');
      expect(link.getAttribute('aria-disabled')).toBe('true');
    });
  });

  describe('external link', () => {
    it('should use noopener noreferrer rel only when target is _blank', () => {
      const { container, rerender } = render(
        <OhmyuiButton
          label="Docs"
          mode="link-external"
          href="https://example.com"
        />,
      );
      expect(button(container).getAttribute('target')).toBe('_self');
      expect(button(container).hasAttribute('rel')).toBe(false);
      rerender(
        <OhmyuiButton
          label="Docs"
          mode="link-external"
          href="https://example.com"
          target="_blank"
        />,
      );
      expect(button(container).getAttribute('target')).toBe('_blank');
      expect(button(container).getAttribute('rel')).toBe('noopener noreferrer');
    });
  });

  describe('ripple and reduced motion', () => {
    const view = document.defaultView as Window;

    function stubReducedMotion(matches: boolean): void {
      Object.defineProperty(view, 'matchMedia', {
        configurable: true,
        value: vi.fn().mockReturnValue({ matches }),
      });
    }

    afterEach(() => {
      Reflect.deleteProperty(view, 'matchMedia');
      vi.useRealTimers();
    });

    it('should create a ripple on click and remove it afterwards', () => {
      vi.useFakeTimers();
      stubReducedMotion(false);
      const { container } = render(<OhmyuiButton label="Save" />);
      fireEvent.click(button(container), { clientX: 10, clientY: 10 });
      expect(container.querySelector('.ohmyui-btn__ripple')).not.toBeNull();
      act(() => {
        vi.advanceTimersByTime(600);
      });
      expect(container.querySelector('.ohmyui-btn__ripple')).toBeNull();
    });

    it('should not create a ripple when the user reduces motion', () => {
      stubReducedMotion(true);
      const { container } = render(<OhmyuiButton label="Save" />);
      fireEvent.click(button(container), { clientX: 10, clientY: 10 });
      expect(container.querySelector('.ohmyui-btn__ripple')).toBeNull();
    });

    it('should not create a ripple when inert', () => {
      stubReducedMotion(false);
      const { container } = render(
        <OhmyuiButton
          label="Products"
          mode="link-internal"
          href="/products"
          loading
        />,
      );
      fireEvent.click(button(container), { clientX: 10, clientY: 10 });
      expect(container.querySelector('.ohmyui-btn__ripple')).toBeNull();
    });
  });
});
