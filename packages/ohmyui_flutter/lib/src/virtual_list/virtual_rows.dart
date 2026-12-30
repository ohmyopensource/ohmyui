// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_rows.dart
// @description Rows of a virtual list inside a scroll view. They are measured
// as they are drawn, and the rows in view stay in their place when rows above
// them change height, or when rows are added or removed.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import 'virtual_extents.dart';

/// Row to scroll to.
@immutable
class VirtualPlace {
  /// Creates the place of the row at an [index].
  const VirtualPlace(int this.index, this.align);

  /// Creates the place of the end of the list.
  const VirtualPlace.end() : index = null, align = OhmyuiVirtualListAlign.end;

  /// Position of the row, or null for the end of the list.
  final int? index;

  /// Where the row goes in the view.
  final OhmyuiVirtualListAlign align;
}

/// Sliver with the rows of a virtual list. It is the only one of its scroll
/// view.
class VirtualRows extends SliverMultiBoxAdaptorWidget {
  /// Creates the rows.
  const VirtualRows({
    super.key,
    required super.delegate,
    required this.keys,
    required this.itemSize,
    required this.sticksToEnd,
    this.endSlack = 2,
    this.initialPlace,
    required this.onLaidOut,
  });

  /// Keys of the rows of the [delegate].
  final VirtualKeys keys;

  /// Height of the rows before the first ones are measured.
  final double itemSize;

  /// Whether the list starts at the end, and stays there when it is there.
  final bool sticksToEnd;

  /// Distance from the end within which the list is at the end.
  final double endSlack;

  /// Row that the list shows first. When null, the first one, or the end with
  /// [sticksToEnd].
  final VirtualPlace? initialPlace;

  /// Called with the rows in view after each layout.
  final ValueChanged<OhmyuiVirtualListRange> onLaidOut;

  @override
  RenderVirtualRows createRenderObject(BuildContext context) =>
      RenderVirtualRows(
        childManager: context as SliverMultiBoxAdaptorElement,
        keys: keys,
        itemSize: itemSize,
        sticksToEnd: sticksToEnd,
        endSlack: endSlack,
        place: initialPlace,
        onLaidOut: onLaidOut,
      );

  @override
  void updateRenderObject(
    BuildContext context,
    RenderVirtualRows renderObject,
  ) {
    renderObject
      ..keys = keys
      ..sticksToEnd = sticksToEnd
      ..endSlack = endSlack
      ..onLaidOut = onLaidOut;
  }
}

/// Render object of [VirtualRows].
class RenderVirtualRows extends RenderSliverMultiBoxAdaptor {
  /// Creates the render object of the rows.
  RenderVirtualRows({
    required super.childManager,
    required this._keys,
    required double itemSize,
    required this.sticksToEnd,
    required this.endSlack,
    required this._place,
    required this.onLaidOut,
  }) : _rows = VirtualExtents(itemSize);

  /// Shift too small to be seen, from the rounding of the positions.
  static const double _tolerance = 0.01;

  /// Most times that the rows of a view are drawn to find their place. Each
  /// time measures more of them, so a few are enough.
  static const int _maxPasses = 50;

  final VirtualExtents _rows;

  /// Whether the list starts at the end, and stays there when it is there.
  bool sticksToEnd;

  /// Distance from the end within which the list is at the end.
  double endSlack;

  /// Called with the rows in view after each layout.
  ValueChanged<OhmyuiVirtualListRange> onLaidOut;

  /// Height of the view at the last layout.
  double? _height;

  /// Row to scroll to at the next layout.
  VirtualPlace? _place;

  /// Keys of the rows. The layout moves the list to keep the rows in view in
  /// their place.
  VirtualKeys get keys => _keys;
  VirtualKeys _keys;
  set keys(VirtualKeys value) {
    if (identical(value, _keys)) return;
    _keys = value;
    markNeedsLayout();
  }

  /// Scrolls to a [place] now, whatever the heights of the rows are.
  void scrollTo(VirtualPlace place) {
    _place = place;
    markNeedsLayout();
  }

  /// Scroll position of a [place] as far as it is known, or null when the row
  /// is already in sight or there are no rows.
  double? positionOf(VirtualPlace place) {
    final double? height = _height;
    if (height == null || _rows.count == 0) return null;
    return _positionFor(place, constraints.scrollOffset, height)?.call();
  }

  /// Gives the scroll position of a [place], which changes as the rows are
  /// measured. It is null when the row is already in sight.
  double Function()? _positionFor(
    VirtualPlace place,
    double top,
    double height,
  ) {
    final int? index = place.index;
    if (index == null) return () => _rows.maxTop(height);
    final int row = index.clamp(0, _rows.count - 1);
    final OhmyuiVirtualListAlign? align =
        place.align == OhmyuiVirtualListAlign.auto
        ? _rows.nearestAlign(row, top, height)
        : place.align;
    return align == null ? null : () => _rows.topFor(row, align, height);
  }

