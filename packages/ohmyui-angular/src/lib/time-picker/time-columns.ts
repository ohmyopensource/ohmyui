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
 * @file time-columns.ts
 * @description TimeColumnsComponent (`ohmyui-time-columns`): the columns of
 * the hours, the minutes, the seconds and the halves of the day in the
 * dialogs of TimePickerComponent and DateTimePickerComponent, each a
 * listbox whose chosen option scrolls to the top. It is not part of the
 * public API.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  computed,
  inject,
  signal,
} from '@angular/core';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  DAY_SECONDS,
  clockSeconds,
  clockText,
  isAllowed,
  lastAllowed,
  firstAllowed,
  spanAllowed,
  type ClockHourCycle,
  type ClockOptions,
  type ClockTime,
} from '@ohmyopensource/ohmyui-core-js';

/** Kind of a column. */
export type TimeColumnKind = 'hours' | 'minutes' | 'seconds' | 'period';

/** Color of the chosen options and of the focus. */
export type TimeColumnsVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Size of the columns. */
export type TimeColumnsSize = 'sm' | 'md' | 'lg';

/** An option of a column. */
export interface TimeColumnOption {
  /** Number of the option: the hour, the minute, the second or the half. */
  value: number;
  /** Text of the option. */
  text: string;
  /** Whether the option is part of the chosen time. */
  selected: boolean;
  /** Whether no time with the option can be chosen. */
  disabled: boolean;
}

/** A column of options. */
export interface TimeColumn {
  kind: TimeColumnKind;
  /** Name of the column for screen readers. */
  label: string;
  options: TimeColumnOption[];
  /** Number of the option in the Tab sequence. */
  tabStop: number;
}

/** Options that Page Up and Page Down move by. */
const PAGE = 5;

/** Time in milliseconds after which typed characters start a new search. */
const TYPEAHEAD_MS = 1000;

/**
 * Columns of the parts of a time, each a listbox with one option in the Tab
 * sequence. The arrows choose the next or the previous option, Home and End
 * the first and the last, Page Up and Page Down move by five; Left and
 * Right move to the other columns, and typed digits find an option. Every
 * choice emits the new time at once, moved to the nearest time that can be
 * chosen with the same part; Enter emits `done`. The parts not chosen yet
 * come from `reference`.
 */
