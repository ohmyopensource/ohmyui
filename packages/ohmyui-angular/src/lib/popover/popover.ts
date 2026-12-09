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
 * @file popover.ts
 * @description PopoverComponent (`ohmyui-popover`): a non-modal dialog that
 * opens next to its trigger, with an optional title, projected content and a
 * close button, in three widths. It opens in the top layer of the page, moves
 * to the opposite side when there is no room, and closes with Escape, the
 * close button, a click outside or when the focus leaves it.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnDestroy,
  Output,
  ViewChild,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideDynamicIcon, LucideIconData, LucideX } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import {
  placeOverlay,
  type OverlayAlign,
  type OverlaySide,
} from '@ohmyopensource/ohmyui-core-js';

/** Side of the trigger where the popover opens. */
export type PopoverSide = OverlaySide;

/** Alignment of the popover along the side of the trigger. */
export type PopoverAlign = OverlayAlign;

/** Width of the popover: 240, 320 or 400 pixels. */
export type PopoverSize = 'sm' | 'md' | 'lg';

/** Elements that can take the focus when the popover opens. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Distance in pixels between the trigger and the popover. */
const OFFSET = 8;

/** Minimum distance in pixels between the popover and the viewport edges. */
const MARGIN = 8;

let nextPopoverId = 0;

/**
 * Non-modal dialog next to a trigger. Open it with the
 * `ohmyuiPopoverTrigger` directive on a button, and place it right after the
 * trigger so that the Tab order goes from the trigger into the popover.
 */
@Component({
  selector: 'ohmyui-popover',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon],
  templateUrl: './popover.html',
  styleUrl: './popover.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class PopoverComponent implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly i18n = inject(OhmyuiI18n);

  /** Icon of the close button. */
  readonly closeIcon: LucideIconData = LucideX.icon;
  /** Id of the panel, referenced by the trigger. */
  readonly panelId = `ohmyui-popover-${nextPopoverId++}`;
  /** Id of the title, which names the dialog. */
  readonly titleId = `${this.panelId}-title`;
  /** Whether the popover is open. */
  readonly isOpen = signal(false);

  /** Title of the popover, which names the dialog. */
  @Input() title = '';
  /** Side of the trigger where the popover opens. */
  @Input() side: PopoverSide = 'bottom';
  /** Alignment of the popover along the side of the trigger. */
  @Input() align: PopoverAlign = 'center';
  /** Width of the popover. */
  @Input() size: PopoverSize = 'md';
  /** Whether the popover has a close button. */
  @Input() closable = true;
  /**
   * Name of the dialog for screen readers when there is no title, in place of
   * the default one.
   */
  @Input() ariaLabel = '';
  /** Label of the close button, in place of the default one. */
  @Input() closeLabel = '';

  /** Emitted when the popover opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emitted when the popover closes. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('panel', { static: true }) private panel?: ElementRef<HTMLElement>;

  private anchor: HTMLElement | null = null;
  private frame = 0;

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.contains(event.target)) {
      this.close();
    }
  };

  private readonly onViewportChange = (): void => {
    const view = this.document.defaultView;
    if (!view || this.frame) {
      return;
    }
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.reposition();
    });
  };

  /** Name of the dialog when there is no title. */
  get accessibleName(): string | null {
    return this.title
      ? null
      : this.ariaLabel || this.i18n.messages().popover.label;
  }

  /** Label of the close button. */
  get closeText(): string {
    return this.closeLabel || this.i18n.messages().popover.close;
  }

  /** CSS classes of the panel. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-popover--${this.size}`]: true,
      'ohmyui-popover--titled': !!this.title,
    };
  }

  /**
   * Opens the popover next to an anchor and moves the focus into it: to the
   * first control of the content, or else to the close button, or else to
   * the popover itself.
   *
   * @param anchor Element next to which the popover opens, usually its
   * trigger. The focus goes back to it when the popover closes with Escape or
   * the close button.
   */
  open(anchor?: HTMLElement): void {
    if (this.isOpen()) {
      return;
    }
    this.anchor = anchor ?? this.anchor;
    const panel = this.panel?.nativeElement;
    if (!panel) {
      return;
    }
    this.isOpen.set(true);
    panel.showPopover?.();
    this.reposition();
    this.listen(true);
    afterNextRender(
      () => {
        if (!this.isOpen()) {
          return;
        }
        this.reposition();
        const body = panel.querySelector('.ohmyui-popover__body');
        const first =
          body?.querySelector<HTMLElement>(FOCUSABLE) ??
          panel.querySelector<HTMLElement>(FOCUSABLE);
        (first ?? panel).focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
    this.opened.emit();
  }

  /**
   * Closes the popover.
   *
   * @param restoreFocus Whether the focus goes back to the anchor.
   */
  close(restoreFocus = false): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.listen(false);
    this.panel?.nativeElement.hidePopover?.();
    if (restoreFocus) {
      this.anchor?.focus();
    }
    this.closed.emit();
  }

  /**
   * Opens the popover when it is closed and closes it when it is open.
   *
   * @param anchor Element next to which the popover opens.
   */
  toggle(anchor?: HTMLElement): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open(anchor);
    }
  }

  /**
   * Moves the popover next to its anchor, for example after a layout
   * change.
   */
  reposition(): void {
    const panel = this.panel?.nativeElement;
    const view = this.document.defaultView;
    if (!panel || !this.anchor || !view || !this.isOpen()) {
      return;
    }
    const placement = placeOverlay(
      this.anchor.getBoundingClientRect(),
      // The layout size: the enter animation scales the popover.
      { width: panel.offsetWidth, height: panel.offsetHeight },
      {
        width: this.document.documentElement.clientWidth || view.innerWidth,
        height: view.innerHeight,
      },
      this.side,
      this.align,
      OFFSET,
      MARGIN,
      view.getComputedStyle(panel).direction === 'rtl',
    );
    panel.style.top = `${placement.top}px`;
    panel.style.left = `${placement.left}px`;
    panel.dataset['side'] = placement.side;
  }

  /** Closes the popover with Escape and gives the focus back to the anchor. */
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.close(true);
    }
  }

  /** Closes the popover when the focus moves outside it and its anchor. */
  onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next && !this.contains(next)) {
      this.close();
    }
  }

  ngOnDestroy(): void {
    this.listen(false);
  }

  /** Whether a node is inside the popover or its anchor. */
  private contains(target: EventTarget | null): boolean {
    const node = target as Node | null;
    return (
      !!node &&
      (!!this.panel?.nativeElement.contains(node) ||
        !!this.anchor?.contains(node))
    );
  }

  /** Adds or removes the listeners that work while the popover is open. */
  private listen(on: boolean): void {
    const view = this.document.defaultView;
    if (!view) {
      return;
    }
    if (on) {
      this.document.addEventListener('pointerdown', this.onPointerDown, true);
      view.addEventListener('scroll', this.onViewportChange, true);
      view.addEventListener('resize', this.onViewportChange);
      return;
    }
    this.document.removeEventListener('pointerdown', this.onPointerDown, true);
    view.removeEventListener('scroll', this.onViewportChange, true);
    view.removeEventListener('resize', this.onViewportChange);
    if (this.frame) {
      view.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
}
