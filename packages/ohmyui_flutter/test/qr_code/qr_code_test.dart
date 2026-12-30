// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_code_test.dart
// @description Unit tests of OhmyuiQrCode: the size, the colors, the logo, the
// text that is too long, the caption, the image for the buttons and for the
// application, what screen readers read, the touch area and the contrast in
// both themes.

import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/qr_code/qr_image.dart';

import '../harness.dart';

const String _website = 'https://ohmyopensource.org';

/// Image that is ready at once.
class _Logo extends ImageProvider<_Logo> {
  const _Logo(this.image);

  final ui.Image image;

  @override
  Future<_Logo> obtainKey(ImageConfiguration configuration) =>
      Future<_Logo>.value(this);

  @override
  ImageStreamCompleter loadImage(_Logo key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(
        Future<ImageInfo>.value(ImageInfo(image: image.clone())),
      );
}

void main() {
  final Finder code = find.byWidgetPredicate(
    (Widget widget) => widget is CustomPaint && widget.painter is QrPainter,
  );

  QrPainter painterOf(WidgetTester tester) =>
      tester.widget<CustomPaint>(code).painter! as QrPainter;

  Future<_Logo> makeLogo(WidgetTester tester) async {
    final ui.Image image = (await tester.runAsync(
      () => createTestImage(width: 4, height: 4, cache: false),
    ))!;
    addTearDown(image.dispose);
    return _Logo(image);
  }

  /// Taps a button and waits until the application receives another image,
  /// which the engine makes.
  Future<void> tapAndWait(
    WidgetTester tester,
    String label,
    List<Uint8List> received,
  ) async {
    final int count = received.length;
    await tester.runAsync(() async {
      await tester.tap(find.text(label));
      for (int i = 0; i < 200 && received.length == count; i++) {
        await Future<void>.delayed(const Duration(milliseconds: 10));
      }
      // The widget reads the result after the application.
      await Future<void>.delayed(Duration.zero);
    });
    await tester.pump();
  }

  /// Width of a PNG image, from its header.
  int widthOf(Uint8List png) => ByteData.sublistView(png).getUint32(16);

  testWidgets('should draw the code as an image named after its text', (
    WidgetTester tester,
  ) async {
    for (final (OhmyuiQrCodeSize size, double width)
        in <(OhmyuiQrCodeSize, double)>[(.sm, 128), (.md, 176), (.lg, 240)]) {
      await pumpInApp(tester, OhmyuiQrCode(_website, size: size));
      expect(tester.getSize(code), Size.square(width));
    }
    expect(painterOf(tester).paths.extent, 33);
    expect(
      find.semantics.byLabel('QR code: $_website'),
      isSemantics(isImage: true),
    );
    await pumpInApp(
      tester,
      const OhmyuiQrCode(_website, semanticLabel: 'Website', framed: false),
    );
    expect(find.semantics.byLabel('Website'), findsOne);
  });

  testWidgets('should be dark on light in both themes', (
    WidgetTester tester,
  ) async {
    for (final Brightness brightness in Brightness.values) {
      final OhmyuiColors colors = brightness == Brightness.dark
          ? OhmyuiColors.dark
          : OhmyuiColors.light;
      for (final OhmyuiQrCodeColored colored in OhmyuiQrCodeColored.values) {
        await pumpInApp(
          tester,
          OhmyuiQrCode(_website, colored: colored),
          brightness: brightness,
        );
        final QrColors drawn = painterOf(tester).colors;
        for (final Color color in <Color>[drawn.modules, drawn.eyes]) {
          expect(
            drawn.light.computeLuminance(),
            greaterThan(color.computeLuminance() + 0.5),
          );
        }
        expect(
          drawn.modules == colors.primary.shade800,
          colored == OhmyuiQrCodeColored.all,
        );
        expect(
          drawn.eyes == colors.primary.shade800,
          colored != OhmyuiQrCodeColored.none,
        );
      }
    }
  });

  testWidgets('should have a logo in the center', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      OhmyuiQrCode(_website, logo: await makeLogo(tester)),
    );
    await tester.pump();
    expect(painterOf(tester).paths.extent, 41);
    final Rect logo = tester.getRect(find.byType(RawImage));
    // 20% of the side without the light modules around it.
    expect(logo.width, moreOrLessEquals(176 * 33 * 0.2 / 41));
    expect(
      logo.center,
      within<Offset>(distance: 0.01, from: tester.getCenter(code)),
    );
    // The code goes back to its size without it.
    await pumpInApp(tester, const OhmyuiQrCode(_website));
    expect(painterOf(tester).paths.extent, 33);
  });

  testWidgets('should say when the text does not fit', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiQrCode('a' * 3000, onCopy: (_) {}));
    expect(find.text('The text is too long for a QR code.'), findsOne);
    expect(code, findsNothing);
    expect(find.byType(OhmyuiButton), findsNothing);
    await pumpInApp(tester, const OhmyuiQrCode(''));
    expect(find.text('The text is too long for a QR code.'), findsNothing);
    expect(code, findsNothing);
    await pumpInApp(tester, const OhmyuiQrCode(_website));
    expect(code, findsOne);
  });

  testWidgets('should show the caption and the buttons only when asked', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiQrCode(_website));
    expect(find.byType(OhmyuiButton), findsNothing);
    await pumpInApp(
      tester,
      OhmyuiQrCode(
        _website,
        caption: 'Scansiona',
        onDownload: (_) {},
        onCopy: (_) {},
      ),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.text('Scansiona'), findsOne);
    expect(find.text('Scarica'), findsOne);
    expect(find.text('Copia'), findsOne);
    expect(find.semantics.byLabel('Codice QR: $_website'), findsOne);
  });

  testWidgets('should give the image to the application', (
    WidgetTester tester,
  ) async {
    final List<Uint8List> downloaded = <Uint8List>[];
    final List<Uint8List> copied = <Uint8List>[];
    await pumpInApp(
      tester,
      OhmyuiQrCode(
        _website,
        logo: await makeLogo(tester),
        onDownload: downloaded.add,
        onCopy: copied.add,
      ),
    );
    await tapAndWait(tester, 'Download', downloaded);
    // 41 modules of 25 pixels, at least 1024 in all.
    expect(widthOf(downloaded.single), 1025);
    expect(find.text('Download'), findsOne);

    await tapAndWait(tester, 'Copy', copied);
    expect(widthOf(copied.single), 1025);
    expect(find.text('Copied'), findsOne);
    expect(
      find.semantics.byLabel('QR code copied'),
      isSemantics(isLiveRegion: true),
    );
  });

  testWidgets('should say when the application fails', (
    WidgetTester tester,
  ) async {
    final List<Uint8List> images = <Uint8List>[];
    await pumpInApp(
      tester,
      OhmyuiQrCode(
        _website,
        onDownload: (Uint8List png) {
          images.add(png);
          throw Exception('No space left.');
        },
        onCopy: (Uint8List png) async {
          images.add(png);
          throw Exception('No clipboard.');
        },
      ),
    );
    await tapAndWait(tester, 'Download', images);
    expect(
      find.semantics.byLabel('The QR code could not be downloaded.'),
      isSemantics(isLiveRegion: true),
    );
    await tapAndWait(tester, 'Copy', images);
    expect(
      find.semantics.byLabel('The QR code could not be copied.'),
      isSemantics(isLiveRegion: true),
    );
    expect(find.text('Copied'), findsNothing);
  });

  testWidgets('should give the image to a controller', (
    WidgetTester tester,
  ) async {
    final OhmyuiQrCodeController controller = OhmyuiQrCodeController();
    await expectLater(controller.toPng(), throwsStateError);
    await pumpInApp(tester, OhmyuiQrCode(_website, controller: controller));
    final Uint8List? png = await tester.runAsync(controller.toPng);
    // 33 modules of 32 pixels.
    expect(widthOf(png!), 1056);
    await pumpInApp(tester, OhmyuiQrCode('', controller: controller));
    await expectLater(controller.toPng(), throwsStateError);
    await pumpInApp(tester, const SizedBox());
    await expectLater(controller.toPng(), throwsStateError);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiQrCode(_website, onDownload: (_) {}, onCopy: (_) {}),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiQrCode widget in <OhmyuiQrCode>[
        OhmyuiQrCode(_website, caption: 'Scan me', onCopy: (_) {}),
        OhmyuiQrCode('a' * 3000),
      ]) {
        await pumpInApp(tester, widget, brightness: brightness);
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
