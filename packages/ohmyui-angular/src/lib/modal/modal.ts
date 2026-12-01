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
 * @file modal.ts
 * @description ModalComponent (`ohmyui-modal`): a dialog over a backdrop,
 * centered, as a drawer on one side or fullscreen, opened with the `visible`
 * input or with `open()`, with focus kept inside while it is open, a header
 * with title, subtitle and close button, a body that takes the focus when it
 * scrolls, and a projected or predefined footer.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ElementRef,
  Injector,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
  DOCUMENT,
  afterNextRender,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideDynamicIcon, LucideIconData, LucideX } from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import type { ButtonVariant } from '../button/button';
import { OhmyuiI18n } from '../i18n/i18n';

/** Layout of a modal: centered, as a drawer on one side, or fullscreen. */
export type ModalType =
  | 'center'
  | 'drawer-right'
  | 'drawer-left'
  | 'drawer-bottom'
  | 'drawer-top'
  | 'fullscreen';
/** Maximum width of a centered modal. */
export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** What closed a modal. */
export type ModalCloseReason =
  'backdrop' | 'esc' | 'button' | 'cancel' | 'confirm' | 'programmatic';

/** Elements that take the focus with the Tab key. */
const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/** Time between the start of the exit animation and the removal. */
const CLOSE_DELAY_MS = 300;
/** Length of the shake animation. */
const SHAKE_MS = 400;

/** Scroll lock of the page, shared by every open modal. */
const pageScroll = { locks: 0, overflow: '', paddingRight: '' };

let nextModalId = 0;

/**
 * Dialog over a backdrop. It opens with `[(visible)]` or with `open()`,
 * `close()` and `toggle()` on a template reference, and closes with the close
 * button, the backdrop, the Escape key or the buttons of the footer. Content
 * is projected into the body; elements marked with the `footer` attribute go
 * into the footer, in a row aligned to the end. The modal is positioned
 * against the viewport: elements with a `transform`, `filter` or `contain`
 * property around it change that, so it belongs outside of them.
 */
