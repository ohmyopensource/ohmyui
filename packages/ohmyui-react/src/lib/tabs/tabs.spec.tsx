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
 * @file tabs.spec.tsx
 * @description Unit tests of Tabs: the tab list in the host element and the
 * defaults, the selection, the controlled and uncontrolled active tab, the
 * accessible labels, the roving tabindex and the keyboard navigation.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiTabs,
  type OhmyuiTabItem,
  type OhmyuiTabsProps,
} from './tabs.js';

const tabs: OhmyuiTabItem[] = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
  { id: 'c', label: 'C', disabled: true },
  { id: 'd', label: 'D' },
];

/** Renders a tab list and returns the list and its tabs. */
function renderTabs(props: OhmyuiTabsProps = {}) {
  const { container } = render(
    <OhmyuiTabs tabs={tabs} activeTab="a" {...props} />,
  );
  return {
    list: container.querySelector(
      'ohmyui-tabs > [role="tablist"]',
    ) as HTMLElement,
    buttons: Array.from(
      container.querySelectorAll<HTMLButtonElement>('button[role="tab"]'),
    ),
  };
}

describe('Tabs', () => {
  afterEach(() => cleanup());

  it('should default to line style, primary variant, md size', () => {
    const { list } = renderTabs();
    expect(list.className).toBe(
      'ohmyui-tabs ohmyui-tabs--line ohmyui-tabs--primary ohmyui-tabs--md',
    );
    expect(list.getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('should render every tab button', () => {
    expect(renderTabs().buttons.length).toBe(4);
  });

  describe('selection', () => {
    it('should call onTabChange with the tab id', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ onTabChange });
      fireEvent.click(buttons[1]);
      expect(onTabChange).toHaveBeenCalledWith('b');
    });

    it('should not call onTabChange for a disabled tab', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ onTabChange });
      fireEvent.click(buttons[2]);
      expect(onTabChange).not.toHaveBeenCalled();
    });

    it('should not call onTabChange for the active tab', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ onTabChange });
      fireEvent.click(buttons[0]);
      expect(onTabChange).not.toHaveBeenCalled();
    });

    it('should keep the active tab set by the application', () => {
      const { buttons } = renderTabs();
      fireEvent.click(buttons[1]);
      expect(buttons[0].getAttribute('aria-selected')).toBe('true');
      expect(buttons[1].getAttribute('aria-selected')).toBe('false');
    });

    it('should change the active tab itself without activeTab', () => {
      const { buttons } = renderTabs({
        activeTab: undefined,
        defaultActiveTab: 'a',
      });
      fireEvent.click(buttons[1]);
      expect(buttons[1].getAttribute('aria-selected')).toBe('true');
      expect(buttons[1].classList.contains('ohmyui-tabs__tab--active')).toBe(
        true,
      );
      expect(buttons[0].getAttribute('aria-selected')).toBe('false');
    });
  });

  describe('accessible label', () => {
    it('should label the tab list in the current language by default', () => {
      expect(renderTabs().list.getAttribute('aria-label')).toBe('Tabs');
    });

    it('should label the tab list in the language of the provider', () => {
      const { container } = render(
        <OhmyuiI18nProvider locale="it">
          <OhmyuiTabs tabs={tabs} activeTab="a" />
        </OhmyuiI18nProvider>,
      );
      expect(
        container.querySelector('[role="tablist"]')?.getAttribute('aria-label'),
      ).toBe('Navigazione tab');
    });

    it('should use ariaLabel when set', () => {
      const { list } = renderTabs({ ariaLabel: 'Account sections' });
      expect(list.getAttribute('aria-label')).toBe('Account sections');
    });

    it('should name each tab by its text, badge included', () => {
      const { buttons } = renderTabs({
        tabs: [{ id: 'a', label: 'Inbox', badge: 3 }],
      });
      expect(buttons[0].getAttribute('aria-label')).toBeNull();
      expect(buttons[0].querySelector('.ohmyui-tabs__label')?.textContent).toBe(
        'Inbox',
      );
      expect(buttons[0].querySelector('.ohmyui-tabs__badge')?.textContent).toBe(
        '3',
      );
    });
  });

  describe('roving tabindex', () => {
    it('should set tabindex 0 only on the active tab', () => {
      const { buttons } = renderTabs();
      expect(buttons[0].getAttribute('tabindex')).toBe('0');
      expect(buttons[1].getAttribute('tabindex')).toBe('-1');
      expect(buttons[3].getAttribute('tabindex')).toBe('-1');
    });

    it('should fall back to the first enabled tab when none is active', () => {
      const { buttons } = renderTabs({ activeTab: 'nonexistent' });
      expect(buttons[0].getAttribute('tabindex')).toBe('0');
    });
  });

  describe('keyboard navigation', () => {
    it('should move to the next enabled tab on ArrowRight, skipping disabled ones', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ activeTab: 'b', onTabChange });
      fireEvent.keyDown(buttons[1], { key: 'ArrowRight' });
      expect(onTabChange).toHaveBeenCalledWith('d');
      expect(document.activeElement).toBe(buttons[3]);
    });

    it('should move to the previous enabled tab on ArrowLeft, wrapping around', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ onTabChange });
      fireEvent.keyDown(buttons[0], { key: 'ArrowLeft' });
      expect(onTabChange).toHaveBeenCalledWith('d');
    });

    it('should jump to the first enabled tab on Home', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ activeTab: 'd', onTabChange });
      fireEvent.keyDown(buttons[3], { key: 'Home' });
      expect(onTabChange).toHaveBeenCalledWith('a');
    });

    it('should jump to the last enabled tab on End', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ onTabChange });
      fireEvent.keyDown(buttons[0], { key: 'End' });
      expect(onTabChange).toHaveBeenCalledWith('d');
    });

    it('should use ArrowDown and ArrowUp when vertical', () => {
      const onTabChange = vi.fn();
      const { list, buttons } = renderTabs({ vertical: true, onTabChange });
      expect(list.getAttribute('aria-orientation')).toBe('vertical');
      fireEvent.keyDown(buttons[0], { key: 'ArrowRight' });
      expect(onTabChange).not.toHaveBeenCalled();
      fireEvent.keyDown(buttons[0], { key: 'ArrowDown' });
      expect(onTabChange).toHaveBeenCalledWith('b');
    });

    it('should ignore unrelated keys', () => {
      const onTabChange = vi.fn();
      const { buttons } = renderTabs({ onTabChange });
      fireEvent.keyDown(buttons[0], { key: 'a' });
      expect(onTabChange).not.toHaveBeenCalled();
    });
  });

  it('should build tab classes with active, disabled and full modifiers', () => {
    const { buttons } = renderTabs({ fullWidth: true });
    expect(buttons[0].className).toBe(
      'ohmyui-tabs__tab ohmyui-tabs__tab--active ohmyui-tabs__tab--full',
    );
    expect(buttons[2].className).toBe(
      'ohmyui-tabs__tab ohmyui-tabs__tab--disabled ohmyui-tabs__tab--full',
    );
    expect(buttons[2].getAttribute('aria-disabled')).toBe('true');
  });

  it('should show the indicator only in the line and underline styles', () => {
    expect(
      renderTabs({ tabStyle: 'underline' }).buttons[0].querySelector(
        '.ohmyui-tabs__indicator',
      ),
    ).not.toBeNull();
    cleanup();
    expect(
      renderTabs({ tabStyle: 'pill' }).buttons[0].querySelector(
        '.ohmyui-tabs__indicator',
      ),
    ).toBeNull();
  });
});
