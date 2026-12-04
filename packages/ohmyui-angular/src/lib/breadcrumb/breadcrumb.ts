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
 * @file breadcrumb.ts
 * @description BreadcrumbComponent (`ohmyui-breadcrumb`): the path of pages
 * that leads to the current one, as links in a navigation landmark, with
 * icons, four separators, a collapsed middle part, three appearances, eight
 * colors and four sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  afterNextRender,
  inject,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideChevronRight,
  LucideDot,
  LucideDynamicIcon,
  LucideEllipsis,
  LucideIconData,
  LucideSlash,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';

/**
 * Color of the links on hover, the focus ring, the soft bar and the current
 * pill.
 */
export type BreadcrumbVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the text: 11, 13, 15 or 17 pixels. */
export type BreadcrumbSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Look of the path: links on the page (`plain`), a tinted bar with an accent
 * bar (`soft`) or pages as chips, with the current one in the gradient of the
 * color (`pill`).
 */
export type BreadcrumbAppearance = 'plain' | 'soft' | 'pill';

/** Icon between two pages. */
export type BreadcrumbSeparator = 'chevron' | 'slash' | 'dot' | 'arrow';

/** A page of the path. */
export interface BreadcrumbItem {
  /** Name of the page. */
  label: string;
  /**
   * Destination: a router path, with an optional query string and fragment,
   * or a URL with `external`. A page without it is plain text.
   */
  href?: string;
  /** Whether `href` is a URL outside the application, opened by the browser. */
  external?: boolean;
  /** Icon before the label. */
  icon?: LucideIconData | null;
  /** Whether only the icon shows. The label stays for screen readers. */
  iconOnly?: boolean;
}

/** Page clicked in the path. */
export interface BreadcrumbClickEvent {
  /** The clicked page. */
  item: BreadcrumbItem;
  /** Index of the page in `items`. */
  index: number;
  /** The click event. */
  event: MouseEvent;
}

/** A page shown in the path, or the button that shows the collapsed pages. */
interface BreadcrumbEntry {
  /** The page, or null for the button. */
  item: BreadcrumbItem | null;
  /** Index of the page in `items`, or -1 for the button. */
  index: number;
  /** Whether the page is the current one, the last of the path. */
  current: boolean;
  /** Router path of `href`, without the query string and the fragment. */
  path: string;
  /** Query string of `href` as router params, or null. */
  queryParams: Record<string, string> | null;
  /** Fragment of `href`, without `#`. */
  fragment: string | undefined;
}

/**
 * Splits a router destination into path, query params and fragment.
 *
 * @param href Path with an optional query string and fragment.
 */
function splitHref(
  href: string,
): Pick<BreadcrumbEntry, 'path' | 'queryParams' | 'fragment'> {
  const hashIndex = href.indexOf('#');
  const fragment = hashIndex === -1 ? undefined : href.slice(hashIndex + 1);
  const rest = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const queryIndex = rest.indexOf('?');
  if (queryIndex === -1) return { path: rest, queryParams: null, fragment };
  const queryParams: Record<string, string> = {};
  new URLSearchParams(rest.slice(queryIndex + 1)).forEach((value, key) => {
    queryParams[key] = value;
  });
  return { path: rest.slice(0, queryIndex), queryParams, fragment };
}

/**
 * Path of pages that leads to the current one: an ordered list of links in a
 * `nav` landmark, with the last page marked as the current one
 * (`aria-current="page"`). Pages with a router path use `routerLink`, so the
 * application provides the router; pages with `external` are plain links.
 * With `maxItems` the middle of a long path collapses into a button that
 * shows it again. It fills the width of its container and wraps on narrow
 * screens.
 */
