// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list_test.dart
// @description Unit tests of OhmyuiList: the links and the buttons, the choice
// with a finger and with the keyboard, what screen readers read, the rows that
// load, the empty state, the touch area on Android and iOS, and the contrast in
// both themes.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiListItem> _people = <OhmyuiListItem>[
  OhmyuiListItem(id: 'ada', title: 'Ada'),
  OhmyuiListItem(id: 'alan', title: 'Alan', disabled: true),
  OhmyuiListItem(id: 'grace', title: 'Grace'),
  OhmyuiListItem(id: 'guido', title: 'Guido'),
];

/// Application that keeps the chosen rows, and tells them to [onChanged].
class _App extends StatefulWidget {
  const _App({
    this.initial = const <Object>{},
    this.multiple = false,
    required this.onChanged,
  });

  final Set<Object> initial;
  final bool multiple;
  final ValueChanged<Set<Object>> onChanged;

  @override
  State<_App> createState() => _AppState();
}

class _AppState extends State<_App> {
  late Set<Object> _selection = widget.initial;

  @override
  Widget build(BuildContext context) => OhmyuiList(
    items: _people,
    selection: _selection,
    multiple: widget.multiple,
    onSelectionChanged: (Set<Object> selection) {
      setState(() => _selection = selection);
      widget.onChanged(selection);
    },
  );
}