@Component({
  selector: 'ohmyui-modal',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon, ButtonComponent],
  templateUrl: './modal.html',
  styleUrl: './modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class ModalComponent implements OnChanges, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly i18n = inject(OhmyuiI18n);
  /** Icon of the close button. */
  readonly closeIcon: LucideIconData = LucideX.icon;
  private readonly id = ++nextModalId;
  /** Id of the title, referenced by the dialog. */
  readonly titleId = `ohmyui-modal-${this.id}-title`;
  /** Id of the subtitle, referenced by the dialog. */
  readonly subtitleId = `ohmyui-modal-${this.id}-subtitle`;

  /** Whether the modal is open. Works with two-way binding. */
  @Input() visible = false;
  /** Layout. */
  @Input() type: ModalType = 'center';
  /** Maximum width of the centered layout. */
  @Input() size: ModalSize = 'md';
  /** Width of the side drawers: pixels or a CSS length. */
  @Input() drawerSize: number | string = 480;
  /** Height of the top and bottom drawers: pixels, a CSS length or `auto`. */
  @Input() sheetSize: number | string = 'auto';
  /** Title. Without title and close button there is no header. */
  @Input() title = '';
  /** Text under the title. */
  @Input() subtitle = '';
  /** Accessible name of a modal without title. */
  @Input() ariaLabel = '';
  /** Whether the header shows the close button. */
  @Input() showCloseButton = true;
  /** Whether a click on the backdrop closes the modal. */
  @Input() closeOnBackdrop = true;
  /** Whether the Escape key closes the modal. */
  @Input() closeOnEsc = true;
  /**
   * Whether the backdrop and the Escape key leave the modal open, whatever
   * `closeOnBackdrop` and `closeOnEsc` say.
   */
  @Input() persistent = false;
  /** Whether the modal shakes when the backdrop or Escape cannot close it. */
  @Input() shakeOnPersist = true;
  /** Whether the page under the modal stops scrolling while it is open. */
  @Input() lockScroll = true;
  /**
   * Text of the confirm button. When set, the footer shows the cancel and
   * confirm buttons.
   */
  @Input() confirmLabel = '';
  /** Text of the cancel button. "Cancel" in the current language when empty. */
  @Input() cancelLabel = '';
  /** Variant of the confirm button. */
  @Input() confirmVariant: ButtonVariant = 'primary';
  /** Whether the confirm button closes the modal after emitting `confirmed`. */
  @Input() closeOnConfirm = true;

  /** Emits the new open state, for two-way binding of `visible`. */
  @Output() visibleChange = new EventEmitter<boolean>();
  /** Emits once the modal is open. */
  @Output() opened = new EventEmitter<void>();
  /** Emits what closed the modal, once it is closed. */
  @Output() closed = new EventEmitter<ModalCloseReason>();
  /** Emits when the confirm button is pressed. */
  @Output() confirmed = new EventEmitter<void>();

  @ViewChild('container') private container?: ElementRef<HTMLElement>;
  @ViewChild('body') private body?: ElementRef<HTMLElement>;
  @ViewChild('content') private content?: ElementRef<HTMLElement>;

  /** Whether the modal is in the page. */
  rendered = false;
  /** Whether the modal shows its open state, from the enter animation on. */
  shown = false;
  /** Whether the shake animation is running. */
  shaking = false;

  private active = false;
  private scrollLocked = false;
  private previousFocus: HTMLElement | null = null;
  private closeTimer: ReturnType<typeof setTimeout> | undefined;
  private shakeTimer: ReturnType<typeof setTimeout> | undefined;
  private bodyObserver: ResizeObserver | undefined;

  /** Whether the user asks the system to reduce motion. */
  private get reducesMotion(): boolean {
    const query = '(prefers-reduced-motion: reduce)';
    return this.document.defaultView?.matchMedia?.(query).matches ?? false;
  }

  /** Whether the modal has a header. */
  get hasHeader(): boolean {
    return !!this.title || this.showCloseButton;
  }

  /** Accessible name when there is no title. */
  get dialogLabel(): string | null {
    if (this.title) return null;
    return this.ariaLabel || this.i18n.messages().modal.label;
  }

  /** Accessible name of the close button. */
  get closeLabel(): string {
    return this.i18n.messages().modal.close;
  }

  /** Text of the cancel button. */
  get cancelText(): string {
    return this.cancelLabel || this.i18n.messages().modal.cancel;
  }

  /** Width of the side drawers as a CSS value. */
  get drawerSizeValue(): string {
    return toCssSize(this.drawerSize);
  }

  /** Height of the top and bottom drawers as a CSS value. */
  get sheetSizeValue(): string {
    return toCssSize(this.sheetSize);
  }

  /** Classes of the backdrop. */
  get backdropClasses(): Record<string, boolean> {
    return { 'ohmyui-modal__backdrop--visible': this.shown };
  }

  /** Classes of the dialog. */
  get containerClasses(): Record<string, boolean> {
    return {
      [`ohmyui-modal--${this.type}`]: true,
      [`ohmyui-modal--${this.size}`]: this.type === 'center',
      'ohmyui-modal--visible': this.shown,
      'ohmyui-modal--shake': this.shaking,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']) {
      if (this.visible) this.open();
      else this.close('programmatic');
    }
  }

  ngOnDestroy(): void {
    clearTimeout(this.closeTimer);
    clearTimeout(this.shakeTimer);
    this.unobserveBody();
    this.unlockPageScroll();
    if (this.active) this.restoreFocus();
  }

  /** Opens the modal. */
  open(): void {
    if (this.active) return;
    this.active = true;
    clearTimeout(this.closeTimer);
    if (!this.rendered) {
      const focused = this.document.activeElement;
      this.previousFocus = focused instanceof HTMLElement ? focused : null;
    }
    this.rendered = true;
    if (this.lockScroll) this.lockPageScroll();
    this.setVisible(true);
    this.cdr.markForCheck();
    afterNextRender(() => this.enter(), { injector: this.injector });
  }

  /**
   * Closes the modal. A persistent modal stays open when the reason is the
   * backdrop or the Escape key, and shakes instead.
   *
   * @param reason What closes the modal.
   */
  close(reason: ModalCloseReason = 'programmatic'): void {
    if (!this.active) return;
    if (this.persistent && (reason === 'backdrop' || reason === 'esc')) {
      this.shake();
      return;
    }
    this.active = false;
    this.shown = false;
    this.setVisible(false);
    this.cdr.markForCheck();
    const delay = this.reducesMotion ? 0 : CLOSE_DELAY_MS;
    this.closeTimer = setTimeout(() => this.leave(reason), delay);
  }

  /** Opens the modal when it is closed and closes it when it is open. */
  toggle(): void {
    if (this.active) this.close('programmatic');
    else this.open();
  }

  /** Closes the modal on a click on the backdrop, or shakes it. */
  onBackdropClick(): void {
    if (this.closeOnBackdrop) this.close('backdrop');
    else this.shake();
  }

  /** Keeps the focus inside the dialog while the backdrop is clicked. */
  onBackdropMousedown(event: MouseEvent): void {
    event.preventDefault();
  }

  /** Closes the modal with the close button. */
  onCloseButton(): void {
    this.close('button');
  }

  /** Closes the modal with the cancel button. */
  onCancel(): void {
    this.close('cancel');
  }

  /** Emits `confirmed` and closes the modal, unless `closeOnConfirm` is off. */
  onConfirm(): void {
    this.confirmed.emit();
    if (this.closeOnConfirm) this.close('confirm');
  }

  /**
   * Closes the modal with Escape, or shakes it, and keeps Tab and Shift+Tab
   * inside the dialog. A modal opened inside another one handles the keys
   * first and stops them there.
   */
  onKeydown(event: KeyboardEvent): void {
    if (!this.active) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (this.closeOnEsc) this.close('esc');
      else this.shake();
    } else if (event.key === 'Tab') {
      event.stopPropagation();
      this.trapTab(event);
    }
  }

  /** Starts the enter animation, moves the focus and emits `opened`. */
  private enter(): void {
    const container = this.container?.nativeElement;
    if (!this.active || !container) return;
    container.getBoundingClientRect();
    this.shown = true;
    this.cdr.markForCheck();
    if (!container.contains(this.document.activeElement)) {
      this.focusInitial(container);
    }
    this.observeBody();
    this.opened.emit();
  }

  /** Removes the modal from the page and emits `closed`. */
  private leave(reason: ModalCloseReason): void {
    this.unobserveBody();
    this.rendered = false;
    this.unlockPageScroll();
    this.restoreFocus();
    this.cdr.markForCheck();
    this.closed.emit(reason);
  }

  private setVisible(value: boolean): void {
    if (this.visible === value) return;
    this.visible = value;
    this.visibleChange.emit(value);
  }

  private shake(): void {
    if (!this.shakeOnPersist || this.shaking) return;
    this.shaking = true;
    this.cdr.markForCheck();
    this.shakeTimer = setTimeout(() => {
      this.shaking = false;
      this.cdr.markForCheck();
    }, SHAKE_MS);
  }

  /**
   * Watches the sizes of the body and of its content while the modal is open,
   * so that the body takes the focus whenever it scrolls.
   */
  private observeBody(): void {
    const view = this.document.defaultView;
    const body = this.body?.nativeElement;
    const content = this.content?.nativeElement;
    if (!view?.ResizeObserver || !body || !content) return;
    this.unobserveBody();
    this.bodyObserver = new view.ResizeObserver(() => this.updateBodyFocus());
    this.bodyObserver.observe(body);
    this.bodyObserver.observe(content);
  }

  private unobserveBody(): void {
    this.bodyObserver?.disconnect();
    this.bodyObserver = undefined;
  }

  /** Puts the body in the Tab order while its content overflows it. */
  private updateBodyFocus(): void {
    const body = this.body?.nativeElement;
    if (!body) return;
    if (body.scrollHeight > body.clientHeight) {
      body.setAttribute('tabindex', '0');
    } else {
      body.removeAttribute('tabindex');
    }
  }

  /** Focuses the `autofocus` element, the first focusable one or the dialog. */
  private focusInitial(container: HTMLElement): void {
    const target =
      container.querySelector<HTMLElement>('[autofocus]') ??
      this.focusables(container)[0] ??
      container;
    target.focus();
  }

  private trapTab(event: KeyboardEvent): void {
    const container = this.container?.nativeElement;
    if (!container) return;
    const items = this.focusables(container);
    const current = this.document.activeElement;
    if (items.length === 0) {
      event.preventDefault();
      container.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && (current === first || current === container)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && current === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private focusables(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
  }

  private restoreFocus(): void {
    const target = this.previousFocus;
    this.previousFocus = null;
    if (target?.isConnected) target.focus();
  }

  /** Stops the scroll of the page and keeps the width of its scrollbar. */
  private lockPageScroll(): void {
    if (this.scrollLocked) return;
    this.scrollLocked = true;
    if (pageScroll.locks++ > 0) return;
    const body = this.document.body;
    const view = this.document.defaultView;
    pageScroll.overflow = body.style.overflow;
    pageScroll.paddingRight = body.style.paddingRight;
    const scrollbar = view
      ? view.innerWidth - this.document.documentElement.clientWidth
      : 0;
    if (view && scrollbar > 0) {
      const padding = parseFloat(view.getComputedStyle(body).paddingRight);
      body.style.paddingRight = `${(padding || 0) + scrollbar}px`;
    }
    body.style.overflow = 'hidden';
  }

  private unlockPageScroll(): void {
    if (!this.scrollLocked) return;
    this.scrollLocked = false;
    if (--pageScroll.locks > 0) return;
    const body = this.document.body;
    body.style.overflow = pageScroll.overflow;
    body.style.paddingRight = pageScroll.paddingRight;
  }
}

/** Pixels for numbers, the value itself for CSS lengths. */
function toCssSize(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}
