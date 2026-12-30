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
 * @file time-columns.tsx
 * @description Columns of the hours, the minutes, the seconds and the halves
 * of the day in the dialogs of TimePicker and DateTimePicker, each a listbox
 * whose chosen option scrolls to the top. The component that uses them keeps
 * the value. They are not part of the public API.
 */

'use client';

import {
  createElement,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import {
  findTimeOption,
  pickTimePart,
  timeColumns,
  timeOptionKey,
  type ClockHourCycle,
  type ClockOptions,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import type { PickerVariant } from '../picker/picker-field.js';
import { classNames } from '../utils/class-names.js';

/** Size of the columns. */
export type TimeColumnsSize = 'sm' | 'md' | 'lg';

/** Props of TimeColumns. */
interface TimeColumnsProps {
  /** Chosen time in seconds of the day, or null. */
  value: number | null;
  /** Called with the new time when the user chooses an option. */
  onValueChange: (seconds: number) => void;
  /** Called when the user presses Enter on an option. */
  onDone: () => void;
  /**
   * Time that gives the parts not chosen yet, in seconds of the day; only the
   * one of the first render counts.
   */
  start: number;
  /** Steps and limits of the times. */
  options: ClockOptions;
  /** Hour cycle of the hours. */
  cycle: ClockHourCycle;
  /** Color of the chosen options and of the focus. */
  variant?: PickerVariant;
  /** Size of the columns. */
  size?: TimeColumnsSize;
  /** Whether the columns take the height of their host. */
  fill?: boolean;
  /** Class of the host. */
  className?: string;
}

/** Time in milliseconds after which typed characters start a new search. */
const TYPEAHEAD_MS = 1000;

/** Moves the focus to the option in the Tab order of a column. */
function focusStop(column: Element | undefined): void {
  column
    ?.querySelector<HTMLElement>('[tabindex="0"]')
    ?.focus({ preventScroll: true });
}

/**
 * Scrolls a column so that its option in the Tab order is on top. A column of
 * two options, such as AM and PM, always fits.
 */
function scrollToStop(column: Element, smooth: boolean): void {
  const options = Array.from(column.children) as HTMLElement[];
  const stop = options.find((option) => option.tabIndex === 0);
  if (!stop || options.length <= 2) return;
  const reduce = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  column.scrollTo?.({
    // Keep the room above the first option above the chosen one too.
    top: stop.offsetTop - options[0].offsetTop,
    behavior: smooth && !reduce ? 'smooth' : 'auto',
  });
}

/** Columns inside an element. */
function columnsIn(container: Element): Element[] {
  return Array.from(container.querySelectorAll('.ohmyui-time-columns__column'));
}

/**
 * Scrolls the columns to the chosen time, or to the one that they start from.
 *
 * @param container Element that contains the columns, already on the screen.
 */
export function scrollTimeColumns(container: Element): void {
  for (const column of columnsIn(container)) scrollToStop(column, false);
}

/**
 * Moves the focus to the hour in the Tab order.
 *
 * @param container Element that contains the columns.
 */
export function focusTimeColumns(container: Element): void {
  focusStop(columnsIn(container)[0]);
}

/**
 * Columns of the parts of a time, each a listbox with one option in the Tab
 * order. The arrows choose the next or the previous option, Home and End the
 * first and the last, Page Up and Page Down move by five; Left and Right move
 * to the other columns, and typed digits find an option. Every choice passes
 * the new time at once, moved to the nearest time that can be chosen with the
 * same part.
 */
export function TimeColumns({
  value,
  onValueChange,
  onDone,
  start,
  options: limits,
  cycle,
  variant = 'primary',
  size = 'md',
  fill = false,
  className,
}: TimeColumnsProps) {
  const texts = useOhmyuiI18n().messages.timePicker;
  const root = useRef<HTMLDivElement>(null);
  const [reference] = useState(start);
  const typeahead = useRef({ typed: '', time: 0 });
  const state = { value, reference, options: limits, cycle };
  const columns = timeColumns(state, texts);

  /** Column where the user has just chosen an option. */
  const [moved, setMoved] = useState<{ column: number } | null>(null);
  useLayoutEffect(() => {
    if (!moved || !root.current) return;
    const elements = Array.from(root.current.children);
    elements.forEach((element, index) =>
      scrollToStop(element, index === moved.column),
    );
    focusStop(elements[moved.column]);
  }, [moved]);

  /** Chooses an option: the nearest time that can be chosen with it. */
  function choose(column: number, index: number): void {
    const { kind, options } = columns[column];
    if (options[index].disabled) return;
    const time = pickTimePart(state, kind, options[index].value);
    if (time === null) return;
    setMoved({ column });
    onValueChange(time);
  }

  /** Option that a key moves to, or null. */
  function targetOf(
    event: KeyboardEvent<HTMLElement>,
    column: number,
    index: number,
  ): number | null {
    const { options } = columns[column];
    const target = timeOptionKey(options, index, event.key);
    if (target !== undefined) {
      event.preventDefault();
      return target;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey) return null;
    const now = Date.now();
    const { typed, time } = typeahead.current;
    const match = findTimeOption(
      options,
      now - time > TYPEAHEAD_MS ? '' : typed,
      event.key,
    );
    typeahead.current = { typed: match.typed, time: now };
    if (match.index !== null) event.preventDefault();
    return match.index;
  }

  /** Keys of an option. */
  function handleKeyDown(
    event: KeyboardEvent<HTMLElement>,
    column: number,
    index: number,
  ): void {
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft':
        event.preventDefault();
        focusStop(
          root.current?.children[
            column + (event.key === 'ArrowRight' ? 1 : -1)
          ],
        );
        return;
      case 'Enter':
        event.preventDefault();
        if (!columns[column].options[index].selected) choose(column, index);
        onDone();
        return;
      case ' ':
        event.preventDefault();
        choose(column, index);
        return;
    }
    const target = targetOf(event, column, index);
    if (target !== null && target !== index) choose(column, target);
  }

  const host: HTMLAttributes<HTMLElement> = { className };
  return createElement(
    'ohmyui-time-columns',
    host,
    <div
      ref={root}
      className={classNames({
        'ohmyui-time-columns': true,
        [`ohmyui-time-columns--${variant}`]: true,
        [`ohmyui-time-columns--${size}`]: true,
        'ohmyui-time-columns--fill': fill,
      })}
    >
      {columns.map((column, columnIndex) => (
        <div
          key={column.kind}
          className="ohmyui-time-columns__column"
          role="listbox"
          aria-label={column.label}
        >
          {column.options.map((option, index) => (
            <div
              key={option.value}
              className={classNames({
                'ohmyui-time-columns__option': true,
                'ohmyui-time-columns__option--selected': option.selected,
              })}
              role="option"
              aria-selected={option.selected}
              aria-disabled={option.disabled || undefined}
              tabIndex={option.value === column.tabStop ? 0 : -1}
              onClick={() => choose(columnIndex, index)}
              onKeyDown={(event) => handleKeyDown(event, columnIndex, index)}
            >
              {option.text}
            </div>
          ))}
        </div>
      ))}
    </div>,
  );
}
