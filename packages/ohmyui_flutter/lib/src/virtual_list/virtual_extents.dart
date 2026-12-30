// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_extents.dart
// @description Heights and tops of the rows of a virtual list, which measures
// only the rows drawn: the others take the average height. It gives the row at
// a position, the rows in view, and the scroll position that shows a row.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';

/// Where a row goes in the view of an `OhmyuiVirtualList` that scrolls to it.
enum OhmyuiVirtualListAlign {
  /// As near as possible: the list does not move for a row in sight.
  auto,

  /// At the top of the view.
  start,

  /// In the middle of the view.
  center,

  /// At the bottom of the view.
  end,
}

/// Rows in view of an `OhmyuiVirtualList`.
@immutable
class OhmyuiVirtualListRange {
  /// Creates the rows from [start] to the one before [end].
  const OhmyuiVirtualListRange(this.start, this.end);

  /// Position of the first row in view, from 0.
  final int start;

  /// Position after the last row in view.
  final int end;

  @override
  bool operator ==(Object other) =>
      other is OhmyuiVirtualListRange &&
      start == other.start &&
      end == other.end;

  @override
  int get hashCode => Object.hash(start, end);

  @override
  String toString() => 'OhmyuiVirtualListRange($start, $end)';
}

/// Keys of the rows of a virtual list, in order.
class VirtualKeys {
  /// Creates the keys of the rows, all different.
  VirtualKeys(this.list, {this.isAnchor})
    : indexes = <Object, int>{
        for (final (int index, Object key) in list.indexed) key: index,
      } {
    assert(
      indexes.length == list.length,
      'Two items of a virtual list have the same key.',
    );
  }

  /// Key of each row.
  final List<Object> list;

  /// Position of the row of each key.
  final Map<Object, int> indexes;

  /// Tells which rows the list can hold on to, to keep its place when others
  /// come or go: not a title, which moves above the new rows of its group. When
  /// null, every row.
  final bool Function(Object key)? isAnchor;
}

/// Heights and tops of the rows of a virtual list, in pixels.
class VirtualExtents {
  /// Creates a list without rows. The rows take [itemSize] until the first ones
  /// are measured.
  VirtualExtents(double itemSize) : _estimate = itemSize;

  VirtualKeys _keys = VirtualKeys(const <Object>[]);

  /// Heights of the measured rows, by their keys.
  Map<Object, double> _heights = <Object, double>{};

  /// Height of the rows not measured yet.
  double _estimate;

  /// Top of each row, and the bottom of the last one.
  final List<double> _tops = <double>[0];

  /// Keys of the rows. The rows that stay keep their heights.
  VirtualKeys get keys => _keys;
  set keys(VirtualKeys value) {
    _keys = value;
    _heights = <Object, double>{
      for (final MapEntry<Object, double>(key: Object row, value: double height)
          in _heights.entries)
        if (value.indexes.containsKey(row)) row: height,
    };
    _estimateFromHeights();
    _placeFrom(0);
  }

  /// Number of rows.
  int get count => _keys.list.length;

  /// Height of all the rows.
  double get total => _tops.last;

  /// Top of the row at an [index], or the bottom of the last one after it.
  double topOf(int index) => _tops[index];

  /// Keeps the measured [heights] of the rows from [first] on.
  void measure(int first, List<double> heights) {
    final bool isFirstTime = _heights.isEmpty;
    int? changed;
    for (final (int offset, double height) in heights.indexed) {
      final Object key = _keys.list[first + offset];
      if (_heights[key] == height) continue;
      _heights[key] = height;
      changed ??= first + offset;
    }
    if (changed == null) return;
    // Later the average does not change with every row drawn, which would move
    // the rows above the view all the time.
    if (isFirstTime) _estimateFromHeights();
    _placeFrom(isFirstTime ? 0 : changed);
  }

  /// The rows not measured yet are as high as the average of the others.
  void _estimateFromHeights() {
    if (_heights.isEmpty) return;
    final double sum = _heights.values.fold(
      0,
      (double sum, double height) => sum + height,
    );
    _estimate = sum / _heights.length;
  }

  void _placeFrom(int index) {
    _tops.length = index + 1;
    for (int row = index; row < count; row++) {
      _tops.add(_tops[row] + (_heights[_keys.list[row]] ?? _estimate));
    }
  }

  /// Index of the row at a position, kept within the rows. It is 0 without
  /// rows.
  int rowAt(double position) {
    int low = 0;
    int high = count - 1;
    while (low < high) {
      final int middle = (low + high + 1) ~/ 2;
      if (_tops[middle] <= position) {
        low = middle;
      } else {
        high = middle - 1;
      }
    }
    return low;
  }

  /// Rows in a view of a [height] at a position, at least one if there is any.
  OhmyuiVirtualListRange visibleAt(double top, double height) {
    if (count == 0) return const OhmyuiVirtualListRange(0, 0);
    final int start = rowAt(top);
    final int last = rowAt(top + height);
    final int end = _tops[last] < top + height ? last + 1 : last;
    return OhmyuiVirtualListRange(start, math.max(end, start + 1));
  }

  /// Highest scroll position of a view of a [height].
  double maxTop(double height) => math.max(0, total - height);

  /// Scroll position that puts the row at an [index] in its place, in a view of
  /// a [height].
  double topFor(int index, OhmyuiVirtualListAlign align, double height) {
    final double free = height - (_tops[index + 1] - _tops[index]);
    final double top = switch (align) {
      OhmyuiVirtualListAlign.auto || OhmyuiVirtualListAlign.start => 0,
      // A row higher than the view shows its start.
      OhmyuiVirtualListAlign.center => math.max(0, free / 2),
      OhmyuiVirtualListAlign.end => free,
    };
    return (_tops[index] - top).clamp(0, maxTop(height));
  }

  /// Nearest place of the row at an [index] in a view of a [height] at a
  /// position, or null when the whole row is in sight.
  OhmyuiVirtualListAlign? nearestAlign(int index, double top, double height) {
    if (_tops[index] < top) return OhmyuiVirtualListAlign.start;
    return _tops[index + 1] > top + height ? OhmyuiVirtualListAlign.end : null;
  }
}
