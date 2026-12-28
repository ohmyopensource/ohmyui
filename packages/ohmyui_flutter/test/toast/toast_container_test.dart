// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toast_container_test.dart
// @description Unit tests of OhmyuiToastContainer: the time of the toasts, how
// the user closes them, their places, what screen readers read and the touch
// area on Android and iOS.

import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late OhmyuiToastController controller;
  setUp(() {
    controller = OhmyuiToastController();
    addTearDown(controller.dispose);
  });

  Future<void> pumpContainer(
    WidgetTester tester, {
    bool reducesMotion = false,
  }) {
    return pumpInApp(
      tester,
      OhmyuiToastContainer(
        controller: controller,
        child: const Align(
          alignment: Alignment.topLeft,
          child: Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
        ),
      ),
      reducesMotion: reducesMotion,
    );
  }

  /// Shows a toast that stays, at the end of its entrance.
  Future<void> show(
    WidgetTester tester,
    String message, {
    OhmyuiToastPosition? position,
    bool dismissible = true,
    OhmyuiToastAction? action,
  }) async {
    controller.info(
      message,
      duration: Duration.zero,
      position: position,
      dismissible: dismissible,
      action: action,
    );
    await tester.pumpAndSettle();
  }

  bool isLeaving() => controller.toasts.single.isLeaving;

  testWidgets('should close when the time ends, after the exit', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester);
    controller.success('Saved');
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 3900));
    expect(isLeaving(), isFalse);
    await tester.pump(const Duration(milliseconds: 200));
    expect(isLeaving(), isTrue);
    await tester.pump();
    expect(find.text('Saved'), findsOne);
    await tester.pumpAndSettle();
    expect(find.text('Saved'), findsNothing);
    expect(controller.toasts, isEmpty);
  });

  testWidgets('should leave at once when the user reduces the motion', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester, reducesMotion: true);
    await show(tester, 'Saved');
    controller.dismissAll();
    await tester.pump();
    await tester.pump();
    expect(controller.toasts, isEmpty);
  });

  testWidgets('should stop the time under the mouse', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester);
    controller.success('Saved');
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));
    final TestGesture mouse = await tester.createGesture(
      kind: PointerDeviceKind.mouse,
    );
    addTearDown(mouse.removePointer);
    await mouse.addPointer(location: Offset.zero);
    await mouse.moveTo(tester.getCenter(find.text('Saved')));
    await tester.pump();
    await tester.pump(const Duration(seconds: 20));
    expect(isLeaving(), isFalse);
    await mouse.moveTo(Offset.zero);
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 2500));
    expect(isLeaving(), isFalse);
    await tester.pump(const Duration(seconds: 1));
    expect(isLeaving(), isTrue);
    await tester.pumpAndSettle();
  });

  testWidgets('should close with a long swipe', (WidgetTester tester) async {
    await pumpContainer(tester);
    await show(tester, 'Saved');
    final Offset place = tester.getTopLeft(find.text('Saved'));
    await tester.drag(find.text('Saved'), const Offset(50, 0));
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.text('Saved')), place);
    await tester.drag(find.text('Saved'), const Offset(-150, 0));
    expect(isLeaving(), isTrue);
    await tester.pumpAndSettle();
    expect(find.text('Saved'), findsNothing);
  });

  testWidgets('should close with the button and with Escape', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester);
    await show(tester, 'Saved');
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pumpAndSettle();
    expect(find.text('Saved'), findsNothing);

    await show(tester, 'Saved again');
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(find.text('Saved again'), findsNothing);
  });

  testWidgets('should stay when the user cannot close it', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester);
    await show(tester, 'Offline', dismissible: false);
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
    await tester.drag(find.text('Offline'), const Offset(200, 0));
    await tester.pumpAndSettle();
    expect(find.text('Offline'), findsOne);
  });

  testWidgets('should run the action and close', (WidgetTester tester) async {
    int count = 0;
    await pumpContainer(tester);
    await show(
      tester,
      'Deleted',
      action: OhmyuiToastAction(label: 'Undo', onPressed: () => count++),
    );
    await tester.tap(find.text('Undo'));
    await tester.pumpAndSettle();
    expect(count, 1);
    expect(find.text('Deleted'), findsNothing);
  });

  testWidgets('should start the stacks from the edge of the screen', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester);
    for (final OhmyuiToastPosition position in <OhmyuiToastPosition>[
      OhmyuiToastPosition.topEnd,
      OhmyuiToastPosition.bottomEnd,
    ]) {
      await show(tester, 'old ${position.name}', position: position);
      await show(tester, 'new ${position.name}', position: position);
    }
    double heightOf(String text) => tester.getCenter(find.text(text)).dy;
    expect(heightOf('old topEnd'), lessThan(heightOf('new topEnd')));
    expect(heightOf('new topEnd'), lessThan(heightOf('new bottomEnd')));
    expect(heightOf('new bottomEnd'), lessThan(heightOf('old bottomEnd')));
  });

  testWidgets('should be read as soon as it appears', (
    WidgetTester tester,
  ) async {
    await pumpContainer(tester);
    expect(find.semantics.byLabel('Notifications'), findsNothing);
    await show(tester, 'Saved');
    expect(
      find.semantics.byLabel('Notifications').evaluate().single.role,
      SemanticsRole.region,
    );
    expect(
      find.semantics.byLabel('Information: Saved'),
      isSemantics(
        label: 'Information: Saved',
        isLiveRegion: true,
        hasDismissAction: true,
      ),
    );
    expect(find.semantics.byLabel('Dismiss notification'), findsOne);
  });

  testWidgets('should not cover the application', (WidgetTester tester) async {
    int count = 0;
    await pumpInApp(
      tester,
      OhmyuiToastContainer(
        controller: controller,
        child: Align(
          alignment: Alignment.bottomCenter,
          child: OhmyuiButton(label: 'Save', onPressed: () => count++),
        ),
      ),
    );
    await show(tester, 'Saved');
    await tester.tap(find.text('Save'));
    expect(count, 1);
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
      await pumpContainer(tester);
      await show(
        tester,
        'Deleted',
        action: OhmyuiToastAction(label: 'Undo', onPressed: () {}),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
