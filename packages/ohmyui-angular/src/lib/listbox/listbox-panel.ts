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
 * @file listbox-panel.ts
 * @description ListboxPanelComponent (`ohmyui-listbox-panel`): the internal
 * list of options that opens below a field, shared by Select, Combobox and
 * TagInput. It shows the options in groups with the typed text in bold, a
 * second line, a check on the chosen ones, a loading row and an empty row,
 * with optional content above them, such as a search field, and it opens in
 * the top layer of the page, as wide as the field, above it when it does not
 * fit below. It is not part of the public API.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import {
  LucideCheck,
  LucideDynamicIcon,
  LucideIconData,
  LucideLoaderCircle,
} from '@lucide/angular';
import { placeOverlay } from '../overlay/position';
import {
  groupItems,
  splitMatch,
  type ListboxFilter,
  type ListboxItem,
  type ListboxTextPart,
  type ListboxValue,
} from './listbox';

/** Space in pixels between the field and the list. */
const OFFSET = 4;

/** Minimum distance in pixels between the list and the viewport edges. */
const MARGIN = 8;

/**
 * List of options below a field. The field keeps the focus and points to the
 * highlighted option with `aria-activedescendant`; the list only shows the
 * options and reports the clicks and the pointer moves. Content placed inside
 * the component shows above the options, and its text fields can take the
 * focus.
 */
