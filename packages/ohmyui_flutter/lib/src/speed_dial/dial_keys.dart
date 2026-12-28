// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dial_keys.dart
// @description Keys of a speed dial: the moves between its button and its
// actions, on the four sides, that skip the disabled actions.

import 'package:flutter/services.dart';

import '../utils/overlay_fit.dart';

/// Index of the first action that can be chosen, or -1.
int firstDialAction(List<bool> disabled) => _nextEnabled(disabled, -1, 1);

/// Index of the action that a [key] moves to, -1 for the button, or null when
/// the key does nothing.
///
/// The actions open on a [side] of the button. The arrow that points away from
/// it moves to the next action and stops at the last one, the opposite arrow
/// moves back up to the button; Home and End go to the first and to the last
/// action. From the button, which is the [current] index -1, only the first
/// arrow moves.
int? dialKeyMove(
  LogicalKeyboardKey key, {
  required OverlaySide side,
  required List<bool> disabled,
  required int current,
}) {
  if (key == _arrowTo(side)) {
    final int next = _nextEnabled(disabled, current, 1);
    return next == -1 ? current : next;
  }
  if (current == -1) return null;
  if (key == _arrowTo(side.opposite)) {
    return _nextEnabled(disabled, current, -1);
  }
  return switch (key) {
    LogicalKeyboardKey.home => firstDialAction(disabled),
    LogicalKeyboardKey.end => _nextEnabled(disabled, disabled.length, -1),
    _ => null,
  };
}

LogicalKeyboardKey _arrowTo(OverlaySide side) => switch (side) {
  OverlaySide.top => LogicalKeyboardKey.arrowUp,
  OverlaySide.bottom => LogicalKeyboardKey.arrowDown,
  OverlaySide.left => LogicalKeyboardKey.arrowLeft,
  OverlaySide.right => LogicalKeyboardKey.arrowRight,
};

/// Index of the next action that can be chosen after [from], or -1.
int _nextEnabled(List<bool> disabled, int from, int step) {
  for (
    int index = from + step;
    index >= 0 && index < disabled.length;
    index += step
  ) {
    if (!disabled[index]) return index;
  }
  return -1;
}