@Component({
  selector: 'ohmyui-breadcrumb',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, RouterLink, LucideDynamicIcon],
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly injector = inject(Injector);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the button that shows the collapsed pages. */
  readonly moreIcon: LucideIconData = LucideEllipsis.icon;

  /** Pages of the path, from the first to the current one. */
  @Input() items: BreadcrumbItem[] = [];
  /**
   * Color of the links on hover, the focus ring, the soft bar and the current
   * pill.
   */
  @Input() variant: BreadcrumbVariant = 'primary';
  /** Size of the text. */
  @Input() size: BreadcrumbSize = 'md';
  /** Look of the path. */
  @Input() appearance: BreadcrumbAppearance = 'plain';
  /** Icon between two pages. */
  @Input() separator: BreadcrumbSeparator = 'chevron';
  /**
   * Number of pages above which the middle of the path collapses into a
   * button. 0 never collapses it.
   */
  @Input() maxItems = 0;
  /** Number of pages shown before the collapsed ones. */
  @Input() itemsBeforeCollapse = 1;
  /**
   * Number of pages shown after the collapsed ones, the current one
   * included.
   */
  @Input() itemsAfterCollapse = 2;
  /**
   * Accessible name of the landmark, in place of the text of the current
   * language. Set it when a page has more than one breadcrumb.
   */
  @Input() ariaLabel = '';

  /** Emitted when a page of the path is clicked. */
  @Output() clicked = new EventEmitter<BreadcrumbClickEvent>();

  /** Pages shown, with the button in place of the collapsed ones. */
  entries: BreadcrumbEntry[] = [];

  private expanded = false;

  /** Accessible name of the landmark. */
  get navLabel(): string {
    return this.ariaLabel || this.i18n.messages().breadcrumb.label;
  }

  /** Accessible name of the button that shows the collapsed pages. */
  get expandLabel(): string {
    return this.i18n.messages().breadcrumb.expand;
  }

  /** Icon between two pages. */
  get separatorIcon(): LucideIconData {
    switch (this.separator) {
      case 'slash':
        return LucideSlash.icon;
      case 'dot':
        return LucideDot.icon;
      case 'arrow':
        return LucideArrowRight.icon;
      default:
        return LucideChevronRight.icon;
    }
  }

  /** CSS classes of the landmark. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-breadcrumb--${this.variant}`]: true,
      [`ohmyui-breadcrumb--${this.size}`]: true,
      [`ohmyui-breadcrumb--${this.appearance}`]: true,
      'ohmyui-breadcrumb--directional':
        this.separator === 'chevron' || this.separator === 'arrow',
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    // A new path starts collapsed again.
    if (changes['items']) this.expanded = false;
    this.entries = this.buildEntries();
  }

  /** Shows the collapsed pages and moves the focus to the first of them. */
  expand(): void {
    const first = this.collapseStart();
    this.expanded = true;
    this.entries = this.buildEntries();
    afterNextRender(
      () => {
        const page = this.host.nativeElement.querySelector<HTMLElement>(
          `[data-index="${first}"]`,
        );
        page?.focus();
      },
      { injector: this.injector },
    );
  }

  /** Emits `clicked` for a page of the path. */
  onClick(entry: BreadcrumbEntry, event: MouseEvent): void {
    if (entry.item) {
      this.clicked.emit({ item: entry.item, index: entry.index, event });
    }
  }

  /** Index of the first collapsed page, or -1 when the path is whole. */
  private collapseStart(): number {
    const count = (this.items ?? []).length;
    const before = Math.max(0, Math.floor(this.itemsBeforeCollapse));
    const after = Math.max(0, Math.floor(this.itemsAfterCollapse));
    const collapses =
      !this.expanded &&
      this.maxItems > 0 &&
      count > this.maxItems &&
      before + after < count;
    return collapses ? before : -1;
  }

  private buildEntries(): BreadcrumbEntry[] {
    const items = this.items ?? [];
    const last = items.length - 1;
    const entries = items.map((item, index) => ({
      item,
      index,
      current: index === last,
      ...splitHref(item.href ?? ''),
    }));
    const start = this.collapseStart();
    if (start === -1) return entries;
    const end = items.length - Math.max(0, Math.floor(this.itemsAfterCollapse));
    const more: BreadcrumbEntry = {
      item: null,
      index: -1,
      current: false,
      path: '',
      queryParams: null,
      fragment: undefined,
    };
    return [...entries.slice(0, start), more, ...entries.slice(end)];
  }
}
