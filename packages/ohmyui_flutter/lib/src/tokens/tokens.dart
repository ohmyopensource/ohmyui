// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tokens.dart
// @description The design tokens that do not change with the theme
// (`OhmyuiTokens`): spacing, sizes, radii, fonts, shadows and motion. Generated
// by `pnpm nx run ohmyui_flutter:generate` from packages/ohmyui-tokens/src:
// edit the JSON files there, not this file.

// dart format off

import 'package:flutter/widgets.dart';

/// Design tokens that do not change with the theme. The names are the ones of
/// the custom properties of the web libraries: `--ohmyui-spacing-4` is
/// [OhmyuiTokens.spacing4]. Sizes are in logical pixels. The colors of the
/// themes are in OhmyuiColors.
abstract final class OhmyuiTokens {
  /// `--ohmyui-border-width-none` in CSS.
  static const double borderWidthNone = 0;

  /// `--ohmyui-border-width-xs` in CSS.
  static const double borderWidthXs = 1;

  /// `--ohmyui-border-width-sm` in CSS.
  static const double borderWidthSm = 2;

  /// `--ohmyui-border-width-md` in CSS.
  static const double borderWidthMd = 4;

  /// `--ohmyui-border-width-lg` in CSS.
  static const double borderWidthLg = 8;

  /// `--ohmyui-color-teal-50` in CSS.
  static const Color colorTeal50 = Color(0xFFF0FDFA);

  /// `--ohmyui-color-teal-100` in CSS.
  static const Color colorTeal100 = Color(0xFFCCFBF1);

  /// `--ohmyui-color-teal-200` in CSS.
  static const Color colorTeal200 = Color(0xFF99F6E4);

  /// `--ohmyui-color-teal-300` in CSS.
  static const Color colorTeal300 = Color(0xFF5EEAD4);

  /// `--ohmyui-color-teal-400` in CSS.
  static const Color colorTeal400 = Color(0xFF2DD4BF);

  /// `--ohmyui-color-teal-500` in CSS.
  static const Color colorTeal500 = Color(0xFF14B8A6);

  /// `--ohmyui-color-teal-600` in CSS.
  static const Color colorTeal600 = Color(0xFF0D9488);

  /// `--ohmyui-color-teal-700` in CSS.
  static const Color colorTeal700 = Color(0xFF0F766E);

  /// `--ohmyui-color-teal-800` in CSS.
  static const Color colorTeal800 = Color(0xFF0E3B43);

  /// `--ohmyui-color-teal-900` in CSS.
  static const Color colorTeal900 = Color(0xFF042F2E);

  /// `--ohmyui-control-height-xs` in CSS.
  static const double controlHeightXs = 28;

  /// `--ohmyui-control-height-sm` in CSS.
  static const double controlHeightSm = 34;

  /// `--ohmyui-control-height-md` in CSS.
  static const double controlHeightMd = 42;

  /// `--ohmyui-control-height-lg` in CSS.
  static const double controlHeightLg = 52;

  /// `--ohmyui-control-target-min` in CSS.
  static const double controlTargetMin = 24;

  /// `--ohmyui-icon-size-2xs` in CSS.
  static const double iconSize2xs = 10;

  /// `--ohmyui-icon-size-xs` in CSS.
  static const double iconSizeXs = 12;

  /// `--ohmyui-icon-size-sm` in CSS.
  static const double iconSizeSm = 14;

  /// `--ohmyui-icon-size-md` in CSS.
  static const double iconSizeMd = 16;

  /// `--ohmyui-icon-size-lg` in CSS.
  static const double iconSizeLg = 18;

  /// `--ohmyui-icon-size-xl` in CSS.
  static const double iconSizeXl = 20;

  /// `--ohmyui-radius-none` in CSS.
  static const double radiusNone = 0;

  /// `--ohmyui-radius-xs` in CSS.
  static const double radiusXs = 4;

  /// `--ohmyui-radius-sm` in CSS.
  static const double radiusSm = 6;

  /// `--ohmyui-radius-md` in CSS.
  static const double radiusMd = 10;

