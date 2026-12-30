// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file lightbox_test.dart
// @description Unit tests of showOhmyuiLightbox: the ways to close it, what
// screen readers read, the arrows, the keys, the thumbnails and the swipes, the
// zoom, an image that does not load, the controls that are not needed, the touch
// area and the contrast.

import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/lightbox/lightbox_picture.dart';

import '../harness.dart';

/// Image that is ready at once, or one that does not load.
class _Photo extends ImageProvider<_Photo> {
  const _Photo(this.image);

  final ui.Image? image;

  @override
  Future<_Photo> obtainKey(ImageConfiguration configuration) =>
      SynchronousFuture<_Photo>(this);

  @override
  ImageStreamCompleter loadImage(_Photo key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(_load());

  Future<ImageInfo> _load() async {
    final ui.Image? image = this.image;
    if (image == null) throw Exception('Not found');
    return ImageInfo(image: image.clone());
  }
}

void main() {
  late List<int> moves;

  setUp(() => moves = <int>[]);

  /// Images of 400 by 300 pixels, or the ones that do not load.
  Future<List<OhmyuiLightboxImage>> makeImages(
    WidgetTester tester, {
    List<String> names = const <String>['Library', 'Lab', 'Gym'],
    Set<String> missing = const <String>{},
  }) async {
    final ui.Image image = (await tester.runAsync(
      () => createTestImage(width: 400, height: 300, cache: false),
    ))!;
    addTearDown(image.dispose);
    return <OhmyuiLightboxImage>[
      for (final String name in names)
        OhmyuiLightboxImage(
          image: _Photo(missing.contains(name) ? null : image),
          semanticLabel: name,
          caption: name == 'Library' ? 'The library at night' : '',
        ),
    ];
  }

  /// Shows an application, and opens a lightbox from its button.
  Future<void> open(
    WidgetTester tester, {
    List<OhmyuiLightboxImage>? images,
    int initialIndex = 1,
    bool loop = true,
    bool zoomable = true,
    Locale? locale,
  }) async {
    final List<OhmyuiLightboxImage> photos = images ?? await makeImages(tester);
    await tester.pumpWidget(
      WidgetsApp(
        color: const Color(0xFFFFFFFF),
        locale: locale,
        supportedLocales: const <Locale>[Locale('en'), Locale('it')],
        pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
            PageRouteBuilder<T>(
              settings: settings,
              pageBuilder: (BuildContext context, _, _) => builder(context),
            ),
        home: OhmyuiTheme(
          child: Builder(
            builder: (BuildContext context) => Center(
              child: OhmyuiButton(
                label: 'Open',
                onPressed: () => showOhmyuiLightbox(
                  context: context,
                  images: photos,
                  initialIndex: initialIndex,
                  loop: loop,
                  zoomable: zoomable,
                  onIndexChanged: moves.add,
                ),
              ),
            ),
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(find.byType(OhmyuiButton));
    await tester.pumpAndSettle();
  }

  final Finder picture = find.descendant(
    of: find.byType(LightboxPicture),
    matching: find.byType(RawImage),
  );

  Future<void> tapIcon(WidgetTester tester, IconData icon) async {
    await tester.tap(find.byIcon(icon));
    await tester.pumpAndSettle();
  }

  Future<void> pressKey(
    WidgetTester tester,
    LogicalKeyboardKey key, {
    String? character,
  }) async {
    await tester.sendKeyEvent(key, character: character);
    await tester.pumpAndSettle();
  }

  testWidgets('should open at an image and name it', (
    WidgetTester tester,
  ) async {
    await open(tester);
    expect(find.text('2 / 3'), findsOne);
    expect(
      find.semantics.byLabel('Image viewer'),
      isSemantics(role: SemanticsRole.dialog),
    );
    expect(
      find.semantics.byLabel('Image 2 of 3: Lab'),
      isSemantics(isImage: true, isLiveRegion: true),
    );
    expect(tester.getSize(picture), const Size(400, 300));
    expect(
      find.semantics.byLabel('Show image 2'),
      isSemantics(isSelected: true),
    );
  });

  final Map<String, Future<void> Function(WidgetTester)> closings =
      <String, Future<void> Function(WidgetTester)>{
        'its button': (WidgetTester tester) =>
            tester.tap(find.byIcon(OhmyuiIcons.x)),
        'a tap beside the image': (WidgetTester tester) =>
            tester.tapAt(const Offset(120, 300)),
        'the Escape key': (WidgetTester tester) =>
            tester.sendKeyEvent(LogicalKeyboardKey.escape),
        'the back gesture': (WidgetTester tester) =>
            tester.binding.handlePopRoute(),
      };

  closings.forEach((String name, Future<void> Function(WidgetTester) close) {
    testWidgets('should close with $name', (WidgetTester tester) async {
      await open(tester);
      await tester.tapAt(const Offset(400, 300));
      await tester.pumpAndSettle();
      expect(find.text('2 / 3'), findsOne);
      await close(tester);
      await tester.pumpAndSettle();
      expect(find.text('2 / 3'), findsNothing);
    });
  });

  testWidgets('should move with the arrows, the keys and the thumbnails', (
    WidgetTester tester,
  ) async {
    await open(tester);
    await tapIcon(tester, OhmyuiIcons.chevronRight);
    expect(find.text('3 / 3'), findsOne);
    await pressKey(tester, LogicalKeyboardKey.arrowRight);
    expect(find.text('1 / 3'), findsOne);
    expect(find.text('The library at night'), findsOne);
    await pressKey(tester, LogicalKeyboardKey.end);
    await pressKey(tester, LogicalKeyboardKey.arrowLeft);
    await pressKey(tester, LogicalKeyboardKey.home);
    expect(find.text('1 / 3'), findsOne);
    tester.semantics.tap(find.semantics.byLabel('Show image 3'));
    await tester.pumpAndSettle();
    expect(find.text('3 / 3'), findsOne);
    expect(moves, <int>[2, 0, 2, 1, 0, 2]);
  });

  testWidgets('should stop at the ends without loop', (
    WidgetTester tester,
  ) async {
    await open(tester, initialIndex: 0, loop: false);
    expect(
      find.semantics.byLabel('Previous image'),
      isSemantics(hasEnabledState: true, isEnabled: false),
    );
    await pressKey(tester, LogicalKeyboardKey.arrowLeft);
    await tester.dragFrom(const Offset(400, 300), const Offset(150, 0));
    await tester.pumpAndSettle();
    expect(find.text('1 / 3'), findsOne);
    expect(moves, isEmpty);
  });

  testWidgets('should show the next image beside a swipe', (
    WidgetTester tester,
  ) async {
    await open(tester);
    final TestGesture finger = await tester.startGesture(
      const Offset(400, 300),
    );
    await finger.moveBy(const Offset(-100, 0));
    await tester.pump();
    expect(find.byType(LightboxPicture), findsExactly(2));
    // The one that comes is a whole screen after the one that leaves.
    expect(
      tester.getCenter(picture.first).dx - tester.getCenter(picture.last).dx,
      800,
    );
    await finger.up();
    await tester.pumpAndSettle();
    expect(find.text('3 / 3'), findsOne);
    expect(find.byType(LightboxPicture), findsOne);
    expect(tester.getCenter(picture).dx, 400);

    await tester.dragFrom(const Offset(400, 300), const Offset(40, 0));
    await tester.pumpAndSettle();
    expect(find.text('3 / 3'), findsOne);
    expect(moves, <int>[2]);
  });

  testWidgets('should zoom with the buttons, the keys and a double tap', (
    WidgetTester tester,
  ) async {
    await open(tester);
    double width() => tester.getRect(picture).width;
    expect(
      find.semantics.byLabel('Zoom out'),
      isSemantics(hasEnabledState: true, isEnabled: false),
    );
    await tapIcon(tester, OhmyuiIcons.zoomIn);
    expect(width(), moreOrLessEquals(600));
    await pressKey(tester, LogicalKeyboardKey.equal, character: '+');
    expect(width(), moreOrLessEquals(900));
    await tapIcon(tester, OhmyuiIcons.zoomOut);
    expect(width(), moreOrLessEquals(600));
    await pressKey(tester, LogicalKeyboardKey.digit0, character: '0');
    expect(width(), moreOrLessEquals(400));
    await tester.tapAt(const Offset(400, 300));
    await tester.tapAt(const Offset(400, 300));
    await tester.pumpAndSettle();
    expect(width(), moreOrLessEquals(800));
    // Another image starts at its own size.
    await pressKey(tester, LogicalKeyboardKey.arrowRight);
    expect(width(), moreOrLessEquals(400));
  });

  testWidgets('should say when an image does not load', (
    WidgetTester tester,
  ) async {
    await open(
      tester,
      images: await makeImages(tester, missing: <String>{'Lab'}),
    );
    expect(find.text('Image not available'), findsOne);
    expect(
      find.semantics.byLabel('Image 2 of 3: Lab, Image not available'),
      findsOne,
    );
    expect(
      find.semantics.byLabel('Zoom in'),
      isSemantics(hasEnabledState: true, isEnabled: false),
    );
  });

  testWidgets('should show only the controls that are needed', (
    WidgetTester tester,
  ) async {
    await open(
      tester,
      images: await makeImages(tester, names: <String>['Lab']),
      zoomable: false,
    );
    expect(find.text('1 / 1'), findsOne);
    expect(find.byIcon(OhmyuiIcons.chevronRight), findsNothing);
    expect(find.byIcon(OhmyuiIcons.zoomIn), findsNothing);
    expect(find.semantics.byLabel('Thumbnails'), findsNothing);
  });

  testWidgets('should leave the space of the thumbnails on a low screen', (
    WidgetTester tester,
  ) async {
    await open(tester);
    expect(find.semantics.byLabel('Thumbnails'), findsOne);
    tester.view.physicalSize = const Size(844, 390) * 3;
    addTearDown(tester.view.resetPhysicalSize);
    await tester.pumpAndSettle();
    expect(find.semantics.byLabel('Thumbnails'), findsNothing);
  });

  testWidgets('should not open without images', (WidgetTester tester) async {
    await open(tester, images: <OhmyuiLightboxImage>[]);
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await open(tester, locale: const Locale('it'));
    expect(find.semantics.byLabel('Visualizzatore di immagini'), findsOne);
    expect(find.semantics.byLabel('Immagine successiva'), findsOne);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await open(tester);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  testWidgets('should have a readable caption', (WidgetTester tester) async {
    final SemanticsHandle handle = tester.ensureSemantics();
    await open(tester, initialIndex: 0);
    expect(find.semantics.byLabel('The library at night'), findsOne);
    await expectLater(tester, meetsGuideline(textContrastGuideline));
    handle.dispose();
  });
}
