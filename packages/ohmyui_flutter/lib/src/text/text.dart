// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text.dart
// @description OhmyuiText: the typography scale, from display to caption, with
// color, weight, alignment, decoration, truncation and gradient. The large
// styles follow the width of the screen.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';

/// Step of the typography scale.
enum OhmyuiTextVariant {
  /// Largest heading, for the opening of a page.
  display,

  /// Heading of the first level.
  h1,

  /// Heading of the second level.
  h2,

  /// Heading of the third level.
  h3,

  /// Heading of the fourth level.
  h4,

  /// Heading of the fifth level.
  h5,

  /// Heading of the sixth level.
  h6,

  /// Large text, such as the introduction of a page.
  bodyLg,

  /// Text of a page.
  body,

  /// Small text.
  bodySm,

  /// Caption of an image or note of a field.
  caption,

  /// Name of a field.
  label,

  /// Small uppercase text above a heading.
  overline,

  /// Code inside a text.
  code,

  /// Quotation with a line on its side.
  blockquote,
}

/// Color of an [OhmyuiText].
enum OhmyuiTextColor {
  /// Secondary text.
  muted,

  /// Lightest text.
  subtle,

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

  /// White in both themes, for a dark background.
  white,

  /// Color of the text around it.
  inherit,
}

/// Text in a step of the typography scale.
///
/// The variants from `h1` to `h6` are headings of that level for screen
/// readers, unless [headingLevel] says otherwise.
///
/// ```dart
/// const OhmyuiText('Exams', variant: .h2)
/// ```
class OhmyuiText extends StatelessWidget {
  /// Creates a text.
  const OhmyuiText(
    String this.data, {
    super.key,
    this.variant = OhmyuiTextVariant.body,
    this.color,
    this.weight,
    this.align,
    this.italic = false,
    this.underline = false,
    this.truncate = false,
    this.noWrap = false,
    this.gradient = false,
    this.maxLines,
    this.headingLevel,
  }) : span = null;

  /// Creates a text with parts of different styles, or with widgets inside it.
  /// The parts keep their case also in an `overline`.
  const OhmyuiText.rich(
    InlineSpan this.span, {
    super.key,
    this.variant = OhmyuiTextVariant.body,
    this.color,
    this.weight,
    this.align,
    this.italic = false,
    this.underline = false,
    this.truncate = false,
    this.noWrap = false,
    this.gradient = false,
    this.maxLines,
    this.headingLevel,
  }) : data = null;

  /// Text shown, or null when the widget has a [span].
  final String? data;

  /// Text with parts of different styles, or null when the widget has a
  /// [data].
  final InlineSpan? span;

  /// Step of the typography scale.
  final OhmyuiTextVariant variant;

  /// Text color. When null, the color of the variant.
  final OhmyuiTextColor? color;

  /// Font weight. When null, the weight of the variant.
  final FontWeight? weight;

  /// Alignment in the width of the container. When null, the text takes the
  /// width of its content.
  final TextAlign? align;

  /// Whether the text is italic.
  final bool italic;

  /// Whether the text is underlined.
  final bool underline;

  /// Whether the text stays on one line and ends with an ellipsis.
  final bool truncate;

  /// Whether the text stays on one line.
  final bool noWrap;

  /// Whether the text is filled with a gradient of its color, primary by
  /// default.
  final bool gradient;

  /// Maximum number of visible lines. When null, every line is visible.
  final int? maxLines;

  /// Level of the heading, from 1 to 6, or 0 for a text that is not a heading.
  /// When null, the one of the variant.
  final int? headingLevel;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final TextStyle style = _styleOf(context, theme);

    Widget text = _text(style);
    if (gradient) text = _withGradient(colors, text);
    if (align case final TextAlign align) text = _aligned(align, text);
    if (variant == OhmyuiTextVariant.code) {
      text = _withCodeBox(colors, style.fontSize!, text);
    }
    if (variant == OhmyuiTextVariant.blockquote) {
      text = _withQuoteLine(theme, text);
    }