@Component({
  selector: 'ohmyui-listbox-panel',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './listbox-panel.html',
  styleUrl: './listbox-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(mousedown)': 'onMouseDown($event)',
    '(click)': 'onClick($event)',
    '(mousemove)': 'onMouseMove($event)',
  },
})
export class ListboxPanelComponent implements OnChanges, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  /** Icon of the chosen options. */
  readonly checkIcon: LucideIconData = LucideCheck.icon;
  /** Icon of the loading row. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;

  /** Options, in the order of the list. */
  @Input() items: readonly ListboxItem[] = [];
  /** Whether the list is open. */
  @Input() open = false;
  /** Field below which the list opens; the list takes its width. */
  @Input() anchor: HTMLElement | null = null;
  /** Id of the list, referenced by the field. */
  @Input() listboxId = '';
  /** Index of the highlighted option, or -1. */
  @Input() activeIndex = -1;
  /** Values of the chosen options, which show a check. */
  @Input() selected: readonly ListboxValue[] = [];
  /** Whether the options have room for the check of the chosen ones. */
  @Input() showCheck = false;
  /** Whether more than one option can be chosen. */
  @Input() multiple = false;
  /** Typed text, shown in bold in the labels. */
  @Input() query = '';
  /** How the typed text matches the labels. */
  @Input() filter: ListboxFilter = 'contains';
  /** Id of the label that names the list. */
  @Input() labelledBy: string | null = null;
  /** Name of the list when there is no label. */
  @Input() ariaLabel: string | null = null;
  /** Whether the options are loading. */
  @Input() loading = false;
  /** Text of the loading row. */
  @Input() loadingText = '';
  /** Text shown when no option matches. */
  @Input() emptyText = '';
  /** Maximum height of the list in pixels, without the content above it. */
  @Input() maxHeight = 280;

  /** Emits the index of a clicked option. */
  @Output() choose = new EventEmitter<number>();
  /** Emits the index of the option under the pointer. */
  @Output() activate = new EventEmitter<number>();

  @ViewChild('panel', { static: true }) private panel?: ElementRef<HTMLElement>;
  @ViewChild('header', { static: true })
  private header?: ElementRef<HTMLElement>;
  @ViewChild('list') private list?: ElementRef<HTMLElement>;

  private frame = 0;
  private listening = false;

  private readonly onViewportChange = (): void => {
    const view = this.document.defaultView;
    if (!view || this.frame) return;
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.reposition();
    });
  };

  /** Options in groups, each with its index in the list. */
  get groups(): {
    label: string;
    items: { item: ListboxItem; index: number }[];
  }[] {
    return groupItems(this.items);
  }

  ngOnChanges(changes: SimpleChanges): void {
    const panel = this.panel?.nativeElement;
    if (changes['open'] && panel) {
      if (this.open) {
        panel.showPopover?.();
        this.listen(true);
      } else {
        panel.hidePopover?.();
        this.listen(false);
      }
    }
    if (!this.open) return;
    const moved = changes['open'] || changes['activeIndex'] || changes['items'];
    afterNextRender(
      () => {
        this.reposition();
        if (moved) this.scrollToActive();
      },
      { injector: this.injector },
    );
  }

  ngOnDestroy(): void {
    this.listen(false);
  }

  /**
   * Id of an option.
   *
   * @param index Index of the option in the list.
   */
  optionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  /**
   * Id of the label of a group.
   *
   * @param index Index of the group.
   */
  groupId(index: number): string {
    return `${this.listboxId}-group-${index}`;
  }

  /**
   * Whether an option is chosen.
   *
   * @param item The option.
   */
  isSelected(item: ListboxItem): boolean {
    return this.selected.includes(item.value);
  }

  /**
   * Parts of a label around the typed text.
   *
   * @param label Text of the option.
   */
  parts(label: string): ListboxTextPart[] {
    return splitMatch(label, this.query, this.filter);
  }

  /**
   * Keeps the focus in the field while the pointer is in the list. A text
   * field above the options takes the focus as usual.
   */
  onMouseDown(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target?.closest('input, textarea')) return;
    event.preventDefault();
  }

  /** Reports a click on an enabled option. */
  onClick(event: MouseEvent): void {
    const index = this.indexAt(event.target as Element | null);
    if (index >= 0 && !this.items[index]?.disabled) this.choose.emit(index);
  }

  /** Reports the enabled option under the pointer. */
  onMouseMove(event: MouseEvent): void {
    const index = this.indexAt(event.target as Element | null);
    if (index < 0 || index === this.activeIndex) return;
    if (!this.items[index]?.disabled) this.activate.emit(index);
  }

  /**
   * Moves the list below the field, or above it when there is more room
   * there, with the width of the field and a height that fits the viewport.
   */
  reposition(): void {
    const panel = this.panel?.nativeElement;
    const view = this.document.defaultView;
    if (!panel || !this.anchor || !view || !this.open) return;
    const anchor = this.anchor.getBoundingClientRect();
    const viewport = {
      width: this.document.documentElement.clientWidth || view.innerWidth,
      height: view.innerHeight,
    };
    const room =
      Math.max(viewport.height - anchor.bottom, anchor.top) - OFFSET - MARGIN;
    const height =
      this.maxHeight + (this.header?.nativeElement.offsetHeight ?? 0);
    panel.style.width = `${anchor.width}px`;
    panel.style.maxHeight = `${Math.max(Math.min(height, room), 0)}px`;
    const box = panel.getBoundingClientRect();
    const placement = placeOverlay(
      anchor,
      { width: box.width, height: box.height },
      viewport,
      'bottom',
      'start',
      OFFSET,
      MARGIN,
    );
    panel.style.top = `${placement.top}px`;
    panel.style.left = `${placement.left}px`;
    panel.dataset['side'] = placement.side;
  }

  /** Scrolls the list to the highlighted option. */
  private scrollToActive(): void {
    const list = this.list?.nativeElement;
    const option = list?.querySelector<HTMLElement>(
      `[data-index="${this.activeIndex}"]`,
    );
    if (!list || !option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }

  /** Index of the option that contains an element, or -1. */
  private indexAt(target: Element | null): number {
    const element = target?.closest<HTMLElement>('.ohmyui-listbox__option');
    return element ? Number(element.dataset['index']) : -1;
  }

  /** Adds or removes the listeners that follow the field while open. */
  private listen(on: boolean): void {
    const view = this.document.defaultView;
    if (!view || on === this.listening) return;
    this.listening = on;
    if (on) {
      view.addEventListener('scroll', this.onViewportChange, true);
      view.addEventListener('resize', this.onViewportChange);
      return;
    }
    view.removeEventListener('scroll', this.onViewportChange, true);
    view.removeEventListener('resize', this.onViewportChange);
    if (this.frame) {
      view.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
}
