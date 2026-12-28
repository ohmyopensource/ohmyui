// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file modal_test.dart
// @description Unit tests of showOhmyuiModal: the value that it returns, the ways
// to close it, a persistent modal, what screen readers read, its place on the
// screen and above the keyboard, the touch area, and the contrast.

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  /// Shows an application, and opens a modal with [open].
  Future<void> pumpModal(
    WidgetTester tester,
    void Function(BuildContext context) open, {
    Brightness brightness = Brightness.light,
    TextDirection direction = TextDirection.ltr,
  }) async {
    await tester.pumpWidget(
      WidgetsApp(
        color: const Color(0xFFFFFFFF),
        builder: (BuildContext context, Widget? child) =>
            Directionality(textDirection: direction, child: child!),
        pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
            PageRouteBuilder<T>(
              settings: settings,
              pageBuilder: (BuildContext context, _, _) => builder(context),
            ),
        home: OhmyuiTheme(
          brightness: brightness,
          child: Builder(
            builder: (BuildContext context) => Center(
              child: OhmyuiButton(
                label: 'Open',
                onPressed: () => open(context),
              ),
            ),
          ),
        ),
      ),
    );
    await tester.tap(find.byType(OhmyuiButton));
    await tester.pumpAndSettle();
  }

  Widget buildBody(BuildContext context) => const Text('Body');

  /// Place of the modal on the screen.
  Rect placeOf(WidgetTester tester) => tester.getRect(
    find.ancestor(of: find.text('Body'), matching: find.byType(SafeArea)),
  );

  void usePhone(WidgetTester tester) {
    tester.view.physicalSize = const Size(390, 844) * 3;
    addTearDown(tester.view.resetPhysicalSize);
  }

  Future<void> tapButton(WidgetTester tester, String label) async {
    await tester.tap(find.widgetWithText(OhmyuiButton, label));
    await tester.pumpAndSettle();
  }

  testWidgets('should complete with the value of the confirm button', (
    WidgetTester tester,
  ) async {
    final List<bool?> results = <bool?>[];
    Future<void> open(BuildContext context) async {
      results.add(
        await showOhmyuiModal<bool>(
          context: context,
          confirmLabel: 'Withdraw',
          onConfirmed: () => true,
          builder: buildBody,
        ),
      );
    }

    await pumpModal(tester, open);
    await tapButton(tester, 'Withdraw');
    expect(find.text('Body'), findsNothing);
    await tapButton(tester, 'Open');
    await tapButton(tester, 'Cancel');
    expect(find.text('Body'), findsNothing);
    expect(results, <bool?>[true, null]);
  });

  final Map<String, Future<void> Function(WidgetTester)> dismissals =
      <String, Future<void> Function(WidgetTester)>{
        'the backdrop': (WidgetTester tester) =>
            tester.tapAt(const Offset(5, 5)),
        'the Escape key': (WidgetTester tester) =>
            tester.sendKeyEvent(LogicalKeyboardKey.escape),
        'the back gesture': (WidgetTester tester) =>
            tester.binding.handlePopRoute(),
      };

  for (final MapEntry<String, Future<void> Function(WidgetTester)>(
        key: String name,
        value: Future<void> Function(WidgetTester) dismiss,
      )
      in dismissals.entries) {
    testWidgets('should close with $name', (WidgetTester tester) async {
      await pumpModal(
        tester,
        (BuildContext context) =>
            showOhmyuiModal<void>(context: context, builder: buildBody),
      );
      await dismiss(tester);
      await tester.pumpAndSettle();
      expect(find.text('Body'), findsNothing);
    });

    testWidgets('should not close with $name when it is persistent', (
      WidgetTester tester,
    ) async {
      await pumpModal(
        tester,
        (BuildContext context) => showOhmyuiModal<void>(
          context: context,
          persistent: true,
          builder: buildBody,
        ),
      );
      await dismiss(tester);
      await tester.pumpAndSettle();
      expect(find.text('Body'), findsOne);
      await tester.tap(find.byIcon(OhmyuiIcons.x));
      await tester.pumpAndSettle();
      expect(find.text('Body'), findsNothing);
    });
  }

  testWidgets('should not close with the backdrop when it is asked', (
    WidgetTester tester,
  ) async {
    await pumpModal(
      tester,
      (BuildContext context) => showOhmyuiModal<void>(
        context: context,
        closeOnBackdrop: false,
        builder: buildBody,
      ),
    );
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(find.text('Body'), findsOne);
  });

  testWidgets('should be a dialog with its title for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpModal(
      tester,
      (BuildContext context) => showOhmyuiModal<void>(
        context: context,
        title: 'Exam',
        builder: buildBody,
      ),
    );
    expect(
      find.semantics
          .byPredicate(
            (SemanticsNode node) => node.role == SemanticsRole.dialog,
          )
          .evaluate()
          .single
          .label,
      'Exam',
    );
  });

  testWidgets('should be in the center, or at the bottom of a phone', (
    WidgetTester tester,
  ) async {
    void open(BuildContext context) =>
        showOhmyuiModal<void>(context: context, builder: buildBody);
    await pumpModal(tester, open);
    expect(placeOf(tester).center, const Offset(400, 300));
    expect(placeOf(tester).width, 600);

    usePhone(tester);
    await tester.pumpAndSettle();
    expect(placeOf(tester).width, 390);
    expect(placeOf(tester).bottom, 844);
  });

  testWidgets('should stay above the keyboard', (WidgetTester tester) async {
    usePhone(tester);
    await pumpModal(
      tester,
      (BuildContext context) =>
          showOhmyuiModal<void>(context: context, builder: buildBody),
    );
    tester.view.viewInsets = const FakeViewPadding(bottom: 300 * 3);
    addTearDown(tester.view.resetViewInsets);
    await tester.pumpAndSettle();
    expect(placeOf(tester).bottom, 544);
  });

  testWidgets('should follow the direction of the text as a drawer', (
    WidgetTester tester,
  ) async {
    void open(BuildContext context) => showOhmyuiModal<void>(
      context: context,
      type: OhmyuiModalType.drawerEnd,
      builder: buildBody,
    );
    await pumpModal(tester, open);
    expect(placeOf(tester), const Rect.fromLTRB(320, 0, 800, 600));
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pumpAndSettle();
    await pumpModal(tester, open, direction: TextDirection.rtl);
    expect(placeOf(tester), const Rect.fromLTRB(0, 0, 480, 600));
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
      await pumpModal(
        tester,
        (BuildContext context) => showOhmyuiModal<void>(
          context: context,
          confirmLabel: 'OK',
          builder: buildBody,
        ),
      );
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
      await pumpModal(
        tester,
        (BuildContext context) => showOhmyuiModal<void>(
          context: context,
          title: 'Enroll',
          subtitle: 'Mathematics',
          builder: buildBody,
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
