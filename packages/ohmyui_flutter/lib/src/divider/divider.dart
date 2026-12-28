// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file divider.dart
// @description OhmyuiDivider: a horizontal or vertical line between two
// contents, in eight colors, three styles and four thicknesses, with an
// optional label.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';

/// Color of an [OhmyuiDivider].
enum OhmyuiDividerVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Style of the line of an [OhmyuiDivider].
enum OhmyuiDividerAppearance {
  /// Whole line.
  solid,

  /// Dashes.
  dashed,

  /// Dots.
  dotted,
}

/// Thickness of the line of an [OhmyuiDivider].
enum OhmyuiDividerSize {
  /// 1 pixel.
  xs,

  /// 2 pixels.
  sm,

  /// 4 pixels.
  md,

  /// 8 pixels.
  lg,
}

/// Space before and after an [OhmyuiDivider].
enum OhmyuiDividerSpacing {
  /// No space.
  none,

  /// 8 pixels.
  sm,

  /// 16 pixels.
  md,

  /// 24 pixels.
  lg,
}

/// Place of the label along an [OhmyuiDivider].
enum OhmyuiDividerLabelPosition {
  /// Near the start of the line.
  start,

  /// In the middle.
  center,

  /// Near the end of the line.
  end,
}

/// Line between two contents.
///
/// It is as long as the space that its container gives. In a [Row], a vertical
/// line is as high as the other children with an [IntrinsicHeight] around the
/// row and [CrossAxisAlignment.stretch].
///
/// ```dart
/// const OhmyuiDivider(label: 'or')
/// ```
class OhmyuiDivider extends StatelessWidget {
  /// Creates a line.
  const OhmyuiDivider({
    super.key,
    this.orientation = Axis.horizontal,
    this.variant = OhmyuiDividerVariant.neutral,
    this.appearance = OhmyuiDividerAppearance.solid,
    this.size = OhmyuiDividerSize.xs,
    this.spacing = OhmyuiDividerSpacing.md,
    this.label = '',
    this.labelPosition = OhmyuiDividerLabelPosition.center,
  });

  /// Direction of the line.
  final Axis orientation;

  /// Color of the line and of the label.
  final OhmyuiDividerVariant variant;

  /// Style of the line.
  final OhmyuiDividerAppearance appearance;

  /// Thickness of the line.
  final OhmyuiDividerSize size;

  /// Space before and after the line.
  final OhmyuiDividerSpacing spacing;

  /// Text on the line.
  final String label;

  /// Place of the label along the line.
  final OhmyuiDividerLabelPosition labelPosition;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet? color = switch (variant) {
      OhmyuiDividerVariant.primary => colors.primary,
      OhmyuiDividerVariant.secondary => colors.secondary,
      OhmyuiDividerVariant.tertiary => colors.tertiary,
      OhmyuiDividerVariant.success => colors.success,
      OhmyuiDividerVariant.warning => colors.warning,
      OhmyuiDividerVariant.error => colors.error,
      OhmyuiDividerVariant.info => colors.info,
      OhmyuiDividerVariant.neutral => null,
    };
    final double space = switch (spacing) {
      OhmyuiDividerSpacing.none => 0,
      OhmyuiDividerSpacing.sm => OhmyuiTokens.spacing2,
      OhmyuiDividerSpacing.md => OhmyuiTokens.spacing4,
      OhmyuiDividerSpacing.lg => OhmyuiTokens.spacing6,
    };
    return Padding(
      padding: orientation == Axis.horizontal
          ? EdgeInsets.symmetric(vertical: space)
          : EdgeInsets.symmetric(horizontal: space),
      child: _Line(
        (
          axis: orientation,
          color: color?.light ?? colors.borderDefault,
          thickness: switch (size) {
            OhmyuiDividerSize.xs => OhmyuiTokens.borderWidthXs,
            OhmyuiDividerSize.sm => OhmyuiTokens.borderWidthSm,
            OhmyuiDividerSize.md => OhmyuiTokens.borderWidthMd,
            OhmyuiDividerSize.lg => OhmyuiTokens.borderWidthLg,
          },
          appearance: appearance,
          labelPosition: labelPosition,
          direction: Directionality.of(context),
        ),
        child: label == ''
            ? null
            : Text(
                label,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: color?.strong ?? colors.textSubtle,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: OhmyuiTokens.fontSizeSm,
                  fontWeight: OhmyuiTokens.fontWeightMedium,
                  height: OhmyuiTokens.fontLineHeightTight,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
              ),
      ),
    );
  }
}

/// What a line looks like.
typedef _LineStyle = ({
  Axis axis,
  Color color,
  double thickness,
  OhmyuiDividerAppearance appearance,
  OhmyuiDividerLabelPosition labelPosition,
  TextDirection direction,
});

/// Line that leaves a space for its child.
class _Line extends SingleChildRenderObjectWidget {
  const _Line(this.style, {super.child});

  final _LineStyle style;

  @override
  _RenderLine createRenderObject(BuildContext context) => _RenderLine(style);

  @override
  void updateRenderObject(BuildContext context, _RenderLine renderObject) {
    renderObject.style = style;
  }
}

class _RenderLine extends RenderShiftedBox {
  _RenderLine(this._style) : super(null);

  /// Length where the container does not give one.
  static const double _minLength = OhmyuiTokens.fontSizeSm;

  /// Space between the line and the label.
  static const double _gap = OhmyuiTokens.spacing3;

  /// Length of the short line next to a label that is not in the middle.
  static const double _inset = OhmyuiTokens.spacing6;

  _LineStyle get style => _style;
  _LineStyle _style;
  set style(_LineStyle value) {
    if (value == _style) return;
    _style = value;
    markNeedsLayout();
  }

