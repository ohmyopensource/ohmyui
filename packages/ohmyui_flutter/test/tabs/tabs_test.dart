// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tabs_test.dart
// @description Unit tests of OhmyuiTabs: the choice of a tab, what screen readers
// read, the keyboard, the width and the scroll, the touch area on Android and iOS,
// and the contrast in both themes.

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiTab> _tabs = <OhmyuiTab>[
  OhmyuiTab(id: 'home', label: 'Home'),
  OhmyuiTab(id: 'exams', label: 'Exams', badge: '3'),
  OhmyuiTab(id: 'fees', label: 'Fees', disabled: true),
  OhmyuiTab(id: 'news', label: 'News'),
];

/// Tabs that keep the active one, as an application does.
class _App extends StatefulWidget {
  const _App({
    this.tabs = _tabs,
    this.initial = 'home',
    this.style = OhmyuiTabStyle.line,
    this.fullWidth = false,
    this.vertical = false,
  });

  final List<OhmyuiTab> tabs;
  final String initial;
  final OhmyuiTabStyle style;
  final bool fullWidth;
  final bool vertical;

  @override
  State<_App> createState() => _AppState();
}

class _AppState extends State<_App> {
  late String active = widget.initial;

  @override
  Widget build(BuildContext context) {
    return OhmyuiTabs(
      tabs: widget.tabs,
      activeTab: active,
      tabStyle: widget.style,
      fullWidth: widget.fullWidth,
      vertical: widget.vertical,
      onChanged: (String id) => setState(() => active = id),
    );
  }
}

