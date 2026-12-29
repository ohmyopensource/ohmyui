// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_list_test.dart
// @description Unit tests of OhmyuiVirtualList: the rows drawn, the ones in
// view that stay in their place, the end of a chat, the scroll to a row, the
// calls near the start and the end, the keyboard, the row with the focus, what
// screen readers read, the empty state and the contrast in both themes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

/// Items with the numbers from [from] on.
List<int> _items(int count, {int from = 0}) => <int>[
  for (int item = from; item < from + count; item++) item,
];

double _fifty(int item) => 50;

/// Rows of five different heights, with an average of 80 pixels.
double _mixed(int item) => 40 + 20.0 * (item % 5);

void main() {
  Widget list({
    List<int>? items,
    double Function(int item) heightOf = _fifty,
    double height = 200,
    bool stickToEnd = false,
    bool loading = false,
    Widget? empty,
    OhmyuiVirtualListController? controller,
    Widget Function(int item, Widget row)? wrap,
    ValueChanged<OhmyuiVirtualListRange>? onRangeChanged,
    VoidCallback? onStartReached,
    VoidCallback? onEndReached,
  }) => OhmyuiVirtualList<int>(
    items: items ?? _items(1000),
    itemKey: (int item) => item,
    itemBuilder: (BuildContext context, int item, int index) {
      final Widget row = SizedBox(
        height: heightOf(item),
        child: Text('Row $item'),
      );
      return wrap?.call(item, row) ?? row;
    },
    height: height,
    stickToEnd: stickToEnd,
    loading: loading,
    empty: empty,
    semanticLabel: 'Students',
    controller: controller,
    onRangeChanged: onRangeChanged,
    onStartReached: onStartReached,
    onEndReached: onEndReached,
  );

  final Finder listFinder = find.byType(OhmyuiVirtualList<int>);

  ScrollPosition positionIn(WidgetTester tester) =>
      tester.state<ScrollableState>(find.byType(Scrollable)).position;

  Future<void> jump(WidgetTester tester, double top) async {
    positionIn(tester).jumpTo(top);
    await tester.pump();
  }

  /// Distance of the top of a row from the one of the list.
  double topOf(WidgetTester tester, int item) =>
      tester.getTopLeft(find.text('Row $item')).dy -
      tester.getTopLeft(listFinder).dy;

  /// Distance of the bottom of a row from the one of the list.
  double bottomOf(WidgetTester tester, int item) =>
      tester.getBottomLeft(listFinder).dy -
      tester.getBottomLeft(find.text('Row $item')).dy;

  Matcher isNear(double value) => moreOrLessEquals(value, epsilon: 0.1);

  group('rows', () {
    testWidgets('should be drawn in view and around it', (
      WidgetTester tester,
    ) async {
      await pumpInApp(tester, list());
      expect(find.text('Row 3'), findsOne);
      expect(find.text('Row 4'), findsNothing);
      expect(find.byType(Text, skipOffstage: false), findsNWidgets(9));
      await jump(tester, 1000);
      expect(find.text('Row 19'), findsNothing);
      expect(topOf(tester, 20), isNear(0));
      expect(topOf(tester, 23), isNear(150));
      expect(find.text('Row 24'), findsNothing);
      expect(tester.getSize(find.text('Row 20')).width, containerWidth);
    });

    testWidgets('should not move when the ones above are measured', (
      WidgetTester tester,
    ) async {
      double heightOf(int item) => item > 10 && item < 20 ? 80 : 50;
      await pumpInApp(tester, list(heightOf: heightOf));
      await jump(tester, 1000);
      expect(topOf(tester, 20), isNear(0));
      // The rows from 15 to 19 are the ones drawn above the view.
      expect(positionIn(tester).pixels, isNear(1000 + 5 * 30));
    });

    testWidgets('should not move when others come or go above them', (
      WidgetTester tester,
    ) async {
      await pumpInApp(tester, list());
      await jump(tester, 1010);
      expect(topOf(tester, 20), isNear(-10));
      await pumpInApp(tester, list(items: _items(1010, from: -10)));
      expect(topOf(tester, 20), isNear(-10));
      expect(positionIn(tester).pixels, isNear(1510));
      await pumpInApp(tester, list(items: _items(985, from: 15)));
      expect(topOf(tester, 20), isNear(-10));
      expect(positionIn(tester).pixels, isNear(260));
    });

    testWidgets('should stay in the list when most of them go', (
      WidgetTester tester,
    ) async {
      await pumpInApp(tester, list());
      await jump(tester, 1000);
      await pumpInApp(tester, list(items: _items(10)));
      expect(positionIn(tester).pixels, isNear(300));
      expect(bottomOf(tester, 9), isNear(0));
    });

    testWidgets('should stay drawn with the focus inside', (
      WidgetTester tester,
    ) async {
      final FocusNode node = FocusNode();
      addTearDown(node.dispose);
      await pumpInApp(
        tester,
        list(
          wrap: (int item, Widget row) =>
              item == 2 ? Focus(focusNode: node, child: row) : row,
        ),
      );
      node.requestFocus();
      await tester.pump();
      await jump(tester, 10000);
      expect(node.hasFocus, isTrue);
      expect(find.text('Row 2', skipOffstage: false), findsOne);
      node.unfocus();
      await tester.pumpAndSettle();
      expect(find.text('Row 2', skipOffstage: false), findsNothing);
    });
  });

  group('stickToEnd', () {
    testWidgets('should start at the end and stay there', (
      WidgetTester tester,
    ) async {
      Widget chat(int count, {double height = 200}) =>
          list(items: _items(count), height: height, stickToEnd: true);
      await pumpInApp(tester, chat(100));
      expect(positionIn(tester).pixels, isNear(4800));
      expect(bottomOf(tester, 99), isNear(0));
      await pumpInApp(tester, chat(102));
      expect(bottomOf(tester, 101), isNear(0));
      // Also when the list becomes lower, as with the keyboard of a phone.
      await pumpInApp(tester, chat(102, height: 120));
      expect(bottomOf(tester, 101), isNear(0));
      await jump(tester, 1000);
      await pumpInApp(tester, chat(104, height: 120));
      expect(positionIn(tester).pixels, isNear(1000));
    });

    testWidgets('should start at the end of rows of any height', (
      WidgetTester tester,
    ) async {
      await pumpInApp(
        tester,
        list(items: _items(100), heightOf: _mixed, stickToEnd: true),
      );
      expect(bottomOf(tester, 99), isNear(0));
    });
  });

  group('controller', () {
    late OhmyuiVirtualListController controller;
    setUp(() => controller = OhmyuiVirtualListController());

    testWidgets('should scroll to a row of any height', (
      WidgetTester tester,
    ) async {
      await pumpInApp(tester, list(heightOf: _mixed, controller: controller));
      controller.scrollToIndex(500, align: .start);
      await tester.pump();
      expect(topOf(tester, 500), isNear(0));
      controller.scrollToIndex(700, align: .end);
      await tester.pump();
      expect(bottomOf(tester, 700), isNear(0));
      controller.scrollToIndex(200, align: .center);
      await tester.pump();
      expect(topOf(tester, 200), isNear(bottomOf(tester, 200)));
    });

    testWidgets('should scroll as little as possible', (
      WidgetTester tester,
    ) async {
      await pumpInApp(tester, list(controller: controller));
      controller.scrollToIndex(2);
      await tester.pump();
      expect(positionIn(tester).pixels, 0);
      controller.scrollToIndex(300);
      await tester.pump();
      expect(bottomOf(tester, 300), isNear(0));
      controller.scrollToIndex(-1);
      await tester.pump();
      expect(topOf(tester, 0), isNear(0));
      controller.scrollToIndex(5000);
      await tester.pump();
      expect(bottomOf(tester, 999), isNear(0));
    });

    testWidgets('should count the rows added in the same frame', (
      WidgetTester tester,
    ) async {
      await pumpInApp(tester, list(controller: controller));
      controller.scrollToEnd();
      await pumpInApp(
        tester,
        list(items: _items(1020), controller: controller),
      );
      expect(bottomOf(tester, 1019), isNear(0));
    });

    testWidgets('should animate the scroll', (WidgetTester tester) async {
      await pumpInApp(tester, list(heightOf: _mixed, controller: controller));
      controller.scrollToIndex(300, align: .start, animated: true);
      // It starts after a frame.
      await tester.pump();
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));
      expect(find.text('Row 300'), findsNothing);
      expect(positionIn(tester).pixels, greaterThan(0));
      await tester.pumpAndSettle();
      expect(topOf(tester, 300), isNear(0));

      await pumpInApp(
        tester,
        list(heightOf: _mixed, controller: controller),
        reducesMotion: true,
      );
      controller.scrollToEnd(animated: true);
      await tester.pump();
      expect(bottomOf(tester, 999), isNear(0));
    });
  });

  testWidgets('should tell the rows in view, and load more of them', (
    WidgetTester tester,
  ) async {
    final List<OhmyuiVirtualListRange> ranges = <OhmyuiVirtualListRange>[];
    int starts = 0;
    int ends = 0;
    Widget loader({int count = 1000, bool loading = false}) => list(
      items: _items(count),
      loading: loading,
      onRangeChanged: ranges.add,
      onStartReached: () => starts++,
      onEndReached: () => ends++,
    );
    await pumpInApp(tester, loader());
    expect(ranges, <OhmyuiVirtualListRange>[
      const OhmyuiVirtualListRange(0, 4),
    ]);
    await jump(tester, 1000);
    expect(ranges.last, const OhmyuiVirtualListRange(20, 24));
    expect(starts, 0);
    await jump(tester, 0);
    expect(starts, 1);

    await pumpInApp(tester, loader(loading: true));
    await jump(tester, 49700);
    expect(ends, 0);
    await pumpInApp(tester, loader());
    expect(ends, 1);
    await jump(tester, 49800);
    expect(ends, 1);
    await pumpInApp(tester, loader(count: 1010));
    expect(ends, 1);
    await jump(tester, 50300);
    expect(ends, 2);
  });

  testWidgets('should scroll with the keyboard', (WidgetTester tester) async {
    Future<void> press(LogicalKeyboardKey key) async {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }

    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          list(heightOf: _mixed),
        ],
      ),
    );
    await tester.pump();
    await press(LogicalKeyboardKey.tab);
    await press(LogicalKeyboardKey.end);
    expect(bottomOf(tester, 999), isNear(0));
    await press(LogicalKeyboardKey.home);
    expect(topOf(tester, 0), isNear(0));
    await press(LogicalKeyboardKey.arrowDown);
    expect(topOf(tester, 1), isNear(0));
  });

  testWidgets('should tell screen readers its name and that it loads', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, list());
    expect(find.semantics.byLabel('Students'), isSemantics(value: ''));
    await pumpInApp(tester, list(items: _items(2), loading: true));
    expect(find.text('Loading more items'), findsOne);
    expect(
      find.semantics.byLabel('Students'),
      isSemantics(value: 'Loading more items', isLiveRegion: true),
    );
    await pumpInApp(
      tester,
      OhmyuiVirtualList<int>(
        items: _items(2),
        itemBuilder: (BuildContext context, int item, int index) =>
            Text('$index: $item'),
      ),
      locale: const Locale('it'),
    );
    expect(find.text('1: 1'), findsOne);
    expect(find.semantics.byLabel('Elenco'), findsOne);
  });

  testWidgets('should have a message in place of the rows', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, list(items: <int>[]));
    expect(find.text('Nothing to show'), findsOne);
    await pumpInApp(tester, list(items: <int>[], loading: true));
    expect(find.text('Nothing to show'), findsNothing);
    expect(find.text('Loading more items'), findsOne);
    await pumpInApp(
      tester,
      list(items: <int>[], empty: const Text('No student')),
    );
    expect(find.text('No student'), findsOne);
    await pumpInApp(tester, list(items: _items(3)));
    expect(find.text('Row 2'), findsOne);
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiVirtualList<int>(
          items: _items(20),
          itemBuilder: (BuildContext context, int item, int index) =>
              Text('Row $item'),
          framed: true,
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      await pumpInApp(
        tester,
        OhmyuiVirtualList<int>(
          items: const <int>[],
          itemBuilder: (BuildContext context, int item, int index) =>
              const SizedBox(),
          framed: true,
        ),
        brightness: brightness,
      );
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
