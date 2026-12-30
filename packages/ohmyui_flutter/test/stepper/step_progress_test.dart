// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file step_progress_test.dart
// @description Unit tests of the progress of a stepper: the active step, the
// completed steps and the one that blocks a linear stepper.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/stepper/step_progress.dart';

/// Progress of a linear stepper with three steps.
StepProgress _progress({
  List<bool?> completed = const <bool?>[null, null, null],
  int current = 0,
  int furthest = 0,
  bool isLinear = true,
}) => (
  completed: completed,
  current: current,
  furthest: furthest,
  isLinear: isLinear,
);

void main() {
  test('should keep the active step within the steps', () {
    expect(clampStep(1, 3), 1);
    expect(clampStep(9, 3), 2);
    expect(clampStep(-1, 3), 0);
    expect(clampStep(2, 0), 0);
  });

  test('should complete the steps before the furthest one', () {
    final StepProgress progress = _progress(furthest: 2);
    expect(isStepCompleted(progress, 1), isTrue);
    expect(isStepCompleted(progress, 2), isFalse);
  });

  test('should follow the state that the application gives', () {
    final StepProgress progress = _progress(
      completed: <bool?>[false, null, true],
      furthest: 2,
    );
    expect(isStepCompleted(progress, 0), isFalse);
    expect(isStepCompleted(progress, 1), isTrue);
    expect(isStepCompleted(progress, 2), isTrue);
  });

  test('should let the user reach the step after the completed ones', () {
    expect(stepBlocker(_progress(), 1), isNull);
    expect(stepBlocker(_progress(), 2), 1);
    expect(stepBlocker(_progress(furthest: 2), 2), isNull);
    expect(
      stepBlocker(_progress(completed: <bool?>[null, true, null]), 2),
      isNull,
    );
  });

  test('should stop on the active step when it is not completed', () {
    const List<bool?> completed = <bool?>[false, null, null];
    expect(stepBlocker(_progress(completed: completed), 1), 0);
    expect(stepBlocker(_progress(completed: completed), 2), 0);
    expect(stepBlocker(_progress(completed: completed, current: 2), 0), isNull);
    expect(
      stepBlocker(_progress(completed: completed, isLinear: false), 2),
      isNull,
    );
  });

  test('should check every step before the end', () {
    final StepProgress progress = _progress(
      completed: <bool?>[false, null, null],
      current: 2,
      furthest: 2,
    );
    expect(stepBlocker(progress, 3), isNull);
    expect(stepBlocker(progress, 3, from: 0), 0);
  });
}
