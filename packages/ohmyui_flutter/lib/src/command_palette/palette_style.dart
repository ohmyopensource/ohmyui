// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file palette_style.dart
// @description Colors and measures of the command palette, from its color and
// its size.

import 'package:flutter/widgets.dart';

import '../kbd/kbd.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'palette_options.dart';

/// Colors of a palette. The tints are the ones of the highlighted command and
/// of its icon.
typedef PaletteColors = ({
  Color accent,
  Color strong,
  Color focus,
  Color tint,
  Color iconTint,
  Color tile,
});

/// Measures of a palette.
typedef PaletteMetrics = ({
  double width,
  double text,
  double field,
  double row,
  double tile,
  double icon,
  double paddingX,
  OhmyuiKbdSize keys,
});

/// Colors of a [variant] in a [theme].
PaletteColors paletteColorsOf(
  OhmyuiThemeData theme,
  OhmyuiCommandPaletteVariant variant,
) {
  final OhmyuiColors colors = theme.colors;
  final (Color accent, Color strong, Color focus) = switch (variant) {
    OhmyuiCommandPaletteVariant.primary => _colorsOf(colors.primary),
    OhmyuiCommandPaletteVariant.secondary => _colorsOf(colors.secondary),
    OhmyuiCommandPaletteVariant.tertiary => _colorsOf(colors.tertiary),
    OhmyuiCommandPaletteVariant.success => _colorsOf(colors.success),
    OhmyuiCommandPaletteVariant.warning => _colorsOf(colors.warning),
    OhmyuiCommandPaletteVariant.error => _colorsOf(colors.error),
    OhmyuiCommandPaletteVariant.info => _colorsOf(colors.info),
    OhmyuiCommandPaletteVariant.neutral => (
      colors.neutral.shade500,
      colors.textDefault,
      colors.ghostFocus,
    ),
  };
  Color mix(Color color, double amount) => Color.alphaBlend(
    color.withValues(alpha: color.a * amount),
    colors.surfaceDefault,
  );
  return (
    accent: accent,
    strong: strong,
    focus: focus,
    tint: mix(accent, 0.1),
    iconTint: mix(accent, 0.18),
    tile: mix(colors.textDefault, 0.07),
  );
}

(Color, Color, Color) _colorsOf(OhmyuiColorSet color) =>
    (color.strong, color.strong, color.focus);

/// Measures of a [size].
PaletteMetrics paletteMetricsOf(OhmyuiCommandPaletteSize size) =>
    switch (size) {
      OhmyuiCommandPaletteSize.sm => (
        width: 480,
        text: OhmyuiTokens.fontSizeSm,
        field: OhmyuiTokens.spacing12,
        row: OhmyuiTokens.controlHeightSm,
        tile: OhmyuiTokens.spacing6,
        icon: OhmyuiTokens.iconSizeSm,
        paddingX: OhmyuiTokens.spacing3,
        keys: OhmyuiKbdSize.xs,
      ),
      OhmyuiCommandPaletteSize.md => (
        width: 640,
        text: OhmyuiTokens.fontSizeMd,
        field: OhmyuiTokens.spacing14,
        row: OhmyuiTokens.controlHeightMd,
        tile: OhmyuiTokens.spacing7,
        icon: OhmyuiTokens.iconSizeMd,
        paddingX: OhmyuiTokens.spacing4,
        keys: OhmyuiKbdSize.xs,
      ),
      OhmyuiCommandPaletteSize.lg => (
        width: 800,
        text: OhmyuiTokens.fontSizeLg,
        field: OhmyuiTokens.spacing16,
        row: OhmyuiTokens.controlHeightLg,
        tile: OhmyuiTokens.spacing8,
        icon: OhmyuiTokens.iconSizeLg,
        paddingX: OhmyuiTokens.spacing5,
        keys: OhmyuiKbdSize.sm,
      ),
    };

/// Style of the texts of a palette.
TextStyle paletteTextStyle(
  OhmyuiThemeData theme,
  double fontSize,
  Color color, {
  FontWeight weight = OhmyuiTokens.fontWeightRegular,
}) => TextStyle(
  color: color,
  fontFamily: theme.bodyFontFamily,
  fontSize: fontSize,
  fontWeight: weight,
  height: OhmyuiTokens.fontLineHeightSnug,
  leadingDistribution: TextLeadingDistribution.even,
  decoration: TextDecoration.none,
);
