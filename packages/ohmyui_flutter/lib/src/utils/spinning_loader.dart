// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file spinning_loader.dart
// @description Loader icon that turns while something loads.

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import 'motion.dart';

/// Loader icon that turns. It also turns when the user reduces the motion,
/// because it tells that something is loading.
class SpinningLoader extends StatefulWidget {
  /// Creates a loader.
  const SpinningLoader({
    super.key,
    this.size,
    this.color,
    this.slowsDown = false,
  });

  /// Size of the icon. When null, the one of the closest [IconTheme].
  final double? size;

  /// Color of the icon. When null, the one of the closest [IconTheme].
  final Color? color;

  /// Whether it turns more slowly when the user reduces the motion.
  final bool slowsDown;

  @override
  State<SpinningLoader> createState() => _SpinningLoaderState();
}

class _SpinningLoaderState extends State<SpinningLoader>
    with SingleTickerProviderStateMixin {
  late final AnimationController _turns = AnimationController(vsync: this);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final Duration duration = Duration(
      milliseconds: widget.slowsDown && reducesMotionOf(context) ? 1600 : 800,
    );
    if (_turns.duration == duration) return;
    _turns
      ..duration = duration
      ..repeat();
  }

  @override
  void dispose() {
    _turns.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return RotationTransition(
      turns: _turns,
      child: Icon(
        OhmyuiIcons.loaderCircle,
        size: widget.size,
        color: widget.color,
      ),
    );
  }
}
