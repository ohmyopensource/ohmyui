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
 * @file tooltip.ts
 * @description TooltipDirective (`[ohmyuiTooltip]`): a short text that
 * describes an element, shown in the top layer next to it while the mouse is
 * over the element or the tooltip, or while the element has the keyboard
 * focus, and hidden with Escape. The element points to the text with
 * `aria-describedby`.
 */

import {
  ComponentRef,
  DOCUMENT,
  Directive,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  ViewContainerRef,
  inject,
} from '@angular/core';
import { placeOverlay, type OverlaySide } from '@ohmyopensource/ohmyui-core-js';
import { TooltipPanelComponent, type TooltipVariant } from './tooltip-panel';

export type { TooltipVariant } from './tooltip-panel';

/** Side of the element where the tooltip opens. */
export type TooltipSide = OverlaySide;

/** Distance in pixels between the element and the tooltip. */
const OFFSET = 8;

/** Minimum distance in pixels between the tooltip and the viewport edges. */
const MARGIN = 8;

/**
 * Tooltip of an element: `<button ohmyuiTooltip="Copy the link">`. The text
 * describes the element and does not name it: an icon button still needs its
 * own `aria-label`.
 */
@Directive({
  selector: '[ohmyuiTooltip]',
  standalone: true,
  host: {
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave($event)',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'hide()',
  },
})
export class TooltipDirective implements OnInit, OnChanges, OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly document = inject(DOCUMENT);

  /** Text of the tooltip. Empty for no tooltip. */
  @Input('ohmyuiTooltip') text = '';
  /** Side of the element where the tooltip opens. */
  @Input() tooltipSide: TooltipSide = 'top';
  /** Color of the tooltip. */
  @Input() tooltipVariant: TooltipVariant = 'neutral';
  /** Whether the tooltip is turned off. */
  @Input() tooltipDisabled = false;
  /** Delay in milliseconds before the tooltip shows on mouse over. */
  @Input() tooltipShowDelay = 300;
  /** Delay in milliseconds before the tooltip hides when the mouse leaves. */
  @Input() tooltipHideDelay = 100;

  private panel: ComponentRef<TooltipPanelComponent> | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private visible = false;

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.visible) {
      event.stopPropagation();
      this.hide();
    }
  };

  private readonly onViewportChange = (): void => this.reposition();

  /** Whether the tooltip is shown. */
  get isVisible(): boolean {
    return this.visible;
  }

  ngOnInit(): void {
    const panel = this.viewContainer.createComponent(TooltipPanelComponent);
    panel.instance.hovered.subscribe((inside) =>
      inside ? this.cancel() : this.hideLater(),
    );
    this.panel = panel;
    this.update();
  }

  ngOnChanges(): void {
    this.update();
  }

  ngOnDestroy(): void {
    this.hide();
    this.setDescribedBy(false);
    this.panel?.destroy();
    this.panel = null;
  }

  /** Shows the tooltip at once. */
  show(): void {
    this.cancel();
    const element = this.panel?.instance.panel?.nativeElement;
    if (this.visible || !element || !this.active) {
      return;
    }
    this.visible = true;
    element.showPopover?.();
    this.reposition();
    this.document.addEventListener('keydown', this.onKeydown, true);
    this.document.defaultView?.addEventListener(
      'scroll',
      this.onViewportChange,
      true,
    );
  }

  /** Hides the tooltip at once. */
  hide(): void {
    this.cancel();
    if (!this.visible) {
      return;
    }
    this.visible = false;
    this.panel?.instance.panel?.nativeElement.hidePopover?.();
    this.document.removeEventListener('keydown', this.onKeydown, true);
    this.document.defaultView?.removeEventListener(
      'scroll',
      this.onViewportChange,
      true,
    );
  }

  /** Shows the tooltip after the delay when a mouse enters the element. */
  onPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      this.schedule(() => this.show(), this.tooltipShowDelay);
    }
  }

  /** Hides the tooltip after the delay when a mouse leaves the element. */
  onPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      this.hideLater();
    }
  }

  /** Shows the tooltip when the element gets the keyboard focus. */
  onFocusIn(): void {
    if (this.hasKeyboardFocus()) {
      this.show();
    }
  }

  /** Whether the tooltip can show: it has a text and is not turned off. */
  private get active(): boolean {
    return !!this.text && !this.tooltipDisabled;
  }

  /** Passes the inputs to the tooltip and updates the description. */
  private update(): void {
    if (!this.panel) {
      return;
    }
    this.panel.setInput('text', this.text);
    this.panel.setInput('variant', this.tooltipVariant);
    this.setDescribedBy(this.active);
    if (!this.active) {
      this.hide();
    } else if (this.visible) {
      this.reposition();
    }
  }

  /** Adds or removes the id of the tooltip in `aria-describedby`. */
  private setDescribedBy(on: boolean): void {
    const element = this.host.nativeElement;
    const id = this.panel?.instance.id;
    if (!id) {
      return;
    }
    const ids = (element.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((value) => value && value !== id);
    if (on) {
      ids.push(id);
    }
    if (ids.length) {
      element.setAttribute('aria-describedby', ids.join(' '));
    } else {
      element.removeAttribute('aria-describedby');
    }
  }

  /** Places the tooltip next to the element. */
  private reposition(): void {
    const element = this.panel?.instance.panel?.nativeElement;
    const view = this.document.defaultView;
    if (!this.visible || !element || !view) {
      return;
    }
    const box = element.getBoundingClientRect();
    const placement = placeOverlay(
      this.host.nativeElement.getBoundingClientRect(),
      { width: box.width, height: box.height },
      {
        width: this.document.documentElement.clientWidth || view.innerWidth,
        height: view.innerHeight,
      },
      this.tooltipSide,
      'center',
      OFFSET,
      MARGIN,
    );
    element.style.top = `${placement.top}px`;
    element.style.left = `${placement.left}px`;
    element.dataset['side'] = placement.side;
  }

  /**
   * Hides the tooltip after the delay, unless the element keeps the keyboard
   * focus.
   */
  private hideLater(): void {
    const focused = this.host.nativeElement.contains(
      this.document.activeElement,
    );
    if (focused && this.hasKeyboardFocus()) {
      this.cancel();
      return;
    }
    this.schedule(() => this.hide(), this.tooltipHideDelay);
  }

  /** Whether the element has the focus from the keyboard. */
  private hasKeyboardFocus(): boolean {
    try {
      return this.host.nativeElement.matches(':focus-visible');
    } catch {
      return true;
    }
  }

  /** Runs an action after a delay, in place of the one waiting. */
  private schedule(action: () => void, delay: number): void {
    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = null;
      action();
    }, delay);
  }

  /** Cancels the action waiting. */
  private cancel(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
