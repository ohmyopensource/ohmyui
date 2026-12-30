// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fab_style.dart
// @description What OhmyuiFab and OhmyuiSpeedDial share: the colors, the size
// of the button and its place in a corner of the page.

import 'package:flutter/widgets.dart';

import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/neutral_set.dart';
import 'fab_options.dart';

/// Colors of a [variant].
OhmyuiColorSet fabColorsOf(OhmyuiColors colors, OhmyuiFabVariant variant) =>
    switch (variant) {
      OhmyuiFabVariant.primary => colors.primary,
      OhmyuiFabVariant.secondary => colors.secondary,
      OhmyuiFabVariant.tertiary => colors.tertiary,
      OhmyuiFabVariant.success => colors.success,
      OhmyuiFabVariant.warning => colors.warning,
      OhmyuiFabVariant.error => colors.error,
      OhmyuiFabVariant.info => colors.info,
      OhmyuiFabVariant.neutral => neutralSetOf(colors),
    };

/// Diameter of a round button, in pixels.
double fabDiameterOf(OhmyuiFabSize size) => switch (size) {
  OhmyuiFabSize.sm => OhmyuiTokens.spacing10,
  OhmyuiFabSize.md => OhmyuiTokens.spacing14,
  OhmyuiFabSize.lg => OhmyuiTokens.spacing16,
};

/// Puts a button in its place, with the size of its content.
class FabPlace extends StatelessWidget {
  /// Creates the place of a button.
  const FabPlace({super.key, required this.placement, required this.child});

  /// Space between a corner of the page and the button.
  static const double _offset = OhmyuiTokens.spacing6;

  /// Where the button is.
  final OhmyuiFabPlacement placement;

  /// The button.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final AlignmentGeometry? corner = switch (placement) {
      OhmyuiFabPlacement.inline => null,
      OhmyuiFabPlacement.bottomEnd => AlignmentDirectional.bottomEnd,
      OhmyuiFabPlacement.bottomStart => AlignmentDirectional.bottomStart,
      OhmyuiFabPlacement.topEnd => AlignmentDirectional.topEnd,
      OhmyuiFabPlacement.topStart => AlignmentDirectional.topStart,
    };
    if (corner == null) {
      return Align(widthFactor: 1, heightFactor: 1, child: child);
    }
    // The parts of the screen that the device covers, with the keyboard.
    final EdgeInsets covered =
        MediaQuery.paddingOf(context) +
        EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom);
    return Align(
      alignment: corner,
      child: Padding(
        padding: covered + const EdgeInsets.all(_offset),
        child: child,
      ),
    );
  }
}