    final int level = headingLevel ?? _headingLevelOf(variant);
    if (level == 0) return text;
    return Semantics(
      container: true,
      header: true,
      headingLevel: level,
      child: text,
    );
  }

  Widget _text(TextStyle style) {
    final int? lines = truncate ? 1 : maxLines;
    final bool wraps = !truncate && !noWrap;
    final TextOverflow overflow = lines != null
        ? TextOverflow.ellipsis
        : wraps
        ? TextOverflow.clip
        : TextOverflow.visible;
    if (span case final InlineSpan span) {
      return Text.rich(
        span,
        style: style,
        textAlign: align,
        maxLines: lines,
        softWrap: wraps,
        overflow: overflow,
      );
    }
    final bool uppercase = variant == OhmyuiTextVariant.overline;
    return Text(
      uppercase ? data!.toUpperCase() : data!,
      // Some screen readers spell the uppercase words.
      semanticsLabel: uppercase ? data : null,
      style: style,
      textAlign: align,
      maxLines: lines,
      softWrap: wraps,
      overflow: overflow,
    );
  }

  TextStyle _styleOf(BuildContext context, OhmyuiThemeData theme) {
    final _TextStep step = _stepOf(variant);
    final double fontSize = variant == OhmyuiTextVariant.code
        ? (DefaultTextStyle.of(context).style.fontSize ??
                  OhmyuiTokens.typescaleBodySizeMax) *
              OhmyuiTokens.typescaleCodeSize
        : (step.width * MediaQuery.sizeOf(context).width + step.base).clamp(
            step.minSize,
            step.maxSize,
          );
    final bool isCode = variant == OhmyuiTextVariant.code;
    return TextStyle(
      color: _colorOf(theme.colors),
      fontFamily: isCode
          ? OhmyuiTokens.fontFamilyMono
          : _isHeading(variant)
          ? theme.headingFontFamily
          : theme.bodyFontFamily,
      fontFamilyFallback: isCode ? OhmyuiTokens.fontFamilyMonoFallback : null,
      fontSize: fontSize,
      fontWeight: weight ?? step.weight,
      fontStyle: italic || variant == OhmyuiTextVariant.blockquote
          ? FontStyle.italic
          : FontStyle.normal,
      height: step.lineHeight,
      letterSpacing: step.letterSpacing * fontSize,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: underline ? TextDecoration.underline : TextDecoration.none,
    );
  }

  /// Color of the text, or null for the one around it.
  Color? _colorOf(OhmyuiColors colors) {
    return switch (color) {
      OhmyuiTextColor.muted => colors.textMuted,
      OhmyuiTextColor.subtle => colors.textSubtle,
      OhmyuiTextColor.primary => colors.primary.strong,
      OhmyuiTextColor.secondary => colors.secondary.strong,
      OhmyuiTextColor.tertiary => colors.tertiary.strong,
      OhmyuiTextColor.success => colors.success.strong,
      OhmyuiTextColor.warning => colors.warning.strong,
      OhmyuiTextColor.error => colors.error.strong,
      OhmyuiTextColor.info => colors.info.strong,
      OhmyuiTextColor.white => colors.textInverse,
      OhmyuiTextColor.inherit => null,
      null => switch (variant) {
        OhmyuiTextVariant.display ||
        OhmyuiTextVariant.h1 ||
        OhmyuiTextVariant.h2 ||
        OhmyuiTextVariant.h3 ||
        OhmyuiTextVariant.h4 ||
        OhmyuiTextVariant.h5 ||
        OhmyuiTextVariant.h6 => colors.textDefault,
        OhmyuiTextVariant.body ||
        OhmyuiTextVariant.label => colors.neutral.shade600,
        OhmyuiTextVariant.bodyLg ||
        OhmyuiTextVariant.bodySm ||
        OhmyuiTextVariant.blockquote => colors.textMuted,
        OhmyuiTextVariant.caption ||
        OhmyuiTextVariant.overline => colors.textSubtle,
        OhmyuiTextVariant.code => colors.error.strong,
      },
    };
  }

  Widget _withGradient(OhmyuiColors colors, Widget text) {
    final Color start = switch (color) {
      OhmyuiTextColor.secondary => colors.secondary.strong,
      OhmyuiTextColor.tertiary => colors.tertiary.strong,
      OhmyuiTextColor.success => colors.success.strong,
      OhmyuiTextColor.warning => colors.warning.strong,
      OhmyuiTextColor.error => colors.error.strong,
      OhmyuiTextColor.info => colors.info.strong,
      _ => colors.primary.strong,
    };
    final Color end = Color.lerp(colors.textDefault, start, 0.55)!;
    return ShaderMask(
      blendMode: BlendMode.srcIn,
      shaderCallback: DiagonalGradient(start, end).createShader,
      child: text,
    );
  }

  /// Text in the whole width of the container, where the width has a limit.
  Widget _aligned(TextAlign align, Widget text) {
    return Align(
      alignment: switch (align) {
        TextAlign.left => Alignment.centerLeft,
        TextAlign.right => Alignment.centerRight,
        TextAlign.center => Alignment.center,
        TextAlign.start ||
        TextAlign.justify => AlignmentDirectional.centerStart,
        TextAlign.end => AlignmentDirectional.centerEnd,
      },
      heightFactor: 1,
      child: text,
    );
  }

  Widget _withCodeBox(OhmyuiColors colors, double fontSize, Widget text) {
    const double border = OhmyuiTokens.borderWidthXs;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusSm,
        color: colors.surfaceDefault,
        borderColor: colors.borderDefault,
        borderWidth: border,
      ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: 0.1 * fontSize + border,
          horizontal: 0.35 * fontSize + border,
        ),
        child: text,
      ),
    );
  }

  Widget _withQuoteLine(OhmyuiThemeData theme, Widget text) {
    const double line = 3;
    final OhmyuiColorSet primary = theme.colors.primary;
    return DecoratedBox(
      decoration: BoxDecoration(
        border: BorderDirectional(
          start: BorderSide(
            color: theme.isDark ? primary.light : primary.dark,
            width: line,
          ),
        ),
      ),
      child: Padding(
        padding: const EdgeInsetsDirectional.only(
          start: line + OhmyuiTokens.spacing4,
        ),
        child: text,
      ),
    );
  }
}

