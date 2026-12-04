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
 * @file speed-dial.ts
 * @description SpeedDialComponent (`ohmyui-speed-dial`): a floating action
 * button that opens a few related actions, each with an icon and a label,
 * in one of four directions, as a menu button.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import { DOCUMENT, NgClass } from '@angular/common';
import { LucideDynamicIcon, LucidePlus, LucideX } from '@lucide/angular';
import type { LucideIconData } from '@lucide/angular';
import { FabComponent } from '../fab/fab';
import type { FabPlacement, FabSize, FabVariant } from '../fab/fab';
import { OhmyuiI18n } from '../i18n/i18n';

/** An action of a speed dial. */
export interface SpeedDialAction {
  /** Value that identifies the action. */
  id?: string;
  /** Name of the action, shown beside its button. */
  label: string;
  /** Icon of the action. */
  icon: LucideIconData;
  /** Whether the action is disabled. */
  disabled?: boolean;
}

/**
 * Direction in which the actions open from the button: up, down, or toward
 * the side where lines start or end.
 */
export type SpeedDialDirection = 'up' | 'down' | 'start' | 'end';

/**
 * Side of the actions where their labels show, in a speed dial that opens
 * up or down. `auto` puts them toward the middle of the viewport.
 */
export type SpeedDialLabelSide = 'auto' | 'start' | 'end';

let nextSpeedDialId = 0;

/** Keys that move toward and away from the button, by direction. */
const KEYS: Record<SpeedDialDirection, [string, string]> = {
  up: ['ArrowUp', 'ArrowDown'],
  down: ['ArrowDown', 'ArrowUp'],
  start: ['ArrowLeft', 'ArrowRight'],
  end: ['ArrowRight', 'ArrowLeft'],
};

/**
 * Floating action button that opens a few related actions, such as the ways
 * to create something. It follows the WAI-ARIA menu button pattern: the
 * button has `aria-expanded` and opens a menu of items; the arrow key that
 * points away from the button opens it from the keyboard and moves to the
 * next action, the opposite one moves back, Escape closes it and gives the
 * focus back to the button. A click outside or the focus leaving it close it
 * too. The labels show beside the actions of a speed dial that opens up or
 * down, and above them on hover and focus in the other directions.
 */
