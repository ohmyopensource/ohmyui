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
 * @file stepper.ts
 * @description StepperComponent (`ohmyui-stepper`): a process split into
 * steps, with the list of the steps and their state, the content of the
 * active step and the buttons to move between them, horizontal or vertical,
 * free or linear, in eight colors and four sizes.
 */

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  afterNextRender,
  forwardRef,
  inject,
} from '@angular/core';
import { DOCUMENT, NgClass, NgTemplateOutlet } from '@angular/common';
import {
  LucideCheck,
  LucideDynamicIcon,
  LucideIconData,
  LucideX,
} from '@lucide/angular';
import { ButtonComponent, type ButtonVariant } from '../button/button';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { StepComponent } from './step';
import { STEPPER_HOST, type StepperHost } from './stepper-host';

/** Color of the active and completed steps, of the lines and the buttons. */
export type StepperVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the text and of the circles of the steps. */
export type StepperSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Direction of the steps: in a row with the content below them
 * (`horizontal`), or in a column with the content under the active step
 * (`vertical`).
 */
export type StepperOrientation = 'horizontal' | 'vertical';

/** Place of the label in a horizontal stepper: beside the circle or below. */
export type StepperLabelPosition = 'end' | 'bottom';

/** A step as the stepper shows it. */
interface StepperEntry {
  /** The step. */
  step: StepComponent;
  /** Index of the step. */
  index: number;
  /** Whether the step is the active one. */
  current: boolean;
  /** Whether the step is completed. */
  completed: boolean;
  /** Whether the step has an error. */
  error: boolean;
  /** Whether the step opens from its header. */
  reachable: boolean;
}

/** Class of a horizontal stepper that shows only the circles. */
const COMPACT = 'ohmyui-stepper--compact';

let nextStepperId = 0;

/**
 * Process split into steps, such as a wizard. The steps are `ohmyui-step`
 * elements: the stepper lists them in order with their state, and shows the
 * content of the active one below the list, or under the step in a vertical
 * stepper, with the buttons to go back and forward. The list is an ordered
 * list that marks the active step as the current one (`aria-current="step"`);
 * a step that can be opened is a button. A linear stepper opens a step only
 * when the steps before it are completed. After a move made by the user, the
 * focus goes to the content of the new step. A horizontal stepper without
 * room for the labels shows only the circles, with the label of the active
 * step under them.
 */
