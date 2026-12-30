// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tooltip_test.dart
// @description Unit tests of OhmyuiTooltip: when it shows and goes away with
// the mouse, the keyboard and a finger, its place and what screen readers read.

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const String _text = 'Everyone with the link sees it';

void main() {
  late int presses;
  setUp(() => presses = 0);

  Widget tooltip({String text = _text, bool disabled = false}) => OhmyuiTooltip(
    text: text,
    disabled: disabled,
    child: OhmyuiButton(label: 'Copy', onPressed: () => presses++),
  );

  testWidgets('should show while the mouse is on the control or on the text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, tooltip());
    final TestGesture mouse = await tester.createGesture(
      kind: PointerDeviceKind.mouse,
    );
    await mouse.addPointer(location: Offset.zero);
    addTearDown(mouse.removePointer);
    await mouse.moveTo(tester.getCenter(find.text('Copy')));
    await tester.pump(const Duration(milliseconds: 200));
    expect(find.text(_text), findsNothing);
    await tester.pump(const Duration(milliseconds: 200));
    await tester.pumpAndSettle();
    expect(find.text(_text), findsOne);
    // Above the control, with a space of 8 pixels and its own padding.
    expect(
      tester.getRect(find.text(_text)).bottom,
      closeTo(tester.getRect(find.byType(OhmyuiButton)).top - 12, 0.01),
    );

    await mouse.moveTo(tester.getCenter(find.text(_text)));
    await tester.pump(const Duration(seconds: 1));
    expect(find.text(_text), findsOne);
    await mouse.moveTo(Offset.zero);
    await tester.pump(const Duration(milliseconds: 50));
    expect(find.text(_text), findsOne);
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text(_text), findsNothing);
  });

  testWidgets('should show with the focus of the keyboard until Escape', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          tooltip(),
        ],
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pumpAndSettle();
    expect(find.text(_text), findsOne);
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(find.text(_text), findsNothing);
  });

  testWidgets('should show with a long press, without pressing the control', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, tooltip());
    await tester.longPress(find.text('Copy'));
    await tester.pump();
    expect(find.text(_text), findsOne);
    expect(presses, 0);
    await tester.pump(const Duration(seconds: 2));
    expect(find.text(_text), findsNothing);

    await tester.longPress(find.text('Copy'));
    await tester.pump();
    await tester.tapAt(const Offset(5, 5));
    await tester.pump();
    expect(find.text(_text), findsNothing);
    await tester.tap(find.text('Copy'));
    expect(presses, 1);
  });

  testWidgets('should not show without a text or when it is turned off', (
    WidgetTester tester,
  ) async {
    for (final Widget off in <Widget>[
      tooltip(text: ''),
      tooltip(disabled: true),
    ]) {
      await pumpInApp(tester, off);
      await tester.longPress(find.text('Copy'));
      await tester.pump();
      expect(find.text(_text), findsNothing);
    }
  });

  testWidgets('should be read as the help of the control', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, tooltip());
    expect(
      tester.getSemantics(find.text('Copy')),
      isSemantics(
        label: 'Copy',
        hint: _text,
        isButton: true,
        hasTapAction: true,
      ),
    );
  });
}
