// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typing_indicator.dart
// @description OhmyuiTypingIndicator: three dots that move while someone is
// writing a message, in a bubble or alone, with a text that says who is writing,
// in eight colors and three sizes.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/bubble.dart';
import '../utils/looping.dart';
import '../utils/motion.dart';
import 'typing_text.dart';

/// Color of the dots of an [OhmyuiTypingIndicator].
enum OhmyuiTypingIndicatorVariant {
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

/// Look of an [OhmyuiTypingIndicator].
enum OhmyuiTypingIndicatorAppearance {
  /// Dots in a bubble, like the message that is coming.
  bubble,

  /// Only the dots.
  plain,
}

/// Size of an [OhmyuiTypingIndicator].
enum OhmyuiTypingIndicatorSize {
  /// Next to messages with a text of 13 pixels.
  sm,

  /// Next to messages with a text of 15 pixels.
  md,

  /// Next to messages with a text of 17 pixels.
  lg,
}

/// Measures of a size.
typedef _Metrics = ({
  double dot,
  double gap,
  double paddingX,
  double paddingY,
  double message,
  double text,
});

/// Three dots that move while someone is writing a message, with a text that
/// says who: "Luca is typing", "Luca and Anna are typing", "3 people are
/// typing", or "Someone is typing" without [names].
///
/// Screen readers read the text each time someone starts writing: keep the
/// widget in the page, and change [active] and [names]. When the user reduces
/// the motion, the dots fade in their place.
///
/// ```dart
/// OhmyuiTypingIndicator(active: typing.isNotEmpty, names: typing)
/// ```
class OhmyuiTypingIndicator extends StatelessWidget {
  /// Creates an indicator.
  const OhmyuiTypingIndicator({
    super.key,
    this.active = true,
    this.names = const <String>[],
    this.showText = true,
    this.appearance = OhmyuiTypingIndicatorAppearance.bubble,
    this.variant = OhmyuiTypingIndicatorVariant.primary,
    this.size = OhmyuiTypingIndicatorSize.md,
  });

  /// Whether someone is writing. Without anyone the widget takes no space.
  final bool active;

  /// Names of the people who are writing.
  final List<String> names;

  /// Whether the text is next to the dots. Screen readers always read it.
  final bool showText;

  /// Look of the dots.
  final OhmyuiTypingIndicatorAppearance appearance;

  /// Color of the dots.
  final OhmyuiTypingIndicatorVariant variant;

  /// Size of the dots and of the text.
  final OhmyuiTypingIndicatorSize size;

  @override
  Widget build(BuildContext context) {
    final String text = typingText(
      names,
      OhmyuiI18n.of(context).typingIndicator,
    );
    return Semantics(
      container: true,
      liveRegion: true,
      label: active ? text : null,
      child: !active
          ? const SizedBox.shrink()
          : ExcludeSemantics(child: _content(context, text)),
    );
  }

  Widget _content(BuildContext context, String text) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _Metrics metrics = switch (size) {
      OhmyuiTypingIndicatorSize.sm => (
        dot: OhmyuiTokens.spacing1,
        gap: OhmyuiTokens.spacing1,
        paddingX: OhmyuiTokens.spacing2_5,
        paddingY: OhmyuiTokens.spacing1_5,
        message: OhmyuiTokens.fontSizeSm,
        text: OhmyuiTokens.fontSizeXs,
      ),
      OhmyuiTypingIndicatorSize.md => (
        dot: OhmyuiTokens.spacing1_5,
        gap: OhmyuiTokens.spacing1,
        paddingX: OhmyuiTokens.spacing3,
        paddingY: OhmyuiTokens.spacing2,
        message: OhmyuiTokens.fontSizeMd,
        text: OhmyuiTokens.fontSizeSm,
      ),
      OhmyuiTypingIndicatorSize.lg => (
        dot: OhmyuiTokens.spacing2,
        gap: OhmyuiTokens.spacing1_5,
        paddingX: OhmyuiTokens.spacing3_5,
        paddingY: OhmyuiTokens.spacing2_5,
        message: OhmyuiTokens.fontSizeLg,
        text: OhmyuiTokens.fontSizeMd,
      ),
    };
    final Widget dots = Looping(
      duration: const Duration(milliseconds: 1200),
      builder: (BuildContext context, Animation<double> progress) =>
          CustomPaint(
            size: Size(3 * metrics.dot + 2 * metrics.gap, metrics.dot),
            painter: _DotsPainter(
              progress: progress,
              color: _colorOf(theme.colors),
              gap: metrics.gap,
              moves: !reducesMotionOf(context),
            ),
          ),
    );
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing2,
      children: <Widget>[
        if (appearance == OhmyuiTypingIndicatorAppearance.plain)
          dots
        else
          _bubble(context, theme, metrics, dots),
        if (showText)
          Flexible(
            child: Text(
              text,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                color: theme.colors.textSubtle,
                fontFamily: theme.bodyFontFamily,
                fontSize: metrics.text,
                fontWeight: OhmyuiTokens.fontWeightRegular,
                height: OhmyuiTokens.fontLineHeightTight,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
          ),
      ],
    );
  }

