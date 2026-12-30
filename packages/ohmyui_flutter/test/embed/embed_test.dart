// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file embed_test.dart
// @description Unit tests of OhmyuiEmbed: the addresses that it opens, the
// loader, the message with its link, what screen readers read, the size of the
// frame, the touch area on Android and iOS and the contrast in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/embed/embed_url.dart';
import 'package:ohmyui_flutter/src/utils/media_frame.dart';

import '../harness.dart';

const String _address = 'https://example.com/map';

void main() {
  late List<OhmyuiEmbedPage> pages;
  late List<String> events;
  setUp(() {
    pages = <OhmyuiEmbedPage>[];
    events = <String>[];
  });

  Widget embed({
    String src = _address,
    double? ratio = 16 / 9,
    double? height,
    String errorMessage = '',
  }) => OhmyuiRouter(
    launch: (Uri url) => events.add('$url'),
    child: OhmyuiEmbed(
      src: src,
      ratio: ratio,
      height: height,
      errorMessage: errorMessage,
      onLoaded: () => events.add('loaded'),
      onFailed: () => events.add('failed'),
      builder: (BuildContext context, OhmyuiEmbedPage page) {
        pages.add(page);
        return const Text('page', textDirection: TextDirection.ltr);
      },
    ),
  );

  test('should open only the pages of the web', () {
    expect(embedUrl(_address), Uri.parse(_address));
    expect(embedUrl('http://example.com'), Uri.parse('http://example.com'));
    for (final String src in <String>[
      '',
      'map.html',
      'javascript:alert(1)',
      'file:///etc/hosts',
      'https://',
      'http://[',
    ]) {
      expect(embedUrl(src), isNull, reason: src);
    }
  });

  testWidgets('should show a loader until the page is there', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, embed());
    expect(find.text('page'), findsOne);
    expect(find.text('Loading content'), findsOne);
    expect(find.semantics.byLabel('Embedded content'), findsOne);
    expect(pages.last.url, Uri.parse(_address));
    pages.last.onLoaded();
    await tester.pumpAndSettle();
    expect(find.text('page'), findsOne);
    expect(find.text('Loading content'), findsNothing);
    expect(events, <String>['loaded']);
  });

  testWidgets('should show a message with a link when the page fails', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, embed(errorMessage: 'No map'));
    pages.last
      ..onFailed()
      ..onLoaded();
    await tester.pumpAndSettle();
    expect(find.text('page'), findsNothing);
    expect(find.text('No map'), findsOne);
    await tester.tap(find.text('Open in a new tab'));
    expect(events, <String>['failed', _address]);
  });

  testWidgets('should not open any other address', (WidgetTester tester) async {
    await pumpInApp(tester, embed(src: 'javascript:alert(1)'));
    expect(pages, isEmpty);
    expect(find.text('This content could not be loaded.'), findsOne);
    expect(find.text('Open in a new tab'), findsNothing);
  });

  testWidgets('should start again with another address', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, embed());
    final OhmyuiEmbedPage old = pages.last;
    await pumpInApp(tester, embed(src: 'https://example.com/other'));
    old.onLoaded();
    await tester.pump(const Duration(seconds: 1));
    expect(find.text('Loading content'), findsOne);
    expect(events, isEmpty);
    pages.last.onLoaded();
    await tester.pumpAndSettle();
    expect(find.text('Loading content'), findsNothing);
  });

  testWidgets('should have the ratio or the height that is set', (
    WidgetTester tester,
  ) async {
    for (final (double? ratio, double? height, double expected)
        in <(double?, double?, double)>[
          (16 / 9, null, 180),
          (1, 200, 200),
          (null, null, 320),
        ]) {
      await pumpInApp(tester, embed(ratio: ratio, height: height));
      expect(
        tester.getSize(find.byType(MediaFrame)),
        Size(containerWidth, expected),
      );
    }
  });

  Future<void> pumpFailed(WidgetTester tester, Brightness brightness) async {
    await pumpInApp(tester, embed(), brightness: brightness);
    pages.last.onFailed();
    await tester.pumpAndSettle();
  }

  for (final MapEntry<TargetPlatform, AccessibilityGuideline>(
        key: TargetPlatform platform,
        value: AccessibilityGuideline guideline,
      )
      in touchGuidelines.entries) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpFailed(tester, Brightness.light);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpFailed(tester, brightness);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