void main() {
  /// Shows [tabs] after something with the focus, and presses the Tab key.
  Future<void> pumpAndFocus(WidgetTester tester, Widget tabs) async {
    await pumpInApp(
      tester,
      Column(
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          tabs,
        ],
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
  }

  String activeOf(WidgetTester tester) =>
      tester.state<_AppState>(find.byType(_App)).active;

  double widthOf(WidgetTester tester, String id) =>
      tester.getSize(find.byKey(ValueKey<String>(id))).width;

  testWidgets('should pass the id of another tab to onChanged', (
    WidgetTester tester,
  ) async {
    final List<String> changes = <String>[];
    await pumpInApp(
      tester,
      OhmyuiTabs(tabs: _tabs, activeTab: 'home', onChanged: changes.add),
    );
    await tester.tap(find.text('Home'));
    await tester.ensureVisible(find.text('Fees'));
    await tester.tap(find.text('Fees'));
    await tester.ensureVisible(find.text('News'));
    await tester.tap(find.text('News'));
    expect(changes, <String>['news']);
  });

  testWidgets('should be a list of tabs for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const _App());
    expect(
      find.semantics.byLabel('Tabs').evaluate().single.role,
      SemanticsRole.tabBar,
    );
    expect(
      find.semantics.byLabel('Home'),
      isSemantics(
        label: 'Home',
        role: SemanticsRole.tab,
        isSelected: true,
        isButton: false,
        hasTapAction: true,
      ),
    );
    expect(
      find.semantics.byLabel('Exams 3'),
      isSemantics(label: 'Exams 3', isSelected: false, hasTapAction: true),
    );
    expect(
      find.semantics.byLabel('Fees'),
      isSemantics(label: 'Fees', isEnabled: false, hasTapAction: false),
    );
  });

  testWidgets('should choose with the arrow keys, past the disabled tabs', (
    WidgetTester tester,
  ) async {
    await pumpAndFocus(tester, const _App());
    final List<String> visited = <String>[];
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowRight,
      LogicalKeyboardKey.arrowLeft,
      LogicalKeyboardKey.home,
      LogicalKeyboardKey.end,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
      visited.add(activeOf(tester));
    }
    expect(visited, <String>['exams', 'news', 'home', 'news', 'home', 'news']);
  });

  testWidgets('should follow the direction of the text and of the list', (
    WidgetTester tester,
  ) async {
    await pumpAndFocus(
      tester,
      const Directionality(textDirection: TextDirection.rtl, child: _App()),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
    await tester.pumpAndSettle();
    expect(activeOf(tester), 'exams');

    await pumpAndFocus(tester, const _App(vertical: true));
    await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
    await tester.pumpAndSettle();
    expect(activeOf(tester), 'exams');
  });

  testWidgets('should be one stop of the Tab key', (WidgetTester tester) async {
    final FocusNode after = FocusNode();
    addTearDown(after.dispose);
    await pumpAndFocus(
      tester,
      Column(
        children: <Widget>[
          const _App(initial: 'exams'),
          Focus(focusNode: after, child: const SizedBox(width: 9, height: 9)),
        ],
      ),
    );
    expect(find.semantics.byLabel('Exams 3'), isSemantics(isFocused: true));
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    expect(after.hasFocus, isTrue);
  });

  testWidgets('should scroll to the active tab', (WidgetTester tester) async {
    final List<OhmyuiTab> months = <OhmyuiTab>[
      for (int month = 1; month <= 12; month++)
        OhmyuiTab(id: '$month', label: 'Month $month'),
    ];
    await pumpAndFocus(tester, _App(tabs: months, initial: '12'));
    final Rect list = tester.getRect(find.byType(OhmyuiTabs));
    expect(
      tester.getRect(find.text('Month 12')).right,
      lessThanOrEqualTo(list.right),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.home);
    await tester.pumpAndSettle();
    expect(
      tester.getRect(find.text('Month 1')).left,
      greaterThanOrEqualTo(list.left),
    );
  });

  testWidgets('should share the width only when asked', (
    WidgetTester tester,
  ) async {
    final List<OhmyuiTab> two = _tabs.sublist(0, 2);
    for (final OhmyuiTabStyle style in OhmyuiTabStyle.values) {
      await pumpInApp(tester, _App(tabs: two, style: style));
      expect(widthOf(tester, 'home'), lessThan(widthOf(tester, 'exams')));
      expect(tester.getSize(find.byType(OhmyuiTabs)).width, containerWidth);
      await pumpInApp(tester, _App(tabs: two, style: style, fullWidth: true));
      expect(widthOf(tester, 'home'), widthOf(tester, 'exams'));
    }
  });

  testWidgets('should be as wide as its content next to the view', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Row(
        children: <Widget>[
          _App(vertical: true),
          Expanded(child: SizedBox()),
        ],
      ),
    );
    expect(
      tester.getSize(find.byType(OhmyuiTabs)).width,
      inInclusiveRange(48, 200),
    );
    expect(widthOf(tester, 'home'), widthOf(tester, 'exams'));
  });

  testWidgets('should have the height of its style with a mouse', (
    WidgetTester tester,
  ) async {
    for (final (OhmyuiTabStyle style, double height)
        in <(OhmyuiTabStyle, double)>[
          (OhmyuiTabStyle.line, 33),
          (OhmyuiTabStyle.pill, 44),
          (OhmyuiTabStyle.card, 34.5),
          (OhmyuiTabStyle.underline, 33),
        ]) {
      await pumpInApp(tester, _App(style: style));
      expect(tester.getSize(find.byType(OhmyuiTabs)).height, height);
    }
  }, variant: TargetPlatformVariant.desktop());

  for (final MapEntry<TargetPlatform, AccessibilityGuideline>(
        key: TargetPlatform platform,
        value: AccessibilityGuideline guideline,
      )
      in touchGuidelines.entries) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final bool vertical in <bool>[false, true]) {
        await pumpInApp(
          tester,
          Column(
            children: <Widget>[
              for (final OhmyuiTabStyle style in OhmyuiTabStyle.values)
                _App(
                  tabs: const <OhmyuiTab>[
                    OhmyuiTab(id: 'a', label: 'A'),
                    OhmyuiTab(id: 'b', label: 'B'),
                  ],
                  initial: 'a',
                  style: style,
                  vertical: vertical,
                ),
            ],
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
      // The active pill has a gradient, whose contrast depends on the colors.
      for (final OhmyuiTabStyle style in <OhmyuiTabStyle>[
        OhmyuiTabStyle.line,
        OhmyuiTabStyle.card,
        OhmyuiTabStyle.underline,
      ]) {
        await pumpInApp(
          tester,
          Column(
            children: <Widget>[
              for (final OhmyuiTabVariant variant in OhmyuiTabVariant.values)
                OhmyuiTabs(
                  tabs: _tabs.sublist(0, 2),
                  activeTab: 'exams',
                  tabStyle: style,
                  variant: variant,
                  onChanged: (String id) {},
                ),
            ],
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
