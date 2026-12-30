// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file context_menu_test.dart
// @description Unit tests of OhmyuiContextMenu: the right click, the long press,
// the keyboard, an area inside another one, the back gesture and what screen
// readers read.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  /// Area 320 pixels wide and 200 high, at the center of the screen.
  Widget area({
    String name = 'Rename',
    bool disabled = false,
    Widget child = const SizedBox(height: 200, child: Text('Area')),
  }) => OhmyuiContextMenu(
    semanticLabel: 'Actions',
    disabled: disabled,
    items: <OhmyuiMenuEntry>[
      OhmyuiMenuItem(label: name, onPressed: () => events.add(name)),
      const OhmyuiMenuItem(
        label: 'Share',
        children: <OhmyuiMenuEntry>[OhmyuiMenuItem(label: 'Email', href: '/')],
      ),
    ],
    onOpened: () => events.add('opened'),
    onClosed: () => events.add('closed'),
    child: child,
  );

  Future<void> rightClick(WidgetTester tester, Offset position) async {
    await tester.tapAt(
      position,
      buttons: kSecondaryButton,
      kind: PointerDeviceKind.mouse,
    );
    await tester.pumpAndSettle();
  }

  testWidgets('should open at the mouse with a right click', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, area());
    await tester.tapAt(const Offset(300, 260));
    await tester.pumpAndSettle();
    expect(events, isEmpty);

    await rightClick(tester, const Offset(300, 260));
    Offset item = tester.getTopLeft(find.text('Rename'));
    expect(item.dx, inExclusiveRange(300, 340));
    expect(item.dy, inExclusiveRange(260, 300));
    // It moves to another point.
    await rightClick(tester, const Offset(500, 240));
    item = tester.getTopLeft(find.text('Rename'));
    expect(item.dx, inExclusiveRange(500, 540));
    expect(item.dy, inExclusiveRange(240, 280));

    await tester.tap(find.text('Rename'));
    await tester.pumpAndSettle();
    expect(find.text('Rename'), findsNothing);
    expect(events, <String>['opened', 'closed', 'opened', 'closed', 'Rename']);
  });

  testWidgets('should close with a press on the area', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, area());
    await rightClick(tester, const Offset(500, 260));
    await tester.tapAt(const Offset(260, 390));
    await tester.pumpAndSettle();
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should open at the finger with a long press', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, area());
    await tester.longPressAt(
      const Offset(300, 260),
      kind: PointerDeviceKind.mouse,
    );
    await tester.pumpAndSettle();
    expect(events, isEmpty);
    await tester.longPressAt(const Offset(300, 260));
    await tester.pumpAndSettle();
    expect(events, <String>['opened']);
    expect(
      tester.getTopLeft(find.text('Rename')).dx,
      inExclusiveRange(300, 340),
    );
  });

  testWidgets('should open below the focused control with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      area(
        child: OhmyuiButton(
          label: 'Row',
          autofocus: true,
          onPressed: () => events.add('Row'),
        ),
      ),
    );
    await tester.pump();
    await tester.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.f10);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
    await tester.pumpAndSettle();
    expect(
      tester.getTopLeft(find.text('Rename')).dy,
      greaterThan(tester.getBottomLeft(find.byType(OhmyuiButton)).dy),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(events, <String>['opened', 'closed', 'Rename']);

    // The control has the focus again.
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.sendKeyEvent(LogicalKeyboardKey.contextMenu);
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(events.skip(3), <String>['Row', 'opened', 'closed']);
  });

  testWidgets('should not open when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, area(disabled: true));
    await rightClick(tester, const Offset(300, 260));
    await tester.longPressAt(const Offset(300, 260));
    await tester.pumpAndSettle();
    expect(events, isEmpty);
  });

  testWidgets('should open the menu of the area inside another one', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      area(
        child: SizedBox(
          height: 200,
          child: Align(
            alignment: Alignment.topLeft,
            child: area(
              name: 'Copy',
              child: const SizedBox(width: 100, height: 100),
            ),
          ),
        ),
      ),
    );
    await rightClick(tester, const Offset(260, 220));
    expect(find.text('Copy'), findsOne);
    expect(find.text('Rename'), findsNothing);
    await tester.longPressAt(const Offset(500, 390));
    await tester.pumpAndSettle();
    expect(find.text('Copy'), findsNothing);
    expect(find.text('Rename'), findsOne);
    expect(events, <String>['opened', 'closed', 'opened']);
  });

  testWidgets('should close one menu at a time with the back gesture', (
    WidgetTester tester,
  ) async {
    final GlobalKey<NavigatorState> navigator = GlobalKey<NavigatorState>();
    await pumpInApp(
      tester,
      Navigator(
        key: navigator,
        onGenerateRoute: (RouteSettings settings) => PageRouteBuilder<void>(
          settings: settings,
          pageBuilder: (BuildContext context, _, _) => Center(child: area()),
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tester.longPress(find.text('Area'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Share'));
    await tester.pumpAndSettle();
    expect(find.text('Email'), findsOne);
    await navigator.currentState!.maybePop();
    await tester.pumpAndSettle();
    expect(find.text('Email'), findsNothing);
    expect(find.text('Rename'), findsOne);
    await navigator.currentState!.maybePop();
    await tester.pumpAndSettle();
    expect(find.text('Rename'), findsNothing);
    expect(find.text('Area'), findsOne);
  });

  testWidgets('should open from a screen reader', (WidgetTester tester) async {
    final SemanticsHandle handle = tester.ensureSemantics();
    await pumpInApp(tester, area());
    expect(
      find.semantics.byLabel('Area'),
      isSemantics(label: 'Area', hasLongPressAction: true),
    );
    await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
    tester.semantics.longPress(find.semantics.byLabel('Area'));
    await tester.pumpAndSettle();
    expect(
      find.semantics.byLabel('Actions'),
      isSemantics(label: 'Actions', role: SemanticsRole.menu),
    );
    // It is below the area.
    expect(tester.getTopLeft(find.text('Rename')).dy, greaterThan(400));
    handle.dispose();
  });
}
