// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file anchored_layout_test.dart
// @description Unit tests of AnchoredLayout: the side of a panel, its place
// along the anchor and its size.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/anchored_layout.dart';
import 'package:ohmyui_flutter/src/utils/overlay_fit.dart';

const Size _screen = Size(300, 400);
const Size _panel = Size(120, 50);

AnchoredLayout _layout(
  OverlaySide side, {
  double left = 100,
  double top = 100,
  OverlayAlign align = OverlayAlign.center,
  double width = 120,
  bool fillsWidth = false,
  bool coversAnchor = false,
  PlacedSide? placed,
}) => AnchoredLayout(
  anchor: Rect.fromLTWH(left, top, 100, 40),
  covered: const EdgeInsets.only(bottom: 20),
  side: side,
  align: align,
  width: width,
  fillsWidth: fillsWidth,
  coversAnchor: coversAnchor,
  placed: placed,
);

void main() {
  test('should put the panel on its side, or on the opposite one', () {
    final PlacedSide placed = PlacedSide();
    Offset place(OverlaySide side, {double left = 100, double top = 100}) =>
        _layout(
          side,
          left: left,
          top: top,
          placed: placed,
        ).getPositionForChild(_screen, _panel);

    expect(place(OverlaySide.bottom), const Offset(90, 148));
    expect(placed.value, OverlaySide.bottom);
    expect(place(OverlaySide.top), const Offset(90, 42));
    expect(placed.value, OverlaySide.top);
    expect(place(OverlaySide.bottom, top: 330), const Offset(90, 272));
    expect(placed.value, OverlaySide.top);
    expect(place(OverlaySide.left, left: 20), const Offset(128, 95));
    expect(placed.value, OverlaySide.right);
  });

  test('should go below where there is no room beside the anchor', () {
    final PlacedSide placed = PlacedSide();
    expect(
      _layout(
        OverlaySide.right,
        placed: placed,
      ).getPositionForChild(_screen, _panel),
      const Offset(90, 148),
    );
    expect(placed.value, OverlaySide.bottom);
  });

  test('should stay inside the screen along the anchor', () {
    double leftOf(double left, OverlayAlign align) => _layout(
      OverlaySide.bottom,
      left: left,
      align: align,
    ).getPositionForChild(_screen, _panel).dx;

    expect(leftOf(100, OverlayAlign.start), 100);
    expect(leftOf(100, OverlayAlign.end), 80);
    // Aligned with the other edge.
    expect(leftOf(180, OverlayAlign.start), 160);
    // Moved along the anchor.
    expect(leftOf(195, OverlayAlign.center), 172);
  });

  test('should limit the panel to the space of the screen', () {
    final BoxConstraints screen = BoxConstraints.tight(_screen);
    expect(
      _layout(
        OverlaySide.bottom,
        width: 320,
        fillsWidth: true,
      ).getConstraintsForChild(screen),
      const BoxConstraints(minWidth: 284, maxWidth: 284, maxHeight: 224),
    );
    expect(
      _layout(OverlaySide.right, width: 60).getConstraintsForChild(screen),
      const BoxConstraints(maxWidth: 60, maxHeight: 364),
    );
  });

  test('should cover the anchor where no side has room', () {
    final AnchoredLayout layout = _layout(
      OverlaySide.bottom,
      top: 180,
      coversAnchor: true,
    );
    // All the space of the screen, without the part that is covered.
    expect(
      layout.getConstraintsForChild(BoxConstraints.tight(_screen)).maxHeight,
      364,
    );
    expect(layout.getPositionForChild(_screen, const Size(120, 300)).dy, 8);
    expect(layout.getPositionForChild(_screen, _panel).dy, 228);
  });
}
