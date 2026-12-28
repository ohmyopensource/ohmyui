// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file image_test.dart
// @description Unit tests of OhmyuiImage: the loader, the image, the message
// when there is none, what screen readers read and the size of the frame.

import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/utils/media_frame.dart';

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
  /// Gives [image] a picture twice as wide as it is high.
  Future<void> load(WidgetTester tester, _Image image) async {
    final ui.Image picture = (await tester.runAsync(
      () => createTestImage(width: 4, height: 2, cache: false),
    ))!;
    addTearDown(picture.dispose);
    image.info.complete(ImageInfo(image: picture.clone()));
    await tester.pump();
    await tester.pump();
  }

  Future<void> fail(WidgetTester tester, _Image image) async {
    image.info.completeError(Exception('Not found'));
    await tester.pump();
    await tester.pump();
  }

  Size frameSize(WidgetTester tester) =>
      tester.getSize(find.byType(MediaFrame));

  testWidgets('should show a loader until the image is there', (
    WidgetTester tester,
  ) async {
    int count = 0;
    final _Image image = _Image();
    await pumpInApp(tester, OhmyuiImage(image: image, onLoaded: () => count++));
    await tester.pump();
    expect(find.byIcon(OhmyuiIcons.loaderCircle), findsOne);
    await load(tester, image);
    await tester.pumpAndSettle();
    expect(find.byIcon(OhmyuiIcons.loaderCircle), findsNothing);
    expect(find.byType(RawImage), findsOne);
    expect(count, 1);
  });

  testWidgets('should tell when the image does not load', (
    WidgetTester tester,
  ) async {
    int count = 0;
    final _Image image = _Image();
    await pumpInApp(
      tester,
      OhmyuiImage(
        image: image,
        semanticLabel: 'The campus',
        onFailed: () => count++,
      ),
    );
    await fail(tester, image);
    expect(find.text('Image unavailable'), findsOne);
    expect(
      find.semantics.byLabel('The campus, Image unavailable'),
      isSemantics(label: 'The campus, Image unavailable', isImage: true),
    );
    expect(count, 1);
  });

  testWidgets('should start again with another image', (
    WidgetTester tester,
  ) async {
    final _Image image = _Image();
    await pumpInApp(tester, const OhmyuiImage(image: null));
    expect(find.text('Image unavailable'), findsOne);
    await pumpInApp(tester, OhmyuiImage(image: image));
    expect(find.text('Image unavailable'), findsNothing);
    expect(find.byIcon(OhmyuiIcons.loaderCircle), findsOne);
    await load(tester, image);
    expect(find.byIcon(OhmyuiIcons.loaderCircle), findsNothing);
  });

  testWidgets('should be read with its description and its caption', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiImage(
        image: _Image(),
        semanticLabel: 'The campus',
        description: 'A white building among the trees',
        caption: 'Pesche, 2026',
      ),
    );
    expect(
      find.semantics.byLabel('The campus'),
      isSemantics(
        label: 'The campus',
        hint: 'A white building among the trees',
        isImage: true,
      ),
    );
    expect(find.semantics.byLabel('Pesche, 2026'), findsOne);
  });

  testWidgets('should not be read without a label', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiImage(image: null));
    expect(find.text('Image unavailable'), findsOne);
    expect(find.semantics.byLabel('Image unavailable'), findsNothing);
  });

  testWidgets('should keep its ratio, or take the one of the image', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiImage(image: _Image()));
    expect(frameSize(tester), const Size(containerWidth, 180));
    await pumpInApp(tester, OhmyuiImage(image: _Image(), ratio: 1));
    expect(frameSize(tester), const Size.square(containerWidth));

    final _Image image = _Image();
    await pumpInApp(tester, OhmyuiImage(image: image, ratio: null));
    expect(frameSize(tester), const Size(containerWidth, 128));
    await load(tester, image);
    expect(frameSize(tester), const Size(containerWidth, 160));
  });
}
