// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file theme.dart
// @description OhmyuiTheme, the light or dark theme of the widgets inside it,
// and OhmyuiThemeData, what the widgets read from it: the brightness, the
// colors and the fonts.

import 'package:flutter/widgets.dart';

import '../tokens/colors.dart';
import '../tokens/tokens.dart';

/// Brightness, colors and fonts that the widgets use.
@immutable
class OhmyuiThemeData {
  /// Creates the data of a theme.
  const OhmyuiThemeData({
    required this.brightness,
    required this.colors,
    this.bodyFontFamily = OhmyuiTokens.fontFamilyBody,
    this.headingFontFamily = OhmyuiTokens.fontFamilyHeading,
    this.monoFontFamily = OhmyuiTokens.fontFamilyMono,
  });

  /// Whether the theme is light or dark.
  final Brightness brightness;

  /// Colors of the theme.
  final OhmyuiColors colors;

  /// Font of the texts.
  final String bodyFontFamily;

  /// Font of the headings.
  final String headingFontFamily;

  /// Font of the code.
  final String monoFontFamily;

  /// Whether the theme is dark.
  bool get isDark => brightness == Brightness.dark;

  /// Fonts for the code where the device does not have [monoFontFamily]. The
  /// last one is the font of the texts: on the web Flutter does not see the
  /// fonts of the device.
  List<String> get monoFontFamilyFallback => <String>[
    ...OhmyuiTokens.fontFamilyMonoFallback,
    bodyFontFamily,
  ];

  @override
  bool operator ==(Object other) =>
      other is OhmyuiThemeData &&
      other.brightness == brightness &&
      other.colors == colors &&
      other.bodyFontFamily == bodyFontFamily &&
      other.headingFontFamily == headingFontFamily &&
      other.monoFontFamily == monoFontFamily;

  @override
  int get hashCode => Object.hash(
    brightness,
    colors,
    bodyFontFamily,
    headingFontFamily,
    monoFontFamily,
  );
}

/// Theme of the widgets inside it.
///
/// It follows the light or dark theme of the device, unless [brightness] sets
/// one. It also gives the color and the font of the theme to the plain texts
/// and icons inside it.
///
/// ```dart
/// OhmyuiTheme(
///   light: OhmyuiColors.light.copyWith(primary: brand),
///   child: const HomePage(),
/// )
/// ```
///
/// Without an [OhmyuiTheme] the widgets follow the theme of the device, with
/// the default colors.
class OhmyuiTheme extends StatelessWidget {
  /// Creates a theme.
  const OhmyuiTheme({
    super.key,
    this.brightness,
    this.light = OhmyuiColors.light,
    this.dark = OhmyuiColors.dark,
    this.bodyFontFamily = OhmyuiTokens.fontFamilyBody,
    this.headingFontFamily = OhmyuiTokens.fontFamilyHeading,
    this.monoFontFamily = OhmyuiTokens.fontFamilyMono,
    required this.child,
  });

  /// Light or dark theme. When null, the one of the device.
  final Brightness? brightness;

  /// Colors of the light theme.
  final OhmyuiColors light;

  /// Colors of the dark theme.
  final OhmyuiColors dark;

  /// Font of the texts.
  final String bodyFontFamily;

  /// Font of the headings.
  final String headingFontFamily;

  /// Font of the code. By default the one of the device: on the web, where
  /// Flutter does not see it, the application can add its own.
  final String monoFontFamily;

  /// Part of the application that uses the theme.
  final Widget child;

  /// Data of the closest [OhmyuiTheme], or of the default theme with the
  /// brightness of the device when there is none.
  static OhmyuiThemeData of(BuildContext context) {
    final _ThemeScope? scope = context
        .dependOnInheritedWidgetOfExactType<_ThemeScope>();
    if (scope != null) return scope.data;
    final Brightness brightness = MediaQuery.platformBrightnessOf(context);
    return OhmyuiThemeData(
      brightness: brightness,
      colors: brightness == Brightness.dark
          ? OhmyuiColors.dark
          : OhmyuiColors.light,
    );
  }

  @override
  Widget build(BuildContext context) {
    final Brightness brightness =
        this.brightness ?? MediaQuery.platformBrightnessOf(context);
    final OhmyuiColors colors = brightness == Brightness.dark ? dark : light;
    return _ThemeScope(
      data: OhmyuiThemeData(
        brightness: brightness,
        colors: colors,
        bodyFontFamily: bodyFontFamily,
        headingFontFamily: headingFontFamily,
        monoFontFamily: monoFontFamily,
      ),
      child: DefaultTextStyle(
        style: TextStyle(
          color: colors.textDefault,
          fontFamily: bodyFontFamily,
          fontSize: OhmyuiTokens.typescaleBodySizeMax,
          leadingDistribution: TextLeadingDistribution.even,
        ),
        child: IconTheme.merge(
          data: IconThemeData(color: colors.textDefault),
          child: child,
        ),
      ),
    );
  }
}

/// Passes the data of an [OhmyuiTheme] to the widgets inside it, and to the
/// menus and dialogs that they open.
class _ThemeScope extends InheritedTheme {
  const _ThemeScope({required this.data, required super.child});

  final OhmyuiThemeData data;

  @override
  Widget wrap(BuildContext context, Widget child) =>
      _ThemeScope(data: data, child: child);

  @override
  bool updateShouldNotify(_ThemeScope oldWidget) => data != oldWidget.data;
}
