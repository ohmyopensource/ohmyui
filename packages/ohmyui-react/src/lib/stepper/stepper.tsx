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
 * @file stepper.tsx
 * @description Stepper (`ohmyui-stepper`): a process split into steps, with
 * the list of the steps and their state, the content of the active step and
 * the buttons to move between them, horizontal or vertical, free or linear,
 * in eight colors and four sizes. It renders the same HTML as
 * StepperComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { Check, X } from 'lucide-react';
import {
  clampStep,
  interpolate,
  isStepCompleted,
  stepBlocker,
  type StepProgress,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiButton } from '../button/button.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Color of the active and completed steps, of the lines and the buttons. */
export type OhmyuiStepperVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the text and of the circles of the steps. */
export type OhmyuiStepperSize = 'xs' | 'sm' | 'md' | 'lg';
/**
 * Direction of the steps: in a row with the content below them
 * (`horizontal`), or in a column with the content under the active step
 * (`vertical`).
 */
export type OhmyuiStepperOrientation = 'horizontal' | 'vertical';
/** Place of the label in a horizontal stepper: beside the circle or below. */
export type OhmyuiStepperLabelPosition = 'end' | 'bottom';

/** Step of a stepper, with its content. */
export interface OhmyuiStepItem {
  /** Name of the step. */
  label: string;
  /** Second line under the label. */
  description?: string;
  /**
   * Icon in place of the number of the step, such as `<Truck />` from
   * lucide-react.
   */
  icon?: ReactNode;
  /**
   * Whether the step is completed. Leave it out to complete the step once the
   * user moves past it; `false` keeps a linear stepper from moving past it.
   */
  completed?: boolean;
  /** Whether the step shows that it is optional. */
  optional?: boolean;
  /**
   * Error of the step, shown under the label in place of the description. It
   * marks the step with the error icon.
   */
  errorMessage?: string;
  /**
   * Content shown while the step is active. It stays on the page, hidden,
   * when the user moves to another step, so a form inside it keeps its
   * values.
   */
  content?: ReactNode;
}

