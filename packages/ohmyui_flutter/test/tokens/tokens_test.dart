// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tokens_test.dart
// @description Unit tests of OhmyuiTokens: the sizes, the fonts, the shadows
// and the motion of the web, as Flutter writes them.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

void main() {
  test('should have the sizes in logical pixels', () {
    expect(OhmyuiTokens.spacing4, 16);
    expect(OhmyuiTokens.spacing0_5, 2);
    expect(OhmyuiTokens.radiusMd, 10);
    expect(OhmyuiTokens.controlHeightMd, 42);
    expect(OhmyuiTokens.fontSizeMd, 15);
    expect(OhmyuiTokens.typescaleH1SizeMax, 56);
  });

  test('should have the letter spacing in font sizes', () {
    expect(OhmyuiTokens.fontLetterSpacingTight, -0.025);
    expect(OhmyuiTokens.typescaleCodeSize, 0.875);
  });

  test('should find the fonts in the package', () {
    expect(OhmyuiTokens.fontFamilyBody, 'packages/ohmyui_flutter/Quicksand');
    expect(OhmyuiTokens.fontFamilyHeading, 'packages/ohmyui_flutter/Outfit');
    expect(OhmyuiTokens.fontFamilyMonoFallback, contains('monospace'));
  });

  test('should blur the shadows as the web does', () {
    expect(OhmyuiTokens.shadowNone, isEmpty);
    final BoxShadow shadow = OhmyuiTokens.shadowLg.first;
    expect(shadow.offset, const Offset(0, 10));
    expect(shadow.spreadRadius, -3);
    // A blur of 15 pixels in CSS has a deviation of 7.5.
    expect(shadow.blurSigma, closeTo(7.5, 0.01));
  });

  test('should have the durations and the curves', () {
    expect(
      OhmyuiTokens.transitionDurationFast,
      const Duration(milliseconds: 150),
    );
    expect(OhmyuiTokens.transitionEasingEaseOut.transform(1), 1);
  });
}
