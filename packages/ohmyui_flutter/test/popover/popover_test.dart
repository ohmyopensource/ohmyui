// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file popover_test.dart
// @description Unit tests of OhmyuiPopover: how it opens and closes, the
// keyboard, its place, a long content, a select inside it, what screen readers
// read, the touch area on Android and iOS and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const String _dates = 'From 12 January';

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  Widget popover({
    String title = 'Session',
    OhmyuiPopoverSide side = OhmyuiPopoverSide.bottom,
    MenuController? controller,
    Widget? child,
  }) => OhmyuiPopover(
    title: title,
    side: side,
    controller: controller,
    trigger: (BuildContext context, VoidCallback toggle) =>
        OhmyuiButton(label: 'Open', variant: .outline, onPressed: toggle),
    onOpened: () => events.add('opened'),
    onClosed: () => events.add('closed'),
    child:
        child ??
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            const Text(_dates),
            OhmyuiButton(label: 'Book', onPressed: () => events.add('book')),
          ],
        ),
  );

  Future<void> open(WidgetTester tester) async {
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
  }

  testWidgets('should open and close with its trigger', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, popover());
    expect(
      tester.getSemantics(find.text('Open')),
      isSemantics(
        label: 'Open',
        isButton: true,
        hasExpandedState: true,
        isExpanded: false,
        hasTapAction: true,
      ),
    );
    await open(tester);
    expect(find.text('Session'), findsOne);
    expect(find.text(_dates), findsOne);
    expect(
      tester.getSemantics(find.text('Open')),
      isSemantics(label: 'Open', isExpanded: true),
    );
    await open(tester);
    expect(find.text(_dates), findsNothing);
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should close with its button and with a tap outside', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, popover());
    await open(tester);
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pumpAndSettle();
    expect(find.text(_dates), findsNothing);
    await open(tester);
    await tester.tap(find.text(_dates));
    await tester.pumpAndSettle();
    expect(find.text(_dates), findsOne);
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(find.text(_dates), findsNothing);
  });

  testWidgets('should close when a field outside takes the focus', (
    WidgetTester tester,
  ) async {
    final FocusNode focusNode = FocusNode();
    addTearDown(focusNode.dispose);
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          OhmyuiInput(focusNode: focusNode),
          popover(),
        ],
      ),
    );
    await open(tester);
    await tester.tap(find.byType(OhmyuiInput));
    await tester.pumpAndSettle();
    expect(find.text(_dates), findsNothing);
    expect(focusNode.hasFocus, isTrue);
  });

  testWidgets('should open and close from the application', (
    WidgetTester tester,
  ) async {
    final MenuController controller = MenuController();
    await pumpInApp(tester, popover(controller: controller));
    controller.open();
    await tester.pumpAndSettle();
    expect(find.text(_dates), findsOne);
    controller.close();
    await tester.pumpAndSettle();
    expect(find.text(_dates), findsNothing);
  });

  testWidgets('should give the focus to its content and back to the trigger', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          popover(),
        ],
      ),
    );
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.escape,
      LogicalKeyboardKey.enter,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    expect(events, <String>['opened', 'book', 'closed', 'opened']);
  });

  testWidgets('should be next to its trigger, where there is room', (
    WidgetTester tester,
  ) async {
    /// Place of the text of the popover from the top right of its trigger.
    Future<Offset> textFrom(double width) async {
      await pumpInApp(
        tester,
        Center(
          child: SizedBox(
            width: width,
            child: popover(side: OhmyuiPopoverSide.end),
          ),
        ),
      );
      if (find.text(_dates).evaluate().isEmpty) await open(tester);
      await tester.pumpAndSettle();
      final Rect trigger = tester.getRect(find.byType(OhmyuiPopover));
      return tester.getTopLeft(find.text(_dates)) - trigger.topRight;
    }

    // The space, the border and the padding.
    expect((await textFrom(120)).dx, closeTo(25, 0.01));
    // There is no room beside it: it goes below.
    final Offset below = await textFrom(300);
    expect(below.dx, lessThan(0));
    expect(below.dy, greaterThan(48));
  });

  testWidgets('should scroll a long content', (WidgetTester tester) async {
    await pumpInApp(tester, popover(child: const SizedBox(height: 2000)));
    await open(tester);
    expect(tester.takeException(), isNull);
    expect(
      tester.getRect(find.byType(SingleChildScrollView)).bottom,
      lessThanOrEqualTo(592),
    );
  });

  testWidgets('should close the list of a select with a tap around it', (
    WidgetTester tester,
  ) async {
    final List<String?> choices = <String?>[];
    await pumpInApp(
      tester,
      popover(
        child: OhmyuiSelect<String>(
          options: const <OhmyuiSelectOption<String>>[
            OhmyuiSelectOption<String>(value: 'dart', label: 'Dart'),
          ],
          value: null,
          onChanged: choices.add,
        ),
      ),
    );
    await open(tester);
    await tester.tap(find.text('Select an option'));
    await tester.pumpAndSettle();
    expect(find.text('Dart'), findsOne);
    await tester.tap(find.text('Session'));
    await tester.pumpAndSettle();
    expect(find.text('Dart'), findsNothing);
    await tester.tap(find.text('Select an option'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Dart'));
    await tester.pumpAndSettle();
    expect(choices, <String>['dart']);
    expect(find.text('Session'), findsOne);
  });

  testWidgets('should have a name without a title', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, popover(title: ''));
    await open(tester);
    expect(
      find.semantics.byLabel('Details'),
      isSemantics(label: 'Details', namesRoute: true, scopesRoute: true),
    );
    expect(find.semantics.byLabel('Close'), findsOne);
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
      await pumpInApp(tester, popover());
      await open(tester);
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
      await pumpInApp(
        tester,
        popover(child: const Text(_dates)),
        brightness: brightness,
      );
      await open(tester);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
