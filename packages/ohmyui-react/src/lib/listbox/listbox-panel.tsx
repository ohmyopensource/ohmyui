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
 * @file listbox-panel.tsx
 * @description ListboxPanel (`ohmyui-listbox-panel`): the internal list of
 * options that opens below a field. It shows the options in groups with the
 * typed text in bold, a second line, a check on the chosen ones, a loading
 * row and an empty row, with optional content above them, such as a search
 * field, and it opens in the top layer of the page, as wide as the field,
 * above it when it does not fit below. It is not part of the public API.
 */

'use client';

import {
  createElement,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Check, LoaderCircle } from 'lucide-react';
import {
  groupItems,
  placeOverlay,
  splitMatch,
  type ListboxFilter,
  type ListboxItem,
  type ListboxValue,
} from '@ohmyopensource/ohmyui-core-js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';

/** Props of ListboxPanel. */
interface ListboxPanelProps {
  /** Options, in the order of the list. */
  items: readonly ListboxItem[];
  /** Whether the list is open. */
  open: boolean;
  /** Field below which the list opens; the list takes its width. */
  anchor: RefObject<HTMLElement | null>;
  /** Id of the list, referenced by the field. */
  listboxId: string;
  /** Index of the highlighted option, or -1. */
  activeIndex: number;
  /** Values of the chosen options, which show a check. */
  selected?: readonly ListboxValue[];
  /** Whether the options have room for the check of the chosen ones. */
  showCheck?: boolean;
  /** Whether more than one option can be chosen. */
  multiple?: boolean;
  /** Typed text, shown in bold in the labels. */
  query?: string;
  /** How the typed text matches the labels. */
  filter?: ListboxFilter;
  /** Id of the label that names the list. */
  labelledBy?: string;
  /** Name of the list when there is no label. */
  ariaLabel?: string;
  /** Whether the options are loading. */
  loading?: boolean;
  /** Text of the loading row. */
  loadingText?: string;
  /** Text shown when no option matches. */
  emptyText?: string;
  /** Maximum height of the list in pixels, without the content above it. */
  maxHeight?: number;
  /** Called with the index of a clicked option. */
  onChoose: (index: number) => void;
  /** Called with the index of the option under the pointer. */
  onActivate: (index: number) => void;
  /** Content above the options; its text fields can take the focus. */
  children?: ReactNode;
}

/** Space in pixels between the field and the list. */
const OFFSET = 4;
/** Minimum distance in pixels between the list and the viewport edges. */
const MARGIN = 8;

/** Index of the option that contains the target of an event, or -1. */
function indexAt(target: EventTarget): number {
  const option =
    target instanceof Element && target.closest('.ohmyui-listbox__option');
  return option ? Number(option.getAttribute('data-index')) : -1;
}

/**
 * List of options below a field. The field keeps the focus and points to the
 * highlighted option with `aria-activedescendant`, whose id is the id of the
 * list followed by `-option-` and the index; the list only shows the options
 * and reports the clicks and the pointer moves.
 */
