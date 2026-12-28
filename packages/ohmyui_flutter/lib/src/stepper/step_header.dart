// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file step_header.dart
// @description Circle, label and state of a step of OhmyuiStepper, as a button
// when the step can be opened, and the lines between the steps.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Measures of a stepper, in pixels.
@immutable
class StepMetrics {
  /// Creates the measures.
  const StepMetrics({
    required this.fontSize,
    required this.noteFontSize,
    required this.circle,
    required this.iconSize,
  });

  /// Size of the label.
  final double fontSize;

  /// Size of the texts under the label.
  final double noteFontSize;

  /// Diameter of the circle.
  final double circle;

  /// Size of the icon in the circle.
  final double iconSize;

  /// Space above and below a header. A header is never lower than a finger
  /// needs, and every circle is at the same height.
  double get paddingY =>
      math.max(0.375 * fontSize, (touchTargetSize - circle) / 2);

  /// Space at the sides of a header.
  double get paddingX =>
      math.max(0.5 * fontSize, (touchTargetSize - circle) / 2);

  /// Space between the circle and the label.
  double get gap => 0.625 * fontSize;

  /// Space between a circle and a line.
  double get lineSpace => 0.25 * fontSize;

  /// Smallest length of a line.
  double get shortestLine => 1.5 * fontSize;

  /// Distance of a horizontal line from the top of the headers.
  double get lineTop => paddingY + (circle - lineWidth) / 2;

  /// Width of the header that is only a circle.
  double get circleWidth => circle + 2 * paddingX;

  /// Largest width of the texts under the label in a row.
  double get noteWidth => 16 * noteFontSize;

  /// Thickness of the lines.
  static const double lineWidth = OhmyuiTokens.borderWidthSm;

  /// Style of the label.
  TextStyle labelStyle(OhmyuiThemeData theme, FontWeight weight) => TextStyle(
    fontFamily: theme.headingFontFamily,
    fontSize: fontSize,
    fontWeight: weight,
    height: OhmyuiTokens.fontLineHeightSnug,
    leadingDistribution: TextLeadingDistribution.even,
    decoration: TextDecoration.none,
  );

  /// Style of the texts under the label.
  TextStyle noteStyle(OhmyuiThemeData theme) => TextStyle(
    fontFamily: theme.bodyFontFamily,
    fontSize: noteFontSize,
    height: OhmyuiTokens.fontLineHeightSnug,
    leadingDistribution: TextLeadingDistribution.even,
    decoration: TextDecoration.none,
  );
}

/// Place of the texts of a header.
enum StepHeaderLayout {
  /// Beside the circle, on one line.
  row,

  /// Beside the circle, on as many lines as they need.
  column,

  /// Under the circle.
  below,

  /// Not visible: only the circle shows.
  circle,
}

/// Header of a step.
class StepHeader extends StatelessWidget {
  /// Creates a header.
  const StepHeader({
    super.key,
    required this.semanticLabel,
    required this.number,
    required this.icon,
    required this.label,
    required this.notes,
    required this.errorMessage,
    required this.isCurrent,
    required this.isCompleted,
    required this.color,
    required this.metrics,
    required this.layout,
    required this.onPressed,
  });

  /// What screen readers read: the place of the step, its label and its state.
  final String semanticLabel;

  /// Number of the step, from 1.
  final int number;

  /// Icon in place of the number.
  final Widget? icon;

  /// Name of the step.
  final String label;

  /// Texts under the label.
  final List<String> notes;

  /// Error under the label. When set, the circle shows it.
  final String errorMessage;

  /// Whether the step is the active one.
  final bool isCurrent;

  /// Whether the step is completed.
  final bool isCompleted;

  /// Colors of the stepper.
  final OhmyuiColorSet color;

  /// Measures.
  final StepMetrics metrics;

  /// Place of the texts.
  final StepHeaderLayout layout;

