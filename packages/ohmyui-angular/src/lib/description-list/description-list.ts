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
 * @file description-list.ts
 * @description DescriptionListComponent (`ohmyui-description-list`): pairs
 * of a term and its value in a native description list, side by side, one
 * under the other or in columns, with icons, templates for the values, a
 * title and a frame like a card, in eight colors and three sizes.
 */

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  DestroyRef,
  ElementRef,
  Injector,
  Input,
  OnChanges,
  QueryList,
  TemplateRef,
  ViewChild,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { DescriptionValueDirective } from './description-value';
import type { DescriptionValueContext } from './description-value';

/** Color of the icon tiles. */
export type DescriptionListVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the text and of the space between the pairs. */
export type DescriptionListSize = 'sm' | 'md' | 'lg';

/**
 * Place of the values: beside their term (`inline`), under it (`stacked`)
 * or under it in columns (`grid`).
 */
export type DescriptionListLayout = 'inline' | 'stacked' | 'grid';

/**
 * Look of the pairs: nothing between them (`plain`), a line between them
 * (`divided`), or a tinted background on every other pair, on every pair
 * in a grid (`striped`).
 */
export type DescriptionListAppearance = 'plain' | 'divided' | 'striped';

/** Value of a pair: a text, a number, several of them, or nothing. */
export type DescriptionValue =
  string | number | readonly (string | number)[] | null | undefined;

/** A pair of a term and its value. */
export interface DescriptionItem {
  /** Term, as "Email". */
  term: string;
  /**
   * Value; each element of an array is a value of its own. Without a value
   * the pair shows `emptyText`, or a dash read as "Not provided".
   */
  value?: DescriptionValue;
  /** Key of the template marked with `ohmyuiDescriptionValue`. */
  key?: string;
  /** Icon in a tile before the term. */
  icon?: LucideIconData | null;
  /** Columns taken by the pair in a grid. */
  span?: number;
}

/** Width of a column of a grid, in em, below which it loses a column. */
const COLUMN_MIN_EM = 12;

/**
 * Pairs of a term and its value: a native `dl` with each pair in a `div`,
 * so that screen readers read each term with its value. The values are
 * beside their term, under it, or under it in up to `columns` columns, and
 * a pair can take more than one; side by side below `stackBelow` pixels of
 * width they go one under the other, and a grid loses a column every time a
 * column would be narrower than 12em. A value can be a list of values, the
 * text of `value`, or a template marked with `ohmyuiDescriptionValue` and
 * the key of the pair; without a value the pair says so. `title` and
 * `subtitle` go above the list, with the actions projected with
 * `ohmyuiDescriptionListActions`, and `framed` draws a frame like a card.
 */
