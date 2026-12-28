// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file ready_cards_test.dart
// @description Unit tests of the ready-made cards: their texts and icons, what
// screen readers read, the action, a large text, and the contrast in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const Widget _icon = Icon(OhmyuiIcons.bookOpen);

final List<Widget> _cards = <Widget>[
  const OhmyuiCardSimple(icon: _icon, title: 'Exam plan', body: 'Your exams.'),
  const OhmyuiCardMinimal(icon: _icon, title: 'Degree', subtitle: 'Physics'),
  const OhmyuiCardStat(
    icon: _icon,
    value: '28.4',
    suffix: '/30',
    label: 'Average',
    trend: .new(direction: .up, value: '+0.3'),
  ),
  const OhmyuiCardStatus(
    variant: .warning,
    title: 'Payment due',
    description: 'On 31 January.',
  ),
  OhmyuiCardNav(
    icon: _icon,
    title: 'Settings',
    subtitle: 'Language and theme',
    onPressed: () {},
  ),
  const OhmyuiCardReview(
    rating: 3.5,
    body: 'Clear lessons.',
    reviewer: .new(name: 'Ada Lovelace', detail: 'Physics'),
    verified: true,
  ),
  const OhmyuiCardTeam(
    member: .new(name: 'Grace Hopper', role: 'Engineer'),
    description: 'She wrote the first compiler.',
  ),
];

void main() {
  testWidgets('CardSimple should have a heading unless it is a button', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiCardSimple(title: 'Plan', body: 'Now'));
    expect(
      find.semantics.byLabel('Plan'),
      isSemantics(label: 'Plan', isHeader: true),
    );
    await pumpInApp(
      tester,
      OhmyuiCardSimple(title: 'Plan', body: 'Now', onPressed: () {}),
    );
    expect(
      find.semantics.byLabel('Plan\nNow'),
      isSemantics(label: 'Plan\nNow', isButton: true, isHeader: false),
    );
  });

  testWidgets('CardStat should read the figure, the label and the trend', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, _cards[2]);
    expect(
      find.semantics.byLabel('28.4/30\nAverage\nIncrease\n+0.3'),
      findsOne,
    );
  });

  testWidgets('CardStatus should have the icon of its state', (
    WidgetTester tester,
  ) async {
    for (final (OhmyuiCardStatusVariant variant, IconData icon)
        in <(OhmyuiCardStatusVariant, IconData)>[
          (OhmyuiCardStatusVariant.success, OhmyuiIcons.circleCheck),
          (OhmyuiCardStatusVariant.error, OhmyuiIcons.circleX),
        ]) {
      await pumpInApp(tester, OhmyuiCardStatus(variant: variant));
      expect(find.byIcon(icon), findsOne);
    }
    await pumpInApp(tester, const OhmyuiCardStatus(icon: _icon));
    expect(find.byIcon(OhmyuiIcons.bookOpen), findsOne);
  });

  testWidgets('CardNav should lead to its path', (WidgetTester tester) async {
    String? opened;
    await pumpInApp(
      tester,
      OhmyuiRouter(
        navigate: (BuildContext context, String path) => opened = path,
        child: const OhmyuiCardNav(title: 'Settings', href: '/settings'),
      ),
    );
    await tester.tap(find.byIcon(OhmyuiIcons.arrowRight));
    await tester.pumpAndSettle();
    expect(opened, '/settings');
  });

  testWidgets('CardReview should read the rating and the author', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, _cards[5]);
    expect(
      find.semantics.byLabel('Rated 3.5 out of 5'),
      isSemantics(label: 'Rated 3.5 out of 5', isImage: true),
    );
    expect(
      find.semantics.byLabel(
        '“Clear lessons.”\nAda Lovelace\nVerified\nPhysics',
      ),
      findsOne,
    );
  });

  testWidgets('CardReview should keep the author at the bottom', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, SizedBox(height: 400, child: _cards[5]));
    final double bottom = tester.getRect(find.byType(OhmyuiCard)).bottom;
    expect(bottom - tester.getRect(find.text('Physics')).bottom, lessThan(30));
  });

  testWidgets('should fit a large text and take the width of a row', (
    WidgetTester tester,
  ) async {
    for (final Widget card in _cards) {
      await pumpInApp(
        tester,
        SingleChildScrollView(
          child: MediaQuery(
            data: const MediaQueryData(textScaler: TextScaler.linear(2)),
            child: card,
          ),
        ),
      );
      await pumpInApp(
        tester,
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(children: <Widget>[card]),
        ),
      );
    }
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final Widget card in _cards) {
        await pumpInApp(tester, card, brightness: brightness);
        await expectLater(tester, meetsGuideline(textContrastGuideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    });
  }
}