  /// First row from an [index] on that stays with the new keys, and that can
  /// keep the list in its place. It is null without any.
  int? _anchorFrom(int index) {
    final List<Object> before = _rows.keys.list;
    if (identical(_rows.keys, _keys)) return before.isEmpty ? null : index;
    for (int row = index; row < before.length; row++) {
      if (_keys.indexes.containsKey(before[row]) &&
          (_keys.isAnchor?.call(before[row]) ?? true)) {
        return row;
      }
    }
    return null;
  }

  /// Applies the new keys, and gives the scroll position that keeps the list in
  /// its place while the rows are measured.
  double Function() _keepPlace(double top, double height) {
    final VirtualKeys before = _rows.keys;
    final bool hasNewKeys = !identical(before, _keys);
    final double limit = _rows.maxTop(_height ?? height);
    final int? anchor = _anchorFrom(_rows.rowAt(top));
    final double inside = anchor == null ? 0 : top - _rows.topOf(anchor);
    if (hasNewKeys) _rows.keys = _keys;
    if (_rows.count == 0) return () => 0;

    if (_place case final VirtualPlace place) {
      final double Function()? position = _positionFor(place, top, height);
      if (position != null) return position;
    }
    // A row that grows at the end stays in sight. New rows, or a new height of
    // the list, move it only with sticksToEnd.
    final bool keepsEnd =
        top >= limit - endSlack &&
        (sticksToEnd || (!hasNewKeys && height == _height && top > 0));
    if (keepsEnd) {
      return () => math.max(0, _rows.maxTop(height) + top - limit);
    }
    final int? row = anchor == null ? null : _keys.indexes[before.list[anchor]];
    // On iOS the finger can pull the list past its end.
    final double pulled = math.max(0, top - limit);
    return () => math.min(
      row == null ? top : _rows.topOf(row) + inside,
      _rows.maxTop(height) + pulled,
    );
  }

  @override
  void performLayout() {
    final SliverConstraints constraints = this.constraints;
    childManager
      ..didStartLayout()
      ..setDidUnderflow(false);
    final double height = constraints.viewportMainAxisExtent;
    final double start = constraints.scrollOffset;
    // Space drawn on each side of the view.
    final double cache = math.max(
      0,
      constraints.remainingCacheExtent + constraints.cacheOrigin - height,
    );

    final double Function() place = _keepPlace(start, height);
    _height = height;
    if (_rows.count == 0) {
      collectGarbage(childCount, 0);
      geometry = SliverGeometry.zero;
      _finish(start, height);
      return;
    }
    double top = start;
    int first = 0;
    int last = 0;
    for (int pass = 0; pass < _maxPasses; pass++) {
      (first, last) = _drawRows(math.max(0, top - cache), top + height + cache);
      final double next = place();
      if ((next - top).abs() < _tolerance) break;
      top = next;
    }
    if ((top - start).abs() >= _tolerance) {
      // The scroll view moves, and asks for the layout again.
      geometry = SliverGeometry(scrollOffsetCorrection: top - start);
      return;
    }

    collectGarbage(0, calculateTrailingGarbage(lastIndex: last));
    RenderBox? child = firstChild;
    while (child != null) {
      (child.parentData! as SliverMultiBoxAdaptorParentData).layoutOffset =
          _rows.topOf(indexOf(child));
      child = childAfter(child);
    }
    final double from = _rows.topOf(first);
    final double to = _rows.topOf(last + 1);
    geometry = SliverGeometry(
      scrollExtent: _rows.total,
      maxPaintExtent: _rows.total,
      paintExtent: calculatePaintOffset(constraints, from: from, to: to),
      cacheExtent: calculateCacheOffset(constraints, from: from, to: to),
      hasVisualOverflow: _rows.total > height || start > 0,
    );
    if (last == _rows.count - 1) childManager.setDidUnderflow(true);
    _finish(start, height);
  }

  void _finish(double top, double height) {
    _place = null;
    childManager.didFinishLayout();
    onLaidOut(_rows.visibleAt(top, height));
  }

  /// Draws and measures the rows between two positions, and gives the first and
  /// the last one.
  (int, int) _drawRows(double from, double to) {
    final BoxConstraints box = constraints.asBoxConstraints();
    final int first = _rows.rowAt(from);
    // The rows far from the view go away before the new ones are made.
    collectGarbage(
      calculateLeadingGarbage(firstIndex: first),
      calculateTrailingGarbage(lastIndex: _rows.rowAt(to)),
    );
    if (firstChild == null) addInitialChild(index: first);
    while (indexOf(firstChild!) > first) {
      insertAndLayoutLeadingChild(box, parentUsesSize: true);
    }

    final List<double> heights = <double>[];
    double bottom = _rows.topOf(first);
    int last = first;
    RenderBox child = firstChild!;
    while (true) {
      child.layout(box, parentUsesSize: true);
      heights.add(child.size.height);
      bottom += child.size.height;
      if (bottom >= to || last == _rows.count - 1) break;
      last++;
      final RenderBox? next = childAfter(child);
      child = next != null && indexOf(next) == last
          ? next
          : insertAndLayoutChild(box, after: child, parentUsesSize: true)!;
    }
    _rows.measure(first, heights);
    return (first, last);
  }
}
