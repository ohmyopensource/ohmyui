// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_test.dart
// @description Unit tests of OhmyuiTable: the sort and the selection, the
// headers that stay in sight, the cards of a narrow table, what screen readers
// read, the rows that load, the empty state, the touch area on Android and iOS,
// and the contrast in both themes.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/semantics.dart' show SemanticsNode;
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/table/table_sort_button.dart';

import '../harness.dart';

typedef _Exam = ({String name, int? mark});

const List<_Exam> _exams = <_Exam>[
  (name: 'Networks', mark: 30),
  (name: 'Logic', mark: null),
  (name: 'Algebra', mark: 28),
];

final List<OhmyuiTableColumn<_Exam>> _columns = <OhmyuiTableColumn<_Exam>>[
  OhmyuiTableColumn<_Exam>(
    id: 'name',
    label: 'Name',
    value: (_Exam exam) => exam.name,
    sortable: true,
  ),
  OhmyuiTableColumn<_Exam>(
    id: 'mark',
    label: 'Mark',
    value: (_Exam exam) => exam.mark,
    sortable: true,
    align: .end,
  ),
];

/// Application that keeps the sort and the selected rows.
class _App extends StatefulWidget {
  const _App({
    this.rows = _exams,
    this.initial = const <Object>{},
    this.initialSort,
    this.maxHeight,
    this.stackBelow = 0,
    this.variant = OhmyuiTableVariant.primary,
    this.loading = false,
  });

  final List<_Exam> rows;
  final Set<Object> initial;
  final OhmyuiTableSort? initialSort;
  final double? maxHeight;
  final double stackBelow;
  final OhmyuiTableVariant variant;
  final bool loading;

  @override
  State<_App> createState() => _AppState();
}

class _AppState extends State<_App> {
  late OhmyuiTableSort? sort = widget.initialSort;
  late Set<Object> selection = widget.initial;

  @override
  Widget build(BuildContext context) => OhmyuiTable<_Exam>(
    semanticLabel: 'Exams',
    columns: _columns,
    rows: widget.rows,
    rowKey: (_Exam exam) => exam.name,
    sort: sort,
    selection: selection,
    maxHeight: widget.maxHeight,
    stackBelow: widget.stackBelow,
    variant: widget.variant,
    loading: widget.loading,
    loadingRows: 2,
    striped: true,
    onSortChanged: (OhmyuiTableSort? next) => setState(() => sort = next),
    onSelectionChanged: (Set<Object> next) => setState(() => selection = next),
  );
}

