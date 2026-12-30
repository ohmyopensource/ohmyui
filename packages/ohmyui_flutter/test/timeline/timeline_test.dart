// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file timeline_test.dart
// @description Unit tests of OhmyuiTimeline: what screen readers read, the
// dates in each language, the sides of the line, a row that scrolls with the
// keyboard and the halo of the event in progress.

import 'dart:ui' show SemanticsRole;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

final List<OhmyuiTimelineItem> _steps = <OhmyuiTimelineItem>[
  OhmyuiTimelineItem(
    title: 'Sent',
    description: 'All documents',
    date: DateTime(2026, 12),
    status: .done,
  ),
  const OhmyuiTimelineItem(title: 'Interview', status: .current),
  const OhmyuiTimelineItem(
    title: 'Answer',
    dateLabel: 'Soon',
    status: .upcoming,
  ),
];

void main() {
  testWidgets('should be a list of events for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiTimeline(
        items: <OhmyuiTimelineItem>[
          ..._steps,
          const OhmyuiTimelineItem(status: .upcoming, child: Text('Other')),
        ],
      ),
      reducesMotion: true,
    );
    expect(
      find.semantics.byLabel('Timeline').evaluate().single.role,
      SemanticsRole.list,
    );
    expect(
      find.semantics.byLabel('Sent, Dec 1, 2026, All documents, Completed'),
      isSemantics(role: SemanticsRole.listItem),
    );
    expect(
      find.semantics.byLabel('Interview, In progress'),
      isSemantics(role: SemanticsRole.listItem, isSelected: true),
    );
    expect(find.semantics.byLabel('Answer, Soon, Upcoming'), findsOne);
    expect(find.semantics.byLabel('Upcoming'), findsOne);
    expect(find.semantics.byLabel('Other'), findsOne);
  });

  testWidgets('should write the date in the language', (
    WidgetTester tester,
  ) async {
    final OhmyuiTimeline timeline = OhmyuiTimeline(
      items: <OhmyuiTimelineItem>[
        OhmyuiTimelineItem(date: DateTime(2026, 12, 1, 9, 30), showTime: true),
      ],
    );
    await pumpInApp(tester, timeline);
    expect(find.text('Dec 1, 2026, 9:30 AM'), findsOne);
    await pumpInApp(tester, timeline, locale: const Locale('it'));
    expect(find.text('1 dic 2026, 09:30'), findsOne);
  });

  testWidgets('should put the events on both sides where there is space', (
    WidgetTester tester,
  ) async {
    final OhmyuiTimeline timeline = OhmyuiTimeline(
      items: _steps,
      align: OhmyuiTimelineAlign.alternate,
    );
    await pumpInApp(tester, timeline, reducesMotion: true);
    double leftOf(String text) => tester.getTopLeft(find.text(text)).dx;
    expect(leftOf('Interview'), leftOf('Sent'));

    await pumpInApp(
      tester,
      OverflowBox(maxWidth: 600, child: timeline),
      reducesMotion: true,
    );
    final double line = tester.getCenter(find.byType(OhmyuiTimeline)).dx;
    expect(leftOf('Sent'), greaterThan(line));
    expect(leftOf('Interview'), lessThan(line));
    // The date is on the other side.
    expect(leftOf('Dec 1, 2026'), lessThan(line));
    expect(leftOf('Soon'), lessThan(line));
  });

  testWidgets('should scroll a row of events with the keyboard', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          OhmyuiTimeline(items: _steps, orientation: Axis.horizontal),
        ],
      ),
      reducesMotion: true,
    );
    await tester.pumpAndSettle();
    final double end = tester.getTopRight(find.byType(OhmyuiTimeline)).dx;
    expect(tester.getTopLeft(find.text('Answer')).dx, greaterThan(end));
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.end);
    await tester.pumpAndSettle();
    expect(tester.getTopRight(find.text('Answer')).dx, lessThanOrEqualTo(end));
  });

  testWidgets('should move the halo unless the motion is reduced', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiTimeline(items: _steps));
    await tester.pump(const Duration(milliseconds: 500));
    expect(tester.hasRunningAnimations, isTrue);
    await pumpInApp(
      tester,
      OhmyuiTimeline(items: _steps),
      disablesAnimations: true,
    );
    await tester.pumpAndSettle();
    expect(tester.hasRunningAnimations, isFalse);
  });
}
