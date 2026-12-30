// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file pagination_test.dart
// @description Unit tests of OhmyuiPagination: the pages and the arrows, the
// number of items per page, the field to go to a page, the layout of a phone, the
// touch area on Android and iOS, and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late List<int> pages;
  late List<int> pageSizes;
  setUp(() {
    pages = <int>[];
    pageSizes = <int>[];
  });

  Widget pagination({
    int totalItems = 237,
    int currentPage = 5,
    bool showJumpToPage = false,
    bool disabled = false,
    OhmyuiPaginationVariant variant = OhmyuiPaginationVariant.primary,
    OhmyuiPaginationEmphasis emphasis = OhmyuiPaginationEmphasis.filled,
  }) => OhmyuiPagination(
    totalItems: totalItems,
    currentPage: currentPage,
    showJumpToPage: showJumpToPage,
    disabled: disabled,
    variant: variant,
    emphasis: emphasis,
    onPageChanged: pages.add,
    onPageSizeChanged: pageSizes.add,
  );

  /// Makes the screen as wide as the one of a phone.
  void usePhone(WidgetTester tester) {
    tester.view.physicalSize = const Size(390, 844) * 3;
    addTearDown(tester.view.resetPhysicalSize);
  }

  testWidgets('should pass the page of a button to onPageChanged', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination());
    for (final IconData icon in <IconData>[
      OhmyuiIcons.chevronsLeft,
      OhmyuiIcons.chevronLeft,
      OhmyuiIcons.chevronRight,
      OhmyuiIcons.chevronsRight,
    ]) {
      await tester.tap(find.byIcon(icon));
    }
    await tester.tap(find.text('6'));
    await tester.tap(find.text('5'));
    expect(pages, <int>[1, 4, 6, 24, 6]);
  });

  testWidgets('should tell the current page and the ends to screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination(currentPage: 1));
    expect(
      find.semantics.byLabel('Page 1'),
      isSemantics(label: 'Page 1', isButton: true, isSelected: true),
    );
    expect(
      find.semantics.byLabel('Page 2'),
      isSemantics(label: 'Page 2', isButton: true, hasSelectedState: false),
    );
    expect(
      find.semantics.byLabel('Previous page'),
      isSemantics(label: 'Previous page', isEnabled: false),
    );
    expect(
      find.semantics.byLabel('Next page'),
      isSemantics(label: 'Next page', isEnabled: true),
    );
  });

  testWidgets('should show the range of the items', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination(currentPage: 24));
    expect(find.text('231–237 of 237', findRichText: true), findsOne);
    await pumpInApp(tester, pagination(totalItems: 0, currentPage: 1));
    expect(find.text('No results'), findsOne);
  });

  testWidgets('should go to the last page from a page that is not there', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination(totalItems: 30));
    expect(pages, <int>[3]);
  });

  testWidgets('should not respond when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination(disabled: true));
    await tester.tap(find.text('6'));
    await tester.tap(find.byIcon(OhmyuiIcons.chevronLeft));
    await tester.tap(find.text('10'));
    await tester.pump();
    expect(find.text('25'), findsNothing);
    expect(pages, isEmpty);
  });

  testWidgets('should start again from a new number of items per page', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination());
    expect(
      find.semantics.byLabel('Rows'),
      isSemantics(label: 'Rows', value: '10', isExpanded: false),
    );
    await tester.tap(find.text('10'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('50'));
    await tester.pumpAndSettle();
    expect(pageSizes, <int>[50]);
    expect(pages, <int>[1]);
    expect(find.text('50'), findsNothing);
  });

  testWidgets('should choose the items per page with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination());
    Future<void> press(LogicalKeyboardKey key) async {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }

    await tester.tap(find.text('10'));
    await tester.pumpAndSettle();
    await press(LogicalKeyboardKey.escape);
    expect(find.text('25'), findsNothing);
    // The focus is back on the box.
    await press(LogicalKeyboardKey.enter);
    await press(LogicalKeyboardKey.arrowDown);
    await press(LogicalKeyboardKey.enter);
    expect(pageSizes, <int>[25]);
  });

  testWidgets('should go to the written page and empty the field', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, pagination(showJumpToPage: true));
    final Finder field = find.byType(EditableText);
    for (final String text in <String>['12', '99', 'a', '']) {
      await tester.enterText(field, text);
      await tester.testTextInput.receiveAction(TextInputAction.go);
      await tester.pumpAndSettle();
      expect(tester.widget<EditableText>(field).controller.text, '');
    }
    expect(pages, <int>[12, 24]);
  });

  testWidgets('should have only the arrows and the page on a phone', (
    WidgetTester tester,
  ) async {
    usePhone(tester);
    await pumpInApp(tester, pagination(showJumpToPage: true));
    expect(find.text('5 / 24'), findsOne);
    expect(find.text('6'), findsNothing);
    expect(find.text('10'), findsNothing);
    expect(find.byType(EditableText), findsNothing);
    expect(find.byIcon(OhmyuiIcons.chevronsLeft), findsNothing);
    await tester.tap(find.byIcon(OhmyuiIcons.chevronRight));
    expect(pages, <int>[6]);
  });

  testWidgets('should mirror the arrows where the text goes to the left', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Directionality(textDirection: TextDirection.rtl, child: pagination()),
    );
    await tester.tap(find.byIcon(OhmyuiIcons.chevronLeft));
    expect(pages, <int>[6]);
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
      await pumpInApp(tester, pagination(showJumpToPage: true));
      await expectLater(tester, meetsGuideline(guideline));
      await tester.tap(find.text('10'));
      await tester.pumpAndSettle();
      await expectLater(tester, meetsGuideline(guideline));
      usePhone(tester);
      await pumpInApp(tester, pagination());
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
      // The filled page has a gradient, whose contrast depends on the colors.
      for (final OhmyuiPaginationVariant variant
          in OhmyuiPaginationVariant.values) {
        for (final OhmyuiPaginationEmphasis emphasis
            in <OhmyuiPaginationEmphasis>[
              OhmyuiPaginationEmphasis.soft,
              OhmyuiPaginationEmphasis.minimal,
            ]) {
          await pumpInApp(
            tester,
            pagination(variant: variant, emphasis: emphasis),
            brightness: brightness,
          );
          await expectLater(tester, meetsGuideline(textContrastGuideline));
        }
      }
      handle.dispose();
    });
  }
}
