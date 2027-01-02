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
 * @file relative-time.spec.tsx
 * @description Unit tests of RelativeTime: the time passed and left, the date
 * after the threshold, the attributes of the `time` element, the lengths and
 * the languages, the updates as time passes, the shared timer, the server and
 * the ref. The time is simulated.
 */

import { Profiler, createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiRelativeTime,
  type OhmyuiRelativeTimeProps,
} from './relative-time.js';

const NOW = Date.parse('2026-12-05T12:00:00Z');
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const DAY = 24 * 60 * MINUTE;
/** Time between two ticks of the clock. */
const TICK = 15 * SECOND;

/** Renders a time and returns functions that read and change it. */
function renderTime(
  props: OhmyuiRelativeTimeProps,
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiRelativeTimeProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiRelativeTime {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const time = () => container.querySelector('time') as HTMLTimeElement;
  return {
    time,
    text: () => time().textContent,
    update: (next: OhmyuiRelativeTimeProps) => rerender(ui(next)),
  };
}

/** Lets the simulated time pass. */
function pass(milliseconds: number): void {
  act(() => vi.advanceTimersByTime(milliseconds));
}

describe('RelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should write the time passed or left', () => {
    const { text, update } = renderTime({ datetime: NOW - 20 * SECOND });
    expect(text()).toBe('now');
    update({ datetime: NOW - 5 * MINUTE });
    expect(text()).toBe('5 minutes ago');
    update({ datetime: NOW - 5 * MINUTE, format: 'short' });
    expect(text()).toBe('5 min. ago');
    update({ datetime: NOW + 2 * DAY });
    expect(text()).toBe('in 2 days');
  });

  it('should write the date after the threshold', () => {
    const { text, update } = renderTime({ datetime: NOW - 40 * DAY });
    expect(text()).toBe('Oct 26');
    update({ datetime: NOW - 3 * DAY, threshold: 2 });
    expect(text()).toBe('Dec 2');
    update({ datetime: NOW - 40 * DAY, threshold: null });
    expect(text()).toBe('1 month ago');
  });

  it('should set the instant and the full date on the time element', () => {
    const { time, update } = renderTime({ datetime: '2026-12-05T11:55:00Z' });
    expect(time().getAttribute('datetime')).toBe('2026-12-05T11:55:00.000Z');
    expect(time().title).toMatch(/^December 5, 2026 at /);
    update({ datetime: 'yesterday' });
    expect(time().outerHTML).toBe('<time class="ohmyui-relative-time"></time>');
  });

  it('should write in the language of the page', () => {
    const { text } = renderTime({ datetime: NOW - 5 * MINUTE }, 'it');
    expect(text()).toBe('5 minuti fa');
  });

  it('should update the text as time passes', () => {
    const { text } = renderTime({ datetime: NOW - 30 * SECOND });
    expect(text()).toBe('now');
    pass(TICK);
    expect(text()).toBe('1 minute ago');
    pass(4 * TICK);
    expect(text()).toBe('2 minutes ago');
  });

  it('should keep the text when it is not live', () => {
    const datetime = NOW - 30 * SECOND;
    const { text, update } = renderTime({ datetime, live: false });
    pass(10 * TICK);
    update({ datetime, live: false });
    expect(text()).toBe('now');
    update({ datetime, live: true });
    expect(text()).toBe('3 minutes ago');
    update({ datetime, live: false });
    pass(10 * TICK);
    expect(text()).toBe('3 minutes ago');
  });

  it('should share one timer and render only when the text changes', () => {
    const start = vi.spyOn(globalThis, 'setInterval');
    const stop = vi.spyOn(globalThis, 'clearInterval');
    const onRender = vi.fn();
    const { unmount } = render(
      <Profiler id="times" onRender={onRender}>
        <OhmyuiRelativeTime datetime={NOW - 5 * MINUTE} />
        <OhmyuiRelativeTime datetime={NOW - 8 * MINUTE} />
      </Profiler>,
    );
    expect(start).toHaveBeenCalledOnce();
    onRender.mockClear();
    pass(TICK);
    expect(onRender).not.toHaveBeenCalled();
    pass(3 * TICK);
    expect(onRender).toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();
    unmount();
    expect(stop).toHaveBeenCalledOnce();
  });

  it('should write only the instant on a server', () => {
    const ui = <OhmyuiRelativeTime datetime={NOW - 5 * MINUTE} />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    expect(container.querySelector('time')?.outerHTML).toBe(
      '<time class="ohmyui-relative-time" datetime="2026-12-05T11:55:00.000Z"></time>',
    );
    render(ui, { container, hydrate: true });
    expect(container.textContent).toBe('5 minutes ago');
  });

  it('should give the time element to ref', () => {
    const ref = createRef<HTMLTimeElement>();
    const { time } = renderTime({ datetime: NOW, ref });
    expect(ref.current).toBe(time());
  });
});