void main() {
  _AppState stateOf(WidgetTester tester) =>
      tester.state<_AppState>(find.byType(_App));

  /// Names of the exams, from the first row.
  List<String> namesIn(WidgetTester tester) =>
      <String>[for (final _Exam exam in _exams) exam.name]..sort(
        (String a, String b) => tester
            .getTopLeft(find.text(a))
            .dy
            .compareTo(tester.getTopLeft(find.text(b)).dy),
      );

  List<SemanticsNode> childrenOf(SemanticsNode node) {
    final List<SemanticsNode> children = <SemanticsNode>[];
    node.visitChildren((SemanticsNode child) {
      children.add(child);
      return true;
    });
    return children;
  }

  Future<void> tap(WidgetTester tester, FinderBase<Element> finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  for (final double stackBelow in <double>[0, 640]) {
    final String layout = stackBelow == 0 ? 'columns' : 'cards';

    testWidgets('should sort the rows in $layout', (WidgetTester tester) async {
      await pumpInApp(tester, _App(stackBelow: stackBelow));
      final Finder header = find.byType(TableSortButton).last;
      expect(namesIn(tester), <String>['Networks', 'Logic', 'Algebra']);
      await tap(tester, header);
      expect(namesIn(tester), <String>['Algebra', 'Networks', 'Logic']);
      await tap(tester, header);
      expect(namesIn(tester), <String>['Networks', 'Algebra', 'Logic']);
      expect(
        stateOf(tester).sort,
        const OhmyuiTableSort('mark', descending: true),
      );
      await tap(tester, header);
      expect(namesIn(tester), <String>['Networks', 'Logic', 'Algebra']);
      expect(stateOf(tester).sort, isNull);
    });

    testWidgets('should select the rows in $layout', (
      WidgetTester tester,
    ) async {
      await pumpInApp(
        tester,
        _App(stackBelow: stackBelow, initial: const <Object>{'Physics'}),
      );
      final Finder boxes = find.byType(OhmyuiCheckbox);
      expect(boxes, findsNWidgets(4));
      await tap(tester, boxes.at(1));
      expect(stateOf(tester).selection, <Object>{'Physics', 'Networks'});
      expect(
        find.semantics.byLabel('Select all rows'),
        isSemantics(isCheckStateMixed: true),
      );
      expect(
        find.semantics.byLabel('Select Networks'),
        isSemantics(isChecked: true),
      );
      await tap(tester, boxes.first);
      expect(stateOf(tester).selection, <Object>{
        'Physics',
        'Networks',
        'Logic',
        'Algebra',
      });
      await tap(tester, boxes.first);
      expect(stateOf(tester).selection, <Object>{'Physics'});
    });
  }

  testWidgets('should be a table for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const _App(initial: <Object>{'Logic'}));
    final SemanticsNode table = find.semantics
        .byLabel('Exams')
        .evaluate()
        .single;
    expect(table.role, SemanticsRole.table);
    final List<SemanticsNode> rows = childrenOf(table);
    expect(rows, hasLength(4));
    for (final SemanticsNode row in rows) {
      expect(row.role, SemanticsRole.row);
      expect(childrenOf(row), hasLength(3));
    }
    expect(find.semantics.byLabel('30'), isSemantics(role: SemanticsRole.cell));

    await tap(tester, find.text('Mark'));
    expect(
      find.semantics.byLabel('Mark'),
      isSemantics(
        value: 'Sorted by Mark, ascending',
        isButton: true,
        isLiveRegion: true,
      ),
    );
    await tap(tester, find.text('Mark'));
    await tap(tester, find.text('Mark'));
    expect(
      find.semantics.byLabel('Mark'),
      isSemantics(value: 'Sort removed', isLiveRegion: true),
    );
  });

  testWidgets('should read the values of a card with their label', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const _App(stackBelow: 640));
    final SemanticsNode list = find.semantics
        .byLabel('Exams')
        .evaluate()
        .single;
    expect(list.role, SemanticsRole.list);
    expect(childrenOf(list), hasLength(3));
    expect(find.semantics.byLabel('Name: Networks'), findsOne);
    expect(find.semantics.byLabel('Mark: 30'), findsOne);
  });

  testWidgets('should keep the headers in sight while the rows scroll', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      _App(
        maxHeight: 200,
        rows: <_Exam>[
          for (int index = 10; index < 30; index++)
            (name: 'Exam $index', mark: index),
        ],
      ),
    );
    final Offset header = tester.getCenter(find.text('Name'));
    final double top = tester.getTopLeft(find.text('Exam 12')).dy;
    await tester.drag(find.text('Exam 11'), const Offset(0, -100));
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.text('Exam 12')).dy, lessThan(top - 50));
    expect(
      tester.getCenter(find.text('Name')),
      offsetMoreOrLessEquals(header, epsilon: 0.01),
    );
    // It is above the rows, also for a finger.
    await tester.tapAt(header);
    await tester.pumpAndSettle();
    expect(stateOf(tester).sort, const OhmyuiTableSort('name'));
  });

  testWidgets('should write the texts on more lines before it scrolls', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const _App(rows: <_Exam>[(name: 'Computer networks one', mark: 30)]),
    );
    expect(
      tester.getSize(find.text('Computer networks one')).height,
      greaterThan(40),
    );
    expect(tester.getTopRight(find.text('30')).dx, lessThan(560));
    expect(tester.getTopRight(find.text('30')).dx, greaterThan(530));
  });

  testWidgets('should start from the right where the text does', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Directionality(textDirection: TextDirection.rtl, child: _App()),
    );
    expect(
      tester.getCenter(find.text('Name')).dx,
      greaterThan(tester.getCenter(find.text('Mark')).dx),
    );
  });

  testWidgets('should show the widgets of a column, and its width', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiTable<_Exam>(
        columns: <OhmyuiTableColumn<_Exam>>[
          _columns.first,
          OhmyuiTableColumn<_Exam>(
            id: 'actions',
            label: 'Actions',
            labelHidden: true,
            width: 100,
            builder: (BuildContext context, _Exam exam) => LayoutBuilder(
              builder: (BuildContext context, BoxConstraints constraints) =>
                  Text('${constraints.maxWidth}'),
            ),
          ),
        ],
        rows: _exams.sublist(0, 1),
        stackBelow: 0,
      ),
    );
    // Without the space around it.
    expect(find.text('68.0'), findsOne);
    expect(find.text('Actions'), findsNothing);
    expect(
      find.semantics.byLabel('Actions'),
      isSemantics(role: SemanticsRole.columnHeader),
    );
    // Without a callback a header is not a button.
    expect(find.byType(TableSortButton), findsNothing);
  });

  testWidgets('should show rows that load, or that there are none', (
    WidgetTester tester,
  ) async {
    for (final double stackBelow in <double>[0, 640]) {
      await pumpInApp(tester, _App(stackBelow: stackBelow, loading: true));
      expect(find.text('Networks'), findsNothing);
      // Two columns and a checkbox in two rows.
      expect(find.byType(OhmyuiSkeleton), findsNWidgets(6));
      await tester.tap(find.byType(TableSortButton).last);
      await tester.pump();
      expect(stateOf(tester).sort, isNull);

      await pumpInApp(
        tester,
        _App(stackBelow: stackBelow, rows: const <_Exam>[]),
      );
      expect(find.text('Nothing to show'), findsOne);
    }
    await pumpInApp(tester, const _App(loading: true));
    expect(
      find.semantics.byLabel('Exams'),
      isSemantics(value: 'Loading', isLiveRegion: true),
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
      for (final double stackBelow in <double>[0, 640]) {
        await pumpInApp(tester, _App(stackBelow: stackBelow));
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
      for (final OhmyuiTableVariant variant in OhmyuiTableVariant.values) {
        await pumpInApp(
          tester,
          _App(
            variant: variant,
            initial: const <Object>{'Networks'},
            initialSort: const OhmyuiTableSort('mark', descending: true),
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
