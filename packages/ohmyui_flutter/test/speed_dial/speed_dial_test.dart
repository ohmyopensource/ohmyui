// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file speed_dial_test.dart
// @description Unit tests of OhmyuiSpeedDial: the actions with a finger, the
// keyboard and the back gesture, the directions, the labels, a small screen,
// what screen readers read, the touch area on Android and iOS, and the contrast
// in both themes.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  OhmyuiSpeedDialAction action(
    String label,
    IconData icon, {
    bool disabled = false,
  }) => OhmyuiSpeedDialAction(
    label: label,
    icon: Icon(icon),
    disabled: disabled,
    onPressed: () => events.add(label),
  );

  Widget dial({
    List<OhmyuiSpeedDialAction>? actions,
    OhmyuiSpeedDialDirection direction = OhmyuiSpeedDialDirection.up,
    OhmyuiFabSize size = OhmyuiFabSize.md,
    OhmyuiFabPlacement placement = OhmyuiFabPlacement.inline,
    bool showLabels = true,
  }) => OhmyuiSpeedDial(
    semanticLabel: 'Create',
    actions:
        actions ??
        <OhmyuiSpeedDialAction>[
          action('Note', OhmyuiIcons.pencil),
          action('Event', OhmyuiIcons.calendar, disabled: true),
          action('Photo', OhmyuiIcons.camera),
        ],
    direction: direction,
    size: size,
    placement: placement,
    showLabels: showLabels,
    onOpened: () => events.add('opened'),
    onClosed: () => events.add('closed'),
  );

  Future<void> tap(WidgetTester tester, FinderBase<Element> finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  Future<void> press(WidgetTester tester, List<LogicalKeyboardKey> keys) async {
    for (final LogicalKeyboardKey key in keys) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
  }

  /// Shows the speed dial after a control that has the focus.
  Future<void> pumpForKeyboard(WidgetTester tester) => pumpInApp(
    tester,
    Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
        dial(),
      ],
    ),
  );

  testWidgets('should close, then call the action', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, dial());
    await tap(tester, find.byIcon(OhmyuiIcons.plus));
    expect(find.byIcon(OhmyuiIcons.plus), findsNothing);
    expect(find.byIcon(OhmyuiIcons.x), findsOne);
    // The first action is the nearest one, in line with the button.
    final Offset first = tester.getCenter(find.byIcon(OhmyuiIcons.pencil));
    expect(
      first.dy,
      greaterThan(tester.getCenter(find.byIcon(OhmyuiIcons.camera)).dy),
    );
    expect(first.dx, tester.getCenter(find.byIcon(OhmyuiIcons.x)).dx);

    await tap(tester, find.text('Note'));
    expect(find.text('Note'), findsNothing);
    expect(events, <String>['opened', 'closed', 'Note']);
  });

  testWidgets('should close with its button and with a tap outside', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, dial());
    await tap(tester, find.byIcon(OhmyuiIcons.plus));
    await tap(tester, find.text('Event'));
    expect(find.text('Note'), findsOne);
    await tap(tester, find.byIcon(OhmyuiIcons.x));
    expect(find.text('Note'), findsNothing);
    await tap(tester, find.byIcon(OhmyuiIcons.plus));
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(find.text('Note'), findsNothing);
    expect(events, <String>['opened', 'closed', 'opened', 'closed']);
  });

  testWidgets('should choose with the keyboard', (WidgetTester tester) async {
    await pumpForKeyboard(tester);
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.enter,
    ]);
    expect(events, <String>['opened', 'closed', 'Photo']);
    // The button has the focus again, and Enter opens on the first action.
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.enter,
    ]);
    expect(events.skip(3), <String>['opened', 'closed', 'Note']);
  });

  testWidgets('should move back to the button and close from there', (
    WidgetTester tester,
  ) async {
    await pumpForKeyboard(tester);
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.arrowDown,
    ]);
    expect(
      Focus.of(tester.element(find.byIcon(OhmyuiIcons.x))).hasPrimaryFocus,
      isTrue,
    );
    expect(events, <String>['opened']);
    await press(tester, <LogicalKeyboardKey>[LogicalKeyboardKey.escape]);
    expect(events, <String>['opened', 'closed']);

    // It also closes when the focus goes away.
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.arrowUp,
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.tab,
    ]);
    expect(events.skip(2), <String>['opened', 'closed']);
  });

  testWidgets('should close with the back gesture of Android', (
    WidgetTester tester,
  ) async {
    final GlobalKey<NavigatorState> navigator = GlobalKey<NavigatorState>();
    await pumpInApp(
      tester,
      Navigator(
        key: navigator,
        onGenerateRoute: (RouteSettings settings) => PageRouteBuilder<void>(
          settings: settings,
          pageBuilder: (BuildContext context, _, _) => Center(child: dial()),
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tap(tester, find.byIcon(OhmyuiIcons.plus));
    await navigator.currentState!.maybePop();
    await tester.pumpAndSettle();
    expect(find.text('Note'), findsNothing);
    expect(events, <String>['opened', 'closed']);
  });

  testWidgets('should show a label under the finger in a row', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, dial(direction: OhmyuiSpeedDialDirection.end));
    await tap(tester, find.byIcon(OhmyuiIcons.plus));
    final Offset button = tester.getCenter(find.byIcon(OhmyuiIcons.x));
    final Offset icon = tester.getCenter(find.byIcon(OhmyuiIcons.pencil));
    final Offset label = tester.getCenter(find.text('Note'));
    expect(icon.dx, greaterThan(button.dx));
    expect(icon.dy, button.dy);
    expect(label.dx, icon.dx);
    expect(label.dy, lessThan(icon.dy));

    double opacity() => tester
        .widget<AnimatedOpacity>(
          find.ancestor(
            of: find.text('Note'),
            matching: find.byType(AnimatedOpacity),
          ),
        )
        .opacity;
    expect(opacity(), 0);
    final TestGesture finger = await tester.startGesture(icon);
    await tester.pump(const Duration(milliseconds: 200));
    await tester.pumpAndSettle();
    expect(opacity(), 1);
    await finger.up();
    await tester.pumpAndSettle();
    expect(events, <String>['opened', 'closed', 'Note']);
  });

  testWidgets('should have the labels toward the middle of the page', (
    WidgetTester tester,
  ) async {
    Future<double> labelSide(OhmyuiFabPlacement placement) async {
      await pumpInApp(
        tester,
        Stack(
          key: UniqueKey(),
          children: <Widget>[dial(placement: placement)],
        ),
      );
      await tap(tester, find.byIcon(OhmyuiIcons.plus));
      return tester.getCenter(find.text('Note')).dx -
          tester.getCenter(find.byIcon(OhmyuiIcons.pencil)).dx;
    }

    expect(await labelSide(OhmyuiFabPlacement.bottomEnd), isNegative);
    expect(await labelSide(OhmyuiFabPlacement.bottomStart), isPositive);
  });

  testWidgets('should scroll the actions that do not fit', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(400, 300);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await pumpInApp(
      tester,
      Stack(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          dial(
            placement: OhmyuiFabPlacement.bottomEnd,
            actions: <OhmyuiSpeedDialAction>[
              for (int index = 1; index <= 8; index++)
                action('Action $index', OhmyuiIcons.pencil),
            ],
          ),
        ],
      ),
    );
    await press(tester, <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.arrowUp,
    ]);
    expect(tester.getTopLeft(find.text('Action 8')).dy, isNegative);
    await press(tester, <LogicalKeyboardKey>[LogicalKeyboardKey.end]);
    expect(tester.getTopLeft(find.text('Action 8')).dy, isPositive);
    expect(tester.takeException(), isNull);
  });

  testWidgets('should be read as a button with a menu', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, dial());
    expect(
      tester.getSemantics(find.byIcon(OhmyuiIcons.plus)),
      isSemantics(
        label: 'Create',
        isButton: true,
        hasExpandedState: true,
        isExpanded: false,
      ),
    );
    await tap(tester, find.byIcon(OhmyuiIcons.plus));
    expect(
      find.semantics.byLabel('Note'),
      isSemantics(
        label: 'Note',
        role: SemanticsRole.menuItem,
        hasTapAction: true,
      ),
    );
    expect(
      find.semantics.byLabel('Event'),
      isSemantics(label: 'Event', hasEnabledState: true, isEnabled: false),
    );
  });

  testWidgets('should have a name in the language of the application', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiSpeedDial(actions: <OhmyuiSpeedDialAction>[]),
      locale: const Locale('it'),
    );
    expect(find.semantics.byLabel('Azioni'), findsOne);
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
      for (final bool showLabels in <bool>[true, false]) {
        await pumpInApp(
          tester,
          KeyedSubtree(
            key: ValueKey<bool>(showLabels),
            child: dial(size: OhmyuiFabSize.sm, showLabels: showLabels),
          ),
        );
        await tap(tester, find.byIcon(OhmyuiIcons.plus));
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(tester, dial(), brightness: brightness);
      await tap(tester, find.byIcon(OhmyuiIcons.plus));
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
