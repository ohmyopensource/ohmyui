// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file conversation_item_test.dart
// @description Unit tests of OhmyuiConversationItem: what screen readers read,
// the line of the last message, the time as the days pass, the row as a button
// or a link, the count, the language and the touch area.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/relative_time/relative_clock.dart';

import '../harness.dart';

void main() {
  late DateTime now;

  setUp(() {
    now = DateTime(2026, 12, 5, 15);
    relativeClock.readTime = () => now;
  });

  tearDown(() => relativeClock.readTime = DateTime.now);

  testWidgets('should be read as one text, and pressed', (
    WidgetTester tester,
  ) async {
    int presses = 0;
    await pumpInApp(
      tester,
      OhmyuiConversationItem(
        name: 'Anna Bianchi',
        presence: .online,
        preview: 'See you',
        time: DateTime(2026, 12, 4, 9),
        unread: 3,
        muted: true,
        onPressed: () => presses++,
      ),
    );
    expect(
      find.semantics.byLabel(
        'Anna Bianchi\nonline\nYesterday\nSee you\nmuted\n3 unread messages',
      ),
      isSemantics(isButton: true),
    );
    expect(find.text('3'), findsOne);
    expect(find.byIcon(OhmyuiIcons.bellOff), findsOne);
    await tester.tap(find.text('See you'));
    expect(presses, 1);
  });

  testWidgets('should show the last message or who is writing', (
    WidgetTester tester,
  ) async {
    Future<void> expectLine(OhmyuiConversationItem item, String line) async {
      await pumpInApp(tester, item);
      expect(find.text(line), findsOne);
      expect(find.semantics.byLabel('Group\n$line'), findsOne);
    }

    await expectLine(
      const OhmyuiConversationItem(name: 'Group', preview: 'Hello'),
      'Hello',
    );
    await expectLine(
      const OhmyuiConversationItem(
        name: 'Group',
        preview: 'Hello',
        previewAuthor: 'Luca',
      ),
      'Luca: Hello',
    );
    await expectLine(
      const OhmyuiConversationItem(
        name: 'Group',
        preview: 'Hello',
        previewAuthor: 'Luca',
        outgoing: true,
      ),
      'You: Hello',
    );
    await expectLine(
      const OhmyuiConversationItem(
        name: 'Group',
        preview: 'Hello',
        previewAuthor: 'Luca',
        typing: true,
      ),
      'typing…',
    );
    await expectLine(
      const OhmyuiConversationItem(name: 'Group'),
      'No messages yet',
    );
  });

  testWidgets('should change the time as the days pass', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiConversationItem(
        name: 'Anna',
        preview: 'Hello',
        time: DateTime(2026, 12, 5, 14, 30),
      ),
    );
    expect(find.text('2:30 PM'), findsOne);
    now = DateTime(2026, 12, 6, 8);
    await tester.pump(RelativeClock.interval);
    expect(find.text('Yesterday'), findsOne);
  });

  testWidgets('should open its page as a link', (WidgetTester tester) async {
    final List<String> opened = <String>[];
    await pumpInApp(
      tester,
      OhmyuiRouter(
        navigate: (BuildContext context, String path) => opened.add(path),
        child: const OhmyuiConversationItem(
          name: 'Anna',
          preview: 'Hello',
          href: '/chats/4',
          active: true,
        ),
      ),
    );
    expect(
      find.semantics.byLabel('Anna\nHello'),
      isSemantics(isLink: true, isButton: false, isSelected: true),
    );
    await tester.tap(find.text('Anna'));
    expect(opened, <String>['/chats/4']);
  });

  testWidgets('should only show a row without anything to open', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiConversationItem(name: 'Anna', preview: 'Hello', unread: 120),
    );
    expect(
      find.semantics.byLabel('Anna\nHello\n120 unread messages'),
      isSemantics(isButton: false, isLink: false),
    );
    expect(find.text('99+'), findsOne);
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiConversationItem(
        name: 'Anna',
        preview: 'Ciao',
        outgoing: true,
        time: DateTime(2026, 12, 4, 9),
        unread: 1,
      ),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(
      find.semantics.byLabel('Anna\nIeri\nTu: Ciao\n1 messaggio non letto'),
      findsOne,
    );
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiConversationItem(name: 'Anna', size: .sm, onPressed: () {}),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });
}
