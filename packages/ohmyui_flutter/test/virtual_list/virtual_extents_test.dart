// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_extents_test.dart
// @description Unit tests of the heights of a virtual list: the rows not
// measured yet, the keys that change, the rows in view and the scroll position
// of a row.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/virtual_list/virtual_extents.dart';

/// Rows with the keys from 0 to [count].
VirtualExtents _rows(int count, {double itemSize = 48}) =>
    VirtualExtents(itemSize)
      ..keys = VirtualKeys(<Object>[
        for (int index = 0; index < count; index++) index,
      ]);

/// Five rows of 50, 120, 50, 50 and 50 pixels.
VirtualExtents _five() => _rows(5)..measure(0, <double>[50, 120, 50, 50, 50]);

void main() {
  group('heights', () {
    test('should be the average for the rows not measured', () {
      final VirtualExtents rows = _rows(10);
      expect(rows.total, 480);
      rows.measure(0, <double>[60, 80]);
      expect(rows.topOf(2), 140);
      expect(rows.total, 140 + 8 * 70);
      // The rows measured later do not move the ones above them.
      rows.measure(5, <double>[100]);
      expect(rows.topOf(5), 140 + 3 * 70);
      expect(rows.total, 140 + 7 * 70 + 100);
    });

    test('should stay with the keys of their rows', () {
      final VirtualExtents rows = _rows(4)
        ..measure(0, <double>[60, 80, 100, 40])
        ..keys = VirtualKeys(const <Object>['new', 1, 2]);
      expect(rows.topOf(1), 90);
      expect(rows.topOf(2), 170);
      expect(rows.total, 270);
      rows.keys = VirtualKeys(const <Object>[]);
      expect(rows.total, 0);
      expect(rows.maxTop(100), 0);
    });

    test('should need a different key for each row', () {
      expect(() => VirtualKeys(<Object>[1, 1]), throwsAssertionError);
    });
  });

  group('rows in view', () {
    test('should be found by their position', () {
      final VirtualExtents rows = _five();
      expect(rows.rowAt(0), 0);
      expect(rows.rowAt(169), 1);
      expect(rows.rowAt(170), 2);
      expect(rows.rowAt(5000), 4);
      expect(_rows(0).rowAt(100), 0);
    });

    test('should be the ones between the top and the bottom', () {
      final VirtualExtents rows = _five();
      expect(rows.visibleAt(0, 100), const OhmyuiVirtualListRange(0, 2));
      expect(rows.visibleAt(60, 200), const OhmyuiVirtualListRange(1, 4));
      // The row that starts at the bottom is not in view.
      expect(rows.visibleAt(0, 50), const OhmyuiVirtualListRange(0, 1));
      expect(rows.visibleAt(0, 0), const OhmyuiVirtualListRange(0, 1));
      expect(_rows(0).visibleAt(0, 100), const OhmyuiVirtualListRange(0, 0));
    });
  });

  group('scroll position', () {
    test('should put a row in its place', () {
      final VirtualExtents rows = _five();
      expect(rows.topFor(2, OhmyuiVirtualListAlign.start, 100), 170);
      expect(rows.topFor(2, OhmyuiVirtualListAlign.end, 100), 120);
      expect(rows.topFor(2, OhmyuiVirtualListAlign.center, 100), 145);
    });

    test('should stay within the list', () {
      final VirtualExtents rows = _five();
      expect(rows.maxTop(100), 220);
      expect(rows.topFor(4, OhmyuiVirtualListAlign.start, 100), 220);
      expect(rows.topFor(0, OhmyuiVirtualListAlign.end, 100), 0);
      expect(rows.topFor(4, OhmyuiVirtualListAlign.start, 1000), 0);
    });

    test('should be the nearest one of a row out of sight', () {
      final VirtualExtents rows = _five();
      expect(rows.nearestAlign(0, 60, 100), OhmyuiVirtualListAlign.start);
      expect(rows.nearestAlign(3, 60, 100), OhmyuiVirtualListAlign.end);
      expect(rows.nearestAlign(2, 150, 100), isNull);
    });
  });
}
