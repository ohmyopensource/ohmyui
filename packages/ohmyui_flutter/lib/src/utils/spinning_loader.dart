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
import 'looping.dart';

/// Loader icon that turns. It also turns when the user reduces the motion,
/// because it tells that something is loading.
class SpinningLoader extends StatelessWidget {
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
  Widget build(BuildContext context) {
    return Looping(
      duration: const Duration(milliseconds: 800),
      slowDuration: Duration(milliseconds: slowsDown ? 1600 : 800),
      builder: (BuildContext context, Animation<double> progress) =>
          RotationTransition(
            turns: progress,
            child: Icon(OhmyuiIcons.loaderCircle, size: size, color: color),
          ),
    );
  }
}
