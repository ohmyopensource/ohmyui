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
 * @file step-progress.spec.ts
 * @description Unit tests of the progress of a stepper: the active step kept
 * within the steps, the completed steps and the step that blocks a linear
 * stepper.
 */

import { describe, expect, it } from 'vitest';
import {
  clampStep,
  isStepCompleted,
  stepBlocker,
  type StepProgress,
} from './step-progress.js';

/** Progress of a linear stepper with three steps, on the first one. */
const start: StepProgress = {
  completed: [undefined, undefined, undefined],
  current: 0,
  furthest: 0,
  linear: true,
};

describe('clampStep', () => {
  it('should keep the active step within the steps', () => {
    expect(clampStep(1, 3)).toBe(1);
    expect(clampStep(9, 3)).toBe(2);
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(1.8, 3)).toBe(1);
    expect(clampStep(NaN, 3)).toBe(0);
    expect(clampStep(2, 0)).toBe(0);
  });
});

describe('isStepCompleted', () => {
  it('should complete the steps before the furthest one', () => {
    const progress = { ...start, furthest: 2 };
    expect(isStepCompleted(progress, 0)).toBe(true);
    expect(isStepCompleted(progress, 1)).toBe(true);
    expect(isStepCompleted(progress, 2)).toBe(false);
  });

  it('should follow the state set by the application', () => {
    const progress = { ...start, completed: [false, null, true], furthest: 2 };
    expect(isStepCompleted(progress, 0)).toBe(false);
    expect(isStepCompleted(progress, 1)).toBe(true);
    expect(isStepCompleted(progress, 2)).toBe(true);
  });
});

describe('stepBlocker', () => {
  it('should let the user reach the step after the active one', () => {
    expect(stepBlocker(start, 1)).toBe(-1);
    expect(stepBlocker(start, 2)).toBe(1);
  });

  it('should let the user reach the steps after the completed ones', () => {
    expect(stepBlocker({ ...start, furthest: 2 }, 2)).toBe(-1);
    expect(stepBlocker({ ...start, completed: [null, true, null] }, 2)).toBe(
      -1,
    );
  });

  it('should stop on the active step when it is not completed', () => {
    const progress = { ...start, completed: [false, null, null] };
    expect(stepBlocker(progress, 1)).toBe(0);
    expect(stepBlocker(progress, 2)).toBe(0);
  });

  it('should always let the user go back', () => {
    const progress = { ...start, completed: [false, null, null], current: 2 };
    expect(stepBlocker(progress, 0)).toBe(-1);
  });

  it('should check every step before the end', () => {
    const progress = { ...start, completed: [false, null, null], current: 2 };
    expect(stepBlocker({ ...progress, furthest: 2 }, 3)).toBe(-1);
    expect(stepBlocker({ ...progress, furthest: 2 }, 3, 0)).toBe(0);
  });

  it('should block nothing when the stepper is not linear', () => {
    const progress = { ...start, completed: [false, false], linear: false };
    expect(stepBlocker(progress, 2)).toBe(-1);
  });
});
