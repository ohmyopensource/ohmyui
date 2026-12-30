// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file message_footer.dart
// @description Text of a message with its time beside it, or below it when they
// do not fit in one line.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// The [text] at the start, and the [meta] at the end of the last line.
class MessageFooter extends MultiChildRenderObjectWidget {
  /// Creates a footer.
  MessageFooter({
    super.key,
    required this.spacing,
    required Widget text,
    required Widget meta,
  }) : super(children: <Widget>[text, meta]);

  /// Space between the text and the time in the same line.
  final double spacing;

  @override
  RenderMessageFooter createRenderObject(BuildContext context) =>
      RenderMessageFooter(
        spacing: spacing,
        textDirection: Directionality.of(context),
      );

  @override
  void updateRenderObject(
    BuildContext context,
    RenderMessageFooter renderObject,
  ) {
    renderObject.update(
      spacing: spacing,
      textDirection: Directionality.of(context),
    );
  }
}

/// Position of a child in a [RenderMessageFooter].
class MessageFooterParentData extends ContainerBoxParentData<RenderBox> {}

/// Render object of [MessageFooter].
class RenderMessageFooter extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, MessageFooterParentData>,
        RenderBoxContainerDefaultsMixin<RenderBox, MessageFooterParentData> {
  /// Creates the render object of a footer.
  RenderMessageFooter({required this._spacing, required this._textDirection});

  double _spacing;
  TextDirection _textDirection;

  /// Changes the space and the direction.
  void update({required double spacing, required TextDirection textDirection}) {
    if (spacing == _spacing && textDirection == _textDirection) return;
    _spacing = spacing;
    _textDirection = textDirection;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! MessageFooterParentData) {
      child.parentData = MessageFooterParentData();
    }
  }

  @override
  void performLayout() {
    final RenderBox text = firstChild!;
    final RenderBox meta = lastChild!;
    final BoxConstraints loose = BoxConstraints(maxWidth: constraints.maxWidth);
    text.layout(loose, parentUsesSize: true);
    meta.layout(loose, parentUsesSize: true);
    final double line = text.size.width + _spacing + meta.size.width;
    final bool isOneLine = line <= constraints.maxWidth;
    final double width = constraints.constrainWidth(
      isOneLine ? line : math.max(text.size.width, meta.size.width),
    );
    final double height = isOneLine
        ? math.max(text.size.height, meta.size.height)
        : text.size.height + meta.size.height;
    final bool isLtr = _textDirection == TextDirection.ltr;
    void place(RenderBox child, {required bool isLeft, required double top}) {
      (child.parentData! as MessageFooterParentData).offset = Offset(
        isLeft ? 0 : width - child.size.width,
        top,
      );
    }

    place(text, isLeft: isLtr, top: isOneLine ? height - text.size.height : 0);
    place(meta, isLeft: !isLtr, top: height - meta.size.height);
    size = constraints.constrain(Size(width, height));
  }

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);
}
