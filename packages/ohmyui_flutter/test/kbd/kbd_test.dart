// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file kbd_test.dart
// @description Unit tests of OhmyuiKbd: the keys and their separator, the size,
// what screen readers read and the contrast in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  testWidgets('should put the separator between the keys', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiKbd(<String>['Esc']));
    expect(find.text('Esc'), findsOne);
    expect(find.text('+'), findsNothing);
    await pumpInApp(tester, const OhmyuiKbd(<String>['Ctrl', 'Shift', 'K']));
    expect(find.text('+'), findsExactly(2));
    expect(find.semantics.byLabel('Ctrl + Shift + K'), findsOne);
  });

  testWidgets('should read another text for the keys with a symbol', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiKbd(<String>['⌘', 'K'], semanticLabel: 'Command K'),
    );
    expect(find.semantics.byLabel('Command K'), findsOne);
    expect(find.semantics.byLabel(RegExp('⌘')), findsNothing);
  });

  testWidgets('should have keys as high as the size', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiKbd(<String>['K'], size: .lg));
    expect(tester.getSize(find.byType(OhmyuiKbd)).height, 28);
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
            for (final OhmyuiKbdVariant variant in OhmyuiKbdVariant.values)
              OhmyuiKbd(<String>[variant.name], variant: variant),
          ],
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
