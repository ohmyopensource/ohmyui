// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file lightbox_stage_test.dart
// @description Unit tests of the place of the image of a lightbox: the zoom with
// the buttons, a double tap, two fingers and the wheel, the moves of the zoomed
// image, the swipes and the tap beside the image.

import 'dart:math' as math;
import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/lightbox/lightbox_stage.dart';

void main() {
  late List<(double, int)> swipes;
  late int closes;

  setUp(() {
    swipes = <(double, int)>[];
    closes = 0;
  });

  /// Stage of 1000 by 600 pixels with an image of 800 by 600.
  LightboxStage makeStage({bool canSwipe = true, bool hasImage = true}) {
    final LightboxStage stage = LightboxStage(
      isZoomable: true,
      maxZoom: 4,
      canSwipe: canSwipe,
      onSwiped: (double distance, int step) => swipes.add((distance, step)),
      onTappedBeside: () => closes++,
    )..resize(const Size(1000, 600), hasImage ? const Size(800, 600) : null);
    addTearDown(stage.dispose);
    return stage;
  }

  void tap(LightboxStage stage, double x, {int milliseconds = 0}) => stage
    ..press(1, Offset(x, 300))
    ..release(1, Duration(milliseconds: milliseconds));

  /// Drags with a finger from the center of the stage.
  void drag(LightboxStage stage, double x) => stage
    ..press(1, const Offset(500, 300))
    ..move(1, Offset(500 + x, 300))
    ..release(1, Duration.zero);

  test('should zoom by steps up to the largest zoom', () {
    final LightboxStage stage = makeStage()..zoomIn();
    expect(stage.zoom, 1.5);
    expect(stage.pan, Offset.zero);
    for (int i = 0; i < 5; i++) {
      stage.zoomIn();
    }
    expect(stage.zoom, 4);
    stage.zoomOut();
    expect(stage.zoom, moreOrLessEquals(4 / 1.5));
    stage
      ..fit()
      ..zoomOut();
    expect(stage.zoom, 1);
    expect((makeStage(hasImage: false)..zoomIn()).zoom, 1);
  });

  test('should zoom at the point of a double tap, then fit the image', () {
    final LightboxStage stage = makeStage();
    tap(stage, 600);
    expect(stage.zoom, 1);
    tap(stage, 600, milliseconds: 200);
    expect(stage.zoom, 2);
    expect(stage.pan, const Offset(-100, 0));
    tap(stage, 600, milliseconds: 1000);
    tap(stage, 600, milliseconds: 1200);
    expect(stage.zoom, 1);
    expect(stage.pan, Offset.zero);
  });

  test('should not take two distant or slow taps as a double tap', () {
    final LightboxStage stage = makeStage();
    tap(stage, 300);
    tap(stage, 400, milliseconds: 100);
    tap(stage, 400, milliseconds: 500);
    expect(stage.zoom, 1);
  });

  test('should move the zoomed image and keep it over the stage', () {
    final LightboxStage stage = makeStage()
      ..zoomIn()
      ..zoomIn()
      ..press(1, const Offset(500, 300))
      ..move(1, const Offset(600, 320));
    expect(stage.pan, const Offset(100, 20));
    expect(stage.isDragging, isTrue);
    // The image is 1800 pixels wide: 400 on each side are out of the stage.
    stage.move(1, const Offset(1200, 320));
    expect(stage.pan.dx, 400);
    stage.release(1, Duration.zero);
    expect(stage.isDragging, isFalse);
    expect(swipes, isEmpty);
    expect(closes, 0);
    // It stays over a smaller stage too.
    stage.resize(const Size(500, 300), const Size(400, 300));
    expect(stage.pan.dx, moreOrLessEquals(200));
  });

  test('should zoom with two fingers', () {
    final LightboxStage stage = makeStage()
      ..press(1, const Offset(400, 300))
      ..press(2, const Offset(600, 300))
      ..move(1, const Offset(300, 300))
      ..move(2, const Offset(700, 300));
    expect(stage.zoom, 2);
    final double x = stage.pan.dx;
    // The finger that stays moves the image.
    stage
      ..release(2, Duration.zero)
      ..move(1, const Offset(350, 300));
    expect(stage.pan.dx, moreOrLessEquals(x + 50));
    stage.release(1, Duration.zero);
    expect(stage.zoom, 2);
    expect(stage.isDragging, isFalse);
    expect(closes, 0);
  });

  test('should keep in its place the point under the wheel', () {
    final LightboxStage stage = makeStage()
      ..zoomBy(math.e, const Offset(500, 300));
    expect(stage.zoom, moreOrLessEquals(math.e));
    expect(stage.pan, Offset.zero);
    stage
      ..fit()
      ..zoomBy(2, const Offset(400, 300));
    expect(stage.pan, const Offset(100, 0));
  });

  test('should ask another image after a long swipe', () {
    final LightboxStage stage = makeStage()
      ..press(1, const Offset(500, 300))
      ..move(1, const Offset(400, 300));
    expect(stage.swipe, -100);
    stage.release(1, Duration.zero);
    expect(stage.swipe, 0);
    drag(stage, 50);
    drag(stage, 90);
    stage.isRtl = true;
    drag(stage, 90);
    expect(swipes, <(double, int)>[(-100, 1), (50, 0), (90, -1), (90, 1)]);
  });

  test('should drop a swipe that the device interrupts', () {
    makeStage()
      ..press(1, const Offset(500, 300))
      ..move(1, const Offset(300, 300))
      ..cancel(1);
    expect(swipes, <(double, int)>[(-200, 0)]);
    expect(closes, 0);
  });

  test('should not swipe a single image', () {
    drag(makeStage(canSwipe: false), -200);
    expect(swipes, isEmpty);
  });

  test('should tell a tap beside the image', () {
    final LightboxStage stage = makeStage();
    tap(stage, 500);
    expect(closes, 0);
    tap(stage, 20);
    expect(closes, 1);
  });
}