  /// `--ohmyui-radius-lg` in CSS.
  static const double radiusLg = 16;

  /// `--ohmyui-radius-xl` in CSS.
  static const double radiusXl = 24;

  /// `--ohmyui-radius-full` in CSS.
  static const double radiusFull = 9999;

  /// `--ohmyui-shadow-none` in CSS.
  static const List<BoxShadow> shadowNone = <BoxShadow>[];

  /// `--ohmyui-shadow-xs` in CSS.
  static const List<BoxShadow> shadowXs = <BoxShadow>[
    BoxShadow(color: Color(0x0D000000), offset: Offset(0, 1), blurRadius: 0.87),
  ];

  /// `--ohmyui-shadow-sm` in CSS.
  static const List<BoxShadow> shadowSm = <BoxShadow>[
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 1), blurRadius: 1.73),
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 1), blurRadius: 0.87, spreadRadius: -1),
  ];

  /// `--ohmyui-shadow-md` in CSS.
  static const List<BoxShadow> shadowMd = <BoxShadow>[
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 4), blurRadius: 4.33, spreadRadius: -1),
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 2), blurRadius: 2.6, spreadRadius: -2),
  ];

  /// `--ohmyui-shadow-lg` in CSS.
  static const List<BoxShadow> shadowLg = <BoxShadow>[
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 10), blurRadius: 12.12, spreadRadius: -3),
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 4), blurRadius: 4.33, spreadRadius: -4),
  ];

  /// `--ohmyui-shadow-xl` in CSS.
  static const List<BoxShadow> shadowXl = <BoxShadow>[
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 20), blurRadius: 20.78, spreadRadius: -5),
    BoxShadow(color: Color(0x1A000000), offset: Offset(0, 8), blurRadius: 7.79, spreadRadius: -6),
  ];

  /// `--ohmyui-shadow-2xl` in CSS.
  static const List<BoxShadow> shadow2xl = <BoxShadow>[
    BoxShadow(color: Color(0x40000000), offset: Offset(0, 25), blurRadius: 42.44, spreadRadius: -12),
  ];

  /// `--ohmyui-spacing-0` in CSS.
  static const double spacing0 = 0;

  /// `--ohmyui-spacing-1` in CSS.
  static const double spacing1 = 4;

  /// `--ohmyui-spacing-2` in CSS.
  static const double spacing2 = 8;

  /// `--ohmyui-spacing-3` in CSS.
  static const double spacing3 = 12;

  /// `--ohmyui-spacing-4` in CSS.
  static const double spacing4 = 16;

  /// `--ohmyui-spacing-5` in CSS.
  static const double spacing5 = 20;

  /// `--ohmyui-spacing-6` in CSS.
  static const double spacing6 = 24;

  /// `--ohmyui-spacing-7` in CSS.
  static const double spacing7 = 28;

  /// `--ohmyui-spacing-8` in CSS.
  static const double spacing8 = 32;

  /// `--ohmyui-spacing-9` in CSS.
  static const double spacing9 = 36;

  /// `--ohmyui-spacing-10` in CSS.
  static const double spacing10 = 40;

  /// `--ohmyui-spacing-11` in CSS.
  static const double spacing11 = 44;

  /// `--ohmyui-spacing-12` in CSS.
  static const double spacing12 = 48;

  /// `--ohmyui-spacing-14` in CSS.
  static const double spacing14 = 56;

  /// `--ohmyui-spacing-16` in CSS.
  static const double spacing16 = 64;

  /// `--ohmyui-spacing-20` in CSS.
  static const double spacing20 = 80;

  /// `--ohmyui-spacing-24` in CSS.
  static const double spacing24 = 96;

  /// `--ohmyui-spacing-28` in CSS.
  static const double spacing28 = 112;

  /// `--ohmyui-spacing-32` in CSS.
  static const double spacing32 = 128;

  /// `--ohmyui-spacing-px` in CSS.
  static const double spacingPx = 1;

  /// `--ohmyui-spacing-0-5` in CSS.
  static const double spacing0_5 = 2;

  /// `--ohmyui-spacing-1-5` in CSS.
  static const double spacing1_5 = 6;

  /// `--ohmyui-spacing-2-5` in CSS.
  static const double spacing2_5 = 10;

  /// `--ohmyui-spacing-3-5` in CSS.
  static const double spacing3_5 = 14;

  /// `--ohmyui-transition-duration-instant` in CSS.
  static const Duration transitionDurationInstant = Duration(milliseconds: 50);

  /// `--ohmyui-transition-duration-fast` in CSS.
  static const Duration transitionDurationFast = Duration(milliseconds: 150);

  /// `--ohmyui-transition-duration-normal` in CSS.
  static const Duration transitionDurationNormal = Duration(milliseconds: 200);

  /// `--ohmyui-transition-duration-slow` in CSS.
  static const Duration transitionDurationSlow = Duration(milliseconds: 350);

  /// `--ohmyui-transition-duration-slower` in CSS.
  static const Duration transitionDurationSlower = Duration(milliseconds: 500);

  /// `--ohmyui-transition-easing-linear` in CSS.
  static const Curve transitionEasingLinear = Curves.linear;

  /// `--ohmyui-transition-easing-ease` in CSS.
  static const Curve transitionEasingEase = Curves.ease;

  /// `--ohmyui-transition-easing-ease-in` in CSS.
  static const Curve transitionEasingEaseIn = Cubic(0.4, 0, 1, 1);

  /// `--ohmyui-transition-easing-ease-out` in CSS.
  static const Curve transitionEasingEaseOut = Cubic(0, 0, 0.2, 1);

  /// `--ohmyui-transition-easing-ease-in-out` in CSS.
  static const Curve transitionEasingEaseInOut = Cubic(0.4, 0, 0.2, 1);

  /// `--ohmyui-transition-easing-spring` in CSS.
  static const Curve transitionEasingSpring = Cubic(0.34, 1.56, 0.64, 1);

  /// `--ohmyui-typescale-display-size-min` in CSS.
  static const double typescaleDisplaySizeMin = 40;

  /// `--ohmyui-typescale-display-size-max` in CSS.
  static const double typescaleDisplaySizeMax = 72;

  /// `--ohmyui-typescale-display-weight` in CSS.
  static const FontWeight typescaleDisplayWeight = FontWeight.w800;

  /// `--ohmyui-typescale-display-line-height` in CSS.
  static const double typescaleDisplayLineHeight = 1.1;

  /// `--ohmyui-typescale-display-letter-spacing` in CSS, in font sizes.
  static const double typescaleDisplayLetterSpacing = -0.03;

  /// `--ohmyui-typescale-h1-size-min` in CSS.
  static const double typescaleH1SizeMin = 32;

  /// `--ohmyui-typescale-h1-size-max` in CSS.
  static const double typescaleH1SizeMax = 56;

  /// `--ohmyui-typescale-h1-weight` in CSS.
  static const FontWeight typescaleH1Weight = FontWeight.w700;

  /// `--ohmyui-typescale-h1-line-height` in CSS.
  static const double typescaleH1LineHeight = 1.15;

  /// `--ohmyui-typescale-h1-letter-spacing` in CSS, in font sizes.
  static const double typescaleH1LetterSpacing = -0.025;

  /// `--ohmyui-typescale-h2-size-min` in CSS.
  static const double typescaleH2SizeMin = 25.6;

  /// `--ohmyui-typescale-h2-size-max` in CSS.
  static const double typescaleH2SizeMax = 40;

  /// `--ohmyui-typescale-h2-weight` in CSS.
  static const FontWeight typescaleH2Weight = FontWeight.w700;

  /// `--ohmyui-typescale-h2-line-height` in CSS.
  static const double typescaleH2LineHeight = 1.2;

  /// `--ohmyui-typescale-h2-letter-spacing` in CSS, in font sizes.
  static const double typescaleH2LetterSpacing = -0.02;

  /// `--ohmyui-typescale-h3-size-min` in CSS.
  static const double typescaleH3SizeMin = 20;

  /// `--ohmyui-typescale-h3-size-max` in CSS.
  static const double typescaleH3SizeMax = 32;

  /// `--ohmyui-typescale-h3-weight` in CSS.
  static const FontWeight typescaleH3Weight = FontWeight.w700;

  /// `--ohmyui-typescale-h3-line-height` in CSS.
  static const double typescaleH3LineHeight = 1.25;

  /// `--ohmyui-typescale-h3-letter-spacing` in CSS, in font sizes.
  static const double typescaleH3LetterSpacing = -0.015;

  /// `--ohmyui-typescale-h4-size-min` in CSS.
  static const double typescaleH4SizeMin = 17.6;

  /// `--ohmyui-typescale-h4-size-max` in CSS.
  static const double typescaleH4SizeMax = 24;

  /// `--ohmyui-typescale-h4-weight` in CSS.
  static const FontWeight typescaleH4Weight = FontWeight.w700;

  /// `--ohmyui-typescale-h4-line-height` in CSS.
  static const double typescaleH4LineHeight = 1.3;

  /// `--ohmyui-typescale-h4-letter-spacing` in CSS, in font sizes.
  static const double typescaleH4LetterSpacing = -0.01;

  /// `--ohmyui-typescale-h5-size-min` in CSS.
  static const double typescaleH5SizeMin = 16;

  /// `--ohmyui-typescale-h5-size-max` in CSS.
  static const double typescaleH5SizeMax = 20;

  /// `--ohmyui-typescale-h5-weight` in CSS.
  static const FontWeight typescaleH5Weight = FontWeight.w600;

  /// `--ohmyui-typescale-h5-line-height` in CSS.
  static const double typescaleH5LineHeight = 1.35;

  /// `--ohmyui-typescale-h5-letter-spacing` in CSS, in font sizes.
  static const double typescaleH5LetterSpacing = -0.005;

  /// `--ohmyui-typescale-h6-size-min` in CSS.
  static const double typescaleH6SizeMin = 14.4;

  /// `--ohmyui-typescale-h6-size-max` in CSS.
  static const double typescaleH6SizeMax = 17.6;

  /// `--ohmyui-typescale-h6-weight` in CSS.
  static const FontWeight typescaleH6Weight = FontWeight.w600;

  /// `--ohmyui-typescale-h6-line-height` in CSS.
  static const double typescaleH6LineHeight = 1.4;

  /// `--ohmyui-typescale-h6-letter-spacing` in CSS, in font sizes.
  static const double typescaleH6LetterSpacing = 0;

  /// `--ohmyui-typescale-body-lg-size-min` in CSS.
  static const double typescaleBodyLgSizeMin = 16;

  /// `--ohmyui-typescale-body-lg-size-max` in CSS.
  static const double typescaleBodyLgSizeMax = 20;

  /// `--ohmyui-typescale-body-lg-weight` in CSS.
  static const FontWeight typescaleBodyLgWeight = FontWeight.w400;

  /// `--ohmyui-typescale-body-lg-line-height` in CSS.
  static const double typescaleBodyLgLineHeight = 1.7;

  /// `--ohmyui-typescale-body-lg-letter-spacing` in CSS, in font sizes.
  static const double typescaleBodyLgLetterSpacing = 0;

  /// `--ohmyui-typescale-body-size-min` in CSS.
  static const double typescaleBodySizeMin = 14;

  /// `--ohmyui-typescale-body-size-max` in CSS.
  static const double typescaleBodySizeMax = 16;

  /// `--ohmyui-typescale-body-weight` in CSS.
  static const FontWeight typescaleBodyWeight = FontWeight.w400;

  /// `--ohmyui-typescale-body-line-height` in CSS.
  static const double typescaleBodyLineHeight = 1.6;

  /// `--ohmyui-typescale-body-letter-spacing` in CSS, in font sizes.
  static const double typescaleBodyLetterSpacing = 0;

  /// `--ohmyui-typescale-body-sm-size-min` in CSS.
  static const double typescaleBodySmSizeMin = 12.8;

  /// `--ohmyui-typescale-body-sm-size-max` in CSS.
  static const double typescaleBodySmSizeMax = 14.4;

  /// `--ohmyui-typescale-body-sm-weight` in CSS.
  static const FontWeight typescaleBodySmWeight = FontWeight.w400;

  /// `--ohmyui-typescale-body-sm-line-height` in CSS.
  static const double typescaleBodySmLineHeight = 1.55;

  /// `--ohmyui-typescale-body-sm-letter-spacing` in CSS, in font sizes.
  static const double typescaleBodySmLetterSpacing = 0;

  /// `--ohmyui-typescale-caption-size-min` in CSS.
  static const double typescaleCaptionSizeMin = 11.2;

  /// `--ohmyui-typescale-caption-size-max` in CSS.
  static const double typescaleCaptionSizeMax = 12.48;

  /// `--ohmyui-typescale-caption-weight` in CSS.
  static const FontWeight typescaleCaptionWeight = FontWeight.w400;

  /// `--ohmyui-typescale-caption-line-height` in CSS.
  static const double typescaleCaptionLineHeight = 1.5;

  /// `--ohmyui-typescale-caption-letter-spacing` in CSS, in font sizes.
  static const double typescaleCaptionLetterSpacing = 0.01;

  /// `--ohmyui-typescale-label-size-min` in CSS.
  static const double typescaleLabelSizeMin = 12;

  /// `--ohmyui-typescale-label-size-max` in CSS.
  static const double typescaleLabelSizeMax = 13.6;

  /// `--ohmyui-typescale-label-weight` in CSS.
  static const FontWeight typescaleLabelWeight = FontWeight.w600;

  /// `--ohmyui-typescale-label-line-height` in CSS.
  static const double typescaleLabelLineHeight = 1.4;

  /// `--ohmyui-typescale-label-letter-spacing` in CSS, in font sizes.
  static const double typescaleLabelLetterSpacing = 0.01;

  /// `--ohmyui-typescale-overline-size-min` in CSS.
  static const double typescaleOverlineSizeMin = 10.4;

  /// `--ohmyui-typescale-overline-size-max` in CSS.
  static const double typescaleOverlineSizeMax = 12;

  /// `--ohmyui-typescale-overline-weight` in CSS.
  static const FontWeight typescaleOverlineWeight = FontWeight.w700;

  /// `--ohmyui-typescale-overline-line-height` in CSS.
  static const double typescaleOverlineLineHeight = 1.4;

  /// `--ohmyui-typescale-overline-letter-spacing` in CSS, in font sizes.
  static const double typescaleOverlineLetterSpacing = 0.1;

  /// `--ohmyui-typescale-code-size` in CSS, in font sizes.
  static const double typescaleCodeSize = 0.875;

  /// `--ohmyui-typescale-code-weight` in CSS.
  static const FontWeight typescaleCodeWeight = FontWeight.w400;

  /// `--ohmyui-typescale-code-line-height` in CSS.
  static const double typescaleCodeLineHeight = 1.6;

  /// `--ohmyui-typescale-code-letter-spacing` in CSS, in font sizes.
  static const double typescaleCodeLetterSpacing = -0.01;

  /// `--ohmyui-typescale-blockquote-size-min` in CSS.
  static const double typescaleBlockquoteSizeMin = 16;

  /// `--ohmyui-typescale-blockquote-size-max` in CSS.
  static const double typescaleBlockquoteSizeMax = 19.2;

  /// `--ohmyui-typescale-blockquote-weight` in CSS.
  static const FontWeight typescaleBlockquoteWeight = FontWeight.w400;

  /// `--ohmyui-typescale-blockquote-line-height` in CSS.
  static const double typescaleBlockquoteLineHeight = 1.7;

  /// `--ohmyui-typescale-blockquote-letter-spacing` in CSS, in font sizes.
  static const double typescaleBlockquoteLetterSpacing = 0;

  /// `--ohmyui-font-family-heading` in CSS.
  static const String fontFamilyHeading = 'packages/ohmyui_flutter/Outfit';

  /// `--ohmyui-font-family-body` in CSS.
  static const String fontFamilyBody = 'packages/ohmyui_flutter/Quicksand';

  /// `--ohmyui-font-family-mono` in CSS.
  static const String fontFamilyMono = 'SFMono-Regular';

  /// `--ohmyui-font-family-mono` in CSS.
  static const List<String> fontFamilyMonoFallback = <String>[
    'Menlo',
    'Monaco',
    'Consolas',
    'Liberation Mono',
    'Courier New',
    'monospace',
  ];

  /// `--ohmyui-font-size-2xs` in CSS.
  static const double fontSize2xs = 10;

  /// `--ohmyui-font-size-xs` in CSS.
  static const double fontSizeXs = 11;

  /// `--ohmyui-font-size-sm` in CSS.
  static const double fontSizeSm = 13;

  /// `--ohmyui-font-size-md` in CSS.
  static const double fontSizeMd = 15;

  /// `--ohmyui-font-size-lg` in CSS.
  static const double fontSizeLg = 17;

  /// `--ohmyui-font-size-xl` in CSS.
  static const double fontSizeXl = 20;

  /// `--ohmyui-font-size-2xl` in CSS.
  static const double fontSize2xl = 24;

  /// `--ohmyui-font-size-3xl` in CSS.
  static const double fontSize3xl = 30;

  /// `--ohmyui-font-size-4xl` in CSS.
  static const double fontSize4xl = 36;

  /// `--ohmyui-font-size-5xl` in CSS.
  static const double fontSize5xl = 48;

  /// `--ohmyui-font-size-6xl` in CSS.
  static const double fontSize6xl = 60;

  /// `--ohmyui-font-weight-regular` in CSS.
  static const FontWeight fontWeightRegular = FontWeight.w400;

  /// `--ohmyui-font-weight-medium` in CSS.
  static const FontWeight fontWeightMedium = FontWeight.w500;

  /// `--ohmyui-font-weight-semibold` in CSS.
  static const FontWeight fontWeightSemibold = FontWeight.w600;

  /// `--ohmyui-font-weight-bold` in CSS.
  static const FontWeight fontWeightBold = FontWeight.w700;

  /// `--ohmyui-font-weight-extrabold` in CSS.
  static const FontWeight fontWeightExtrabold = FontWeight.w800;

  /// `--ohmyui-font-line-height-none` in CSS.
  static const double fontLineHeightNone = 1;

  /// `--ohmyui-font-line-height-tight` in CSS.
  static const double fontLineHeightTight = 1.25;

  /// `--ohmyui-font-line-height-snug` in CSS.
  static const double fontLineHeightSnug = 1.375;

  /// `--ohmyui-font-line-height-normal` in CSS.
  static const double fontLineHeightNormal = 1.5;

  /// `--ohmyui-font-line-height-relaxed` in CSS.
  static const double fontLineHeightRelaxed = 1.625;

  /// `--ohmyui-font-line-height-loose` in CSS.
  static const double fontLineHeightLoose = 2;

  /// `--ohmyui-font-letter-spacing-tighter` in CSS, in font sizes.
  static const double fontLetterSpacingTighter = -0.05;

  /// `--ohmyui-font-letter-spacing-tight` in CSS, in font sizes.
  static const double fontLetterSpacingTight = -0.025;

  /// `--ohmyui-font-letter-spacing-normal` in CSS, in font sizes.
  static const double fontLetterSpacingNormal = 0;

  /// `--ohmyui-font-letter-spacing-wide` in CSS, in font sizes.
  static const double fontLetterSpacingWide = 0.025;

  /// `--ohmyui-font-letter-spacing-wider` in CSS, in font sizes.
  static const double fontLetterSpacingWider = 0.05;

  /// `--ohmyui-font-letter-spacing-widest` in CSS, in font sizes.
  static const double fontLetterSpacingWidest = 0.1;
}
