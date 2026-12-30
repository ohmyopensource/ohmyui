// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file relative_time_test.dart
// @description Unit tests of OhmyuiRelativeTime: its text and its full date in
// each language, and the changes as time passes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/relative_time/relative_clock.dart';

import '../harness.dart';

void main() {
  final DateTime time = DateTime(2026, 12, 5, 11, 55);
  late DateTime now;

  setUp(() {
    now = DateTime(2026, 12, 5, 12);
    relativeClock.readTime = () => now;
  });

  tearDown(() => relativeClock.readTime = DateTime.now);

  testWidgets('should write the time passed, with the full date', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiRelativeTime(time));
    expect(
      tester.getSemantics(find.text('5 minutes ago')),
      isSemantics(label: '5 minutes ago', hint: 'December 5, 2026 at 11:55 AM'),
    );
    await pumpInApp(
      tester,
      OhmyuiRelativeTime(time, format: .narrow),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(
      tester.getSemantics(find.text('5 min fa')),
      isSemantics(hint: '5 dicembre 2026 alle ore 11:55'),
    );
  });

  testWidgets('should update itself as time passes', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          OhmyuiRelativeTime(time),
          OhmyuiRelativeTime(time, format: .short, live: false),
        ],
      ),
    );
    now = now.add(const Duration(minutes: 1));
    await tester.pump(const Duration(seconds: 5));
    expect(find.text('5 minutes ago'), findsOne);
    await tester.pump(RelativeClock.interval);
    expect(find.text('6 minutes ago'), findsOne);
    expect(find.text('5 min. ago'), findsOne);
  });

  testWidgets('should read the time when the user comes back', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiRelativeTime(time));
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
    now = now.add(const Duration(hours: 3));
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump();
    expect(find.text('3 hours ago'), findsOne);
  });

  testWidgets('should follow a change of its time', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiRelativeTime(time, live: false));
    now = now.add(const Duration(hours: 1));
    await pumpInApp(
      tester,
      OhmyuiRelativeTime(DateTime(2026, 12, 5, 12, 50), live: false),
    );
    expect(find.text('10 minutes ago'), findsOne);
  });
}
