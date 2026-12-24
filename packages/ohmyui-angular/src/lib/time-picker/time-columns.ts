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
  clockSeconds,
  clockText,
  findTimeOption,
  pickTimePart,
  timeColumns,
  timeOptionKey,
  type ClockHourCycle,
  type ClockTime,
  type TimeColumn,
  type TimeColumnKind,
  type TimeColumnOption,
  type TimeColumnsState,
} from '@ohmyopensource/ohmyui-core-js';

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

  private readonly state = signal<TimeColumnsState>(this.columnsState());
  private typeahead = '';
  private typeaheadTime = 0;

  ngOnChanges(): void {
    this.state.set(this.columnsState());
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
  readonly columns = computed<TimeColumn[]>(() =>
    timeColumns(this.state(), this.i18n.messages().timePicker),
  );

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
    let target = timeOptionKey(options, index, event.key);
    switch (event.key) {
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
    }
    if (target === undefined) {
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey) return;
      target = this.typeaheadMatch(options, event.key);
      if (target === null) return;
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
    const chosen = pickTimePart(this.state(), kind, part);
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

  /** Enabled option that the typed characters find, or null. */
  private typeaheadMatch(
    options: TimeColumnOption[],
    key: string,
  ): number | null {
    const now = Date.now();
    const typed = now - this.typeaheadTime > TYPEAHEAD_MS ? '' : this.typeahead;
    const match = findTimeOption(options, typed, key);
    this.typeahead = match.typed;
    this.typeaheadTime = now;
    return match.index;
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

  /** Time that the columns show, with the inputs. */
  private columnsState(): TimeColumnsState {
    return {
      value: clockSeconds(this.value),
      reference: this.reference,
      options: {
        minuteStep: this.minuteStep,
        secondStep: this.secondStep,
        seconds: this.seconds,
        min: this.min,
        max: this.max,
      },
      cycle: this.hourCycle,
    };
  }
}
