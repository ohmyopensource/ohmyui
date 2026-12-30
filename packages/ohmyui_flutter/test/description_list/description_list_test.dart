// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file description_list_test.dart
// @description Unit tests of OhmyuiDescriptionList: what screen readers read,
// the place of the values in each layout, the title and its contrast in both
// themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiDescription> _student = <OhmyuiDescription>[
  OhmyuiDescription(term: 'Name', value: 'Ada', icon: Icon(OhmyuiIcons.user)),
  OhmyuiDescription(term: 'Emails', values: <String>['a@b.it', 'c@d.it']),
  OhmyuiDescription(term: 'Phone'),
  OhmyuiDescription(
    term: 'State',
    child: OhmyuiBadge(label: 'Enrolled'),
  ),
];

void main() {
  testWidgets('should read each term with its value', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiDescriptionList(items: _student));
    expect(find.semantics.byLabel('Name: Ada'), findsOne);
    expect(find.semantics.byLabel('Emails: a@b.it, c@d.it'), findsOne);
    expect(find.semantics.byLabel('Phone: Not provided'), findsOne);
    expect(find.text('—'), findsOne);

    await pumpInApp(
      tester,
      const OhmyuiDescriptionList(items: _student, emptyText: 'None'),
    );
    expect(find.semantics.byLabel('Phone: None'), findsOne);
    expect(find.text('None'), findsOne);
  });

  testWidgets('should put the values beside their term, or under it', (
    WidgetTester tester,
  ) async {
    Rect rectOf(String text) => tester.getRect(find.text(text));
    await pumpInApp(tester, const OhmyuiDescriptionList(items: _student));
    expect(rectOf('Ada').top, greaterThanOrEqualTo(rectOf('Name').bottom));

    await pumpInApp(
      tester,
      const OhmyuiDescriptionList(items: _student, stackBelow: 0),
    );
    expect(rectOf('Ada').left, greaterThan(rectOf('Name').right));
    expect(rectOf('Ada').center.dy, closeTo(rectOf('Name').center.dy, 1));
    expect(rectOf('a@b.it').left, rectOf('Ada').left);
  });

  testWidgets('should put the pairs in the columns that fit', (
    WidgetTester tester,
  ) async {
    for (final OhmyuiDescriptionListAppearance appearance
        in OhmyuiDescriptionListAppearance.values) {
      final OhmyuiDescriptionList list = OhmyuiDescriptionList(
        items: _student,
        layout: .grid,
        appearance: appearance,
      );
      double topOf(String text) => tester.getTopLeft(find.text(text)).dy;
      await pumpInApp(tester, list);
      expect(topOf('Phone'), greaterThan(topOf('Emails')));
      await pumpInApp(tester, OverflowBox(maxWidth: 600, child: list));
      expect(topOf('State'), topOf('Phone'));
      expect(topOf('Phone'), greaterThan(topOf('Name')));
      expect(
        tester.getTopLeft(find.text('Emails')).dx,
        greaterThan(tester.getTopRight(find.text('Name')).dx),
      );
    }
  });

  testWidgets('should have its actions beside the title', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiDescriptionList(
        items: _student,
        title: 'Student',
        framed: true,
        actions: <Widget>[OhmyuiButton(label: 'Edit', onPressed: () {})],
      ),
    );
    final Rect title = tester.getRect(find.text('Student'));
    final Rect action = tester.getRect(find.byType(OhmyuiButton));
    expect(action.left, greaterThan(title.right));
    expect(action.right, lessThan(560));
    expect(action.top, closeTo(title.top, 1));
    expect(find.semantics.byLabel('Student'), isSemantics(isHeader: true));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final bool framed in <bool>[false, true]) {
        await pumpInApp(
          tester,
          OhmyuiDescriptionList(
            items: _student.sublist(0, 3),
            title: 'Student',
            subtitle: 'Registry',
            framed: framed,
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
