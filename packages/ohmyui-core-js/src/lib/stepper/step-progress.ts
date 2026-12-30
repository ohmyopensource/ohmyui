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
 * @file step-progress.ts
 * @description Progress of a stepper: the active step kept within the steps,
 * the steps that are completed and the step that keeps a linear stepper from
 * moving forward.
 */

/** Progress of a stepper. */
export interface StepProgress {
  /**
   * State of each step set by the application: whether it is completed, or
   * null or `undefined` to complete it once the user moves past it.
   */
  completed: readonly (boolean | null | undefined)[];
  /** Index of the active step. */
  current: number;
  /**
   * Index of the furthest step opened so far, or the number of steps once the
   * stepper is finished: the steps before it are completed.
   */
  furthest: number;
  /** Whether a step opens only when the steps before it are completed. */
  linear: boolean;
}

/**
 * Index of the active step, within the steps.
 *
 * @param index Index asked for.
 * @param count Number of steps.
 */
export function clampStep(index: number, count: number): number {
  const step = Math.floor(index) || 0;
  return Math.min(Math.max(step, 0), Math.max(count - 1, 0));
}

/**
 * Whether a step is completed.
 *
 * @param progress Progress of the stepper.
 * @param index Index of the step.
 */
export function isStepCompleted(
  progress: StepProgress,
  index: number,
): boolean {
  return progress.completed[index] ?? index < progress.furthest;
}

/**
 * Index of the first step that keeps a linear stepper from reaching another
 * one, or -1 when nothing does. The active step is completed by moving past
 * it, unless the application says that it is not.
 *
 * @param progress Progress of the stepper.
 * @param target Index of the step to reach, or the number of steps to finish.
 * @param from Index of the first step to check, the active one by default.
 */
export function stepBlocker(
  progress: StepProgress,
  target: number,
  from: number = progress.current,
): number {
  const { completed, current, linear } = progress;
  if (!linear || target <= current) return -1;
  for (let index = from; index < target; index++) {
    const done =
      index === current
        ? completed[index] !== false
        : isStepCompleted(progress, index);
    if (!done) return index;
  }
  return -1;
}