@Component({
  selector: 'ohmyui-description-list',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, LucideDynamicIcon],
  templateUrl: './description-list.html',
  styleUrl: './description-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class DescriptionListComponent implements OnChanges, AfterContentInit {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private templates = new Map<string, TemplateRef<DescriptionValueContext>>();

  /** Pairs, in order. */
  @Input() items: DescriptionItem[] = [];
  /** Place of the values. */
  @Input() layout: DescriptionListLayout = 'inline';
  /** Columns of a grid, from 1 to 6. */
  @Input() columns = 2;
  /** Look of the pairs. */
  @Input() appearance: DescriptionListAppearance = 'divided';
  /** Color of the icon tiles. */
  @Input() variant: DescriptionListVariant = 'primary';
  /** Size of the text and of the space between the pairs. */
  @Input() size: DescriptionListSize = 'md';
  /** Title above the list. */
  @Input() title = '';
  /** Text under the title. */
  @Input() subtitle = '';
  /** Level of the heading of the title, from 1 to 6. */
  @Input() headingLevel = 3;
  /** Whether the list is in a frame like a card. */
  @Input() framed = false;
  /** Text of a pair without a value, in place of a dash. */
  @Input() emptyText = '';
  /**
   * Width in pixels below which values beside their term go under it; 0
   * never.
   */
  @Input() stackBelow = 480;

  @ContentChildren(DescriptionValueDirective)
  private projectedValues?: QueryList<DescriptionValueDirective>;
  @ViewChild('root', { static: true })
  private rootRef!: ElementRef<HTMLElement>;

  /** Columns shown in a grid. */
  readonly shownColumns = signal(2);
  /** Whether values beside their term go under it, for lack of space. */
  readonly narrow = signal(false);

  constructor() {
    afterNextRender(
      () => {
        this.measure();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => this.measure());
        observer.observe(this.host.nativeElement);
        this.destroyRef.onDestroy(() => observer.disconnect());
      },
      { injector: this.injector },
    );
  }

  ngOnChanges(): void {
    this.shownColumns.set(this.maxColumns);
    afterNextRender(() => this.measure(), { injector: this.injector });
  }

  ngAfterContentInit(): void {
    this.collectTemplates();
    const subscription = this.projectedValues?.changes.subscribe(() => {
      this.collectTemplates();
      this.cdr.markForCheck();
    });
    this.destroyRef.onDestroy(() => subscription?.unsubscribe());
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['descriptionList'] {
    return this.i18n.messages().descriptionList;
  }

  /** CSS classes of the component. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-description-list--${this.layout}`]: true,
      [`ohmyui-description-list--${this.appearance}`]: true,
      [`ohmyui-description-list--${this.variant}`]: true,
      [`ohmyui-description-list--${this.size}`]: true,
      'ohmyui-description-list--framed': this.framed,
    };
  }

  /** Level of the heading, within 1 and 6. */
  get level(): number {
    return Math.min(Math.max(Math.round(this.headingLevel) || 3, 1), 6);
  }

  /** Columns of a grid, within 1 and 6. */
  get maxColumns(): number {
    return Math.min(Math.max(Math.round(this.columns) || 1, 1), 6);
  }

  /** Values of a pair, none when it has no value. */
  valuesOf(item: DescriptionItem): (string | number)[] {
    const value = item.value;
    const values = Array.isArray(value) ? value : [value];
    return values.filter(
      (v): v is string | number => v !== null && v !== undefined && v !== '',
    );
  }

  /** Template of the value of a pair, if any. */
  templateFor(
    item: DescriptionItem,
  ): TemplateRef<DescriptionValueContext> | null {
    return item.key ? (this.templates.get(item.key) ?? null) : null;
  }

  /** Context of the template of a value. */
  context(item: DescriptionItem, index: number): DescriptionValueContext {
    return { $implicit: item, value: item.value, index };
  }

  /** Columns taken by a pair in a grid. */
  spanOf(item: DescriptionItem): number {
    return Math.max(Math.round(item.span ?? 1) || 1, 1);
  }

  /** Whether a pair is in the first row, which has no line above it. */
  isFirstRow(index: number): boolean {
    if (this.layout !== 'grid') return index === 0;
    const columns = this.shownColumns();
    let used = 0;
    for (let i = 0; i <= index; i++) {
      const span = Math.min(this.spanOf(this.items[i]), columns);
      if (used + span > columns) return false;
      used += span;
    }
    return true;
  }

  /** Templates of the values, by key. */
  private collectTemplates(): void {
    this.templates = new Map(
      (this.projectedValues ?? []).map((value) => [value.key, value.template]),
    );
  }

  /**
   * Puts values beside their term under it when narrow, and fits the
   * columns of a grid to the width. The class and the columns are set now,
   * so that the other layout never shows for a frame.
   */
  private measure(): void {
    const root = this.rootRef.nativeElement;
    const list = root.querySelector('dl');
    const view = root.ownerDocument.defaultView;
    const width = list?.clientWidth ?? 0;
    if (!list || !view || width === 0) return;
    const narrow =
      this.layout === 'inline' &&
      this.stackBelow > 0 &&
      width < this.stackBelow;
    root.classList.toggle('ohmyui-description-list--narrow', narrow);
    let columns = this.maxColumns;
    if (this.layout === 'grid') {
      const style = view.getComputedStyle(list);
      const em = parseFloat(style.fontSize) || 16;
      const gap = parseFloat(style.columnGap) || 0;
      const fit = Math.floor((width + gap) / (COLUMN_MIN_EM * em + gap));
      columns = Math.min(Math.max(fit, 1), this.maxColumns);
    }
    root.style.setProperty('--ohmyui-description-list-columns', `${columns}`);
    this.narrow.set(narrow);
    this.shownColumns.set(columns);
  }
}
