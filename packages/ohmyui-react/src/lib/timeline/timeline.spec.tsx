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
 * @file timeline.spec.tsx
 * @description Unit tests of Timeline: the ordered list, the markers, the
 * dates in the language, the states, both sides of the line, a row that
 * scrolls, custom events, the classes, the texts and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiTimeline,
  type OhmyuiTimelineItem,
  type OhmyuiTimelineProps,
} from './timeline.js';

const items: OhmyuiTimelineItem[] = [
  { title: 'Ordered', date: '2026-12-01', status: 'done' },
  {
    title: 'Shipped',
    description: 'The parcel left the warehouse.',
    date: '2026-12-02T09:30:00',
    icon: <svg className="truck" />,
    status: 'current',
  },
  { title: 'Delivered', dateLabel: 'Tomorrow', status: 'upcoming' },
];

/** Renders a timeline and returns functions that read its parts. */
function renderTimeline(
  props: OhmyuiTimelineProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiTimelineProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiTimeline items={items} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  return {
    list: container.querySelector('ol') as HTMLOListElement,
    queryAll,
    texts: (selector: string) =>
      queryAll(selector).map((element) => element.textContent),
    update: (next: OhmyuiTimelineProps) => rerender(ui(next)),
  };
}

/** Sets the size of the list and of its content, which jsdom does not lay out. */
function mockWidths(clientWidth: number, scrollWidth: number): void {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(
    clientWidth,
  );
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(
    scrollWidth,
  );
}

describe('Timeline', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should list the events in an ordered list', () => {
    const { list, queryAll, texts } = renderTimeline();
    expect(list.getAttribute('aria-label')).toBe('Timeline');
    expect(texts('.ohmyui-timeline__title')).toEqual([
      'Ordered',
      'Shipped',
      'Delivered',
    ]);
    expect(texts('.ohmyui-timeline__description')).toEqual([
      'The parcel left the warehouse.',
    ]);
    for (const rail of queryAll('.ohmyui-timeline__rail')) {
      expect(rail.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should draw a dot or the icon of each event', () => {
    const { queryAll } = renderTimeline();
    const markers = queryAll('.ohmyui-timeline__marker');
    expect(markers[0].querySelector('.ohmyui-timeline__dot')).not.toBeNull();
    expect(markers[1].className).toBe(
      'ohmyui-timeline__marker ohmyui-timeline__marker--icon',
    );
    expect(markers[1].querySelector('.truck')).not.toBeNull();
    expect(markers[1].querySelector('.ohmyui-timeline__dot')).toBeNull();
  });

  it('should write the dates in the language', () => {
    const { queryAll, texts } = renderTimeline();
    expect(
      queryAll('time').map((time) => time.getAttribute('datetime')),
    ).toEqual(['2026-12-01', '2026-12-02T09:30:00', null]);
    expect(texts('time')[0]).toBe('Dec 1, 2026');
    expect(texts('time')[2]).toBe('Tomorrow');
    cleanup();
    expect(renderTimeline({}, 'it').texts('time')[0]).toBe('1 dic 2026');
  });

  it('should mark the state of each event', () => {
    const { queryAll, texts } = renderTimeline();
    const events = queryAll('.ohmyui-timeline__item');
    expect(events[0].classList.contains('ohmyui-timeline__item--done')).toBe(
      true,
    );
    expect(events.map((event) => event.getAttribute('aria-current'))).toEqual([
      null,
      'step',
      null,
    ]);
    expect(texts('.ohmyui-timeline__status')).toEqual([
      'Completed',
      'In progress',
      'Upcoming',
    ]);
  });

  it('should color one event on its own', () => {
    const { queryAll, texts } = renderTimeline({
      items: [{ title: 'Failed', variant: 'error' }],
    });
    expect(queryAll('li')[0].className).toBe(
      'ohmyui-timeline__item ohmyui-timeline__item--error',
    );
    expect(texts('.ohmyui-timeline__status')).toEqual(['']);
  });

  it('should put the dates on the other side when alternate', () => {
    const { list, queryAll, update } = renderTimeline({ align: 'alternate' });
    expect(list.classList.contains('ohmyui-timeline--alternate')).toBe(true);
    expect(queryAll('.ohmyui-timeline__opposite time').length).toBe(3);
    expect(queryAll('.ohmyui-timeline__body time').length).toBe(0);
    update({ align: 'alternate', orientation: 'horizontal' });
    expect(list.classList.contains('ohmyui-timeline--alternate')).toBe(false);
    expect(queryAll('.ohmyui-timeline__opposite').length).toBe(0);
  });

  it('should keep one side of a narrow alternate timeline', () => {
    mockWidths(400, 400);
    const narrow = 'ohmyui-timeline--narrow';
    const { list, update } = renderTimeline({ align: 'alternate' });
    expect(list.classList.contains(narrow)).toBe(true);
    update({ align: 'start' });
    expect(list.classList.contains(narrow)).toBe(false);
    mockWidths(600, 600);
    update({ align: 'alternate' });
    expect(list.classList.contains(narrow)).toBe(false);
  });

  it('should let a row that scrolls take the focus', () => {
    mockWidths(400, 900);
    const { list, update } = renderTimeline({ orientation: 'horizontal' });
    expect(list.getAttribute('tabindex')).toBe('0');
    update({ orientation: 'vertical' });
    expect(list.hasAttribute('tabindex')).toBe(false);
  });

  it('should render custom events and keep their state', () => {
    const { texts } = renderTimeline({
      renderItem: (item, index) => (
        <b className="custom">{`${index + 1}. ${item.title}`}</b>
      ),
    });
    expect(texts('.custom')).toEqual([
      '1. Ordered',
      '2. Shipped',
      '3. Delivered',
    ]);
    expect(texts('.ohmyui-timeline__title')).toEqual([]);
    expect(texts('.ohmyui-timeline__status')[0]).toBe('Completed');
  });

  it('should set the classes of the color, the size and the direction', () => {
    const { list } = renderTimeline({
      variant: 'success',
      size: 'lg',
      orientation: 'horizontal',
    });
    expect(list.className).toBe(
      'ohmyui-timeline ohmyui-timeline--success ohmyui-timeline--lg ohmyui-timeline--horizontal',
    );
  });

  it('should use the texts of the language and its own name', () => {
    const { list, texts, update } = renderTimeline({}, 'it');
    expect(list.getAttribute('aria-label')).toBe('Cronologia');
    expect(texts('.ohmyui-timeline__status')[1]).toBe('In corso');
    update({ ariaLabel: 'Order history' });
    expect(list.getAttribute('aria-label')).toBe('Order history');
  });

  it('should give its list through the ref', () => {
    const ref = createRef<HTMLOListElement>();
    const { list } = renderTimeline({ ref });
    expect(ref.current).toBe(list);
  });
});
