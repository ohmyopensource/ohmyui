// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file harness.dart
// @description Application around a widget under test: the theme, the language
// and a container 320 pixels wide.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

/// Width of the container of the widget under test.
const double containerWidth = 320;

/// Shows [child] in an application, on the background of a page.
Future<void> pumpInApp(
  WidgetTester tester,
  Widget child, {
  Brightness brightness = Brightness.light,
  Locale? locale,
  bool disablesAnimations = false,
  bool reducesMotion = false,
}) {
  return tester.pumpWidget(
    WidgetsApp(
      color: const Color(0xFFFFFFFF),
      debugShowCheckedModeBanner: false,
      locale: locale,
      supportedLocales: const <Locale>[Locale('en'), Locale('it')],
      builder: (BuildContext context, Widget? _) {
        return MediaQuery(
          data: MediaQuery.of(context).copyWith(
            disableAnimations: disablesAnimations,
            reduceMotion: reducesMotion,
          ),
          child: OhmyuiTheme(
            brightness: brightness,
            child: Builder(
              builder: (BuildContext context) {
                return ColoredBox(
                  color: OhmyuiTheme.of(context).colors.surfaceSubtle,
                  // The menu and the handles of the text fields go in it.
                  child: Overlay.wrap(
                    child: Center(
                      child: SizedBox(width: containerWidth, child: child),
                    ),
                  ),
                );
              },
            ),
          ),
        );
      },
    ),
  );
}

/// Guideline of the touch area of each phone.
final Map<TargetPlatform, AccessibilityGuideline> touchGuidelines =
    <TargetPlatform, AccessibilityGuideline>{
      TargetPlatform.android: androidTapTargetGuideline,
      TargetPlatform.iOS: iOSTapTargetGuideline,
    };
