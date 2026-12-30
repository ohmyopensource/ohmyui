// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file overlay_fit_test.dart
// @description Unit tests of the place of a panel next to its anchor: the side
// and the alignment kept or changed, and the position inside the screen.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/overlay_fit.dart';

const Rect _screen = Rect.fromLTWH(0, 0, 1000, 800);
const Size _panel = Size(200, 120);

/// Anchor of 100 × 40 pixels at the given point.
Rect _anchorAt(double left, double top) => Rect.fromLTWH(left, top, 100, 40);

OverlayFit _fit(
  Rect anchor,
  OverlaySide side,
  OverlayAlign align, {
  Rect screen = _screen,
}) => fitOverlay(
  anchor: anchor,
  overlay: _panel,
  screen: screen,
  side: side,
  align: align,
  offset: 8,
);

Offset _positionOf(Rect anchor, OverlaySide side, OverlayAlign align) =>
    overlayPosition(
      anchor: anchor,
      overlay: _panel,
      screen: _screen,
      fit: (side: side, align: align),
      offset: 8,
    );

void main() {
  test('should keep the side and the alignment that fit', () {
    final Rect anchor = _anchorAt(400, 300);
    expect(_fit(anchor, OverlaySide.bottom, OverlayAlign.end), (
      side: OverlaySide.bottom,
      align: OverlayAlign.end,
    ));
    expect(_fit(anchor, OverlaySide.left, OverlayAlign.center), (
      side: OverlaySide.left,
      align: OverlayAlign.center,
    ));
  });

  test('should move to the opposite side when it has more room', () {
    OverlaySide sideOf(
      Rect anchor,
      OverlaySide side, {
      Rect screen = _screen,
    }) => _fit(anchor, side, OverlayAlign.start, screen: screen).side;

    expect(sideOf(_anchorAt(400, 720), OverlaySide.bottom), OverlaySide.top);
    expect(sideOf(_anchorAt(850, 300), OverlaySide.right), OverlaySide.left);
    expect(
      sideOf(
        _anchorAt(400, 10),
        OverlaySide.bottom,
        screen: const Rect.fromLTWH(0, 0, 1000, 100),
      ),
      OverlaySide.bottom,
    );
  });

  test('should take the first alignment that fits', () {
    OverlayAlign alignOf(double left, OverlayAlign align, {double? width}) =>
        _fit(
          _anchorAt(left, 300),
          OverlaySide.bottom,
          align,
          screen: Rect.fromLTWH(0, 0, width ?? 1000, 800),
        ).align;

    expect(alignOf(880, OverlayAlign.start), OverlayAlign.end);
    expect(alignOf(20, OverlayAlign.end), OverlayAlign.start);
    expect(alignOf(20, OverlayAlign.center), OverlayAlign.start);
    expect(alignOf(20, OverlayAlign.center, width: 150), OverlayAlign.center);
  });

  test('should put the panel next to the anchor, inside the screen', () {
    final Rect anchor = _anchorAt(400, 300);
    expect(
      _positionOf(anchor, OverlaySide.bottom, OverlayAlign.start),
      const Offset(400, 348),
    );
    expect(
      _positionOf(anchor, OverlaySide.top, OverlayAlign.center),
      const Offset(350, 172),
    );
    expect(
      _positionOf(anchor, OverlaySide.right, OverlayAlign.end),
      const Offset(508, 220),
    );
    expect(
      _positionOf(anchor, OverlaySide.left, OverlayAlign.center),
      const Offset(192, 260),
    );
    expect(
      _positionOf(_anchorAt(900, 300), OverlaySide.bottom, OverlayAlign.start),
      const Offset(800, 348),
    );
  });
}