/// Whether a variant has the font of the headings.
bool _isHeading(OhmyuiTextVariant variant) =>
    variant.index <= OhmyuiTextVariant.h6.index;

/// Level of the heading of a variant, or 0 when it is not a heading.
int _headingLevelOf(OhmyuiTextVariant variant) => switch (variant) {
  OhmyuiTextVariant.h1 => 1,
  OhmyuiTextVariant.h2 => 2,
  OhmyuiTextVariant.h3 => 3,
  OhmyuiTextVariant.h4 => 4,
  OhmyuiTextVariant.h5 => 5,
  OhmyuiTextVariant.h6 => 6,
  _ => 0,
};

/// Style of a step of the scale. The size is a part of the width of the screen
/// plus a base, between a minimum and a maximum.
typedef _TextStep = ({
  double width,
  double base,
  double minSize,
  double maxSize,
  FontWeight weight,
  double lineHeight,
  double letterSpacing,
});

_TextStep _stepOf(OhmyuiTextVariant variant) {
  return switch (variant) {
    OhmyuiTextVariant.display => (
      width: 0.05,
      base: 16,
      minSize: OhmyuiTokens.typescaleDisplaySizeMin,
      maxSize: OhmyuiTokens.typescaleDisplaySizeMax,
      weight: OhmyuiTokens.typescaleDisplayWeight,
      lineHeight: OhmyuiTokens.typescaleDisplayLineHeight,
      letterSpacing: OhmyuiTokens.typescaleDisplayLetterSpacing,
    ),
    OhmyuiTextVariant.h1 => (
      width: 0.035,
      base: 12,
      minSize: OhmyuiTokens.typescaleH1SizeMin,
      maxSize: OhmyuiTokens.typescaleH1SizeMax,
      weight: OhmyuiTokens.typescaleH1Weight,
      lineHeight: OhmyuiTokens.typescaleH1LineHeight,
      letterSpacing: OhmyuiTokens.typescaleH1LetterSpacing,
    ),
    OhmyuiTextVariant.h2 => (
      width: 0.025,
      base: 8,
      minSize: OhmyuiTokens.typescaleH2SizeMin,
      maxSize: OhmyuiTokens.typescaleH2SizeMax,
      weight: OhmyuiTokens.typescaleH2Weight,
      lineHeight: OhmyuiTokens.typescaleH2LineHeight,
      letterSpacing: OhmyuiTokens.typescaleH2LetterSpacing,
    ),
    OhmyuiTextVariant.h3 => (
      width: 0.018,
      base: 6.4,
      minSize: OhmyuiTokens.typescaleH3SizeMin,
      maxSize: OhmyuiTokens.typescaleH3SizeMax,
      weight: OhmyuiTokens.typescaleH3Weight,
      lineHeight: OhmyuiTokens.typescaleH3LineHeight,
      letterSpacing: OhmyuiTokens.typescaleH3LetterSpacing,
    ),
    OhmyuiTextVariant.h4 => (
      width: 0.012,
      base: 4.8,
      minSize: OhmyuiTokens.typescaleH4SizeMin,
      maxSize: OhmyuiTokens.typescaleH4SizeMax,
      weight: OhmyuiTokens.typescaleH4Weight,
      lineHeight: OhmyuiTokens.typescaleH4LineHeight,
      letterSpacing: OhmyuiTokens.typescaleH4LetterSpacing,
    ),
    OhmyuiTextVariant.h5 => (
      width: 0.008,
      base: 4,
      minSize: OhmyuiTokens.typescaleH5SizeMin,
      maxSize: OhmyuiTokens.typescaleH5SizeMax,
      weight: OhmyuiTokens.typescaleH5Weight,
      lineHeight: OhmyuiTokens.typescaleH5LineHeight,
      letterSpacing: OhmyuiTokens.typescaleH5LetterSpacing,
    ),
    OhmyuiTextVariant.h6 => (
      width: 0.005,
      base: 3.2,
      minSize: OhmyuiTokens.typescaleH6SizeMin,
      maxSize: OhmyuiTokens.typescaleH6SizeMax,
      weight: OhmyuiTokens.typescaleH6Weight,
      lineHeight: OhmyuiTokens.typescaleH6LineHeight,
      letterSpacing: OhmyuiTokens.typescaleH6LetterSpacing,
    ),
    OhmyuiTextVariant.bodyLg => (
      width: 0.008,
      base: 4.8,
      minSize: OhmyuiTokens.typescaleBodyLgSizeMin,
      maxSize: OhmyuiTokens.typescaleBodyLgSizeMax,
      weight: OhmyuiTokens.typescaleBodyLgWeight,
      lineHeight: OhmyuiTokens.typescaleBodyLgLineHeight,
      letterSpacing: OhmyuiTokens.typescaleBodyLgLetterSpacing,
    ),
    OhmyuiTextVariant.body => (
      width: 0.005,
      base: 3.2,
      minSize: OhmyuiTokens.typescaleBodySizeMin,
      maxSize: OhmyuiTokens.typescaleBodySizeMax,
      weight: OhmyuiTokens.typescaleBodyWeight,
      lineHeight: OhmyuiTokens.typescaleBodyLineHeight,
      letterSpacing: OhmyuiTokens.typescaleBodyLetterSpacing,
    ),
    OhmyuiTextVariant.bodySm => (
      width: 0.003,
      base: 2.4,
      minSize: OhmyuiTokens.typescaleBodySmSizeMin,
      maxSize: OhmyuiTokens.typescaleBodySmSizeMax,
      weight: OhmyuiTokens.typescaleBodySmWeight,
      lineHeight: OhmyuiTokens.typescaleBodySmLineHeight,
      letterSpacing: OhmyuiTokens.typescaleBodySmLetterSpacing,
    ),
    OhmyuiTextVariant.caption => (
      width: 0.002,
      base: 1.6,
      minSize: OhmyuiTokens.typescaleCaptionSizeMin,
      maxSize: OhmyuiTokens.typescaleCaptionSizeMax,
      weight: OhmyuiTokens.typescaleCaptionWeight,
      lineHeight: OhmyuiTokens.typescaleCaptionLineHeight,
      letterSpacing: OhmyuiTokens.typescaleCaptionLetterSpacing,
    ),
    OhmyuiTextVariant.label => (
      width: 0.002,
      base: 1.6,
      minSize: OhmyuiTokens.typescaleLabelSizeMin,
      maxSize: OhmyuiTokens.typescaleLabelSizeMax,
      weight: OhmyuiTokens.typescaleLabelWeight,
      lineHeight: OhmyuiTokens.typescaleLabelLineHeight,
      letterSpacing: OhmyuiTokens.typescaleLabelLetterSpacing,
    ),
    OhmyuiTextVariant.overline => (
      width: 0.002,
      base: 1.6,
      minSize: OhmyuiTokens.typescaleOverlineSizeMin,
      maxSize: OhmyuiTokens.typescaleOverlineSizeMax,
      weight: OhmyuiTokens.typescaleOverlineWeight,
      lineHeight: OhmyuiTokens.typescaleOverlineLineHeight,
      letterSpacing: OhmyuiTokens.typescaleOverlineLetterSpacing,
    ),
    OhmyuiTextVariant.blockquote => (
      width: 0.008,
      base: 4.8,
      minSize: OhmyuiTokens.typescaleBlockquoteSizeMin,
      maxSize: OhmyuiTokens.typescaleBlockquoteSizeMax,
      weight: OhmyuiTokens.typescaleBlockquoteWeight,
      lineHeight: OhmyuiTokens.typescaleBlockquoteLineHeight,
      letterSpacing: OhmyuiTokens.typescaleBlockquoteLetterSpacing,
    ),
    // The size of the code follows the text around it.
    OhmyuiTextVariant.code => (
      width: 0,
      base: 0,
      minSize: 0,
      maxSize: 0,
      weight: OhmyuiTokens.typescaleCodeWeight,
      lineHeight: OhmyuiTokens.typescaleCodeLineHeight,
      letterSpacing: OhmyuiTokens.typescaleCodeLetterSpacing,
    ),
  };
}
