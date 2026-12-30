// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list_layout.dart
// @description Place of the list of a control: below it, or above it where
// there is more space.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';

/// Side of a control where its list is.
///
/// A list with a search gets shorter while the user types: with the same object
/// at each layout, it stays on the side where it opened.
class ListSide {
  bool? _isBelow;
}

/// Puts a list below its control, or above it where there is more space, at
/// least as wide as the control.
class ListLayout extends SingleChildLayoutDelegate {
  /// Creates the layout of a list.
  const ListLayout({
    required this.anchor,
    required this.covered,
    required this.direction,
    this.fillsAnchor = false,
    this.side,
  });

  /// Space between the control and the list, and between the list and the edges
  /// of the screen.
  static const double _gap = OhmyuiTokens.spacing1;

  /// Place of the control on the screen.
  final Rect anchor;

  /// Parts of the screen that the device covers.
  final EdgeInsets covered;

  /// Direction of the text.
  final TextDirection direction;

  /// Whether the list is as wide as the control, and never wider.
  final bool fillsAnchor;

  /// Side to keep. When null, each layout chooses it again.
  final ListSide? side;

  double _above() => anchor.top - covered.top - 2 * _gap;

  double _below(double height) =>
      height - covered.bottom - anchor.bottom - 2 * _gap;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    final double above = _above();
    final double below = _below(constraints.maxHeight);
    final double width = math.min(anchor.width, constraints.maxWidth);
    return BoxConstraints(
      minWidth: width,
      maxWidth: fillsAnchor ? width : constraints.maxWidth,
      maxHeight: math.max(0, switch (side?._isBelow) {
        true => below,
        false => above,
        null => math.max(above, below),
      }),
    );
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    final double below = _below(size.height);
    final bool isBelow =
        side?._isBelow ?? (childSize.height <= below || below >= _above());
    side?._isBelow = isBelow;
    final double start = direction == TextDirection.ltr
        ? anchor.left
        : anchor.right - childSize.width;
    return Offset(
      start.clamp(0, math.max(0, size.width - childSize.width)),
      isBelow ? anchor.bottom + _gap : anchor.top - _gap - childSize.height,
    );
  }

  @override
  bool shouldRelayout(ListLayout oldDelegate) =>
      anchor != oldDelegate.anchor ||
      covered != oldDelegate.covered ||
      direction != oldDelegate.direction ||
      fillsAnchor != oldDelegate.fillsAnchor ||
      side != oldDelegate.side;
}
