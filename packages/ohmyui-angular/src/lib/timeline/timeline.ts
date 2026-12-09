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
 * @file timeline.ts
 * @description TimelineComponent (`ohmyui-timeline`): events in order along
 * a line, each with a marker, a title, a date and a text, done, in progress
 * or to come, in a column, on both sides of the line or in a row, in eight
 * colors and three sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  Input,
  OnChanges,
  TemplateRef,
  afterNextRender,
  inject,
} from '@angular/core';
import { DOCUMENT, NgClass, NgTemplateOutlet } from '@angular/common';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Color of the markers and of the lines. */
export type TimelineVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the markers and of the text. */
export type TimelineSize = 'sm' | 'md' | 'lg';

/** Direction of the line: a column or a row. */
export type TimelineOrientation = 'vertical' | 'horizontal';

/**
 * Side of the events in a vertical timeline: all after the line (`start`),
 * or one on each side in turn, with the date on the other side
 * (`alternate`).
 */
export type TimelineAlign = 'start' | 'alternate';

/** State of an event in a process: done, in progress or to come. */
export type TimelineStatus = 'done' | 'current' | 'upcoming';

/** An event of the timeline. */
export interface TimelineItem {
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
  /** Icon in the marker, in place of a dot. */
  icon?: LucideIconData | null;
  /** State of the event, for a process. */
  status?: TimelineStatus;
  /** Color of this event, in place of the color of the timeline. */
  variant?: TimelineVariant;
}

/** Context of the template of an event. */
export interface TimelineItemContext {
  /** The event. */
  $implicit: TimelineItem;
  /** Index of the event. */
  index: number;
}

/** A date, `YYYY-MM-DD`, with an optional time and offset. */
const ISO_DATE =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

/** Width below which an alternate timeline keeps one side, in em. */
const NARROW_EM = 30;

/** Formatters of dates, by language and kind. */
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(locale: string, withTime: boolean): Intl.DateTimeFormat {
  const key = `${locale}|${withTime}`;
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(
      locale,
      withTime
        ? { dateStyle: 'medium', timeStyle: 'short' }
        : { dateStyle: 'medium', timeZone: 'UTC' },
    );
    formatters.set(key, format);
  }
  return format;
}

/**
 * Events in order along a line: an ordered list in which each event has a
 * marker (a dot or an icon), a title, a date in a `time` element and a text,
 * or the content of `itemTemplate`. Events with a `status` show a process:
 * done events fill their marker and the line after them, the event in
 * progress is the current one (`aria-current="step"`), and the state is read
 * by screen readers. A vertical timeline puts the events after the line or
 * on both sides in turn, and keeps one side when it is narrow; a horizontal
 * one scrolls when the events do not fit, and then takes the focus to
 * scroll with the keyboard.
 */
@Component({
  selector: 'ohmyui-timeline',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, LucideDynamicIcon],
  templateUrl: './timeline.html',
  styleUrl: './timeline.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Events, from the first. */
  @Input() items: TimelineItem[] = [];
  /** Direction of the line. */
  @Input() orientation: TimelineOrientation = 'vertical';
  /** Side of the events in a vertical timeline. */
  @Input() align: TimelineAlign = 'start';
  /** Color of the markers and of the lines. */
  @Input() variant: TimelineVariant = 'primary';
  /** Size of the markers and of the text. */
  @Input() size: TimelineSize = 'md';
  /** Content of each event, in place of its title, date and text. */
  @Input() itemTemplate: TemplateRef<TimelineItemContext> | null = null;
  /**
   * Accessible name of the list, in place of the text of the current
   * language.
   */
  @Input() ariaLabel = '';

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view || typeof view.ResizeObserver === 'undefined') return;
      const observer = new view.ResizeObserver(() => this.measure());
      observer.observe(this.host.nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Texts in the current language. */
  get messages(): OhmyuiMessages['timeline'] {
    return this.i18n.messages().timeline;
  }

  /** Whether the events are on both sides of the line. */
  get alternate(): boolean {
    return this.orientation === 'vertical' && this.align === 'alternate';
  }

  /** Accessible name of the list. */
  get listLabel(): string {
    return this.ariaLabel || this.messages.label;
  }

  /** CSS classes of the list. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-timeline--${this.variant}`]: true,
      [`ohmyui-timeline--${this.size}`]: true,
      [`ohmyui-timeline--${this.orientation}`]: true,
      'ohmyui-timeline--alternate': this.alternate,
    };
  }

  ngOnChanges(): void {
    afterNextRender(() => this.measure(), { injector: this.injector });
  }

  /** CSS classes of an event. */
  itemClasses(item: TimelineItem): Record<string, boolean> {
    return {
      [`ohmyui-timeline__item--${item.status}`]: !!item.status,
      [`ohmyui-timeline__item--${item.variant}`]: !!item.variant,
    };
  }

  /** State of an event read by screen readers. */
  statusText(item: TimelineItem): string {
    return item.status ? this.messages[item.status] : '';
  }

  /** Written date of an event, in the language of the page. */
  dateText(item: TimelineItem): string {
    if (item.dateLabel) return item.dateLabel;
    const date = item.date ?? '';
    if (!ISO_DATE.test(date)) return date;
    const dateOnly = date.length === 10;
    const time = Date.parse(dateOnly ? `${date}T00:00:00Z` : date);
    if (Number.isNaN(time)) return date;
    return formatter(this.i18n.locale(), !dateOnly).format(time);
  }

  /**
   * Keeps one side of a narrow alternate timeline, and lets a horizontal one
   * that scrolls take the focus.
   */
  private measure(): void {
    const list =
      this.host.nativeElement.querySelector<HTMLElement>('.ohmyui-timeline');
    const view = this.document.defaultView;
    if (!list || !view) return;
    const em = parseFloat(view.getComputedStyle(list).fontSize) || 16;
    const narrow = this.alternate && list.clientWidth < NARROW_EM * em;
    list.classList.toggle('ohmyui-timeline--narrow', narrow);
    const scrolls =
      this.orientation === 'horizontal' &&
      list.scrollWidth > list.clientWidth + 1;
    if (scrolls) list.setAttribute('tabindex', '0');
    else list.removeAttribute('tabindex');
  }
}
