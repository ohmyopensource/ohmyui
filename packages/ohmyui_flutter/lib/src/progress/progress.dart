// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file progress.dart
// @description OhmyuiProgress: a bar or a circle that shows how much of a task
// is done, or that a task is running when nobody knows how much, in eight
// colors and four sizes, with an optional label and percentage.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/looping.dart';
import '../utils/motion.dart';
import '../utils/ring_painter.dart';

/// Shape of an [OhmyuiProgress].
enum OhmyuiProgressShape {
  /// Bar as wide as its container.
  bar,

  /// Circle.
  circle,
}

/// Color of the part that is done of an [OhmyuiProgress].
enum OhmyuiProgressVariant {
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

/// Size of an [OhmyuiProgress] and of its texts.
enum OhmyuiProgressSize {
  /// Bar 4 pixels high, or circle of 32.
  xs,

  /// Bar 6 pixels high, or circle of 40.
  sm,

  /// Bar 8 pixels high, or circle of 56.
  md,

  /// Bar 12 pixels high, or circle of 64.
  lg,
}

/// Bar or circle that shows how much of a task is done.
///
/// A null [value] tells that the task is running: a part of the bar or of the
/// circle moves without a stop.
///
/// ```dart
/// OhmyuiProgress(label: 'Upload', value: sent, max: total, showValue: true)
/// ```
class OhmyuiProgress extends StatelessWidget {
  /// Creates a progress.
  const OhmyuiProgress({
    super.key,
    required this.value,
    this.max = 100,
    this.shape = OhmyuiProgressShape.bar,
    this.variant = OhmyuiProgressVariant.primary,
    this.size = OhmyuiProgressSize.md,
    this.label = '',
    this.showValue = false,
    this.valueText = '',
    this.semanticLabel = '',
  });

  /// Part of the circle, and of the bar, that moves without a value.
  static const double _ringShare = 0.25;
  static const double _barShare = 0.4;

  static const Duration _loop = Duration(milliseconds: 1400);
  static const Duration _slowLoop = Duration(milliseconds: 2800);

  /// How much is done, from 0 to [max]. Null when nobody knows it.
  final double? value;

  /// The whole task.
  final double max;

  /// Shape.
  final OhmyuiProgressShape shape;

  /// Color of the part that is done.
  final OhmyuiProgressVariant variant;

  /// Size of the shape and of its texts.
  final OhmyuiProgressSize size;

  /// Text above the bar or below the circle.
  final String label;

  /// Whether the percentage is shown: next to the label of a bar, inside a
  /// circle.
  final bool showValue;

  /// Value that screen readers read in place of the percentage, such as "3 of
  /// 10 files".
  final String valueText;

  /// Name that screen readers read without a [label]. When empty, "Progress" in
  /// the language of the application.
  final String semanticLabel;

  /// Part that is done, from 0 to 1.
  double? get _share {
    final double? value = this.value;
    if (value == null) return null;
    return max <= 0 ? 0 : (value / max).clamp(0, 1);
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final double? share = _share;
    final String percentage = share == null ? '' : '${(100 * share).round()}%';
    final bool isPercentage = share != null && valueText == '';
    return Semantics(
      container: true,
      role: share == null
          ? SemanticsRole.loadingSpinner
          : isPercentage
          ? SemanticsRole.progressBar
          // The role accepts only a number.
          : SemanticsRole.none,
      label: label != ''
          ? label
          : semanticLabel != ''
          ? semanticLabel
          : OhmyuiI18n.of(context).progress.label,
      value: share == null || isPercentage ? percentage : valueText,
      minValue: isPercentage ? '0' : null,
      maxValue: isPercentage ? '100' : null,
      child: ExcludeSemantics(
        child: switch (shape) {
          OhmyuiProgressShape.bar => _bar(context, theme, percentage),
          OhmyuiProgressShape.circle => _circle(context, theme, percentage),
        },
      ),
    );
  }