/** Props of Stepper. */
export interface OhmyuiStepperProps {
  /** Steps, in order. */
  steps?: readonly OhmyuiStepItem[];
  /**
   * Index of the active step, set by the application together with
   * `onActiveIndexChange`. Leave it out to let the stepper keep it.
   */
  activeIndex?: number;
  /** Index of the step active at the start when `activeIndex` is left out. */
  defaultActiveIndex?: number;
  /**
   * Whether a step opens only when the steps before it are completed. A step
   * with `completed` set to `false` stops the stepper.
   */
  linear?: boolean;
  /** Direction of the steps. */
  orientation?: OhmyuiStepperOrientation;
  /** Place of the label in a horizontal stepper. */
  labelPosition?: OhmyuiStepperLabelPosition;
  /** Color of the active and completed steps, of the lines and the buttons. */
  variant?: OhmyuiStepperVariant;
  /** Size of the text and of the circles. */
  size?: OhmyuiStepperSize;
  /**
   * Whether the content of the active step ends with the buttons to go back
   * and forward, and to finish on the last step.
   */
  showNavigation?: boolean;
  /** Text of the button that goes back, in place of the current language. */
  backLabel?: string;
  /** Text of the button that goes forward, in place of the current language. */
  nextLabel?: string;
  /** Text of the button on the last step, in place of the current language. */
  finishLabel?: string;
  /**
   * Accessible name of the list of the steps, in place of the text of the
   * current language.
   */
  ariaLabel?: string;
  /** Called with the index of the step that the user opens. */
  onActiveIndexChange?: (index: number) => void;
  /** Called when the user finishes, from the button of the last step. */
  onFinished?: () => void;
  /**
   * Called with the index of the step that keeps a linear stepper from moving
   * forward or finishing.
   */
  onBlocked?: (index: number) => void;
  /** Root element inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/** Class of a horizontal stepper that shows only the circles. */
const COMPACT = 'ohmyui-stepper--compact';

/**
 * Shows only the circles of a horizontal stepper whose steps do not fit in one
 * row. The class is set on the element, before the browser paints, so the
 * full list never shows for a frame.
 */
function fitSteps(stepper: HTMLElement | null): void {
  const list = stepper?.firstElementChild;
  if (!stepper || !list) return;
  stepper.classList.remove(COMPACT);
  stepper.classList.toggle(
    COMPACT,
    stepper.classList.contains('ohmyui-stepper--horizontal') &&
      list.scrollWidth > list.clientWidth + 1,
  );
}

/**
 * Process split into steps, such as a wizard. The stepper lists the steps in
 * order with their state, and shows the content of the active one below the
 * list, or under the step in a vertical stepper, with the buttons to go back
 * and forward. The list is an ordered list that marks the active step as the
 * current one (`aria-current="step"`); a step that can be opened is a button.
 * A linear stepper opens a step only when the steps before it are completed.
 * After a move made by the user, the focus goes to the content of the new
 * step. A horizontal stepper without room for the labels shows only the
 * circles, with the label of the active step under them.
 */
export function OhmyuiStepper({
  steps = [],
  activeIndex,
  defaultActiveIndex = 0,
  linear = false,
  orientation = 'horizontal',
  labelPosition = 'end',
  variant = 'primary',
  size = 'md',
  showNavigation = true,
  backLabel = '',
  nextLabel = '',
  finishLabel = '',
  ariaLabel = '',
  onActiveIndexChange,
  onFinished,
  onBlocked,
  ref,
}: OhmyuiStepperProps) {
  const texts = useOhmyuiI18n().messages.stepper;
  const id = `ohmyui-stepper-${useId()}`;
  const stepper = useRef<HTMLDivElement>(null);
  const stepperRef = useMemo(() => mergeRefs(stepper, ref), [ref]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const [index, setOwnIndex] = useFieldValue(activeIndex, defaultActiveIndex);
  const current = clampStep(index, steps.length);
  const vertical = orientation === 'vertical';
  const isLast = current === steps.length - 1;

  // The steps opened so far, also when the application opens them.
  const [visited, setVisited] = useState({
    current,
    furthest: current,
    moved: false,
  });
  if (visited.current !== current) {
    setVisited({
      current,
      furthest: Math.max(visited.furthest, current),
      moved: true,
    });
  }
  const progress: StepProgress = {
    completed: steps.map((step) => step.completed),
    current,
    furthest: visited.furthest,
    linear,
  };

  // Every render can change the width of the steps.
  useLayoutEffect(() => fitSteps(stepper.current));
  useLayoutEffect(() => {
    const element = stepper.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => fitSteps(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Give the focus to the new content when the user has opened it: the old
  // one, or the button that opened it, is no longer there.
  const opened = useRef(-1);
  useLayoutEffect(() => {
    if (opened.current === current) panels.current[current]?.focus();
    opened.current = -1;
  }, [current]);

  /** Opens a step, or calls `onBlocked` when a step before it stops it. */
  function goTo(target: number): void {
    const blocker = stepBlocker(progress, target);
    if (blocker !== -1) {
      onBlocked?.(blocker);
      return;
    }
    if (stepper.current?.contains(document.activeElement)) {
      opened.current = target;
    }
    setOwnIndex(target);
    onActiveIndexChange?.(target);
  }

  /** Completes all the steps, or calls `onBlocked` when one is not. */
  function finish(): void {
    const blocker = stepBlocker(progress, steps.length, 0);
    if (blocker !== -1) {
      onBlocked?.(blocker);
      return;
    }
    setVisited({ ...visited, furthest: steps.length });
    onFinished?.();
  }

  /** Circle, label and state of a step. */
  function renderHeader(step: OhmyuiStepItem, position: number): ReactNode {
    const completed = isStepCompleted(progress, position);
    let indicator: ReactNode = (
      <span className="ohmyui-stepper__number">{position + 1}</span>
    );
    if (step.errorMessage) indicator = <X />;
    else if (completed && position !== current) indicator = <Check />;
    else if (step.icon) indicator = step.icon;
    let status = completed ? texts.completed : '';
    if (step.errorMessage) status = texts.error;
    return (
      <>
        <span className="ohmyui-stepper__indicator" aria-hidden="true">
          {indicator}
        </span>
        <span className="ohmyui-stepper__text">
          <span className="ohmyui-stepper__label">{step.label}</span>
          {step.optional ? (
            <span className="ohmyui-stepper__note">{texts.optional}</span>
          ) : null}
          <span className="ohmyui-stepper__status">{status}</span>
          {step.errorMessage ? (
            <span className="ohmyui-stepper__error">{step.errorMessage}</span>
          ) : step.description ? (
            <span className="ohmyui-stepper__note">{step.description}</span>
          ) : null}
        </span>
      </>
    );
  }

  /** Content of a step, with the buttons on the active one. */
  function renderPanel(step: OhmyuiStepItem, position: number): ReactNode {
    const forwardLabel = isLast
      ? finishLabel || texts.finish
      : nextLabel || texts.next;
    return (
      <div
        key={position}
        ref={(element) => {
          panels.current[position] = element;
        }}
        className="ohmyui-stepper__panel"
        role="group"
        tabIndex={-1}
        id={`${id}-panel-${position}`}
        aria-label={interpolate(texts.panel, {
          index: position + 1,
          total: steps.length,
          label: step.label,
        })}
        hidden={!vertical && position !== current}
      >
        {step.content}
        {showNavigation && position === current ? (
          <div className="ohmyui-stepper__footer">
            {position > 0 ? (
              <span className="ohmyui-stepper__action">
                <OhmyuiButton
                  variant="ghost"
                  size={size}
                  label={backLabel || texts.back}
                  onClicked={() => goTo(current - 1)}
                />
              </span>
            ) : null}
            <span className="ohmyui-stepper__action ohmyui-stepper__action--forward">
              <OhmyuiButton
                variant={variant === 'neutral' ? 'outline' : variant}
                size={size}
                label={forwardLabel}
                onClicked={() => (isLast ? finish() : goTo(current + 1))}
              />
            </span>
          </div>
        ) : null}
      </div>
    );
  }

  /** A step of the list, with its content in a vertical stepper. */
  function renderStep(step: OhmyuiStepItem, position: number): ReactNode {
    const active = position === current;
    const completed = isStepCompleted(progress, position);
    const opens = !active && stepBlocker(progress, position) === -1;
    return (
      <li
        key={position}
        className={classNames({
          'ohmyui-stepper__item': true,
          'ohmyui-stepper__item--current': active,
          'ohmyui-stepper__item--completed': completed && !active,
          'ohmyui-stepper__item--error': !!step.errorMessage,
        })}
      >
        {opens ? (
          <button
            type="button"
            className="ohmyui-stepper__header ohmyui-stepper__header--link"
            onClick={() => goTo(position)}
          >
            {renderHeader(step, position)}
          </button>
        ) : (
          <span
            className="ohmyui-stepper__header"
            aria-current={active ? 'step' : undefined}
          >
            {renderHeader(step, position)}
          </span>
        )}
        <span
          className={classNames({
            'ohmyui-stepper__connector': true,
            'ohmyui-stepper__connector--done': completed,
          })}
          aria-hidden="true"
        />
        {vertical ? (
          <div className="ohmyui-stepper__collapse" inert={!active}>
            <div className="ohmyui-stepper__clip">
              {renderPanel(step, position)}
            </div>
          </div>
        ) : null}
      </li>
    );
  }

  const classes = classNames({
    'ohmyui-stepper': true,
    [`ohmyui-stepper--${variant}`]: true,
    [`ohmyui-stepper--${size}`]: true,
    [`ohmyui-stepper--${orientation}`]: true,
    [`ohmyui-stepper--label-${labelPosition}`]: !vertical,
    'ohmyui-stepper--moved': visited.moved,
  });
  return createElement(
    'ohmyui-stepper',
    null,
    <div ref={stepperRef} className={classes}>
      <ol
        className="ohmyui-stepper__list"
        aria-label={ariaLabel || texts.label}
      >
        {steps.map(renderStep)}
      </ol>
      {vertical ? null : (
        <>
          <div className="ohmyui-stepper__summary" aria-hidden="true">
            <span className="ohmyui-stepper__summary-count">
              {interpolate(texts.step, {
                index: current + 1,
                total: steps.length,
              })}
            </span>
            <span className="ohmyui-stepper__summary-label">
              {steps[current]?.label ?? ''}
            </span>
          </div>
          <div className="ohmyui-stepper__panels">{steps.map(renderPanel)}</div>
        </>
      )}
    </div>,
  );
}