@Component({
  selector: 'ohmyui-stepper',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, LucideDynamicIcon, ButtonComponent],
  templateUrl: './stepper.html',
  styleUrl: './stepper.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: STEPPER_HOST,
      useExisting: forwardRef(() => StepperComponent),
    },
  ],
})
export class StepperComponent
  implements OnChanges, AfterContentInit, StepperHost
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of a completed step. */
  readonly completedIcon: LucideIconData = LucideCheck.icon;
  /** Icon of a step with an error. */
  readonly errorIcon: LucideIconData = LucideX.icon;

  /** Index of the active step. */
  @Input() activeIndex = 0;
  /**
   * Whether a step opens only when the steps before it are completed. A step
   * with `completed` set to `false` stops the stepper.
   */
  @Input() linear = false;
  /** Direction of the steps. */
  @Input() orientation: StepperOrientation = 'horizontal';
  /** Place of the label in a horizontal stepper. */
  @Input() labelPosition: StepperLabelPosition = 'end';
  /** Color of the active and completed steps, of the lines and the buttons. */
  @Input() variant: StepperVariant = 'primary';
  /** Size of the text and of the circles. */
  @Input() size: StepperSize = 'md';
  /**
   * Whether the content of the active step ends with the buttons to go back
   * and forward, and to finish on the last step.
   */
  @Input() showNavigation = true;
  /** Text of the button that goes back, in place of the current language. */
  @Input() backLabel = '';
  /**
   * Text of the button that goes forward, in place of the current language.
   */
  @Input() nextLabel = '';
  /**
   * Text of the button on the last step, in place of the current language.
   */
  @Input() finishLabel = '';
  /**
   * Accessible name of the list of the steps, in place of the text of the
   * current language.
   */
  @Input() ariaLabel = '';

  /** Emitted with the index of the new active step. */
  @Output() activeIndexChange = new EventEmitter<number>();
  /** Emitted when the stepper finishes, from its last button or `finish()`. */
  @Output() finished = new EventEmitter<void>();
  /**
   * Emitted with the index of the step that keeps a linear stepper from
   * moving forward or finishing.
   */
  @Output() blocked = new EventEmitter<number>();

  /** Steps, in order. */
  steps: StepComponent[] = [];

  @ContentChildren(StepComponent) private stepQuery?: QueryList<StepComponent>;

  private readonly id = nextStepperId++;
  private furthest = 0;
  private moved = false;
  private measureScheduled = false;

  constructor() {
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (!view || typeof view.ResizeObserver === 'undefined') return;
      const observer = new view.ResizeObserver(() => this.measure());
      observer.observe(this.host.nativeElement);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  /** Index of the active step, within the steps. */
  get current(): number {
    const index = Math.floor(this.activeIndex) || 0;
    return Math.min(Math.max(index, 0), Math.max(this.steps.length - 1, 0));
  }

  /** Texts in the current language. */
  get messages(): OhmyuiMessages['stepper'] {
    return this.i18n.messages().stepper;
  }

  /** Whether the active step is the last one. */
  get isLast(): boolean {
    return this.current === this.steps.length - 1;
  }

  /** Whether the steps are in a column. */
  get vertical(): boolean {
    return this.orientation === 'vertical';
  }

  /** Steps with their state. */
  get entries(): StepperEntry[] {
    return this.steps.map((step, index) => ({
      step,
      index,
      current: index === this.current,
      completed: this.isCompleted(index),
      error: !!step.errorMessage,
      reachable: this.blocker(index) === -1,
    }));
  }

  /** CSS classes of the stepper. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-stepper--${this.variant}`]: true,
      [`ohmyui-stepper--${this.size}`]: true,
      [`ohmyui-stepper--${this.orientation}`]: true,
      [`ohmyui-stepper--label-${this.labelPosition}`]: !this.vertical,
      'ohmyui-stepper--moved': this.moved,
    };
  }

  /** Accessible name of the list of the steps. */
  get listLabel(): string {
    return this.ariaLabel || this.messages.label;
  }

  /** Text of the button that goes back. */
  get backText(): string {
    return this.backLabel || this.messages.back;
  }

  /** Text of the button that goes forward or finishes. */
  get forwardText(): string {
    if (this.isLast) return this.finishLabel || this.messages.finish;
    return this.nextLabel || this.messages.next;
  }

  /** Position of the active step, shown when only the circles fit. */
  get summaryText(): string {
    return interpolate(this.messages.step, {
      index: this.current + 1,
      total: this.steps.length,
    });
  }

  /** Label of the active step. */
  get currentLabel(): string {
    return this.steps[this.current]?.label ?? '';
  }

  /** Variant of the button that goes forward. */
  get buttonVariant(): ButtonVariant {
    return this.variant === 'neutral' ? 'outline' : this.variant;
  }

  /** CSS classes of a step. */
  itemClasses(entry: StepperEntry): Record<string, boolean> {
    return {
      'ohmyui-stepper__item--current': entry.current,
      'ohmyui-stepper__item--completed': entry.completed && !entry.current,
      'ohmyui-stepper__item--error': entry.error,
    };
  }

  /** State of a step read by screen readers after its label. */
  statusText(entry: StepperEntry): string {
    if (entry.error) return this.messages.error;
    return entry.completed ? this.messages.completed : '';
  }

  /** Accessible name of the content of a step. */
  panelLabel(entry: StepperEntry): string {
    return interpolate(this.messages.panel, {
      index: entry.index + 1,
      total: this.steps.length,
      label: entry.step.label,
    });
  }

  /** Id of the content of a step. */
  panelId(index: number): string {
    return `ohmyui-stepper-${this.id}-panel-${index}`;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['activeIndex']) {
      if (!changes['activeIndex'].firstChange) this.moved = true;
      this.furthest = Math.max(this.furthest, this.current);
    }
    if (changes['orientation'] || changes['labelPosition'] || changes['size']) {
      this.scheduleMeasure();
    }
  }

  ngAfterContentInit(): void {
    const query = this.stepQuery;
    if (!query) return;
    this.steps = query.toArray();
    this.furthest = Math.max(this.furthest, this.current);
    const subscription = query.changes.subscribe(() => {
      this.steps = query.toArray();
      this.stepChanged(true);
    });
    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  /** Implemented as part of StepperHost. */
  stepChanged(layout: boolean): void {
    this.cdr.markForCheck();
    if (layout) this.scheduleMeasure();
  }

  /** Opens the next step. Returns whether it opened. */
  next(): boolean {
    return this.goTo(this.current + 1);
  }

  /** Opens the previous step. Returns whether it opened. */
  previous(): boolean {
    return this.goTo(this.current - 1);
  }

  /**
   * Opens a step. A linear stepper emits `blocked` instead when a step before
   * it is not completed. Returns whether the step opened.
   */
  goTo(index: number): boolean {
    if (index < 0 || index >= this.steps.length || index === this.current) {
      return false;
    }
    const blocker = this.blocker(index);
    if (blocker !== -1) {
      this.blocked.emit(blocker);
      return false;
    }
    this.open(index);
    return true;
  }

  /**
   * Marks all the steps as completed and emits `finished`. A linear stepper
   * emits `blocked` instead when a step is not completed. Returns whether
   * the stepper finished.
   */
  finish(): boolean {
    const blocker = this.blocker(this.steps.length, 0);
    if (blocker !== -1) {
      this.blocked.emit(blocker);
      return false;
    }
    this.furthest = this.steps.length;
    this.cdr.markForCheck();
    this.finished.emit();
    return true;
  }

  /** Opens the first step and forgets the steps the user moved past. */
  reset(): void {
    this.furthest = 0;
    if (this.current !== 0) this.open(0);
    else this.cdr.markForCheck();
  }

  /** Goes forward, or finishes on the last step. */
  forward(): void {
    if (this.isLast) this.finish();
    else this.next();
  }

  private isCompleted(index: number): boolean {
    return this.steps[index]?.completed ?? index < this.furthest;
  }

  /**
   * Index of the first step that keeps a linear stepper from reaching
   * `target` (the number of steps to finish), checked from `from`, or -1.
   */
  private blocker(target: number, from = this.current): number {
    if (!this.linear || target <= this.current) return -1;
    for (let index = from; index < target; index++) {
      const done =
        index === this.current
          ? this.steps[index]?.completed !== false
          : this.isCompleted(index);
      if (!done) return index;
    }
    return -1;
  }

  private open(index: number): void {
    const active = this.document.activeElement;
    const hadFocus = !!active && this.host.nativeElement.contains(active);
    this.activeIndex = index;
    this.moved = true;
    this.furthest = Math.max(this.furthest, index);
    this.activeIndexChange.emit(index);
    this.cdr.markForCheck();
    // Give the focus to the new content when the old one, or the button that
    // opened it, is about to disappear.
    if (hadFocus) {
      afterNextRender(
        () =>
          this.host.nativeElement
            .querySelector<HTMLElement>(`#${this.panelId(index)}`)
            ?.focus(),
        { injector: this.injector },
      );
    }
  }

  private scheduleMeasure(): void {
    if (this.measureScheduled) return;
    this.measureScheduled = true;
    afterNextRender(
      () => {
        this.measureScheduled = false;
        this.measure();
      },
      { injector: this.injector },
    );
  }

  /**
   * Shows only the circles of a horizontal stepper whose steps do not fit in
   * one row. The class is set here, before the browser paints, so the full
   * list never shows for a frame.
   */
  private measure(): void {
    const root =
      this.host.nativeElement.querySelector<HTMLElement>('.ohmyui-stepper');
    const list = root?.querySelector<HTMLElement>('.ohmyui-stepper__list');
    if (!root || !list) return;
    root.classList.remove(COMPACT);
    const overflows = list.scrollWidth > list.clientWidth + 1;
    root.classList.toggle(COMPACT, !this.vertical && overflows);
  }
}
