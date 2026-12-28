// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file overlay_fit.dart
// @description Place of a panel next to its anchor: it moves to the opposite
// side, or to another alignment, when the ones that are asked do not fit in the
// screen.

import 'package:flutter/widgets.dart';

/// Side of the anchor where a panel opens.
enum OverlaySide {
  /// Above the anchor.
  top,

  /// Below the anchor.
  bottom,

  /// On the left of the anchor.
  left,

  /// On the right of the anchor.
  right;

  /// Whether the panel is above or below the anchor.
  bool get isVertical => this == top || this == bottom;

  /// Side in front of this one.
  OverlaySide get opposite => switch (this) {
    top => bottom,
    bottom => top,
    left => right,
    right => left,
  };
}

/// Edge of the anchor that a panel is aligned with: the start is the left one,
/// or the top one for a panel on the left or on the right.
enum OverlayAlign {
  /// Left or top edge.
  start,

  /// Center.
  center,

  /// Right or bottom edge.
  end,
}

/// Side and alignment of a panel.
typedef OverlayFit = ({OverlaySide side, OverlayAlign align});

/// Side of a panel and its top left corner.
typedef OverlayPlacement = ({OverlaySide side, Offset position});

/// Space for a panel between its [anchor] and the edge of the [screen],
/// [offset] pixels away from the anchor.
double overlayRoom({
  required Rect anchor,
  required Rect screen,
  required OverlaySide side,
  required double offset,
}) =>
    switch (side) {
      OverlaySide.top => anchor.top - screen.top,
      OverlaySide.bottom => screen.bottom - anchor.bottom,
      OverlaySide.left => anchor.left - screen.left,
      OverlaySide.right => screen.right - anchor.right,
    } -
    offset;

/// Side and alignment that keep a panel of the size of [overlay] inside the
/// [screen], [offset] pixels away from its [anchor].
OverlayFit fitOverlay({
  required Rect anchor,
  required Size overlay,
  required Rect screen,
  required OverlaySide side,
  required OverlayAlign align,
  required double offset,
}) {
  double roomOn(OverlaySide side) =>
      overlayRoom(anchor: anchor, screen: screen, side: side, offset: offset);
  final double needed = side.isVertical ? overlay.height : overlay.width;
  final bool moves =
      roomOn(side) < needed && roomOn(side.opposite) > roomOn(side);

  bool fits(OverlayAlign align) =>
      _fitsAlong(anchor, overlay, screen, side, align);

  return (
    side: moves ? side.opposite : side,
    align: <OverlayAlign>[
      align,
      OverlayAlign.start,
      OverlayAlign.end,
      OverlayAlign.center,
    ].firstWhere(fits, orElse: () => align),
  );
}

/// Top left corner of a panel in the place [fit], moved along its anchor when
/// it would leave the [screen].
Offset overlayPosition({
  required Rect anchor,
  required Size overlay,
  required Rect screen,
  required OverlayFit fit,
  required double offset,
}) {
  final Offset aligned = _alignedOffset(anchor, overlay, fit.side, fit.align);
  double inside(double start, double size, double from, double to) =>
      start + size > to
      ? (to - size < from ? from : to - size)
      : (start < from ? from : start);
  final double left = inside(
    aligned.dx,
    overlay.width,
    screen.left,
    screen.right,
  );
  final double top = inside(
    aligned.dy,
    overlay.height,
    screen.top,
    screen.bottom,
  );
  return switch (fit.side) {
    OverlaySide.top => Offset(left, anchor.top - offset - overlay.height),
    OverlaySide.bottom => Offset(left, anchor.bottom + offset),
    OverlaySide.left => Offset(anchor.left - offset - overlay.width, top),
    OverlaySide.right => Offset(anchor.right + offset, top),
  };
}

/// Puts a panel of the size of [overlay] next to its [anchor], [offset] pixels
/// away and inside the [screen].
///
/// The panel moves to the opposite side when its own has no room and the other
/// one has more. A panel that fits neither on the left nor on the right, as on
/// a phone, goes below the anchor or above it. Along the anchor it takes the
/// alignment with the other edge when only that one fits, or else it slides
/// inside the screen.
OverlayPlacement placeOverlay({
  required Rect anchor,
  required Size overlay,
  required Rect screen,
  required OverlaySide side,
  required OverlayAlign align,
  required double offset,
}) {
  double roomOn(OverlaySide side) =>
      overlayRoom(anchor: anchor, screen: screen, side: side, offset: offset);
  OverlaySide roomier(OverlaySide side, double needed) =>
      roomOn(side) < needed && roomOn(side.opposite) > roomOn(side)
      ? side.opposite
      : side;
  final OverlaySide beside = roomier(side, overlay.width);
  final OverlaySide placed = side.isVertical
      ? roomier(side, overlay.height)
      : roomOn(beside) < overlay.width
      ? roomier(OverlaySide.bottom, overlay.height)
      : beside;

  final OverlayAlign other = switch (align) {
    OverlayAlign.start => OverlayAlign.end,
    OverlayAlign.center => OverlayAlign.center,
    OverlayAlign.end => OverlayAlign.start,
  };
  bool fits(OverlayAlign align) =>
      _fitsAlong(anchor, overlay, screen, placed, align);

  return (
    side: placed,
    position: overlayPosition(
      anchor: anchor,
      overlay: overlay,
      screen: screen,
      fit: (side: placed, align: !fits(align) && fits(other) ? other : align),
      offset: offset,
    ),
  );
}

/// Whether a panel that is aligned with its anchor along [side] stays inside
/// the screen in that direction.
bool _fitsAlong(
  Rect anchor,
  Size overlay,
  Rect screen,
  OverlaySide side,
  OverlayAlign align,
) {
  final Offset position = _alignedOffset(anchor, overlay, side, align);
  return side.isVertical
      ? position.dx >= screen.left &&
            position.dx + overlay.width <= screen.right
      : position.dy >= screen.top &&
            position.dy + overlay.height <= screen.bottom;
}

/// Position of a panel that is aligned with its anchor along [side]. The other
/// coordinate is the one of the anchor.
Offset _alignedOffset(
  Rect anchor,
  Size overlay,
  OverlaySide side,
  OverlayAlign align,
) {
  final Offset space = anchor.size - overlay as Offset;
  final double part = switch (align) {
    OverlayAlign.start => 0,
    OverlayAlign.center => 0.5,
    OverlayAlign.end => 1,
  };
  return side.isVertical
      ? anchor.topLeft + Offset(space.dx * part, 0)
      : anchor.topLeft + Offset(0, space.dy * part);
}
