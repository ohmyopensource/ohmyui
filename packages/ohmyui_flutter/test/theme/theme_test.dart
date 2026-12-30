// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file theme_test.dart
// @description Unit tests of OhmyuiTheme: the theme of the device, the one set
// by the application, its colors and fonts, and the plain texts inside it.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

void main() {
  late OhmyuiThemeData data;
  late TextStyle textStyle;

  final Widget reader = Builder(
    builder: (BuildContext context) {
      data = OhmyuiTheme.of(context);
      textStyle = DefaultTextStyle.of(context).style;
      return const SizedBox();
    },
  );

  void setDeviceBrightness(WidgetTester tester, Brightness brightness) {
    tester.platformDispatcher.platformBrightnessTestValue = brightness;
    addTearDown(tester.platformDispatcher.clearPlatformBrightnessTestValue);
  }

  testWidgets('should follow the theme of the device', (
    WidgetTester tester,
  ) async {
    setDeviceBrightness(tester, Brightness.light);
    await tester.pumpWidget(OhmyuiTheme(child: reader));
    expect(data.isDark, isFalse);
    expect(data.colors, OhmyuiColors.light);

    setDeviceBrightness(tester, Brightness.dark);
    await tester.pump();
    expect(data.isDark, isTrue);
    expect(data.colors, OhmyuiColors.dark);
  });

  testWidgets('should follow the device also without a theme', (
    WidgetTester tester,
  ) async {
    setDeviceBrightness(tester, Brightness.dark);
    await tester.pumpWidget(reader);
    expect(data.brightness, Brightness.dark);
    expect(data.colors, OhmyuiColors.dark);
  });

  testWidgets('should use the brightness, colors and fonts that are set', (
    WidgetTester tester,
  ) async {
    const Color brand = Color(0xFF123456);
    final OhmyuiColors colors = OhmyuiColors.dark.copyWith(textDefault: brand);
    setDeviceBrightness(tester, Brightness.light);
    await tester.pumpWidget(
      OhmyuiTheme(
        brightness: Brightness.dark,
        dark: colors,
        bodyFontFamily: 'Inter',
        monoFontFamily: 'Fira Code',
        child: reader,
      ),
    );
    expect(data.colors, colors);
    expect(data.bodyFontFamily, 'Inter');
    expect(data.headingFontFamily, OhmyuiTokens.fontFamilyHeading);
    expect(data.monoFontFamily, 'Fira Code');
    expect(data.monoFontFamilyFallback.last, 'Inter');
    expect(textStyle.color, brand);
    expect(textStyle.fontFamily, 'Inter');
  });
}
