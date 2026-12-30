// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text_editor_test.dart
// @description Unit tests of what the text fields share: the selection with a
// finger and its menu on Android and iOS, the handles, the magnifier, and the
// menu of the mouse.

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  const TargetPlatformVariant phones = TargetPlatformVariant(<TargetPlatform>{
    TargetPlatform.android,
    TargetPlatform.iOS,
  });
  const Duration animation = Duration(milliseconds: 500);

  late TextEditingController controller;
  setUp(() => controller = TextEditingController(text: 'Ada Lovelace'));
  tearDown(() => controller.dispose());

  /// Shows a field with the text, and gives a point on its first word.
  Future<Offset> pumpField(WidgetTester tester) async {
    await pumpInApp(tester, OhmyuiInput(controller: controller));
    return tester.getTopLeft(find.byType(EditableText)) + const Offset(10, 10);
  }

  testWidgets('should select a word with a long press, and copy it', (
    WidgetTester tester,
  ) async {
    String? copied;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (MethodCall call) async {
        if (call.method == 'Clipboard.setData') {
          copied = (call.arguments as Map<Object?, Object?>)['text'] as String?;
        }
        return null;
      },
    );
    addTearDown(
      () => tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
        SystemChannels.platform,
        null,
      ),
    );

    await tester.longPressAt(await pumpField(tester));
    await tester.pump();
    await tester.pump(animation);
    expect(controller.selection.textInside(controller.text), 'Ada');
    expect(
      tester
          .state<EditableTextState>(find.byType(EditableText))
          .selectionOverlay!
          .handlesAreVisible,
      isTrue,
    );
    expect(find.text('Copy'), findsOne);

    await tester.tap(find.text('Copy'));
    await tester.pump();
    await tester.pump(animation);
    expect(copied, 'Ada');
    expect(find.text('Copy'), findsNothing);
  }, variant: phones);

  testWidgets('should show the magnifier while the finger is down', (
    WidgetTester tester,
  ) async {
    final TestGesture finger = await tester.startGesture(
      await pumpField(tester),
    );
    await tester.pump(kLongPressTimeout + kPressTimeout);
    await tester.pump();
    expect(find.byType(RawMagnifier), findsOne);
    await finger.up();
    await tester.pump();
    await tester.pump(animation);
    expect(find.byType(RawMagnifier), findsNothing);
  }, variant: phones);

  testWidgets('should keep its handles when it is built again', (
    WidgetTester tester,
  ) async {
    await pumpField(tester);
    await tester.enterText(find.byType(EditableText), 'Grace Hopper');
    final EditableTextState text = tester.state(find.byType(EditableText));
    final TextSelectionOverlay handles = text.selectionOverlay!;
    await pumpField(tester);
    expect(text.selectionOverlay, same(handles));
  }, variant: phones);

  testWidgets('should open the menu with the right button of the mouse', (
    WidgetTester tester,
  ) async {
    await tester.tapAt(
      await pumpField(tester),
      buttons: kSecondaryMouseButton,
      kind: PointerDeviceKind.mouse,
    );
    await tester.pump();
    await tester.pump(animation);
    expect(find.text('Select all'), findsOne);

    await tester.tap(find.text('Select all'), kind: PointerDeviceKind.mouse);
    await tester.pump();
    expect(controller.selection.textInside(controller.text), 'Ada Lovelace');
  }, variant: TargetPlatformVariant.only(TargetPlatform.windows));
}
