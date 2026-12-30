// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file relative_clock.dart
// @description Clock of every time written relative to now: it ticks every 15
// seconds while at least one of them follows it, and when the user comes back to
// the application.

import 'dart:async';

import 'package:flutter/widgets.dart';

/// Clock of all the relative times of the application, so that a page with
/// hundreds of them has one timer.
final RelativeClock relativeClock = RelativeClock();

/// Current time, which calls its listeners at every tick.
class RelativeClock extends ChangeNotifier with WidgetsBindingObserver {
  /// Time between two ticks.
  static const Duration interval = Duration(seconds: 15);

  /// Reads the time of the device. The tests replace it.
  @visibleForTesting
  DateTime Function() readTime = DateTime.now;

  Timer? _timer;
  late DateTime _time;

  /// Current time: the one of the last tick while the clock runs, so that the
  /// times of a page agree.
  DateTime get now => _timer == null ? readTime() : _time;

  @override
  void addListener(VoidCallback listener) {
    if (!hasListeners) _start();
    super.addListener(listener);
  }

  @override
  void removeListener(VoidCallback listener) {
    super.removeListener(listener);
    if (!hasListeners) _stop();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // The timers of an application in background can stop.
    if (state == AppLifecycleState.resumed) _tick();
  }

  void _start() {
    _time = readTime();
    _timer = Timer.periodic(interval, (Timer timer) => _tick());
    WidgetsBinding.instance.addObserver(this);
  }

  void _stop() {
    _timer?.cancel();
    _timer = null;
    WidgetsBinding.instance.removeObserver(this);
  }

  void _tick() {
    _time = readTime();
    notifyListeners();
  }
}
