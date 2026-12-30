// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typing_watch.dart
// @description Tells when the user starts writing a message and, after a pause,
// that the user stopped.

import 'dart:async';

import 'package:flutter/foundation.dart';

/// Tells the starts and the stops of a user who writes.
class TypingWatch {
  /// Creates the watch of a field.
  TypingWatch(this._onChanged);

  /// Called when the user starts and stops writing.
  final ValueChanged<bool> _onChanged;

  Timer? _timer;

  /// The user writes. The user stops after a [pause] without another call.
  void write(Duration pause) {
    final bool isStart = _timer == null;
    _timer?.cancel();
    _timer = Timer(pause, stop);
    if (isStart) _onChanged(true);
  }

  /// The user stopped: the message is sent, or the field is empty.
  void stop() {
    if (_timer == null) return;
    dispose();
    _onChanged(false);
  }

  /// Forgets the pause, without a call: the field goes away.
  void dispose() {
    _timer?.cancel();
    _timer = null;
  }
}