  /// Bubble as high as the one of a message of one line.
  Widget _bubble(
    BuildContext context,
    OhmyuiThemeData theme,
    _Metrics metrics,
    Widget dots,
  ) {
    final double line =
        MediaQuery.textScalerOf(context).scale(metrics.message) *
        OhmyuiTokens.fontLineHeightNormal;
    return CustomPaint(
      painter: BubblePainter(
        corners: bubbleCorners(
          isLeft: Directionality.of(context) == TextDirection.ltr,
        ),
        color: theme.colors.surfaceDefault,
        borderColor: theme.colors.borderDefault,
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: metrics.paddingX + BubblePainter.borderWidth,
          vertical: metrics.paddingY + BubblePainter.borderWidth,
        ),
        child: SizedBox(
          height: line,
          child: Center(widthFactor: 1, child: dots),
        ),
      ),
    );
  }

  Color _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiTypingIndicatorVariant.primary => colors.primary.strong,
    OhmyuiTypingIndicatorVariant.secondary => colors.secondary.strong,
    OhmyuiTypingIndicatorVariant.tertiary => colors.tertiary.strong,
    OhmyuiTypingIndicatorVariant.success => colors.success.strong,
    OhmyuiTypingIndicatorVariant.warning => colors.warning.strong,
    OhmyuiTypingIndicatorVariant.error => colors.error.strong,
    OhmyuiTypingIndicatorVariant.info => colors.info.strong,
    OhmyuiTypingIndicatorVariant.neutral => colors.textSubtle,
  };
}

/// Paints three dots that rise one after the other.
class _DotsPainter extends CustomPainter {
  _DotsPainter({
    required this.progress,
    required this.color,
    required this.gap,
    required this.moves,
  }) : super(repaint: progress);

  static const double _restOpacity = 0.45;

  /// Part of its height that a dot rises.
  static const double _lift = 0.6;

  final Animation<double> progress;
  final Color color;
  final double gap;
  final bool moves;

  /// How much a dot is up, from 0 to 1, at a point of its round: it goes up,
  /// then down, then rests.
  static double _heightAt(double point) {
    if (point >= 0.6) return 0;
    return Curves.easeInOut.transform(
      point < 0.3 ? point / 0.3 : (0.6 - point) / 0.3,
    );
  }

  @override
  void paint(Canvas canvas, Size size) {
    final double dot = size.height;
    for (int index = 0; index < 3; index++) {
      final double up = _heightAt((progress.value - index / 6) % 1);
      final double opacity = _restOpacity + (1 - _restOpacity) * up;
      canvas.drawCircle(
        Offset(
          dot / 2 + index * (dot + gap),
          dot / 2 - (moves ? _lift * dot * up : 0),
        ),
        dot / 2,
        Paint()..color = color.withValues(alpha: color.a * opacity),
      );
    }
  }

  @override
  bool shouldRepaint(_DotsPainter oldDelegate) =>
      progress != oldDelegate.progress ||
      color != oldDelegate.color ||
      gap != oldDelegate.gap ||
      moves != oldDelegate.moves;
}