@Component({
  selector: 'ohmyui-time-columns',
  standalone: true,
  imports: [],
  templateUrl: './time-columns.html',
  styleUrl: './time-columns.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeColumnsComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);

  /** Chosen time, or null. */
  @Input() value: ClockTime | null = null;
  /** Seconds of the day that give the parts not chosen yet. */
  @Input() reference = 0;
  /** Earliest time, in seconds of the day, or null. */
  @Input() min: number | null = null;
  /** Latest time, in seconds of the day, or null. */
  @Input() max: number | null = null;
  /** Minutes between two options of the minutes. */
  @Input() minuteStep = 1;
  /** Seconds between two options of the seconds. */
  @Input() secondStep = 1;
  /** Whether a column chooses the seconds. */
  @Input() seconds = false;
  /** Hour cycle of the hours. */
  @Input() hourCycle: ClockHourCycle = 24;
  /** Color of the chosen options and of the focus. */
  @Input() variant: TimeColumnsVariant = 'primary';
  /** Size of the columns. */
  @Input() size: TimeColumnsSize = 'md';
  /** Whether no option can be chosen. */
  @Input() disabled = false;
  /**
   * Whether the columns take the height of their host, which is then a
   * flex container, instead of seven options.
   */
  @Input() fill = false;
  /** Id that the ids of the options start with. */
  @Input() idPrefix = 'ohmyui-time-columns';

  /** Emits the new time when the user chooses an option. */
  @Output() valueChange = new EventEmitter<ClockTime>();
  /** Emits when the user presses Enter on an option. */
  @Output() done = new EventEmitter<void>();

  private readonly state = signal({
    value: null as number | null,
    reference: 0,
    options: this.options(),
    cycle: 24 as ClockHourCycle,
  });
  private typeahead = '';
  private typeaheadTime = 0;

  ngOnChanges(): void {
    this.state.set({
      value: clockSeconds(this.value),
      reference: this.reference,
      options: this.options(),
      cycle: this.hourCycle,
    });
  }

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['timePicker'] {
    return this.i18n.messages().timePicker;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-time-columns--${this.variant}`]: true,
      [`ohmyui-time-columns--${this.size}`]: true,
      'ohmyui-time-columns--fill': this.fill,
    };
  }

  /** Columns with their options. */
  readonly columns = computed<TimeColumn[]>(() => {
    const { value, reference, options, cycle } = this.state();
    const texts = this.i18n.messages().timePicker;
    const base = value ?? reference;
    const hour = Math.floor(base / 3600);
    const minute = Math.floor((base % 3600) / 60);
    const second = base % 60;
    const half = hour < 12 ? 0 : 1;
    const columns: TimeColumn[] = [];

    const hours: TimeColumnOption[] = [];
    const hourList =
      cycle === 12
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => h + half * 12)
        : Array.from({ length: 24 }, (_, h) => h);
    for (const h of hourList) {
      hours.push({
        value: h,
        text: cycle === 12 ? String(h % 12 || 12) : pad(h),
        selected: value !== null && h === hour,
        disabled: !spanAllowed(h * 3600, h * 3600 + 3599, options),
      });
    }
    columns.push(column('hours', texts.hours, hours, hour));

    const minutes: TimeColumnOption[] = [];
    for (let m = 0; m < 60; m += step(this.minuteStep)) {
      const start = hour * 3600 + m * 60;
      minutes.push({
        value: m,
        text: pad(m),
        selected: value !== null && m === minute,
        disabled: !spanAllowed(start, start + 59, options),
      });
    }
    columns.push(column('minutes', texts.minutes, minutes, minute));

    if (this.seconds) {
      const list: TimeColumnOption[] = [];
      for (let s = 0; s < 60; s += step(this.secondStep)) {
        list.push({
          value: s,
          text: pad(s),
          selected: value !== null && s === second,
          disabled: !isAllowed(hour * 3600 + minute * 60 + s, options),
        });
      }
      columns.push(column('seconds', texts.seconds, list, second));
    }

    if (cycle === 12) {
      const halves = [texts.am, texts.pm].map((text, index) => ({
        value: index,
        text,
        selected: value !== null && index === half,
        disabled: !spanAllowed(index * 43200, index * 43200 + 43199, options),
      }));
      columns.push(column('period', texts.period, halves, half));
    }
    return columns;
  });

  /** Id of an option. */
  optionId(kind: TimeColumnKind, value: number): string {
    return `${this.idPrefix}-${kind}-${value}`;
  }

  /** Moves the focus to the option in the Tab sequence of the first column. */
  focus(): void {
    const column = this.columns()[0];
    this.focusOption(column.kind, column.tabStop);
  }

  /** Scrolls every column so that its option in the Tab sequence is on top. */
  scrollToValue(): void {
    for (const column of this.columns()) {
      this.scrollTo(column.kind, column.tabStop, false);
    }
  }

  /** Chooses an option clicked by the user. */
  onClick(column: TimeColumn, option: TimeColumnOption): void {
    if (option.disabled || this.disabled) return;
    this.choose(column.kind, option.value);
  }

  /** Keys of an option. */
  onKeydown(event: KeyboardEvent, column: TimeColumn, index: number): void {
    const options = column.options;
    let target: number | null;
    switch (event.key) {
      case 'ArrowDown':
        target = this.enabledFrom(options, index + 1, 1);
        break;
      case 'ArrowUp':
        target = this.enabledFrom(options, index - 1, -1);
        break;
      case 'PageDown':
        target =
          this.enabledFrom(options, index + PAGE, -1, index) ??
          this.enabledFrom(options, index + 1, 1);
        break;
      case 'PageUp':
        target =
          this.enabledFrom(options, index - PAGE, 1, index) ??
          this.enabledFrom(options, index - 1, -1);
        break;
      case 'Home':
        target = this.enabledFrom(options, 0, 1);
        break;
      case 'End':
        target = this.enabledFrom(options, options.length - 1, -1);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        event.preventDefault();
        const columns = this.columns();
        const at = columns.findIndex((c) => c.kind === column.kind);
        const next = columns[at + (event.key === 'ArrowRight' ? 1 : -1)];
        if (next) this.focusOption(next.kind, next.tabStop);
        return;
      }
      case 'Enter':
        event.preventDefault();
        if (!options[index].selected) this.onClick(column, options[index]);
        this.done.emit();
        return;
      case ' ':
        event.preventDefault();
        this.onClick(column, options[index]);
        return;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
          target = this.typeaheadMatch(options, event.key);
          if (target === null) return;
        } else {
          return;
        }
    }
    event.preventDefault();
    if (target === null || target === index || this.disabled) return;
    this.choose(column.kind, options[target].value);
  }

  /**
   * Chooses a part of the time: the nearest time that can be chosen with the
   * same part, then emits it and moves the focus to its option.
   */
  private choose(kind: TimeColumnKind, part: number): void {
    const { value, reference, options } = this.state();
    const base = value ?? reference;
    const hour = Math.floor(base / 3600);
    const minute = Math.floor((base % 3600) / 60);
    const second = base % 60;
    let time: number;
    let from: number;
    let to: number;
    switch (kind) {
      case 'hours':
        time = part * 3600 + minute * 60 + second;
        from = part * 3600;
        to = from + 3599;
        break;
      case 'minutes':
        time = hour * 3600 + part * 60 + second;
        from = hour * 3600 + part * 60;
        to = from + 59;
        break;
      case 'seconds':
        time = from = to = hour * 3600 + minute * 60 + part;
        break;
      default:
        time = (base % 43200) + part * 43200;
        from = part * 43200;
        to = from + 43199;
    }
    const chosen = nearestWithin(time, from, to, options);
    if (chosen === null) return;
    this.state.update((state) => ({ ...state, value: chosen }));
    this.valueChange.emit(clockText(chosen, this.seconds));
    this.cdr.detectChanges();
    const column = this.columns().find((c) => c.kind === kind);
    if (!column) return;
    for (const other of this.columns()) {
      this.scrollTo(other.kind, other.tabStop, other.kind === kind);
    }
    this.focusOption(kind, column.tabStop);
  }

  /** First enabled option from an index in a direction, or null. */
  private enabledFrom(
    options: TimeColumnOption[],
    from: number,
    direction: 1 | -1,
    stop?: number,
  ): number | null {
    let index = Math.min(Math.max(from, 0), options.length - 1);
    while (index >= 0 && index < options.length && index !== stop) {
      if (!options[index].disabled) return index;
      index += direction;
    }
    return null;
  }

  /** Enabled option whose text starts with the typed characters. */
  private typeaheadMatch(
    options: TimeColumnOption[],
    key: string,
  ): number | null {
    const now = Date.now();
    this.typeahead =
      now - this.typeaheadTime > TYPEAHEAD_MS
        ? key.toLowerCase()
        : this.typeahead + key.toLowerCase();
    this.typeaheadTime = now;
    const find = (text: string) =>
      options.findIndex(
        (option) =>
          !option.disabled &&
          (option.text.toLowerCase().startsWith(text) ||
            String(Number(option.text)).startsWith(text)),
      );
    let index = find(this.typeahead);
    if (index === -1) {
      this.typeahead = key.toLowerCase();
      index = find(this.typeahead);
    }
    return index === -1 ? null : index;
  }

  /** Element of an option. */
  private optionElement(
    kind: TimeColumnKind,
    value: number,
  ): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>(
      `[id="${this.optionId(kind, value)}"]`,
    );
  }

  /** Moves the focus to an option without scrolling the page. */
  private focusOption(kind: TimeColumnKind, value: number): void {
    this.optionElement(kind, value)?.focus({ preventScroll: true });
  }

  /**
   * Scrolls a column so that an option is on its top. The two halves of the
   * day always fit, so their column does not scroll.
   */
  private scrollTo(kind: TimeColumnKind, value: number, smooth: boolean): void {
    if (kind === 'period') return;
    const option = this.optionElement(kind, value);
    const list = option?.parentElement;
    if (!option || !list) return;
    const first = list.firstElementChild as HTMLElement | null;
    // Keep the room above the first option above the chosen one too.
    const top = option.offsetTop - (first?.offsetTop ?? 0);
    const reduce = this.document.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (list.scrollTo) {
      list.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    } else {
      list.scrollTop = top;
    }
  }

  /** Steps and limits of the times. */
  private options(): ClockOptions {
    return {
      minuteStep: step(this.minuteStep),
      secondStep: step(this.secondStep),
      seconds: this.seconds,
      min: this.min,
      max: this.max,
    };
  }
}

/** A column whose option in the Tab sequence is the given or an enabled one. */
function column(
  kind: TimeColumnKind,
  label: string,
  options: TimeColumnOption[],
  current: number,
): TimeColumn {
  const own = options.find((o) => o.value === current && !o.disabled);
  const selected = options.find((o) => o.selected);
  const enabled = options.find((o) => !o.disabled);
  const stop = selected ?? own ?? enabled ?? options[0];
  return { kind, label, options, tabStop: stop.value };
}

/**
 * Time that can be chosen nearest to some seconds within a span, or null.
 *
 * @param time Seconds of the day.
 * @param from First second of the span.
 * @param to Last second of the span.
 * @param options Steps and limits of the times.
 */
export function nearestWithin(
  time: number,
  from: number,
  to: number,
  options: ClockOptions,
): number | null {
  const clamped = Math.min(Math.max(time, from), Math.min(to, DAY_SECONDS - 1));
  let after = firstAllowed(clamped, options);
  if (after !== null && after > to) after = null;
  let before = lastAllowed(clamped, options);
  if (before !== null && before < from) before = null;
  if (after === null) return before;
  if (before === null) return after;
  return clamped - before < after - clamped ? before : after;
}

/** A number with two digits. */
function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** A step of at least 1 and at most 60. */
function step(value: number): number {
  return Math.min(Math.max(Math.floor(value) || 1, 1), 60);
}
