// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file breadcrumb_test.dart
// @description Unit tests of OhmyuiBreadcrumb: the links, the current page, the
// hidden pages, the icons, the touch area on Android and iOS, and the contrast
// in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiBreadcrumbItem> _path = <OhmyuiBreadcrumbItem>[
  OhmyuiBreadcrumbItem(label: 'Home', href: '/'),
  OhmyuiBreadcrumbItem(label: 'Courses', href: '/courses'),
  OhmyuiBreadcrumbItem(label: 'Algebra', href: '/courses/1'),
  OhmyuiBreadcrumbItem(label: 'Exams', href: '/courses/1/exams'),
  OhmyuiBreadcrumbItem(label: 'June'),
];

void main() {
  late List<String> opened;
  setUp(() => opened = <String>[]);

  Widget breadcrumb({
    List<OhmyuiBreadcrumbItem> items = _path,
    OhmyuiBreadcrumbAppearance appearance = OhmyuiBreadcrumbAppearance.plain,
    int maxItems = 0,
  }) => OhmyuiRouter(
    navigate: (BuildContext context, String path) => opened.add(path),
    launch: (Uri url) => opened.add(url.host),
    child: OhmyuiBreadcrumb(
      items: items,
      appearance: appearance,
      maxItems: maxItems,
    ),
  );

  testWidgets('should open the pages before the current one', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, breadcrumb());
    expect(
      find.semantics.byLabel('Courses'),
      isSemantics(label: 'Courses', isLink: true, hasTapAction: true),
    );
    expect(
      find.semantics.byLabel('June'),
      isSemantics(
        label: 'June',
        isLink: false,
        isSelected: true,
        hasTapAction: false,
      ),
    );
    expect(find.semantics.byLabel('Breadcrumb'), findsOne);
    expect(find.byIcon(OhmyuiIcons.chevronRight), findsExactly(4));
    await tester.tap(find.text('Courses'));
    await tester.tap(find.text('June'));
    expect(opened, <String>['/courses']);
  });

  testWidgets('should have texts, sites and pages with their own action', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      breadcrumb(
        items: <OhmyuiBreadcrumbItem>[
          const OhmyuiBreadcrumbItem(
            label: 'Site',
            href: 'https://example.com',
            linkMode: OhmyuiLinkMode.external,
          ),
          const OhmyuiBreadcrumbItem(label: 'Text'),
          OhmyuiBreadcrumbItem(
            label: 'Back',
            onPressed: () => opened.add('back'),
          ),
          const OhmyuiBreadcrumbItem(label: 'Page'),
        ],
      ),
    );
    for (final String label in <String>['Site', 'Text', 'Back']) {
      await tester.tap(find.text(label));
    }
    expect(opened, <String>['example.com', 'back']);
    expect(
      find.semantics.byLabel('Back'),
      isSemantics(label: 'Back', isButton: true),
    );
  });

  testWidgets('should show the hidden pages', (WidgetTester tester) async {
    await pumpInApp(tester, breadcrumb(maxItems: 4));
    expect(find.text('Home'), findsOne);
    expect(find.text('Courses'), findsNothing);
    expect(find.text('Algebra'), findsNothing);
    expect(find.text('Exams'), findsOne);
    expect(find.byIcon(OhmyuiIcons.chevronRight), findsExactly(3));
    expect(find.semantics.byLabel('Show the full path'), findsOne);

    await tester.tap(find.byIcon(OhmyuiIcons.ellipsis));
    await tester.pumpAndSettle();
    expect(find.text('Algebra'), findsOne);
    expect(find.byIcon(OhmyuiIcons.ellipsis), findsNothing);
    expect(
      Focus.of(tester.element(find.text('Courses'))).hasPrimaryFocus,
      isTrue,
    );

    // The same path stays open, a new one does not.
    await pumpInApp(tester, breadcrumb(items: _path.toList(), maxItems: 4));
    expect(find.text('Algebra'), findsOne);
    await pumpInApp(
      tester,
      breadcrumb(
        items: <OhmyuiBreadcrumbItem>[
          ..._path.take(4),
          const OhmyuiBreadcrumbItem(label: 'July'),
        ],
        maxItems: 4,
      ),
    );
    expect(find.text('Algebra'), findsNothing);
  });

  testWidgets('should read the label of a page with only its icon', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      breadcrumb(
        items: const <OhmyuiBreadcrumbItem>[
          OhmyuiBreadcrumbItem(
            label: 'Home',
            href: '/',
            icon: Icon(OhmyuiIcons.house),
            iconOnly: true,
          ),
          OhmyuiBreadcrumbItem(label: 'Courses'),
        ],
      ),
    );
    expect(find.text('Home'), findsNothing);
    expect(find.semantics.byLabel('Home'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.house));
    expect(opened, <String>['/']);
  });

  testWidgets('should cut a label that is wider than its container', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      breadcrumb(
        items: <OhmyuiBreadcrumbItem>[
          OhmyuiBreadcrumbItem(label: 'Long name ' * 6, href: '/'),
          const OhmyuiBreadcrumbItem(label: 'Page'),
        ],
        appearance: OhmyuiBreadcrumbAppearance.soft,
      ),
    );
    expect(tester.takeException(), isNull);
    expect(tester.getSize(find.byType(OhmyuiBreadcrumb)).width, containerWidth);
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
      await pumpInApp(tester, breadcrumb(maxItems: 4));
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
      for (final OhmyuiBreadcrumbAppearance appearance
          in <OhmyuiBreadcrumbAppearance>[.plain, .soft]) {
        await pumpInApp(
          tester,
          breadcrumb(appearance: appearance),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
