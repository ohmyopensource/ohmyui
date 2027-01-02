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
 * @file timeline.tsx
 * @description Timeline (`ohmyui-timeline`): events in order along a line,
 * each with a marker, a title, a date and a text, done, in progress or to
 * come, in a column, on both sides of the line or in a row, in eight colors
 * and three sizes. It renders the same HTML as TimelineComponent of the
 * Angular library.
 */

'use client';

import {
  createElement,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
  type Ref,
} from 'react';
import { eventDateText } from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Color of the markers and of the lines. */
export type OhmyuiTimelineVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the markers and of the text. */
export type OhmyuiTimelineSize = 'sm' | 'md' | 'lg';
/** Direction of the line: a column or a row. */
export type OhmyuiTimelineOrientation = 'vertical' | 'horizontal';
/**
 * Side of the events in a vertical timeline: all after the line (`start`), or
 * one on each side in turn, with the date on the other side (`alternate`).
 */
export type OhmyuiTimelineAlign = 'start' | 'alternate';
/** State of an event in a process: done, in progress or to come. */
export type OhmyuiTimelineStatus = 'done' | 'current' | 'upcoming';

/** An event of the timeline. */
export interface OhmyuiTimelineItem {
  /** Title of the event. */
  title: string;
  /** Text under the title. */
  description?: string;
  /**
   * Date of the event, as `YYYY-MM-DD` or an ISO 8601 date and time. It is
   * written in the language of the page and set as `datetime`.
   */
  date?: string;
  /** Text of the date, in place of the written `date`. */
  dateLabel?: string;
  /**
   * Icon in the marker, such as `<Truck />` from lucide-react, in place of a
   * dot.
   */
  icon?: ReactNode;
  /** State of the event, for a process. */
  status?: OhmyuiTimelineStatus;
  /** Color of this event, in place of the color of the timeline. */
  variant?: OhmyuiTimelineVariant;
}

/** Props of Timeline. */
export interface OhmyuiTimelineProps {
  /** Events, from the first. */
  items?: readonly OhmyuiTimelineItem[];
  /** Direction of the line. */
  orientation?: OhmyuiTimelineOrientation;
  /** Side of the events in a vertical timeline. */
  align?: OhmyuiTimelineAlign;
  /** Color of the markers and of the lines. */
  variant?: OhmyuiTimelineVariant;
  /** Size of the markers and of the text. */
  size?: OhmyuiTimelineSize;
  /** Content of an event, in place of its title, date and text. */
  renderItem?: (item: OhmyuiTimelineItem, index: number) => ReactNode;
  /**
   * Accessible name of the list, in place of the text of the current
   * language.
   */
  ariaLabel?: string;
  /** List of the events. */
  ref?: Ref<HTMLOListElement>;
}

/** Width below which an alternate timeline keeps one side, in em. */
const NARROW_EM = 30;

/**
 * Keeps one side of a narrow alternate timeline, and lets a horizontal one
 * that scrolls take the focus. The class and the attribute are set on the
 * element, so that the other layout never shows for a frame.
 */
function fitTimeline(
  list: HTMLElement | null,
  alternate: boolean,
  horizontal: boolean,
): void {
  if (!list) return;
  const em = parseFloat(getComputedStyle(list).fontSize) || 16;
  const narrow = alternate && list.clientWidth < NARROW_EM * em;
  list.classList.toggle('ohmyui-timeline--narrow', narrow);
  if (horizontal && list.scrollWidth > list.clientWidth + 1) {
    list.setAttribute('tabindex', '0');
  } else {
    list.removeAttribute('tabindex');
  }
}

/** Date of an event, if it has one. */
function EventDate({ item }: { item: OhmyuiTimelineItem }) {
  const { locale } = useOhmyuiI18n();
  if (!item.date && !item.dateLabel) return null;
  return (
    <time className="ohmyui-timeline__date" dateTime={item.date || undefined}>
      {item.dateLabel || eventDateText(item.date ?? '', locale)}
    </time>
  );
}

/**
 * Events in order along a line: an ordered list in which each event has a
 * marker (a dot or an icon), a title, a date in a `time` element and a text,
 * or the content of `renderItem`. Events with a `status` show a process: done
 * events fill their marker and the line after them, the event in progress is
 * the current one (`aria-current="step"`), and the state is read by screen
 * readers. A vertical timeline puts the events after the line or on both sides
 * in turn, and keeps one side when it is narrow; a horizontal one scrolls when
 * the events do not fit, and then takes the focus to scroll with the keyboard.
 */
export function OhmyuiTimeline({
  items = [],
  orientation = 'vertical',
  align = 'start',
  variant = 'primary',
  size = 'md',
  renderItem,
  ariaLabel = '',
  ref,
}: OhmyuiTimelineProps) {
  const texts = useOhmyuiI18n().messages.timeline;
  const list = useRef<HTMLOListElement>(null);
  const listRef = useMemo(() => mergeRefs(list, ref), [ref]);
  const horizontal = orientation === 'horizontal';
  const alternate = !horizontal && align === 'alternate';

  // Every render can change the size of the events.
  useLayoutEffect(() => fitTimeline(list.current, alternate, horizontal));
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() =>
      fitTimeline(element, alternate, horizontal),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [alternate, horizontal]);

  /** Title, date and text of an event. */
  function renderContent(item: OhmyuiTimelineItem): ReactNode {
    return (
      <>
        <p className="ohmyui-timeline__title">{item.title}</p>
        {alternate ? null : <EventDate item={item} />}
        {item.description ? (
          <p className="ohmyui-timeline__description">{item.description}</p>
        ) : null}
      </>
    );
  }

  const classes = classNames({
    'ohmyui-timeline': true,
    [`ohmyui-timeline--${variant}`]: true,
    [`ohmyui-timeline--${size}`]: true,
    [`ohmyui-timeline--${orientation}`]: true,
    'ohmyui-timeline--alternate': alternate,
  });
  return createElement(
    'ohmyui-timeline',
    null,
    <ol ref={listRef} className={classes} aria-label={ariaLabel || texts.label}>
      {items.map((item, index) => (
        <li
          key={index}
          className={classNames({
            'ohmyui-timeline__item': true,
            [`ohmyui-timeline__item--${item.status}`]: !!item.status,
            [`ohmyui-timeline__item--${item.variant}`]: !!item.variant,
          })}
          aria-current={item.status === 'current' ? 'step' : undefined}
        >
          {alternate ? (
            <div className="ohmyui-timeline__opposite">
              <EventDate item={item} />
            </div>
          ) : null}
          <div className="ohmyui-timeline__rail" aria-hidden="true">
            <span
              className={classNames({
                'ohmyui-timeline__marker': true,
                'ohmyui-timeline__marker--icon': !!item.icon,
              })}
            >
              {item.icon || <span className="ohmyui-timeline__dot" />}
            </span>
            <span className="ohmyui-timeline__line" />
          </div>
          <div className="ohmyui-timeline__body">
            {renderItem ? renderItem(item, index) : renderContent(item)}
            <span className="ohmyui-timeline__status">
              {item.status ? texts[item.status] : ''}
            </span>
          </div>
        </li>
      ))}
    </ol>,
  );
}
