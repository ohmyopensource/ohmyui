// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file spinner.dart
// @description OhmyuiSpinner: a ring that turns while something loads, in eight
// colors or in the one of the icons around it, in five sizes, with an optional
// label.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/looping.dart';
import '../utils/ring_painter.dart';

/// Color of the ring of an [OhmyuiSpinner].
enum OhmyuiSpinnerVariant {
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

  /// Color of the icons around the spinner, for the ring and for the label.
  current,
}

/// Size of the ring of an [OhmyuiSpinner].
enum OhmyuiSpinnerSize {
  /// 12 pixels.
  xs,

  /// 16 pixels.
  sm,

  /// 24 pixels.
  md,

  /// 36 pixels.
  lg,

  /// 48 pixels.
  xl,
}

/// Side of the ring where the label of an [OhmyuiSpinner] is.
enum OhmyuiSpinnerLabelPosition {
  /// After the ring.
  end,

  /// Below the ring.
  bottom,
}

/// Ring that turns while something loads.
///
/// Screen readers read the [label] or, without one, a loading message in the
/// language of the application. Where something around the spinner already
/// tells that it is loading, put it in an [ExcludeSemantics].
///
/// ```dart
/// const OhmyuiSpinner(label: 'Loading your exams…')
/// ```
class OhmyuiSpinner extends StatelessWidget {
  /// Creates a spinner.
  const OhmyuiSpinner({
    super.key,
    this.variant = OhmyuiSpinnerVariant.primary,
    this.size = OhmyuiSpinnerSize.md,
    this.label = '',
    this.labelPosition = OhmyuiSpinnerLabelPosition.end,
    this.semanticLabel = '',
  });

  /// Color of the ring.
  final OhmyuiSpinnerVariant variant;

  /// Size of the ring and of the label.
  final OhmyuiSpinnerSize size;

  /// Text next to the ring.
  final String label;

  /// Side of the ring where the label is.
  final OhmyuiSpinnerLabelPosition labelPosition;

  /// Loading message that screen readers read without a [label]. When empty,
  /// the one of the language.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final (double box, double width, double fontSize) = switch (size) {
      OhmyuiSpinnerSize.xs => (
        OhmyuiTokens.iconSizeXs,
        OhmyuiTokens.borderWidthSm,
        OhmyuiTokens.fontSizeXs,
      ),
      OhmyuiSpinnerSize.sm => (
        OhmyuiTokens.iconSizeMd,
        OhmyuiTokens.borderWidthSm,
        OhmyuiTokens.fontSizeSm,
      ),
      OhmyuiSpinnerSize.md => (
        OhmyuiTokens.spacing6,
        3,
        OhmyuiTokens.fontSizeMd,
      ),
      OhmyuiSpinnerSize.lg => (
        OhmyuiTokens.spacing9,
        OhmyuiTokens.borderWidthMd,
        OhmyuiTokens.fontSizeLg,
      ),
      OhmyuiSpinnerSize.xl => (
        OhmyuiTokens.spacing12,
        OhmyuiTokens.borderWidthMd,
        OhmyuiTokens.fontSizeLg,
      ),
    };
    final bool isCurrent = variant == OhmyuiSpinnerVariant.current;
    final Color accent = switch (variant) {
      OhmyuiSpinnerVariant.primary => colors.primary.strong,
      OhmyuiSpinnerVariant.secondary => colors.secondary.strong,
      OhmyuiSpinnerVariant.tertiary => colors.tertiary.strong,
      OhmyuiSpinnerVariant.success => colors.success.strong,
      OhmyuiSpinnerVariant.warning => colors.warning.strong,
      OhmyuiSpinnerVariant.error => colors.error.strong,
      OhmyuiSpinnerVariant.info => colors.info.strong,
      OhmyuiSpinnerVariant.neutral => colors.neutral.shade700,
      OhmyuiSpinnerVariant.current =>
        IconTheme.of(context).color ?? colors.textDefault,
    };
    final bool isBelow = labelPosition == OhmyuiSpinnerLabelPosition.bottom;

    // Keep the size also where the container asks to fill it.
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Semantics(
        container: true,
        role: SemanticsRole.status,
        label: label != ''
            ? label
            : semanticLabel != ''
            ? semanticLabel
            : OhmyuiI18n.of(context).spinner.label,
        child: ExcludeSemantics(
          child: Flex(
            direction: isBelow ? Axis.vertical : Axis.horizontal,
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              // Its frames do not paint what is around it again.
              RepaintBoundary(
                child: Looping(
                  duration: const Duration(milliseconds: 750),
                  slowDuration: const Duration(milliseconds: 1600),
                  builder: (BuildContext context, Animation<double> progress) =>
                      RotationTransition(
                        turns: progress,
                        child: CustomPaint(
                          size: Size.square(box),
                          painter: RingPainter(
                            track: isCurrent
                                ? accent.withValues(alpha: accent.a * 0.25)
                                : colors.borderDefault,
                            accent: accent,
                            width: width,
                          ),
                        ),
                      ),
                ),
              ),
              if (label != '')
                Flexible(
                  child: Text(
                    label,
                    textAlign: isBelow ? TextAlign.center : null,
                    style: TextStyle(
                      color: isCurrent ? accent : colors.textSubtle,
                      fontFamily: theme.bodyFontFamily,
                      fontSize: fontSize,
                      fontWeight: OhmyuiTokens.fontWeightMedium,
                      height: OhmyuiTokens.fontLineHeightTight,
                      leadingDistribution: TextLeadingDistribution.even,
                      decoration: TextDecoration.none,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