void main() {
  late List<Set<Object>> changes;
  setUp(() => changes = <Set<Object>>[]);

  Future<void> tap(WidgetTester tester, String text) async {
    await tester.tap(find.text(text));
    await tester.pump();
  }

  Future<void> press(
    WidgetTester tester,
    LogicalKeyboardKey key, {
    String? character,
  }) async {
    await tester.sendKeyEvent(key, character: character);
    await tester.pumpAndSettle();
  }

  /// Shows a list between two controls, and moves the focus to it.
  Future<FocusNode> pumpAndFocus(WidgetTester tester, Widget list) async {
    final FocusNode after = FocusNode();
    addTearDown(after.dispose);
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          list,
          Focus(focusNode: after, child: const SizedBox(width: 9, height: 9)),
        ],
      ),
    );
    await press(tester, LogicalKeyboardKey.tab);
    return after;
  }

  void expectFocusOn(String label) => expect(
    find.semantics.byLabel(label),
    isSemantics(isFocused: true),
    reason: label,
  );

  testWidgets('should open the links and press the buttons', (
    WidgetTester tester,
  ) async {
    final List<String> events = <String>[];
    await pumpInApp(
      tester,
      OhmyuiRouter(
        navigate: (BuildContext context, String path) => events.add(path),
        launch: (Uri url) => events.add(url.host),
        child: OhmyuiList(
          items: <OhmyuiListItem>[
            OhmyuiListItem(
              title: 'Exams',
              href: '/exams',
              onPressed: () => events.add('pressed'),
            ),
            const OhmyuiListItem(
              title: 'Site',
              href: 'https://example.com',
              linkMode: .external,
            ),
            const OhmyuiListItem(title: 'Fees', href: '/fees', disabled: true),
            OhmyuiListItem(title: 'Exit', onPressed: () => events.add('exit')),
            const OhmyuiListItem(title: 'Text'),
          ],
        ),
      ),
    );
    for (final String title in <String>[
      'Exams',
      'Site',
      'Fees',
      'Exit',
      'Text',
    ]) {
      await tap(tester, title);
    }
    expect(events, <String>['pressed', '/exams', 'example.com', 'exit']);
    expect(find.byIcon(OhmyuiIcons.chevronRight), findsNWidgets(2));
  });

  testWidgets('should choose one row', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      _App(initial: const <Object>{'ada'}, onChanged: changes.add),
    );
    await tap(tester, 'Grace');
    await tap(tester, 'Grace');
    await tap(tester, 'Alan');
    expect(changes, <Set<Object>>[
      <Object>{'grace'},
    ]);
    expect(find.byIcon(OhmyuiIcons.check), findsOne);
  });

  testWidgets('should choose more rows', (WidgetTester tester) async {
    await pumpInApp(tester, _App(multiple: true, onChanged: changes.add));
    await tap(tester, 'Ada');
    await tap(tester, 'Grace');
    expect(find.byIcon(OhmyuiIcons.check), findsNWidgets(2));
    await tap(tester, 'Ada');
    expect(changes, <Set<Object>>[
      <Object>{'ada'},
      <Object>{'ada', 'grace'},
      <Object>{'grace'},
    ]);
  });

  testWidgets('should choose with the keyboard', (WidgetTester tester) async {
    await pumpAndFocus(
      tester,
      _App(initial: const <Object>{'grace'}, onChanged: changes.add),
    );
    expectFocusOn('Grace');
    // Past the disabled row, and not further than the first one.
    await press(tester, LogicalKeyboardKey.arrowUp);
    await press(tester, LogicalKeyboardKey.arrowUp);
    expectFocusOn('Ada');
    await press(tester, LogicalKeyboardKey.space);
    await press(tester, LogicalKeyboardKey.end);
    expectFocusOn('Guido');
    await press(tester, LogicalKeyboardKey.enter);
    await press(tester, LogicalKeyboardKey.home);
    expectFocusOn('Ada');
    await press(tester, LogicalKeyboardKey.keyG, character: 'g');
    expectFocusOn('Grace');
    expect(changes, <Set<Object>>[
      <Object>{'ada'},
      <Object>{'guido'},
    ]);
  });

  testWidgets('should choose all the enabled rows with Ctrl+A', (
    WidgetTester tester,
  ) async {
    await pumpAndFocus(tester, _App(multiple: true, onChanged: changes.add));
    for (int time = 0; time < 2; time++) {
      await tester.sendKeyDownEvent(LogicalKeyboardKey.controlLeft);
      await press(tester, LogicalKeyboardKey.keyA);
      await tester.sendKeyUpEvent(LogicalKeyboardKey.controlLeft);
    }
    expect(changes, <Set<Object>>[
      <Object>{'ada', 'grace', 'guido'},
      <Object>{},
    ]);
  });

  testWidgets('should be one stop of the Tab key', (WidgetTester tester) async {
    final FocusNode after = await pumpAndFocus(
      tester,
      _App(initial: const <Object>{'guido'}, onChanged: changes.add),
    );
    expectFocusOn('Guido');
    await press(tester, LogicalKeyboardKey.home);
    await press(tester, LogicalKeyboardKey.tab);
    expect(after.hasPrimaryFocus, isTrue);
  });

  testWidgets('should read each row as one', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      OhmyuiList(
        semanticLabel: 'Menu',
        current: 1,
        items: const <OhmyuiListItem>[
          OhmyuiListItem(
            title: 'Ada',
            description: 'Hello',
            meta: '9:30',
            badge: '2',
            avatar: OhmyuiListItemAvatar(status: .online),
          ),
          OhmyuiListItem(title: 'Exams', href: '/exams'),
        ],
      ),
    );
    expect(
      find.semantics.byLabel('Menu').evaluate().single.role,
      SemanticsRole.list,
    );
    expect(
      find.semantics.byLabel('Ada, online, Hello, 9:30, 2'),
      isSemantics(role: SemanticsRole.listItem, hasTapAction: false),
    );
    expect(
      find.semantics.byLabel('Exams'),
      isSemantics(isLink: true, isSelected: true, hasTapAction: true),
    );

    await pumpInApp(
      tester,
      _App(initial: const <Object>{'ada'}, onChanged: changes.add),
    );
    expect(find.semantics.byLabel('List'), findsOne);
    expect(
      find.semantics.byLabel('Ada'),
      isSemantics(
        isButton: true,
        isSelected: true,
        isInMutuallyExclusiveGroup: true,
      ),
    );
    expect(
      find.semantics.byLabel('Alan'),
      isSemantics(isSelected: false, isEnabled: false, hasTapAction: false),
    );
  });

  testWidgets('should show rows that load, or that there are none', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiList(items: _people, loading: true));
    expect(find.byType(OhmyuiSkeletonListItem), findsNWidgets(3));
    expect(find.text('Ada'), findsNothing);
    expect(find.semantics.byLabel('Loading'), findsOne);

    await pumpInApp(tester, const OhmyuiList(items: <OhmyuiListItem>[]));
    expect(find.text('Nothing to show'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiList(items: <OhmyuiListItem>[], empty: Text('No one')),
    );
    expect(find.text('No one'), findsOne);
    expect(find.text('Nothing to show'), findsNothing);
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
      for (final OhmyuiListAppearance appearance
          in OhmyuiListAppearance.values) {
        await pumpInApp(
          tester,
          OhmyuiList(
            items: _people,
            size: OhmyuiListSize.sm,
            appearance: appearance,
            onSelectionChanged: changes.add,
          ),
        );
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
      for (final OhmyuiListVariant variant in OhmyuiListVariant.values) {
        await pumpInApp(
          tester,
          OhmyuiList(
            items: _people.sublist(2),
            selection: const <Object>{'grace'},
            framed: true,
            variant: variant,
            onSelectionChanged: changes.add,
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