export function ListboxPanel({
  items,
  open,
  anchor,
  listboxId,
  activeIndex,
  selected = [],
  showCheck = false,
  multiple = false,
  query = '',
  filter = 'contains',
  labelledBy,
  ariaLabel,
  loading = false,
  loadingText = '',
  emptyText = '',
  maxHeight = 280,
  onChoose,
  onActivate,
  children,
}: ListboxPanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  /**
   * Moves the list below the field, or above it when there is more room
   * there, with the width of the field and a height that fits the viewport.
   */
  const place = useLatest(() => {
    const element = panel.current;
    const field = anchor.current?.getBoundingClientRect();
    if (!element || !field) return;
    const viewport = {
      width: document.documentElement.clientWidth || window.innerWidth,
      height: window.innerHeight,
    };
    const room =
      Math.max(viewport.height - field.bottom, field.top) - OFFSET - MARGIN;
    const height = maxHeight + (header.current?.offsetHeight ?? 0);
    element.style.width = `${field.width}px`;
    element.style.maxHeight = `${Math.max(Math.min(height, room), 0)}px`;
    const box = element.getBoundingClientRect();
    const placement = placeOverlay(
      field,
      { width: box.width, height: box.height },
      viewport,
      'bottom',
      'start',
      OFFSET,
      MARGIN,
    );
    element.style.top = `${placement.top}px`;
    element.style.left = `${placement.left}px`;
    element.setAttribute('data-side', placement.side);
  });

  // Open the list in the top layer and follow the field while it is open.
  useLayoutEffect(() => {
    const element = panel.current;
    if (!open || !element) return undefined;
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => place.current());
    };
    element.showPopover?.();
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
      element.hidePopover?.();
    };
  }, [open, place]);

  // Every render can change the height of the list.
  useLayoutEffect(() => {
    if (open) place.current();
  });

  // Scroll the list to the highlighted option.
  useLayoutEffect(() => {
    const element = list.current;
    const option = element?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    if (!open || !element || !option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (bottom > element.scrollTop + element.clientHeight) {
      element.scrollTop = bottom - element.clientHeight;
    }
  }, [open, activeIndex, items]);

  /**
   * Keeps the focus in the field while the pointer is in the list. A text
   * field above the options takes the focus as usual.
   */
  function handleMouseDown(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (target instanceof Element && target.closest('input, textarea')) return;
    event.preventDefault();
  }

  /** Reports a click on an enabled option. */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const index = indexAt(event.target);
    if (index >= 0 && !items[index].disabled) onChoose(index);
  }

  /** Reports the enabled option under the pointer. */
  function handleMouseMove(event: MouseEvent<HTMLElement>): void {
    const index = indexAt(event.target);
    if (index < 0 || index === activeIndex) return;
    if (!items[index].disabled) onActivate(index);
  }

  let note: ReactNode = null;
  if (loading) {
    note = (
      <div className="ohmyui-listbox__note">
        <LoaderCircle className="ohmyui-listbox__spinner" aria-hidden="true" />
        {loadingText}
      </div>
    );
  } else if (items.length === 0) {
    note = <div className="ohmyui-listbox__note">{emptyText}</div>;
  }

  /** An option of the list. */
  const renderOption = (item: ListboxItem, index: number) => {
    const chosen = selected.includes(item.value);
    return (
      <div
        key={index}
        className={classNames({
          'ohmyui-listbox__option': true,
          'ohmyui-listbox__option--active': index === activeIndex,
          'ohmyui-listbox__option--selected': chosen,
          'ohmyui-listbox__option--disabled': !!item.disabled,
        })}
        role="option"
        id={`${listboxId}-option-${index}`}
        data-index={index}
        aria-selected={chosen}
        aria-disabled={item.disabled || undefined}
      >
        <span className="ohmyui-listbox__text">
          <span className="ohmyui-listbox__label">
            {splitMatch(item.label, query, filter).map((part, position) => (
              <span
                key={position}
                className={part.match ? 'ohmyui-listbox__match' : undefined}
              >
                {part.text}
              </span>
            ))}
          </span>
          {item.description ? (
            <span className="ohmyui-listbox__description">
              {item.description}
            </span>
          ) : null}
        </span>
        {showCheck ? (
          <span className="ohmyui-listbox__check" aria-hidden="true">
            {chosen ? <Check /> : null}
          </span>
        ) : null}
      </div>
    );
  };

  return createElement(
    'ohmyui-listbox-panel',
    {
      onMouseDown: handleMouseDown,
      onClick: handleClick,
      onMouseMove: handleMouseMove,
    },
    <div ref={panel} className="ohmyui-listbox" popover="manual">
      <div ref={header} className="ohmyui-listbox__header">
        {children}
      </div>
      {open ? (
        <>
          <div
            ref={list}
            className="ohmyui-listbox__list"
            role="listbox"
            id={listboxId}
            aria-labelledby={labelledBy}
            aria-label={labelledBy ? undefined : ariaLabel}
            aria-multiselectable={multiple || undefined}
          >
            {groupItems(items).map((group, position) => {
              const groupId = `${listboxId}-group-${position}`;
              return (
                <div
                  key={group.label}
                  className="ohmyui-listbox__group"
                  role={group.label ? 'group' : undefined}
                  aria-labelledby={group.label ? groupId : undefined}
                >
                  <div
                    className="ohmyui-listbox__group-label"
                    id={groupId}
                    hidden={!group.label}
                  >
                    {group.label}
                  </div>
                  {group.items.map(({ item, index }) =>
                    renderOption(item, index),
                  )}
                </div>
              );
            })}
          </div>
          <div className="ohmyui-listbox__notes">{note}</div>
        </>
      ) : null}
    </div>,
  );
}