  /// Called when the user opens the step. When null, the header is not a
  /// button.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final VoidCallback? onPressed = this.onPressed;
    if (onPressed == null) {
      return Semantics(
        container: true,
        label: semanticLabel,
        selected: isCurrent ? true : null,
        excludeSemantics: true,
        child: _content(theme, const <WidgetState>{}),
      );
    }
    return Pressable(
      label: semanticLabel,
      // The header is already as large as a finger needs.
      enlarged: false,
      onPressed: (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) =>
          _content(theme, states),
    );
  }

  Widget _content(OhmyuiThemeData theme, Set<WidgetState> states) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    final Widget circle = _circle(theme);
    final Widget texts = _texts(theme, isActive: isActive);
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: !isActive
            ? null
            : theme.isDark
            ? neutral.shade200
            : neutral.shade100,
        ringColor: states.contains(WidgetState.focused) ? color.focus : null,
        ringOffset: 0,
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: metrics.paddingY,
          horizontal: metrics.paddingX,
        ),
        child: switch (layout) {
          StepHeaderLayout.circle => circle,
          StepHeaderLayout.below => Column(
            mainAxisSize: MainAxisSize.min,
            spacing: metrics.gap,
            children: <Widget>[circle, texts],
          ),
          StepHeaderLayout.row || StepHeaderLayout.column => Row(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: metrics.gap,
            children: <Widget>[
              circle,
              Flexible(
                child: Padding(
                  // The first line of the label is at the center of the circle.
                  padding: EdgeInsets.only(
                    top: math.max(
                      0,
                      (metrics.circle -
                              OhmyuiTokens.fontLineHeightSnug *
                                  metrics.fontSize) /
                          2,
                    ),
                  ),
                  child: texts,
                ),
              ),
            ],
          ),
        },
      ),
    );
  }

  Widget _circle(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final bool isError = errorMessage != '';
    final bool isDone = isCompleted && !isCurrent;
    final Color? background = isError
        ? colors.error.strong
        : isCurrent
        ? null
        : isDone
        ? color.strong
        : colors.surfaceDefault;
    final Color text = isError
        ? colors.error.onStrong
        : isCurrent
        ? color.text
        : isDone
        ? color.onStrong
        : colors.textSubtle;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusFull,
        color: background,
        gradient: isCurrent && !isError
            ? DiagonalGradient(color.light, color.dark)
            : null,
        borderColor: isError || isCurrent || isDone
            ? null
            : colors.borderControl,
        borderWidth: 1.5,
        shadows: <BoxShadow>[
          if (isCurrent) cssShadow(color.shadow, y: 2, blur: 8),
        ],
      ),
      child: SizedBox.square(
        dimension: metrics.circle,
        child: Center(
          child: IconTheme.merge(
            data: IconThemeData(size: metrics.iconSize, color: text),
            child: isError
                ? const Icon(OhmyuiIcons.x)
                : isDone
                ? const Icon(OhmyuiIcons.check)
                : icon ??
                      // A larger text stays inside the circle.
                      FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(
                          '$number',
                          style: TextStyle(
                            color: text,
                            fontFamily: theme.headingFontFamily,
                            fontSize: 0.9 * metrics.fontSize,
                            fontWeight: OhmyuiTokens.fontWeightSemibold,
                            fontFeatures: const <FontFeature>[
                              FontFeature.tabularFigures(),
                            ],
                            height: OhmyuiTokens.fontLineHeightNone,
                            leadingDistribution: TextLeadingDistribution.even,
                            decoration: TextDecoration.none,
                          ),
                        ),
                      ),
          ),
        ),
      ),
    );
  }

  Widget _texts(OhmyuiThemeData theme, {required bool isActive}) {
    final OhmyuiColors colors = theme.colors;
    final bool isBelow = layout == StepHeaderLayout.below;
    final TextAlign align = isBelow ? TextAlign.center : TextAlign.start;
    final TextStyle noteStyle = metrics.noteStyle(theme);
    Widget note(String text, Color color) => ConstrainedBox(
      constraints: BoxConstraints(
        maxWidth: layout == StepHeaderLayout.column
            ? double.infinity
            : metrics.noteWidth,
      ),
      child: Text(
        text,
        textAlign: align,
        style: noteStyle.copyWith(color: color),
      ),
    );
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: isBelow
          ? CrossAxisAlignment.center
          : CrossAxisAlignment.start,
      spacing: 0.125 * metrics.fontSize,
      children: <Widget>[
        Text(
          label,
          softWrap: layout == StepHeaderLayout.column,
          textAlign: align,
          style: metrics
              .labelStyle(
                theme,
                isCurrent
                    ? OhmyuiTokens.fontWeightSemibold
                    : OhmyuiTokens.fontWeightMedium,
              )
              .copyWith(
                color:
                    isActive || isCurrent || isCompleted || errorMessage != ''
                    ? colors.textDefault
                    : colors.textSubtle,
              ),
        ),
        for (final String text in notes) note(text, colors.textSubtle),
        if (errorMessage != '') note(errorMessage, colors.error.strong),
      ],
    );
  }
}

