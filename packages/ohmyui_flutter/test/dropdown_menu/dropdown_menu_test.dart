// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dropdown_menu_test.dart
// @description Unit tests of OhmyuiDropdownMenu: the items, the checks and the
// choices, the submenus with the mouse, the keyboard and a phone, what screen
// readers read, the touch area on Android and iOS, and the contrast in both
// themes.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late List<String> events;
  late bool isGrid;
  late String density;
  setUp(() {
    events = <String>[];
    isGrid = false;
    density = 'Cozy';
  });

  OhmyuiMenuItem item(
    String label, {
    String shortcut = '',
    bool danger = false,
  }) => OhmyuiMenuItem(
    label: label,
    shortcut: shortcut,
    danger: danger,
    onPressed: () => events.add(label),
  );

  /// Menu that keeps the checks, as an application does.
  Widget menu() => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiDropdownMenu(
      semanticLabel: 'Notes',
      trigger: (BuildContext context, VoidCallback toggle) =>
          OhmyuiButton(label: 'Menu', variant: .outline, onPressed: toggle),
      items: <OhmyuiMenuEntry>[
        item('Edit', shortcut: 'Ctrl+E'),
        OhmyuiMenuItem(
          label: 'Share',
          children: <OhmyuiMenuEntry>[item('Email'), item('Link')],
        ),
        const OhmyuiMenuItem(label: 'Locked'),
        const OhmyuiMenuSeparator(),
        const OhmyuiMenuLabel('View'),
        OhmyuiMenuCheckbox(
          label: 'Grid',
          checked: isGrid,
          onChanged: (bool value) => setState(() => isGrid = value),
        ),
        for (final String name in <String>['Cozy', 'Compact'])
          OhmyuiMenuRadio(
            label: name,
            selected: name == density,
            onSelected: () => setState(() => density = name),
          ),
        const OhmyuiMenuSeparator(),
        const OhmyuiMenuItem(label: 'Help', href: '/help'),
        item('Delete', danger: true),
      ],
      onOpened: () => events.add('opened'),
      onClosed: () => events.add('closed'),
    ),
  );

  /// Shows a widget on a screen that is as high as the whole menu needs.
  Future<void> pump(
    WidgetTester tester,
    Widget child, {
    Brightness brightness = Brightness.light,
  }) {
    tester.view.physicalSize = const Size(800, 1400);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    return pumpInApp(tester, child, brightness: brightness);
  }

  Future<void> tap(WidgetTester tester, String text) async {
    await tester.tap(find.text(text));
    await tester.pumpAndSettle();
  }

  Future<void> press(WidgetTester tester, List<LogicalKeyboardKey> keys) async {
    for (final LogicalKeyboardKey key in keys) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
  }

  /// Shows the menu after a control that has the focus.
  Future<void> pumpForKeyboard(WidgetTester tester) => pump(
    tester,
    Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
        menu(),
      ],
    ),
  );

  testWidgets('should close, then call the item', (WidgetTester tester) async {
    await pump(tester, menu());
    await tap(tester, 'Menu');
    expect(find.text('Ctrl+E'), findsOne);
    expect(find.text('VIEW'), findsOne);
    await tap(tester, 'Edit');
    expect(find.text('Edit'), findsNothing);
    expect(events, <String>['opened', 'closed', 'Edit']);
  });

  testWidgets('should close with its trigger and with a tap outside', (
    WidgetTester tester,
  ) async {
    await pump(tester, menu());
    await tap(tester, 'Menu');
    await tap(tester, 'Locked');
    expect(find.text('Edit'), findsOne);
    await tap(tester, 'Menu');
    expect(find.text('Edit'), findsNothing);
    await tap(tester, 'Menu');
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(find.text('Edit'), findsNothing);
    expect(events, <String>['opened', 'closed', 'opened', 'closed']);
  });

  testWidgets('should stay open for the checks and the choices', (
    WidgetTester tester,
  ) async {
    await pump(tester, menu());
    await tap(tester, 'Menu');
    expect(find.byIcon(OhmyuiIcons.check), findsNothing);
    await tap(tester, 'Grid');
    await tap(tester, 'Compact');
    expect(find.byIcon(OhmyuiIcons.check), findsOne);
    expect((isGrid, density), (true, 'Compact'));
    expect(
      find.semantics.byLabel('Grid'),
      isSemantics(
        label: 'Grid',
        role: SemanticsRole.menuItemCheckbox,
        isChecked: true,
      ),
    );
    expect(
      find.semantics.byLabel('Compact'),
      isSemantics(
        label: 'Compact',
        role: SemanticsRole.menuItemRadio,
        isChecked: true,
        isInMutuallyExclusiveGroup: true,
      ),
    );
    expect(events, <String>['opened']);
  });

  testWidgets('should open a link', (WidgetTester tester) async {
    await pump(
      tester,
      OhmyuiRouter(
        navigate: (BuildContext context, String path) => events.add(path),
        child: menu(),
      ),
    );
    await tap(tester, 'Menu');
    await tap(tester, 'Help');
    expect(events, <String>['opened', 'closed', '/help']);
  });

  testWidgets('should choose with the keyboard', (WidgetTester tester) async {
    await pumpForKeyboard(tester);
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.enter,
    ]);
    expect(events, <String>['opened', 'closed', 'Link']);
    // The trigger has the focus again. The last item is before the first one.
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.enter,
    ]);
    expect(events.skip(3), <String>['opened', 'closed', 'Delete']);
  });

  testWidgets('should keep the menu open with Space, not with Enter', (
    WidgetTester tester,
  ) async {
    await pumpForKeyboard(tester);
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowDown,
    ]);
    // It goes to the next item that starts with the letter.
    await tester.sendKeyEvent(LogicalKeyboardKey.keyG, character: 'g');
    await tester.pumpAndSettle();
    await press(tester, <LogicalKeyboardKey>[LogicalKeyboardKey.space]);
    expect(isGrid, isTrue);
    expect(events, <String>['opened']);
    await press(tester, <LogicalKeyboardKey>[LogicalKeyboardKey.enter]);
    expect(isGrid, isFalse);
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should close one menu at a time with Escape', (
    WidgetTester tester,
  ) async {
    await pumpForKeyboard(tester);
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.enter,
    ]);
    expect(find.text('Email'), findsOne);
    await press(tester, <LogicalKeyboardKey>[LogicalKeyboardKey.escape]);
    expect(find.text('Email'), findsNothing);
    expect(find.text('Edit'), findsOne);
    // The item of the submenu has the focus.
    await press(tester, <LogicalKeyboardKey>[LogicalKeyboardKey.arrowRight]);
    expect(find.text('Email'), findsOne);
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.arrowLeft,
      LogicalKeyboardKey.escape,
    ]);
    expect(find.text('Edit'), findsNothing);
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should open the submenus under the mouse', (
    WidgetTester tester,
  ) async {
    await pump(tester, menu());
    await tap(tester, 'Menu');
    final TestGesture mouse = await tester.createGesture(
      kind: PointerDeviceKind.mouse,
    );
    await mouse.addPointer(location: Offset.zero);
    addTearDown(mouse.removePointer);
    Future<void> moveTo(String text) async {
      await mouse.moveTo(tester.getCenter(find.text(text)));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pumpAndSettle();
    }

    await moveTo('Share');
    expect(find.text('Email'), findsOne);
    // It is beside its item.
    expect(
      tester.getTopLeft(find.text('Email')).dx,
      greaterThan(tester.getBottomRight(find.byType(OhmyuiDropdownMenu)).dx),
    );
    await moveTo('Email');
    expect(find.text('Email'), findsOne);
    await moveTo('Edit');
    expect(find.text('Email'), findsNothing);
    expect(find.text('Edit'), findsOne);
  });

  testWidgets('should go back from a submenu on a phone', (
    WidgetTester tester,
  ) async {
    final GlobalKey<NavigatorState> navigator = GlobalKey<NavigatorState>();
    await pump(
      tester,
      Navigator(
        key: navigator,
        onGenerateRoute: (RouteSettings settings) => PageRouteBuilder<void>(
          settings: settings,
          pageBuilder: (BuildContext context, _, _) => Center(child: menu()),
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tap(tester, 'Menu');
    await tap(tester, 'Share');
    // There is no room beside its item.
    expect(
      tester.getTopLeft(find.text('Email')).dx,
      lessThan(tester.getCenter(find.byType(OhmyuiDropdownMenu)).dx),
    );
    Future<void> goBack() async {
      await navigator.currentState!.maybePop();
      await tester.pumpAndSettle();
    }

    await goBack();
    expect(find.text('Email'), findsNothing);
    expect(find.text('Edit'), findsOne);
    await tap(tester, 'Share');
    await tap(tester, 'Share');
    expect(find.text('Email'), findsNothing);
    await goBack();
    expect(find.text('Edit'), findsNothing);
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should be read as a menu', (WidgetTester tester) async {
    await pump(tester, menu());
    expect(
      tester.getSemantics(find.text('Menu')),
      isSemantics(
        label: 'Menu',
        isButton: true,
        hasExpandedState: true,
        isExpanded: false,
      ),
    );
    await tap(tester, 'Menu');
    expect(
      find.semantics.byLabel('Notes'),
      isSemantics(label: 'Notes', role: SemanticsRole.menu),
    );
    expect(
      find.semantics.byLabel('Edit Ctrl+E'),
      isSemantics(label: 'Edit Ctrl+E', role: SemanticsRole.menuItem),
    );
    expect(
      find.semantics.byLabel('Share'),
      isSemantics(label: 'Share', hasExpandedState: true, isExpanded: false),
    );
    expect(
      find.semantics.byLabel('Locked'),
      isSemantics(label: 'Locked', hasEnabledState: true, isEnabled: false),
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
      await pump(tester, menu());
      await tap(tester, 'Menu');
      await expectLater(tester, meetsGuideline(guideline));
      await tap(tester, 'Share');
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
      await pump(tester, menu(), brightness: brightness);
      await tap(tester, 'Menu');
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
