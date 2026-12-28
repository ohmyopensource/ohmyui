// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file anchored_layout.dart
// @description Place of a panel next to its anchor, such as a tooltip or a
// popover: on the side that has room, away from the edges of the screen.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import 'overlay_fit.dart';

/// Side where a panel is.
///
/// The layout chooses it: the animation of the panel reads it from the next
/// frame, when the panel starts to be visible.
class PlacedSide {
  /// Side, null before the first layout.
  OverlaySide? value;
}

/// Puts a panel next to its anchor.
class AnchoredLayout extends SingleChildLayoutDelegate {
  /// Creates the layout of a panel.
  const AnchoredLayout({
    required this.anchor,
    required this.covered,
    required this.side,
    this.align = OverlayAlign.center,
    required this.width,
    this.fillsWidth = false,
    this.offset = _gap,
    this.coversAnchor = false,
    this.placed,
  });

  /// Space between the panel and the edges of the screen.
  static const double _gap = OhmyuiTokens.spacing2;

  /// Place of the anchor on the screen.
  final Rect anchor;

  /// Parts of the screen that the device covers.
  final EdgeInsets covered;

  /// Side of the anchor where the panel opens.
  final OverlaySide side;

  /// Alignment of the panel along the anchor.
  final OverlayAlign align;

  /// Highest width of the panel.
  final double width;

  /// Whether the panel is always as wide as [width], where the screen has room.
  final bool fillsWidth;

  /// Space between the anchor and the panel.
  final double offset;

  /// Whether the panel covers a part of the anchor where neither side has room
  /// for it. When false, it gets lower.
  final bool coversAnchor;

  /// Gets the side where the panel is.
  final PlacedSide? placed;

  Rect _screenOf(Size size) =>
      covered.deflateRect(Offset.zero & size).deflate(_gap);

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    final Rect screen = _screenOf(constraints.biggest);
    double roomOn(OverlaySide side) =>
        overlayRoom(anchor: anchor, screen: screen, side: side, offset: offset);
    final double panelWidth = math.max(0, math.min(width, screen.width));
    final bool isBeside =
        !side.isVertical &&
        math.max(roomOn(side), roomOn(side.opposite)) >= panelWidth;
    return BoxConstraints(
      minWidth: fillsWidth ? panelWidth : 0,
      maxWidth: panelWidth,
      maxHeight: math.max(
        0,
        isBeside || coversAnchor
            ? screen.height
            : math.max(roomOn(OverlaySide.top), roomOn(OverlaySide.bottom)),
      ),
    );
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    final Rect screen = _screenOf(size);
    final OverlayPlacement placement = placeOverlay(
      anchor: anchor,
      overlay: childSize,
      screen: screen,
      side: side,
      align: align,
      offset: offset,
    );
    placed?.value = placement.side;
    final Offset position = placement.position;
    if (!coversAnchor) return position;
    final double lowest = math.max(
      screen.top,
      screen.bottom - childSize.height,
    );
    return Offset(position.dx, position.dy.clamp(screen.top, lowest));
  }

  @override
  bool shouldRelayout(AnchoredLayout oldDelegate) =>
      anchor != oldDelegate.anchor ||
      covered != oldDelegate.covered ||
      side != oldDelegate.side ||
      align != oldDelegate.align ||
      width != oldDelegate.width ||
      fillsWidth != oldDelegate.fillsWidth ||
      offset != oldDelegate.offset ||
      coversAnchor != oldDelegate.coversAnchor ||
      placed != oldDelegate.placed;
}
