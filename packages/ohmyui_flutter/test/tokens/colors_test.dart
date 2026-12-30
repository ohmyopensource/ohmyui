// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file colors_test.dart
// @description Unit tests of OhmyuiColors: the two themes, the colors that
// follow another one, the copies, the colors between two themes and the
// contrast of the text.

import 'dart:math';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

/// Contrast between two colors, from 1 to 21.
double contrast(Color first, Color second) {
  final double a = first.computeLuminance();
  final double b = second.computeLuminance();
  return (max(a, b) + 0.05) / (min(a, b) + 0.05);
}

void main() {
  const OhmyuiColors light = OhmyuiColors.light;
  const OhmyuiColors dark = OhmyuiColors.dark;
  const Color brand = Color(0xFF123456);

  test('should have the colors of both themes', () {
    expect(light.primary.strong, const Color(0xFF166897));
    expect(dark.primary.strong, const Color(0xFFA8D8F0));
    expect(light.primary.shadow, const Color(0x595BA8D4));
    expect(light.neutral.shade0, dark.neutral.shade0);
  });

  test('should follow the color that another one reads', () {
    expect(light.outlineText, light.primary.strong);
    final OhmyuiColors changed = light.copyWith(
      primary: light.primary.copyWith(strong: brand),
    );
    expect(changed.outlineText, brand);
    expect(changed.outlineFocus, light.primary.focus);
    expect(changed.textDefault, light.textDefault);
  });

  test('should keep a color set by the application', () {
    final OhmyuiColors changed = light
        .copyWith(textMuted: brand)
        .copyWith(neutral: dark.neutral);
    expect(changed.textMuted, brand);
    expect(changed.textDefault, dark.textDefault);
  });

  test('should compare the colors', () {
    expect(light.copyWith(), light);
    expect(light.copyWith().hashCode, light.hashCode);
    expect(light.copyWith(textDefault: brand), isNot(light));
    expect(light, isNot(dark));
  });

  test('should go from a theme to the other', () {
    expect(OhmyuiColors.lerp(light, dark, 0), light);
    expect(OhmyuiColors.lerp(light, dark, 1), dark);
    final OhmyuiColors middle = OhmyuiColors.lerp(light, dark, 0.5);
    expect(
      middle.textDefault,
      Color.lerp(light.textDefault, dark.textDefault, 0.5),
    );
  });

  for (final (String name, OhmyuiColors colors) in <(String, OhmyuiColors)>[
    ('light', light),
    ('dark', dark),
  ]) {
    test('should keep the contrast of the text in the $name theme', () {
      final List<OhmyuiColorSet> sets = <OhmyuiColorSet>[
        colors.primary,
        colors.secondary,
        colors.tertiary,
        colors.success,
        colors.warning,
        colors.error,
        colors.info,
      ];
      for (final Color surface in <Color>[
        colors.surfaceDefault,
        colors.surfaceSubtle,
      ]) {
        expect(contrast(colors.textDefault, surface), greaterThan(7));
        expect(contrast(colors.textMuted, surface), greaterThan(4.5));
        expect(contrast(colors.textSubtle, surface), greaterThan(4.5));
        expect(contrast(colors.borderControl, surface), greaterThan(3));
        for (final OhmyuiColorSet set in sets) {
          expect(contrast(set.strong, surface), greaterThan(4.5));
        }
      }
      for (final OhmyuiColorSet set in sets) {
        expect(contrast(set.onStrong, set.strong), greaterThan(4.5));
      }
    });
  }
}
