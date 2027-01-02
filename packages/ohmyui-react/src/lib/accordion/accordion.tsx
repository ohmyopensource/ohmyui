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
 * @file accordion.tsx
 * @description Accordion (`ohmyui-accordion`): a list of collapsible items,
 * each with a header button and a panel of text or of other content, in eight
 * accent colors, three sizes and three radii, with one or several items open
 * at a time. It renders the same HTML as AccordionComponent of the Angular
 * library.
 */

'use client';

import {
  createElement,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronDown } from 'lucide-react';
import { OhmyuiBadge, type OhmyuiBadgeVariant } from '../badge/badge.js';
import { classNames } from '../utils/class-names.js';

/** Accent color of an open item: border, shadow, title and chevron. */
export type OhmyuiAccordionVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the headers and panels. */
export type OhmyuiAccordionSize = 'sm' | 'md' | 'lg';
/** Corner radius of each item. */
export type OhmyuiAccordionRadius = 'sm' | 'md' | 'lg';

/** Item of an accordion: a header title and the content of its panel. */
export interface OhmyuiAccordionItem {
  /** Text of the header. */
  title: string;
  /** Content of the panel: a text, or elements shown as they are. */
  content: ReactNode;
  /** Whether the item cannot be opened or closed. */
  disabled?: boolean;
  /** Text of a badge next to the title. */
  badge?: string;
  /** Variant of the badge. */
  badgeVariant?: OhmyuiBadgeVariant;
}

/** Item opened or closed by the user. */
export interface OhmyuiAccordionToggle {
  /** Position of the item. */
  index: number;
  /** Whether the item is now open. */
  open: boolean;
}

/** Props of Accordion. */
export interface OhmyuiAccordionProps {
  /** Items of the accordion. */
  items?: OhmyuiAccordionItem[];
  /** Position of the item open at start, or of the items in multiple mode. */
  defaultOpenIndex?: number | readonly number[];
  /** Accent color of an open item. */
  variant?: OhmyuiAccordionVariant;
  /** Size of the headers and panels. */
  size?: OhmyuiAccordionSize;
  /** Corner radius of each item. */
  radius?: OhmyuiAccordionRadius;
  /** Whether several items can be open at a time. */
  multiple?: boolean;
  /** Level of the headings that hold the header buttons, from 2 to 6. */
  headingLevel?: number;
  /** Called when the user opens or closes an item. */
  onToggled?: (toggle: OhmyuiAccordionToggle) => void;
  /** List of the items inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Positions of the items open at start: only the first one outside multiple
 * mode.
 */
function startIndexes(
  defaultOpenIndex: number | readonly number[],
  multiple: boolean,
): number[] {
  const indexes = ([] as number[])
    .concat(defaultOpenIndex)
    .filter((index) => index >= 0);
  return multiple ? indexes : indexes.slice(0, 1);
}

/**
 * List of collapsible items. Each header is a button inside a heading; its
 * panel is a region labeled by the header. The arrow keys, Home and End move
 * the focus between the headers.
 */
export function OhmyuiAccordion({
  items = [],
  defaultOpenIndex = -1,
  variant = 'primary',
  size = 'md',
  radius = 'md',
  multiple = false,
  headingLevel = 3,
  onToggled,
  ref,
}: OhmyuiAccordionProps) {
  const id = `ohmyui-accordion-${useId()}`;
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const [openIndexes, setOpenIndexes] = useState(() =>
    startIndexes(defaultOpenIndex, multiple),
  );
  // When multiple mode turns off, the first of the open items stays open.
  const shownIndexes =
    multiple || openIndexes.length < 2
      ? openIndexes
      : [Math.min(...openIndexes)];

  /** Opens or closes an item, and closes the others outside multiple mode. */
  function toggle(index: number): void {
    const open = !shownIndexes.includes(index);
    const others = multiple
      ? shownIndexes.filter((other) => other !== index)
      : [];
    setOpenIndexes(open ? [...others, index] : others);
    onToggled?.({ index, open });
  }

  /** Moves the focus between the headers with the arrow keys, Home and End. */
  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ): void {
    const enabled = items.flatMap((item, position) =>
      item.disabled ? [] : [position],
    );
    const current = enabled.indexOf(index);
    const last = enabled.length - 1;
    const targets: Partial<Record<string, number>> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    triggers.current[enabled[target]]?.focus();
  }

  const classes = classNames({
    'ohmyui-accordion': true,
    [`ohmyui-accordion--${variant}`]: true,
    [`ohmyui-accordion--${size}`]: true,
    [`ohmyui-accordion--radius-${radius}`]: true,
  });

  return createElement(
    'ohmyui-accordion',
    null,
    <div ref={ref} className={classes}>
      {items.map((item, index) => {
        const open = shownIndexes.includes(index);
        const triggerId = `${id}-${index}-trigger`;
        const panelId = `${id}-${index}-panel`;
        return (
          <div
            key={index}
            className={classNames({
              'ohmyui-accordion__item': true,
              'ohmyui-accordion__item--open': open,
              'ohmyui-accordion__item--disabled': !!item.disabled,
            })}
          >
            <div
              className="ohmyui-accordion__heading"
              role="heading"
              aria-level={headingLevel}
            >
              <button
                ref={(element) => {
                  triggers.current[index] = element;
                }}
                className="ohmyui-accordion__trigger"
                type="button"
                id={triggerId}
                aria-expanded={open}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="ohmyui-accordion__title">{item.title}</span>
                {item.badge ? (
                  <OhmyuiBadge
                    label={item.badge}
                    variant={item.badgeVariant ?? 'neutral'}
                    size="sm"
                  />
                ) : null}
                <span className="ohmyui-accordion__chevron" aria-hidden="true">
                  <ChevronDown />
                </span>
              </button>
            </div>
            <div
              className="ohmyui-accordion__panel"
              role="region"
              id={panelId}
              aria-labelledby={triggerId}
              inert={!open}
            >
              <div className="ohmyui-accordion__clip">
                <div className="ohmyui-accordion__body">
                  {typeof item.content === 'string' ? (
                    <p className="ohmyui-accordion__text">{item.content}</p>
                  ) : (
                    item.content
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>,
  );
}
