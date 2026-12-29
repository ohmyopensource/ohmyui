// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file keyboard_scroll.dart
// @description Area that scrolls and has only texts: it takes the focus, so
// that the keyboard can scroll it too.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import 'css_paint.dart';
import 'motion.dart';

/// Builds an area that scrolls with one of the controllers, or with both.
typedef KeyboardScrollBuilder = Widget Function(
  BuildContext context,
  ScrollController horizontal,
  ScrollController vertical,
);

/// Area that takes the focus while its content does not fit, with a ring around
/// it. The arrows, Page up, Page down, Home and End scroll it.
class KeyboardScroll extends StatefulWidget {
  /// Creates an area.
  const KeyboardScroll({
    super.key,
    required this.radius,
    required this.ringColor,
    this.focusNode,
    this.onEdge,
    required this.builder,
  });

  /// Radius of the corners of the ring.
  final double radius;

  /// Color of the ring.
  final Color ringColor;

  /// Focus of the area, always the same one.
  final FocusNode? focusNode;

  /// Goes to the start or to the end with Home and End. When null, the area
  /// scrolls to them as with the other keys: a content that changes height on
  /// the way needs its own scroll.
  final void Function({required bool isEnd})? onEdge;

  /// Builds the content.
  final KeyboardScrollBuilder builder;

  @override
  State<KeyboardScroll> createState() => _KeyboardScrollState();
}

class _KeyboardScrollState extends State<KeyboardScroll> {
  /// Distance of a press of an arrow.
  static const double _line = 40;

  final ScrollController _horizontal = ScrollController();
  final ScrollController _vertical = ScrollController();
  late final FocusNode _node = widget.focusNode ?? FocusNode();
  bool _isFocused = false;
  bool _scrolls = false;

  @override
  void initState() {
    super.initState();
    _node.addListener(_handleFocus);
  }

  @override
  void dispose() {
    _node.removeListener(_handleFocus);
    if (widget.focusNode == null) _node.dispose();
    _horizontal.dispose();
    _vertical.dispose();
    super.dispose();
  }

  /// Not when a control inside the area has the focus.
  void _handleFocus() {
    if (_node.hasPrimaryFocus == _isFocused) return;
    setState(() => _isFocused = _node.hasPrimaryFocus);
  }

  static double _extentOf(ScrollController controller) =>
      controller.hasClients && controller.position.hasContentDimensions
      ? controller.position.maxScrollExtent
      : 0;

  bool _handleMetrics(ScrollMetricsNotification notification) {
    final bool scrolls = _extentOf(_horizontal) > 0 || _extentOf(_vertical) > 0;
    if (scrolls != _scrolls) setState(() => _scrolls = scrolls);
    return false;
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent || !node.hasPrimaryFocus) {
      return KeyEventResult.ignored;
    }
    final ScrollController main = _extentOf(_vertical) > 0
        ? _vertical
        : _horizontal;
    final double page = main.hasClients
        ? 0.8 * main.position.viewportDimension
        : 0;
    return switch (event.logicalKey) {
      LogicalKeyboardKey.arrowLeft => _scroll(_horizontal, -_line * _forward),
      LogicalKeyboardKey.arrowRight => _scroll(_horizontal, _line * _forward),
      LogicalKeyboardKey.arrowUp => _scroll(_vertical, -_line),
      LogicalKeyboardKey.arrowDown => _scroll(_vertical, _line),
      LogicalKeyboardKey.pageUp => _scroll(main, -page),
      LogicalKeyboardKey.pageDown => _scroll(main, page),
      LogicalKeyboardKey.home => _goToEdge(main, isEnd: false),
      LogicalKeyboardKey.end => _goToEdge(main, isEnd: true),
      _ => KeyEventResult.ignored,
    };
  }

  /// 1 where the text goes from left to right, or else -1.
  double get _forward =>
      Directionality.of(context) == TextDirection.ltr ? 1 : -1;

  KeyEventResult _goToEdge(ScrollController controller, {required bool isEnd}) {
    if (widget.onEdge == null || _extentOf(controller) == 0) {
      return _scroll(
        controller,
        isEnd ? double.infinity : double.negativeInfinity,
      );
    }
    widget.onEdge!(isEnd: isEnd);
    return KeyEventResult.handled;
  }

  KeyEventResult _scroll(ScrollController controller, double by) {
    final double extent = _extentOf(controller);
    if (extent == 0) return KeyEventResult.ignored;
    final double target = (controller.offset + by).clamp(0, extent);
    if (reducesMotionOf(context)) {
      controller.jumpTo(target);
    } else {
      controller.animateTo(
        target,
        duration: OhmyuiTokens.transitionDurationFast,
        curve: OhmyuiTokens.transitionEasingEaseOut,
      );
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final bool hasRing =
        _isFocused &&
        FocusManager.instance.highlightMode == FocusHighlightMode.traditional;
    return NotificationListener<ScrollMetricsNotification>(
      onNotification: _handleMetrics,
      child: Focus(
        focusNode: _node,
        canRequestFocus: _scrolls,
        includeSemantics: false,
        onKeyEvent: _handleKey,
        child: CustomPaint(
          foregroundPainter: SurfacePainter(
            radius: widget.radius,
            ringColor: hasRing ? widget.ringColor : null,
            ringOffset: 0,
          ),
          child: widget.builder(context, _horizontal, _vertical),
        ),
      ),
    );
  }
}