@Component({
  selector: 'ohmyui-speed-dial',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon, FabComponent],
  templateUrl: './speed-dial.html',
  styleUrl: './speed-dial.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-placement]': 'placement',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout($event)',
  },
})
export class SpeedDialComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Actions, from the one nearest to the button. */
  @Input() actions: SpeedDialAction[] = [];
  /** Whether the actions are open. */
  @Input() expanded = false;
  /** Icon of the button while the actions are closed. */
  @Input() icon: LucideIconData = LucidePlus.icon;
  /** Icon of the button while the actions are open. */
  @Input() openIcon: LucideIconData = LucideX.icon;
  /**
   * Accessible name of the button and of the menu, in place of the text of
   * the current language.
   */
  @Input() label = '';
  /** Direction in which the actions open. */
  @Input() direction: SpeedDialDirection = 'up';
  /** Color of the button and of the icons of the actions. */
  @Input() variant: FabVariant = 'primary';
  /** Size of the button and of the actions. */
  @Input() size: FabSize = 'md';
  /** Place of the speed dial. */
  @Input() placement: FabPlacement = 'inline';
  /**
   * Whether the labels always show beside the actions, when they open up or
   * down. Otherwise they show on hover and focus.
   */
  @Input() showLabels = true;
  /** Side of the actions where their labels show. */
  @Input() labelSide: SpeedDialLabelSide = 'auto';
  /** Whether the button is disabled. */
  @Input() disabled = false;

  /** Emitted when the actions open or close. */
  @Output() expandedChange = new EventEmitter<boolean>();
  /** Emitted with the chosen action. */
  @Output() selected = new EventEmitter<SpeedDialAction>();

  @ViewChild(FabComponent, { static: true }) private trigger!: FabComponent;

  /** Id of the menu of the actions. */
  readonly menuId = `ohmyui-speed-dial-${nextSpeedDialId++}`;

  private readonly onOutside = (event: Event): void => {
    if (!this.host.nativeElement.contains(event.target as Node)) this.close();
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => this.listen(false));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['expanded']) this.listen(this.expanded);
  }

  /** Accessible name of the button and of the menu. */
  get triggerLabel(): string {
    return this.label || this.i18n.messages().speedDial.label;
  }

  /** Side of the actions where their labels show. */
  get side(): 'start' | 'end' {
    if (this.labelSide !== 'auto') return this.labelSide;
    return this.placement.endsWith('start') ? 'end' : 'start';
  }

  /** CSS classes of the speed dial. */
  get classes(): Record<string, boolean> {
    const vertical = this.direction === 'up' || this.direction === 'down';
    return {
      [`ohmyui-speed-dial--${this.variant}`]: true,
      [`ohmyui-speed-dial--${this.size}`]: true,
      [`ohmyui-speed-dial--${this.direction}`]: true,
      [`ohmyui-speed-dial--labels-${this.side}`]: vertical,
      'ohmyui-speed-dial--hover-labels': !vertical || !this.showLabels,
      'ohmyui-speed-dial--expanded': this.expanded,
    };
  }

  /** Opens the actions. With `focus`, the focus goes to the first one. */
  open(focus = false): void {
    if (this.disabled) return;
    if (this.expanded) {
      if (focus) this.focusFirst();
      return;
    }
    this.setExpanded(true);
    if (focus) {
      afterNextRender(() => this.focusFirst(), { injector: this.injector });
    }
  }

  /** Closes the actions. With `focus`, the focus goes back to the button. */
  close(focus = false): void {
    if (this.expanded) this.setExpanded(false);
    if (focus) this.trigger.focus();
  }

  /** Opens or closes the actions. */
  toggle(focus = false): void {
    if (this.expanded) this.close();
    else this.open(focus);
  }

  /** Toggles the actions; from the keyboard, the focus goes to the first. */
  onTriggerClick(event: MouseEvent): void {
    // A click without a pointer comes from Enter or Space.
    this.toggle(event.detail === 0);
  }

  /** Emits `selected` for an action and closes the actions. */
  choose(action: SpeedDialAction): void {
    if (action.disabled) return;
    this.selected.emit(action);
    this.close(true);
  }

  /** Moves between the button and the actions with the keyboard. */
  onKeydown(event: KeyboardEvent): void {
    const [toward, back] = this.keys();
    const items = this.items();
    const index = items.indexOf(event.target as HTMLElement);
    if (event.key === 'Escape' && this.expanded) {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
      return;
    }
    if (event.key === 'Tab' && index !== -1) {
      // Close as the focus leaves the menu, as in the menu button pattern.
      this.close();
      return;
    }
    if (index === -1) {
      if (event.key === toward) {
        event.preventDefault();
        this.open(true);
      }
      return;
    }
    let next = -2;
    if (event.key === toward) next = this.step(items, index, 1);
    else if (event.key === back) next = this.step(items, index, -1);
    else if (event.key === 'Home') next = this.step(items, -1, 1);
    else if (event.key === 'End') next = this.step(items, items.length, -1);
    if (next === -2) return;
    event.preventDefault();
    if (next === -1) this.trigger.focus();
    else items[next].focus();
  }

  /** Closes the actions when the focus leaves the speed dial. */
  onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) this.close();
  }

  private setExpanded(expanded: boolean): void {
    this.expanded = expanded;
    this.listen(expanded);
    this.expandedChange.emit(expanded);
    this.cdr.markForCheck();
  }

  private listen(on: boolean): void {
    // Removing first keeps a single listener when the page opens it again.
    this.document.removeEventListener('pointerdown', this.onOutside, true);
    if (on) this.document.addEventListener('pointerdown', this.onOutside, true);
  }

  private keys(): [string, string] {
    const [toward, back] = KEYS[this.direction];
    const vertical = this.direction === 'up' || this.direction === 'down';
    const view = this.document.defaultView;
    const rtl =
      !!view &&
      view.getComputedStyle(this.host.nativeElement).direction === 'rtl';
    return !vertical && rtl ? [back, toward] : [toward, back];
  }

  private items(): HTMLElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(
        '.ohmyui-speed-dial__action',
      ),
    );
  }

  /**
   * Index of the next enabled action from `from` in the direction `delta`,
   * -1 for the button before the first one, or `from` at the last one.
   */
  private step(items: HTMLElement[], from: number, delta: number): number {
    for (let i = from + delta; i >= 0 && i < items.length; i += delta) {
      if (items[i].getAttribute('aria-disabled') !== 'true') return i;
    }
    return delta < 0 ? -1 : from;
  }

  private focusFirst(): void {
    const items = this.items();
    const first = this.step(items, -1, 1);
    if (first >= 0 && first < items.length) items[first].focus();
  }
}
