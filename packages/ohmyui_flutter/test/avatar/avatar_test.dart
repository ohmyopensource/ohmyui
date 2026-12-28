// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_test.dart
// @description Unit tests of OhmyuiAvatar: the image and what takes its place,
// what screen readers read, the action, the size, and the touch area on Android
// and iOS.

import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

/// Image that loads when the test says so.
class _Image extends ImageProvider<_Image> {
  final Completer<ImageInfo> info = Completer<ImageInfo>();

  @override
  Future<_Image> obtainKey(ImageConfiguration configuration) =>
      Future<_Image>.value(this);

  @override
  ImageStreamCompleter loadImage(_Image key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(info.future);
}

void main() {
  testWidgets('should show the initials until the image is there', (
    WidgetTester tester,
  ) async {
    final _Image image = _Image();
    await pumpInApp(tester, OhmyuiAvatar(name: 'Ada Lovelace', image: image));
    await tester.pump();
    expect(find.text('AL'), findsOne);

    final ui.Image picture = (await tester.runAsync(
      () => createTestImage(width: 4, height: 4, cache: false),
    ))!;
    addTearDown(picture.dispose);
    image.info.complete(ImageInfo(image: picture.clone()));
    await tester.pump();
    await tester.pump();
    expect(find.text('AL'), findsNothing);
    expect(find.byType(RawImage), findsOne);
  });

  testWidgets('should show the initials when the image does not load', (
    WidgetTester tester,
  ) async {
    final _Image image = _Image();
    await pumpInApp(tester, OhmyuiAvatar(name: 'Ada', image: image));
    image.info.completeError(Exception('Not found'));
    await tester.pump();
    await tester.pump();
    expect(find.text('A'), findsOne);
  });

  testWidgets('should be an image with the name and the presence', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        children: <Widget>[
          OhmyuiAvatar(name: 'Ada', dotStatus: .busy),
          OhmyuiAvatar(name: 'Ada', semanticLabel: 'You'),
          OhmyuiAvatar(),
        ],
      ),
    );
    for (final String label in <String>['Ada, busy', 'You', 'Avatar']) {
      expect(
        find.semantics.byLabel(label),
        isSemantics(
          label: label,
          isImage: true,
          isButton: false,
          hasTapAction: false,
        ),
      );
    }
    expect(find.byIcon(OhmyuiIcons.userRound), findsOne);
  });

  testWidgets('should be a button with onPressed', (WidgetTester tester) async {
    int presses = 0;
    await pumpInApp(
      tester,
      OhmyuiAvatar(name: 'Ada', onPressed: () => presses++),
    );
    expect(
      find.semantics.byLabel('Ada'),
      isSemantics(label: 'Ada', isButton: true, hasTapAction: true),
    );
    await tester.tap(find.text('A'));
    await tester.pumpAndSettle();
    expect(presses, 1);
  });

  testWidgets('should have the size of the face and of the ring', (
    WidgetTester tester,
  ) async {
    for (final (Widget avatar, double size) in <(Widget, double)>[
      (const OhmyuiAvatar(name: 'Ada'), 40),
      (const OhmyuiAvatar(name: 'Ada', size: .xxl), 88),
      (const OhmyuiAvatar(name: 'Ada', showRing: true), 52),
      (const OhmyuiAvatar(name: 'Ada', showRing: true, ringGap: false), 46),
    ]) {
      await pumpInApp(tester, Row(children: <Widget>[avatar]));
      expect(tester.getSize(find.byType(OhmyuiAvatar)), Size.square(size));
    }
  });

  for (final MapEntry<TargetPlatform, AccessibilityGuideline>(
        key: TargetPlatform platform,
        value: AccessibilityGuideline guideline,
      )
      in touchGuidelines.entries) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiAvatar(name: 'Ada', size: .xs, onPressed: () {}),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
