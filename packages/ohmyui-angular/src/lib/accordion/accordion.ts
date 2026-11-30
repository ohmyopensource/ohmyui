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
 * @file accordion.ts
 * @description AccordionComponent (`ohmyui-accordion`): a list of collapsible
 * items, each with a header button and a panel of text or of a template, in
 * eight accent colors, three sizes and three radii, with one or several items
 * open at a time.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ElementRef,
  OnChanges,
  QueryList,
  SimpleChanges,
  TemplateRef,
  ViewChildren,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideChevronDown,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { BadgeComponent } from '../badge/badge';
import type { BadgeVariant } from '../badge/badge';

/** Accent color of an open item: border, shadow, title and chevron. */
export type AccordionVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the headers and panels. */
export type AccordionSize = 'sm' | 'md' | 'lg';
/** Corner radius of each item. */
export type AccordionRadius = 'sm' | 'md' | 'lg';

/** Item of an accordion: a header title and the content of its panel. */
export interface AccordionItem {
  /** Text of the header. */
  title: string;
  /** Text of the panel, unless `contentTemplate` is set. */
  content: string;
  /** Whether the item cannot be opened or closed. */
  disabled?: boolean;
  /** Text of a badge next to the title. */
  badge?: string;
  /** Variant of the badge. */
  badgeVariant?: BadgeVariant;
}

/** Context of the template of a panel. */
export interface AccordionContentContext {
  /** Item of the panel. */
  $implicit: AccordionItem;
  /** Position of the item. */
  index: number;
}

/** Item opened or closed by the user. */
export interface AccordionToggle {
  /** Position of the item. */
  index: number;
  /** Whether the item is now open. */
  open: boolean;
}

let nextAccordionId = 0;

/**
 * List of collapsible items. Each header is a button inside a heading; its
 * panel is a region labeled by the header. The arrow keys, Home and End move
 * the focus between the headers.
 */
@Component({
  selector: 'ohmyui-accordion',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon, BadgeComponent],
  templateUrl: './accordion.html',
  styleUrl: './accordion.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionComponent implements OnChanges {
  /** Icon of the chevron. */
  readonly chevronIcon: LucideIconData = LucideChevronDown.icon;
  private readonly id = `ohmyui-accordion-${++nextAccordionId}`;

  /** Items of the accordion. */
  @Input() items: AccordionItem[] = [];
  /** Position of the item open at start, or of the items in multiple mode. */
  @Input() defaultOpenIndex: number | readonly number[] = -1;
  /** Accent color of an open item. */
  @Input() variant: AccordionVariant = 'primary';
  /** Size of the headers and panels. */
  @Input() size: AccordionSize = 'md';
  /** Corner radius of each item. */
  @Input() radius: AccordionRadius = 'md';
  /** Whether several items can be open at a time. */
  @Input() multiple = false;
  /** Level of the headings that hold the header buttons, from 2 to 6. */
  @Input() headingLevel = 3;
  /** Template of the panels, in place of the `content` text of the items. */
  @Input() contentTemplate: TemplateRef<AccordionContentContext> | null = null;

  /** Emitted when the user opens or closes an item. */
  @Output() toggled = new EventEmitter<AccordionToggle>();

  @ViewChildren('trigger')
  private triggers?: QueryList<ElementRef<HTMLButtonElement>>;

  private readonly openIndexes = signal<ReadonlySet<number>>(new Set());

  /** CSS classes of the accordion. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-accordion--${this.variant}`]: true,
      [`ohmyui-accordion--${this.size}`]: true,
      [`ohmyui-accordion--radius-${this.radius}`]: true,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['defaultOpenIndex']) {
      const indexes = ([] as number[])
        .concat(this.defaultOpenIndex)
        .filter((index) => index >= 0);
      this.openIndexes.set(
        new Set(this.multiple ? indexes : indexes.slice(0, 1)),
      );
    } else if (changes['multiple'] && !this.multiple) {
      const first = Math.min(...this.openIndexes());
      this.openIndexes.set(
        Number.isFinite(first) ? new Set([first]) : new Set(),
      );
    }
  }

  /** Whether the item at the given position is open. */
  isOpen(index: number): boolean {
    return this.openIndexes().has(index);
  }

  /** Id of the header button of an item. */
  triggerId(index: number): string {
    return `${this.id}-${index}-trigger`;
  }

  /** Id of the panel of an item. */
  panelId(index: number): string {
    return `${this.id}-${index}-panel`;
  }

  /**
   * Opens or closes an item. Outside multiple mode, opening an item closes
   * the others.
   *
   * @param index Position of the item.
   */
  toggle(index: number): void {
    if (this.items[index]?.disabled) return;
    const open = !this.isOpen(index);
    const next = new Set(this.multiple ? this.openIndexes() : []);
    if (open) next.add(index);
    else next.delete(index);
    this.openIndexes.set(next);
    this.toggled.emit({ index, open });
  }

  /** Moves the focus between the headers with the arrow keys, Home and End. */
  onKeydown(event: KeyboardEvent): void {
    const buttons = (this.triggers?.toArray() ?? [])
      .map((trigger) => trigger.nativeElement)
      .filter((button) => !button.disabled);
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    const last = buttons.length - 1;
    const targets: Partial<Record<string, number>> = {
      ArrowDown: current === last ? 0 : current + 1,
      ArrowUp: current === 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    buttons[target].focus();
  }
}
