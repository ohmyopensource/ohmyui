// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list_layout_test.dart
// @description Unit tests of ListLayout: the side of the list, its size and the
// side that it keeps when it gets shorter.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/list_layout.dart';

const Size _screen = Size(300, 400);

ListLayout _layout(
  double top, {
  TextDirection direction = TextDirection.ltr,
  bool fillsAnchor = false,
  ListSide? side,
}) => ListLayout(
  anchor: Rect.fromLTWH(50, top, 100, 40),
  covered: const EdgeInsets.only(bottom: 20),
  direction: direction,
  fillsAnchor: fillsAnchor,
  side: side,
);

void main() {
  test('should put the list where there is more space', () {
    const Size list = Size(120, 200);
    expect(
      _layout(100).getPositionForChild(_screen, list),
      const Offset(50, 144),
    );
    expect(
      _layout(300).getPositionForChild(_screen, list),
      const Offset(50, 96),
    );
    expect(
      _layout(
        100,
        direction: TextDirection.rtl,
      ).getPositionForChild(_screen, list),
      const Offset(30, 144),
    );
  });

  test('should limit the list to the space and to the control', () {
    final BoxConstraints screen = BoxConstraints.tight(_screen);
    expect(
      _layout(100).getConstraintsForChild(screen),
      const BoxConstraints(minWidth: 100, maxWidth: 300, maxHeight: 232),
    );
    expect(
      _layout(100, fillsAnchor: true).getConstraintsForChild(screen),
      const BoxConstraints(minWidth: 100, maxWidth: 100, maxHeight: 232),
    );
  });

  test('should keep the side when the list gets shorter', () {
    final ListSide side = ListSide();
    const Size short = Size(100, 20);
    _layout(300, side: side).getPositionForChild(_screen, const Size(100, 200));
    expect(
      _layout(300, side: side).getPositionForChild(_screen, short),
      const Offset(50, 276),
    );
    expect(
      _layout(300).getPositionForChild(_screen, short),
      const Offset(50, 344),
    );
  });
}
