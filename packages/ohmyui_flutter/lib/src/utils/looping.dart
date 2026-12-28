// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file looping.dart
// @description Animation that starts again without a stop, for what is loading.

import 'package:flutter/widgets.dart';

import 'motion.dart';

/// Builds an animation that goes from 0 to 1 and starts again.
///
/// It also runs when the user reduces the motion, because it tells that
/// something is loading, but more slowly when it has a [slowDuration].
class Looping extends StatefulWidget {
  /// Creates an animation.
  const Looping({
    super.key,
    required this.duration,
    this.slowDuration,
    required this.builder,
  });

  /// Time of a round.
  final Duration duration;

  /// Time of a round when the user reduces the motion. When null, the
  /// [duration].
  final Duration? slowDuration;

  /// Draws the animation.
  final Widget Function(BuildContext context, Animation<double> progress)
  builder;

  @override
  State<Looping> createState() => _LoopingState();
}

class _LoopingState extends State<Looping> with SingleTickerProviderStateMixin {
  late final AnimationController _progress = AnimationController(vsync: this);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _updateDuration();
  }

  @override
  void didUpdateWidget(Looping oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateDuration();
  }

  @override
  void dispose() {
    _progress.dispose();
    super.dispose();
  }

  void _updateDuration() {
    final Duration duration = reducesMotionOf(context)
        ? widget.slowDuration ?? widget.duration
        : widget.duration;
    if (_progress.duration == duration) return;
    _progress
      ..duration = duration
      ..repeat();
  }

  @override
  Widget build(BuildContext context) => widget.builder(context, _progress);
}