  bool get _isRow => _style.axis == Axis.horizontal;

  /// Length that the label does not take.
  double get _reserved => child == null
      ? 0
      : 2 * _gap +
            (_style.labelPosition == OhmyuiDividerLabelPosition.center
                ? 0
                : _inset);

  double _lengthOf(Size size) => _isRow ? size.width : size.height;

  double _breadthOf(Size size) => _isRow ? size.height : size.width;

  /// Point at a distance from the start of the line and from its side.
  Offset _point(double along, double across) =>
      _isRow ? Offset(along, across) : Offset(across, along);

  BoxConstraints _childConstraints(BoxConstraints constraints) =>
      constraints.loosen().deflate(
        _isRow
            ? EdgeInsets.only(left: _reserved)
            : EdgeInsets.only(top: _reserved),
      );

  Size _sizeAround(Size label, BoxConstraints constraints) {
    final double limit = _isRow ? constraints.maxWidth : constraints.maxHeight;
    final double length = limit.isFinite
        ? limit
        : math.max(_minLength, _lengthOf(label) + _reserved);
    final double breadth = math.max(_style.thickness, _breadthOf(label));
    return constraints.constrain(
      _isRow ? Size(length, breadth) : Size(breadth, length),
    );
  }

  @override
  double computeMinIntrinsicWidth(double height) => _isRow
      ? super.computeMinIntrinsicWidth(height) + _reserved
      : math.max(_style.thickness, super.computeMinIntrinsicWidth(height));

  @override
  double computeMaxIntrinsicWidth(double height) => _isRow
      ? super.computeMaxIntrinsicWidth(height) + _reserved
      : math.max(_style.thickness, super.computeMaxIntrinsicWidth(height));

  @override
  double computeMinIntrinsicHeight(double width) => _isRow
      ? math.max(
          _style.thickness,
          super.computeMinIntrinsicHeight(math.max(0, width - _reserved)),
        )
      : math.max(
          _minLength,
          super.computeMinIntrinsicHeight(width) + _reserved,
        );

  @override
  double computeMaxIntrinsicHeight(double width) =>
      computeMinIntrinsicHeight(width);

  @override
  Size computeDryLayout(BoxConstraints constraints) => _sizeAround(
    child?.getDryLayout(_childConstraints(constraints)) ?? Size.zero,
    constraints,
  );

  @override
  double? computeDryBaseline(
    BoxConstraints constraints,
    TextBaseline baseline,
  ) {
    final BoxConstraints inside = _childConstraints(constraints);
    final double? result = child?.getDryBaseline(inside, baseline);
    if (result == null) return null;
    final Size label = child!.getDryLayout(inside);
    return result + _childOffset(_sizeAround(label, constraints), label).dy;
  }

  @override
  void performLayout() {
    final RenderBox? child = this.child;
    child?.layout(_childConstraints(constraints), parentUsesSize: true);
    size = _sizeAround(child?.size ?? Size.zero, constraints);
    if (child == null) return;
    (child.parentData! as BoxParentData).offset = _childOffset(
      size,
      child.size,
    );
  }

  Offset _childOffset(Size size, Size label) {
    final double free = _lengthOf(size) - _lengthOf(label);
    final double before = switch (_style.labelPosition) {
      OhmyuiDividerLabelPosition.start => _inset + _gap,
      OhmyuiDividerLabelPosition.center => free / 2,
      OhmyuiDividerLabelPosition.end => free - _inset - _gap,
    };
    return _point(
      _isRow && _style.direction == TextDirection.rtl ? free - before : before,
      (_breadthOf(size) - _breadthOf(label)) / 2,
    );
  }

  @override
  void paint(PaintingContext context, Offset offset) {
    final double length = _lengthOf(size);
    final RenderBox? child = this.child;
    if (child == null) {
      _paintLine(context.canvas, offset, 0, length);
      return;
    }
    final Offset place = (child.parentData! as BoxParentData).offset;
    final double start = _isRow ? place.dx : place.dy;
    _paintLine(context.canvas, offset, 0, start - _gap);
    _paintLine(
      context.canvas,
      offset,
      start + _lengthOf(child.size) + _gap,
      length,
    );
    super.paint(context, offset);
  }

  /// Paints the line between two distances from its start, with dashes and dots
  /// as long as the ones of the browsers.
  void _paintLine(Canvas canvas, Offset offset, double from, double to) {
    if (to <= from) return;
    final double thickness = _style.thickness;
    final double side = (_breadthOf(size) - thickness) / 2;
    final bool isDotted = _style.appearance == OhmyuiDividerAppearance.dotted;
    final bool isThin = thickness < 3;
    final (double dash, double gap) = switch (_style.appearance) {
      OhmyuiDividerAppearance.solid => (to - from, 0),
      OhmyuiDividerAppearance.dashed => (
        (isThin ? 3 : 2) * thickness,
        (isThin ? 2 : 1) * thickness,
      ),
      OhmyuiDividerAppearance.dotted => (thickness, thickness),
    };
    // The line starts and ends with a dash: the spaces get longer or shorter.
    final double length = to - from;
    final int count = math.max(1, ((length + gap) / (dash + gap)).round());
    final double step = count == 1 ? 0 : (length - dash) / (count - 1);
    final Path path = Path();
    for (int index = 0; index < count; index++) {
      final double start = from + index * step;
      final Rect piece = Rect.fromPoints(
        offset + _point(start, side),
        offset + _point(math.min(start + dash, to), side + thickness),
      );
      if (isDotted && !isThin) {
        path.addOval(piece);
      } else {
        path.addRect(piece);
      }
    }
    canvas.drawPath(path, Paint()..color = _style.color);
  }
}