/// Paints the lines between the circles of a row, one after each circle but the
/// last.
class StepLinesPainter extends CustomPainter {
  /// Creates the painter.
  const StepLinesPainter({
    required this.centers,
    required this.colors,
    required this.metrics,
    required this.direction,
  });

  /// Center of each circle, from the start of the row.
  final List<double> centers;

  /// Color of the line after each circle.
  final List<Color> colors;

  /// Measures.
  final StepMetrics metrics;

  /// Direction of the text.
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    final double reach = metrics.circle / 2 + metrics.lineSpace;
    for (int index = 0; index < centers.length - 1; index++) {
      final double start = centers[index] + reach;
      final double end = centers[index + 1] - reach;
      if (end <= start) continue;
      paintStepLine(
        canvas,
        Rect.fromLTWH(
          direction == TextDirection.ltr ? start : size.width - end,
          metrics.lineTop,
          end - start,
          StepMetrics.lineWidth,
        ),
        colors[index],
      );
    }
  }

  @override
  bool shouldRepaint(StepLinesPainter oldDelegate) =>
      !listEquals(centers, oldDelegate.centers) ||
      !listEquals(colors, oldDelegate.colors) ||
      metrics.fontSize != oldDelegate.metrics.fontSize ||
      direction != oldDelegate.direction;
}

/// Paints the line from the circle of a step in a column down to the next one,
/// [gap] pixels below the step.
class StepStemPainter extends CustomPainter {
  /// Creates the painter.
  const StepStemPainter({
    required this.color,
    required this.metrics,
    required this.gap,
    required this.direction,
  });

  /// Color of the line.
  final Color color;

  /// Measures.
  final StepMetrics metrics;

  /// Space between two steps.
  final double gap;

  /// Direction of the text.
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    const double width = StepMetrics.lineWidth;
    final double start = metrics.paddingX + (metrics.circle - width) / 2;
    final double top = metrics.paddingY + metrics.circle + metrics.lineSpace;
    paintStepLine(
      canvas,
      Rect.fromLTRB(
        direction == TextDirection.ltr ? start : size.width - start - width,
        top,
        direction == TextDirection.ltr ? start + width : size.width - start,
        size.height + gap + metrics.paddingY - metrics.lineSpace,
      ),
      color,
    );
  }

  @override
  bool shouldRepaint(StepStemPainter oldDelegate) =>
      color != oldDelegate.color ||
      metrics.fontSize != oldDelegate.metrics.fontSize ||
      gap != oldDelegate.gap ||
      direction != oldDelegate.direction;
}

/// Paints a line with round ends.
void paintStepLine(Canvas canvas, Rect line, Color color) => canvas.drawRRect(
  RRect.fromRectAndRadius(
    line,
    const Radius.circular(StepMetrics.lineWidth / 2),
  ),
  Paint()..color = color,
);
