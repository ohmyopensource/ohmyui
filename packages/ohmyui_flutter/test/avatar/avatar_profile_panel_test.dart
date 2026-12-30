// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_profile_panel_test.dart
// @description Unit tests of OhmyuiAvatarProfilePanel: how it opens and closes,
// the choices, the keyboard, the place next to the avatar, the touch area on
// Android and iOS and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiProfileAccount> _accounts = <OhmyuiProfileAccount>[
  OhmyuiProfileAccount(
    id: 'grace',
    name: 'Grace Hopper',
    email: 'grace@example.com',
  ),
  OhmyuiProfileAccount(
    id: 'ada',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    description: 'Mathematician',
    caption: 'Analytical Engine',
    badge: 'Pro',
    current: true,
  ),
];

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  Widget panel({MenuController? controller, VoidCallback? onSettingsPressed}) =>
      OhmyuiAvatarProfilePanel(
        accounts: _accounts,
        actions: <OhmyuiProfileAction>[
          OhmyuiProfileAction(
            label: 'Billing',
            icon: const Icon(OhmyuiIcons.creditCard),
            onPressed: () => events.add('billing'),
          ),
        ],
        controller: controller,
        onOpened: () => events.add('opened'),
        onClosed: () => events.add('closed'),
        onAccountSelected: (OhmyuiProfileAccount account) =>
            events.add(account.id),
        onSettingsPressed: onSettingsPressed,
        onLogoutPressed: () => events.add('logout'),
      );

  /// Shows [child] in a corner of the container, and opens it.
  Future<void> pumpAndOpen(
    WidgetTester tester,
    Widget child, {
    Alignment corner = Alignment.topLeft,
    Brightness brightness = Brightness.light,
  }) async {
    await pumpInApp(
      tester,
      Align(alignment: corner, child: child),
      brightness: brightness,
    );
    await tester.tap(find.byType(OhmyuiAvatar));
    await tester.pumpAndSettle();
  }

  /// Rectangle of the panel, with its border.
  Rect panelRect(WidgetTester tester) =>
      tester.getRect(find.byType(SingleChildScrollView)).inflate(1);

  testWidgets('should open with a tap and close with one outside', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Align(alignment: Alignment.topLeft, child: panel()),
    );
    const String trigger = 'Ada Lovelace, account menu';
    expect(
      find.semantics.byLabel(trigger),
      isSemantics(label: trigger, isButton: true, isExpanded: false),
    );
    expect(find.text('Sign out'), findsNothing);
    await tester.tap(find.byType(OhmyuiAvatar));
    await tester.pumpAndSettle();
    expect(find.text('Sign out'), findsOne);
    expect(find.semantics.byLabel('Account menu'), findsOne);
    expect(
      find.semantics.byLabel('Switch to Grace Hopper, grace@example.com'),
      isSemantics(
        label: 'Switch to Grace Hopper, grace@example.com',
        isButton: true,
        hasTapAction: true,
      ),
    );
    await tester.tapAt(const Offset(790, 590));
    await tester.pumpAndSettle();
    expect(find.text('Sign out'), findsNothing);
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should close with a choice', (WidgetTester tester) async {
    for (final (String text, String event) in <(String, String)>[
      ('Grace Hopper', 'grace'),
      ('Billing', 'billing'),
      ('Sign out', 'logout'),
    ]) {
      events.clear();
      await pumpAndOpen(tester, panel());
      await tester.tap(find.text(text));
      await tester.pumpAndSettle();
      expect(events, <String>['opened', 'closed', event]);
      expect(find.text(text), findsNothing);
    }
  });

  testWidgets('should show only the actions with a callback', (
    WidgetTester tester,
  ) async {
    await pumpAndOpen(tester, panel());
    expect(find.text('Profile settings'), findsNothing);
    expect(find.text('Add account'), findsNothing);
    await tester.tapAt(const Offset(790, 590));
    await tester.pumpAndSettle();
    await pumpAndOpen(tester, panel(onSettingsPressed: () {}));
    expect(find.text('Profile settings'), findsOne);
  });

  testWidgets('should open and close from the application', (
    WidgetTester tester,
  ) async {
    final MenuController controller = MenuController();
    await pumpInApp(
      tester,
      Align(
        alignment: Alignment.topLeft,
        child: panel(controller: controller),
      ),
    );
    controller.open();
    await tester.pumpAndSettle();
    expect(find.text('Sign out'), findsOne);
    controller.close();
    await tester.pumpAndSettle();
    expect(find.text('Sign out'), findsNothing);
  });

  testWidgets('should move between the rows with the arrows', (
    WidgetTester tester,
  ) async {
    Future<void> press(LogicalKeyboardKey key) async {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }

    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          panel(),
        ],
      ),
    );
    await press(LogicalKeyboardKey.tab);
    // The current account is not a button here: the first row is the other one.
    await press(LogicalKeyboardKey.arrowDown);
    await press(LogicalKeyboardKey.arrowDown);
    await press(LogicalKeyboardKey.enter);
    expect(events, <String>['opened', 'closed', 'billing']);
    // The focus is back on the avatar.
    await press(LogicalKeyboardKey.arrowUp);
    await press(LogicalKeyboardKey.enter);
    expect(events.last, 'logout');
    await press(LogicalKeyboardKey.enter);
    await press(LogicalKeyboardKey.escape);
    expect(events.last, 'closed');
    expect(find.text('Sign out'), findsNothing);
  });

  testWidgets('should open where there is room, the account by the avatar', (
    WidgetTester tester,
  ) async {
    await pumpAndOpen(tester, panel());
    Rect avatar = tester.getRect(find.byType(OhmyuiAvatar).first);
    expect(
      panelRect(tester).topLeft,
      offsetMoreOrLessEquals(avatar.bottomLeft + const Offset(0, 8)),
    );
    expect(
      tester.getCenter(find.text('Ada Lovelace')).dy,
      lessThan(tester.getCenter(find.text('Sign out')).dy),
    );
    await tester.tapAt(const Offset(790, 590));
    await tester.pumpAndSettle();

    await pumpAndOpen(tester, panel(), corner: Alignment.bottomRight);
    avatar = tester.getRect(find.byType(OhmyuiAvatar).first);
    expect(
      panelRect(tester).bottomRight,
      offsetMoreOrLessEquals(avatar.topRight - const Offset(0, 8)),
    );
    expect(
      tester.getCenter(find.text('Ada Lovelace')).dy,
      greaterThan(tester.getCenter(find.text('Sign out')).dy),
    );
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
      await pumpAndOpen(tester, panel());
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
      await pumpAndOpen(tester, panel(), brightness: brightness);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
