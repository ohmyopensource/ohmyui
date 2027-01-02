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
 * @file tabs.tsx
 * @description Tabs (`ohmyui-tabs`): a tab list in four styles (line, pill,
 * card, underline), seven variants and three sizes, horizontal or vertical,
 * with optional icons and badges and keyboard navigation, controlled or
 * keeping the active tab itself. It renders the same HTML as TabsComponent of
 * the Angular library.
 */

'use client';

import {
  createElement,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Tab of a tab list. */
export interface OhmyuiTabItem {
  /** Id of the tab, passed to `onTabChange`. */
  id: string;
  /** Text of the tab. */
  label: string;
  /** Icon shown before the label, such as `<House />` from lucide-react. */
  icon?: ReactNode;
  /** Value shown in a badge after the label. */
  badge?: number | string;
  /** Whether the tab is disabled. */
  disabled?: boolean;
}
/** Color of the active tab in a tab list. */
export type OhmyuiTabVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Size of a tab list. */
export type OhmyuiTabSize = 'sm' | 'md' | 'lg';
/**
 * Look of the tabs: a line under the active tab (`line`), a filled pill
 * (`pill`), cards with border and background (`card`) or an animated
 * underline under the text (`underline`).
 */
export type OhmyuiTabStyle = 'line' | 'pill' | 'card' | 'underline';

/** Props of Tabs. */
export interface OhmyuiTabsProps {
  /** Tabs to show. */
  tabs?: OhmyuiTabItem[];
  /**
   * Id of the active tab, set by the application together with
   * `onTabChange`. Leave it out to let the tab list keep the active tab.
   */
  activeTab?: string;
  /** Id of the tab active at the start when `activeTab` is left out. */
  defaultActiveTab?: string;
  /** Look of the tabs. */
  tabStyle?: OhmyuiTabStyle;
  /** Color of the active tab. */
  variant?: OhmyuiTabVariant;
  /** Size of the tabs. */
  size?: OhmyuiTabSize;
  /** Whether the tabs share the width of the container equally. */
  fullWidth?: boolean;
  /** Whether the tabs are stacked vertically. */
  vertical?: boolean;
  /**
   * Accessible label of the tab list. When empty, the label of the current
   * language is used.
   */
  ariaLabel?: string;
  /** Called with the id of the tab that the user selects. */
  onTabChange?: (id: string) => void;
  /** Element of the tab list. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Index of the next enabled tab in the direction, wrapping around, or -1.
 *
 * @param tabs The tabs.
 * @param from Index of the current tab.
 * @param direction 1 for the next tab, -1 for the previous one.
 */
function nextEnabled(
  tabs: OhmyuiTabItem[],
  from: number,
  direction: 1 | -1,
): number {
  const count = tabs.length;
  for (let step = 1; step <= count; step++) {
    const index = (from + direction * step + count) % count;
    if (!tabs[index].disabled) return index;
  }
  return -1;
}

/**
 * Index of the last enabled tab, or -1.
 *
 * @param tabs The tabs.
 */
function lastEnabled(tabs: OhmyuiTabItem[]): number {
  for (let index = tabs.length - 1; index >= 0; index--) {
    if (!tabs[index].disabled) return index;
  }
  return -1;
}

/**
 * Tab list for switching between views.
 *
 * It follows the WAI-ARIA tabs pattern with automatic activation: the arrow
 * keys move the focus to the next or previous enabled tab and select it, Home
 * and End to the first and last enabled tab.
 */
export function OhmyuiTabs({
  tabs = [],
  activeTab,
  defaultActiveTab = '',
  tabStyle = 'line',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  vertical = false,
  ariaLabel = '',
  onTabChange,
  ref,
}: OhmyuiTabsProps) {
  const texts = useOhmyuiI18n().messages.tabs;
  const [current, setOwnTab] = useFieldValue(activeTab, defaultActiveTab);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const hasActive = tabs.some((tab) => tab.id === current);
  const firstEnabled = tabs.findIndex((tab) => !tab.disabled);

  /** Selects the tab, unless it is disabled or already active. */
  function selectTab(tab: OhmyuiTabItem): void {
    if (tab.disabled || tab.id === current) return;
    setOwnTab(tab.id);
    onTabChange?.(tab.id);
  }

  /** Focuses the tab at the index and selects it. */
  function focusAndSelect(index: number): void {
    const tab = tabs[index];
    if (index < 0 || !tab) return;
    buttons.current[index]?.focus();
    selectTab(tab);
  }

  /**
   * Moves the focus with the arrow keys, Home and End, and selects the
   * focused tab.
   */
  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ): void {
    const forward = vertical ? 'ArrowDown' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : 'ArrowLeft';
    let target: number | null = null;
    if (event.key === forward) target = nextEnabled(tabs, index, 1);
    else if (event.key === backward) target = nextEnabled(tabs, index, -1);
    else if (event.key === 'Home') target = firstEnabled;
    else if (event.key === 'End') target = lastEnabled(tabs);
    if (target === null) return;
    event.preventDefault();
    focusAndSelect(target);
  }

  const wrapperClasses = classNames({
    'ohmyui-tabs': true,
    [`ohmyui-tabs--${tabStyle}`]: true,
    [`ohmyui-tabs--${variant}`]: true,
    [`ohmyui-tabs--${size}`]: true,
    'ohmyui-tabs--full': fullWidth,
    'ohmyui-tabs--vertical': vertical,
  });

  return createElement(
    'ohmyui-tabs',
    null,
    <div
      ref={ref}
      className={wrapperClasses}
      role="tablist"
      aria-label={ariaLabel || texts.label}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
    >
      {tabs.map((tab, index) => {
        const active = tab.id === current;
        // The active tab, or the first enabled one, is reached with Tab.
        const tabStop =
          !tab.disabled && (hasActive ? active : index === firstEnabled);
        return (
          <button
            key={tab.id}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            className={classNames({
              'ohmyui-tabs__tab': true,
              'ohmyui-tabs__tab--active': active,
              'ohmyui-tabs__tab--disabled': !!tab.disabled,
              'ohmyui-tabs__tab--full': fullWidth || vertical,
            })}
            type="button"
            role="tab"
            aria-selected={active}
            aria-disabled={tab.disabled ? 'true' : undefined}
            tabIndex={tabStop ? 0 : -1}
            onClick={() => selectTab(tab)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.icon ? (
              <span className="ohmyui-tabs__icon" aria-hidden="true">
                {tab.icon}
              </span>
            ) : null}
            <span className="ohmyui-tabs__label">{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null ? (
              <span
                className={classNames({
                  'ohmyui-tabs__badge': true,
                  'ohmyui-tabs__badge--active': active,
                })}
              >
                {tab.badge}
              </span>
            ) : null}
            {tabStyle === 'line' || tabStyle === 'underline' ? (
              <span className="ohmyui-tabs__indicator" aria-hidden="true" />
            ) : null}
          </button>
        );
      })}
    </div>,
  );
}