  Widget _bar(BuildContext context, OhmyuiThemeData theme, String percentage) {
    final double height = switch (size) {
      OhmyuiProgressSize.xs => OhmyuiTokens.spacing1,
      OhmyuiProgressSize.sm => OhmyuiTokens.spacing1_5,
      OhmyuiProgressSize.md => OhmyuiTokens.spacing2,
      OhmyuiProgressSize.lg => OhmyuiTokens.spacing3,
    };
    final BorderRadius radius = BorderRadius.circular(height / 2);
    final Widget fill = DecoratedBox(
      decoration: BoxDecoration(
        color: _colorOf(theme.colors),
        borderRadius: radius,
      ),
    );
    final bool hasValue = showValue && percentage != '';
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OhmyuiTokens.spacing2,
      children: <Widget>[
        if (label != '' || hasValue)
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              Expanded(child: _label(theme)),
              if (hasValue)
                Text(
                  percentage,
                  style: _textStyle(
                    theme,
                    color: theme.colors.textSubtle,
                    fontSize: _labelSize,
                    weight: OhmyuiTokens.fontWeightSemibold,
                  ),
                ),
            ],
          ),
        ClipRRect(
          borderRadius: radius,
          child: ColoredBox(
            color: theme.colors.borderDefault,
            child: SizedBox(
              height: height,
              child: _share == null
                  ? Looping(
                      duration: _loop,
                      slowDuration: _slowLoop,
                      builder: (
                        BuildContext context,
                        Animation<double> progress,
                      ) => _slidingFill(context, progress, fill),
                    )
                  : _animatedShare(
                      context,
                      (double share) => FractionallySizedBox(
                        alignment: AlignmentDirectional.centerStart,
                        widthFactor: share,
                        heightFactor: 1,
                        child: fill,
                      ),
                    ),
            ),
          ),
        ),
      ],
    );
  }

  /// Part of the bar that crosses it, from one side to the other.
  Widget _slidingFill(
    BuildContext context,
    Animation<double> progress,
    Widget fill,
  ) {
    return FractionallySizedBox(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: _barShare,
      heightFactor: 1,
      child: SlideTransition(
        textDirection: Directionality.of(context),
        position: progress.drive(
          Tween<Offset>(
            begin: const Offset(-1, 0),
            end: const Offset(1 / _barShare, 0),
          ).chain(CurveTween(curve: OhmyuiTokens.transitionEasingEaseInOut)),
        ),
        child: fill,
      ),
    );
  }

  Widget _circle(
    BuildContext context,
    OhmyuiThemeData theme,
    String percentage,
  ) {
    final (double box, double fontSize) = switch (size) {
      OhmyuiProgressSize.xs => (
        OhmyuiTokens.spacing8,
        OhmyuiTokens.fontSize2xs,
      ),
      OhmyuiProgressSize.sm => (
        OhmyuiTokens.spacing10,
        OhmyuiTokens.fontSizeXs,
      ),
      OhmyuiProgressSize.md => (
        OhmyuiTokens.spacing14,
        OhmyuiTokens.fontSizeSm,
      ),
      OhmyuiProgressSize.lg => (
        OhmyuiTokens.spacing16,
        OhmyuiTokens.fontSizeMd,
      ),
    };
    // The ring is a drawing of 48 pixels, with a space of one around it.
    final double unit = box / 48;
    Widget ring(double share) => CustomPaint(
      painter: RingPainter(
        track: theme.colors.borderDefault,
        accent: _colorOf(theme.colors),
        width: 4 * unit,
        start: -math.pi / 2,
        share: share,
        isRound: true,
      ),
    );
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        spacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          SizedBox.square(
            dimension: box,
            child: Padding(
              padding: EdgeInsets.all(unit),
              child: Stack(
                fit: StackFit.expand,
                children: <Widget>[
                  if (_share == null)
                    Looping(
                      duration: _loop,
                      slowDuration: _slowLoop,
                      builder:
                          (BuildContext context, Animation<double> progress) =>
                              RotationTransition(
                                turns: progress,
                                child: ring(_ringShare),
                              ),
                    )
                  else
                    _animatedShare(context, ring),
                  if (showValue && percentage != '')
                    Padding(
                      padding: EdgeInsets.all(5 * unit),
                      child: FittedBox(
                        // A larger text stays inside the ring.
                        fit: BoxFit.scaleDown,
                        child: Text(
                          percentage,
                          style: _textStyle(
                            theme,
                            color: theme.colors.textDefault,
                            fontSize: fontSize,
                            weight: OhmyuiTokens.fontWeightSemibold,
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
          if (label != '') _label(theme),
        ],
      ),
    );
  }

  /// What [builder] draws from the part that is done, while it changes.
  Widget _animatedShare(
    BuildContext context,
    Widget Function(double share) builder,
  ) {
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(end: _share),
      duration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationSlow,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      builder: (BuildContext context, double share, Widget? child) =>
          builder(share),
    );
  }

  double get _labelSize => size == OhmyuiProgressSize.lg
      ? OhmyuiTokens.fontSizeMd
      : OhmyuiTokens.fontSizeSm;

  Widget _label(OhmyuiThemeData theme) {
    return Text(
      label,
      textAlign: shape == OhmyuiProgressShape.circle ? TextAlign.center : null,
      style: _textStyle(
        theme,
        color: theme.colors.textDefault,
        fontSize: _labelSize,
        weight: OhmyuiTokens.fontWeightMedium,
      ),
    );
  }

  TextStyle _textStyle(
    OhmyuiThemeData theme, {
    required Color color,
    required double fontSize,
    required FontWeight weight,
  }) => TextStyle(
    color: color,
    fontFamily: theme.bodyFontFamily,
    fontSize: fontSize,
    fontWeight: weight,
    height: OhmyuiTokens.fontLineHeightTight,
    leadingDistribution: TextLeadingDistribution.even,
    fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
    decoration: TextDecoration.none,
  );

  Color _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiProgressVariant.primary => colors.primary.strong,
    OhmyuiProgressVariant.secondary => colors.secondary.strong,
    OhmyuiProgressVariant.tertiary => colors.tertiary.strong,
    OhmyuiProgressVariant.success => colors.success.strong,
    OhmyuiProgressVariant.warning => colors.warning.strong,
    OhmyuiProgressVariant.error => colors.error.strong,
    OhmyuiProgressVariant.info => colors.info.strong,
    OhmyuiProgressVariant.neutral => colors.neutral.shade700,
  };
}
