// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_view.dart
// @description Scroll view that draws only the rows in view, and the scroll to
// one of them, for the lists and the conversations of any length.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import '../utils/motion.dart';
import 'virtual_extents.dart';
import 'virtual_rows.dart';

/// Scrolls a [VirtualView] to its rows. It does nothing while there is no view.
class VirtualScroller {
  final GlobalKey _rowsKey = GlobalKey();

  RenderVirtualRows? get _rows =>
      _rowsKey.currentContext?.findRenderObject() as RenderVirtualRows?;

  /// Position of the view, or null without a view.
  ScrollPosition? get position => _rowsKey.currentContext
      ?.findAncestorStateOfType<ScrollableState>()
      ?.position;

  /// Goes to a [place] at the next layout. It can be called during a build,
  /// with the new rows, and does not stop the finger of the user.
  void place(VirtualPlace place) => _rows?.scrollTo(place);

  /// Scrolls to a [place]. The rows added in the same frame count too.
  void scrollTo(VirtualPlace place, {required bool animated}) {
    final BuildContext? context = _rowsKey.currentContext;
    if (!animated || (context != null && reducesMotionOf(context))) {
      _jumpTo(place);
      return;
    }
    // After the frame, with the rows that the application has just added.
    WidgetsBinding.instance
      ..addPostFrameCallback((_) => _animateTo(place))
      ..ensureVisualUpdate();
  }

  void _jumpTo(VirtualPlace place) {
    final ScrollPosition? position = this.position;
    if (position != null && position.hasPixels) {
      // End the scroll under way: it would move the list again.
      position.jumpTo(position.pixels);
    }
    this.place(place);
  }

  Future<void> _animateTo(VirtualPlace place) async {
    final double? target = _rows?.positionOf(place);
    final ScrollPosition? position = this.position;
    if (target == null || position == null) return;
    await position.animateTo(
      target,
      duration: OhmyuiTokens.transitionDurationSlow,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
    );
    // The rows on the way are measured now, and the place can be another one.
    // Not when the user has taken the list in the meantime.
    final double end = math.min(target, position.maxScrollExtent);
    if ((position.pixels - end).abs() < 1) _jumpTo(place);
  }
}

/// Scroll view that draws only the rows in view and a few around them.
class VirtualView extends StatelessWidget {
  /// Creates a view.
  const VirtualView({
    super.key,
    required this.scroller,
    required this.controller,
    required this.keys,
    required this.itemSize,
    required this.sticksToEnd,
    this.endSlack = 2,
    this.initialPlace,
    this.semanticChildCount,
    required this.onLaidOut,
    required this.builder,
  });

  /// Scrolls the view to its rows.
  final VirtualScroller scroller;

  /// Scroll of the view.
  final ScrollController controller;

  /// Keys of the rows.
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

  /// Number of rows for screen readers. When null, all of them.
  final int? semanticChildCount;

  /// Called with the rows in view after each layout.
  final ValueChanged<OhmyuiVirtualListRange> onLaidOut;

  /// Builds the row at an index.
  final IndexedWidgetBuilder builder;

  @override
  Widget build(BuildContext context) {
    return CustomScrollView(
      controller: controller,
      semanticChildCount: semanticChildCount ?? keys.list.length,
      slivers: <Widget>[
        VirtualRows(
          key: scroller._rowsKey,
          keys: keys,
          itemSize: itemSize,
          sticksToEnd: sticksToEnd,
          endSlack: endSlack,
          initialPlace: initialPlace,
          onLaidOut: onLaidOut,
          delegate: SliverChildBuilderDelegate(
            (BuildContext context, int index) => _KeptRow(
              key: ValueKey<Object>(keys.list[index]),
              child: builder(context, index),
            ),
            childCount: keys.list.length,
            // The rows keep their state when others come before them.
            findChildIndexCallback: (Key key) =>
                keys.indexes[(key as ValueKey<Object>).value],
          ),
        ),
      ],
    );
  }
}

/// Row that is not thrown away while a control inside it has the focus, even
/// when it is no longer in view.
class _KeptRow extends StatefulWidget {
  const _KeptRow({super.key, required this.child});

  final Widget child;

  @override
  State<_KeptRow> createState() => _KeptRowState();
}

class _KeptRowState extends State<_KeptRow>
    with AutomaticKeepAliveClientMixin<_KeptRow> {
  bool _hasFocus = false;

  @override
  bool get wantKeepAlive => _hasFocus;

  @override
  Widget build(BuildContext context) {
    super.build(context);
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onFocusChange: (bool hasFocus) {
        _hasFocus = hasFocus;
        updateKeepAlive();
      },
      child: widget.child,
    );
  }
}
