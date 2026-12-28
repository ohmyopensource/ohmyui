// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file step_progress.dart
// @description Progress of a stepper: the active step kept within the steps,
// the completed steps and the one that keeps a linear stepper from going on.

import 'dart:math' as math;

/// Progress of a stepper.
///
/// `completed` is the state that the application gives to each step, null to
/// complete it once the user moves past it. `furthest` is the furthest step
/// opened so far, or the number of steps once the stepper is finished.
typedef StepProgress = ({
  List<bool?> completed,
  int current,
  int furthest,
  bool isLinear,
});

/// Index of the active step, within [count] steps.
int clampStep(int index, int count) =>
    index.clamp(0, math.max(count - 1, 0)).toInt();

/// Whether the step at an [index] is completed.
bool isStepCompleted(StepProgress progress, int index) =>
    progress.completed[index] ?? index < progress.furthest;

/// Index of the first step that keeps a linear stepper from reaching the
/// [target], or null when nothing does. With the number of steps as the target
/// it is the one that keeps the stepper from finishing.
///
/// It looks at the steps [from] the active one on, or from another one. The
/// active step is completed by moving past it, unless the application says that
/// it is not.
int? stepBlocker(StepProgress progress, int target, {int? from}) {
  final int current = progress.current;
  if (!progress.isLinear || target <= current) return null;
  for (int index = from ?? current; index < target; index++) {
    final bool isDone = index == current
        ? progress.completed[index] ?? true
        : isStepCompleted(progress, index);
    if (!isDone) return index;
  }
  return null;
}
