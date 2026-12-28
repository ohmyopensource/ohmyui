// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file link_test.dart
// @description Unit tests of OhmyuiLink: what screen readers and the browser
// read, the function of the application, the icon, the touch area on its own and
// inside a text, and the contrast in both themes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  const Widget link = OhmyuiLink(label: 'Exams', href: '/exams');

  testWidgets('should be a link to its address', (WidgetTester tester) async {
    await pumpInApp(tester, link);
    final FinderBase<SemanticsNode> node = find.semantics.byLabel('Exams');
    expect(
      node,
      isSemantics(
        label: 'Exams',
        isLink: true,
        isButton: false,
        hasTapAction: true,
      ),
    );
    expect(
      node.evaluate().single.getSemanticsData().linkUrl,
      Uri.parse('/exams'),
    );
  });

  testWidgets('should call onPressed in place of opening the address', (
    WidgetTester tester,
  ) async {
    int presses = 0;
    await pumpInApp(
      tester,
      OhmyuiLink(label: 'Exams', onPressed: () => presses++),
    );
    await tester.tap(find.text('Exams'));
    expect(presses, 1);
  });

  testWidgets('should show the icon only on an external link', (
    WidgetTester tester,
  ) async {
    Widget build(OhmyuiLinkMode mode, {bool showExternalIcon = true}) {
      return OhmyuiLink(
        label: 'Site',
        href: 'https://example.com',
        mode: mode,
        showExternalIcon: showExternalIcon,
      );
    }

    await pumpInApp(tester, build(OhmyuiLinkMode.external));
    expect(find.byIcon(OhmyuiIcons.link), findsOne);
    await pumpInApp(
      tester,
      build(OhmyuiLinkMode.external, showExternalIcon: false),
    );
    expect(find.byIcon(OhmyuiIcons.link), findsNothing);
    await pumpInApp(tester, build(OhmyuiLinkMode.internal));
    expect(find.byIcon(OhmyuiIcons.link), findsNothing);
  });

  testWidgets('should take the touch area, but not inside a text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, link);
    expect(tester.getSize(find.byType(OhmyuiLink)).height, 48);
    await pumpInApp(
      tester,
      const OhmyuiText.rich(
        TextSpan(
          children: <InlineSpan>[
            TextSpan(text: 'See the '),
            WidgetSpan(
              alignment: PlaceholderAlignment.baseline,
              baseline: TextBaseline.alphabetic,
              child: link,
            ),
          ],
        ),
      ),
    );
    expect(tester.getSize(find.byType(OhmyuiLink)).height, lessThan(32));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        Column(
          children: <Widget>[
            for (final OhmyuiLinkVariant variant in OhmyuiLinkVariant.values)
              OhmyuiLink(label: variant.name, href: '/', variant: variant),
          ],
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
