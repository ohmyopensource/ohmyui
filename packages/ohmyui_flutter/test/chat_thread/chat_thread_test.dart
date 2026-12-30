// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_thread_test.dart
// @description Unit tests of OhmyuiChatThread: the end, the place that it keeps,
// the new messages, the older ones, the quotes, what the user does, the keyboard,
// what screen readers read, the empty thread, the language, the touch area and
// the contrast.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/relative_time/relative_clock.dart';

import '../harness.dart';

/// A message of today, one for each minute.
OhmyuiChatThreadMessage _message(
  int id, {
  String? text,
  OhmyuiChatMessageDirection direction = .incoming,
  OhmyuiChatMessageStatus? status,
  OhmyuiChatReply? reply,
  List<OhmyuiReaction> reactions = const <OhmyuiReaction>[],
}) => OhmyuiChatThreadMessage(
  id: id,
  time: DateTime(2026, 12, 5, 8).add(Duration(minutes: id)),
  text: text ?? 'Message $id',
  author: 'Anna',
  direction: direction,
  status: status,
  reply: reply,
  reactions: reactions,
);

/// The messages from [first] to [last].
List<OhmyuiChatThreadMessage> _messages(int first, int last) =>
    <OhmyuiChatThreadMessage>[
      for (int id = first; id <= last; id++) _message(id),
    ];

void main() {
  late OhmyuiChatThreadController controller;

  setUp(() {
    controller = OhmyuiChatThreadController();
    relativeClock.readTime = () => DateTime(2026, 12, 5, 12);
  });

  tearDown(() => relativeClock.readTime = DateTime.now);

  final Finder threadFinder = find.byType(OhmyuiChatThread);
  final Finder endButton = find.byIcon(OhmyuiIcons.chevronDown);

  double left(WidgetTester tester) => tester
      .state<ScrollableState>(find.byType(Scrollable))
      .position
      .extentAfter;

  /// Distance of the top of a text from the one of the thread.
  double topOf(WidgetTester tester, String text) =>
      tester.getTopLeft(find.text(text)).dy -
      tester.getTopLeft(threadFinder).dy;

  OhmyuiChatMessage messageWith(WidgetTester tester, String text) =>
      tester.widget<OhmyuiChatMessage>(
        find.ancestor(
          of: find.text(text),
          matching: find.byType(OhmyuiChatMessage),
        ),
      );

  Matcher isNear(double value) => moreOrLessEquals(value, epsilon: 1);

  /// Shows a thread, with what it changes after the first frame.
  Future<void> pumpThread(
    WidgetTester tester,
    List<OhmyuiChatThreadMessage> messages, {
    Object? unreadFrom,
    bool loading = false,
    double height = 300,
    VoidCallback? onStartReached,
    ValueChanged<bool>? onAtEndChanged,
    void Function(OhmyuiChatThreadMessage message, bool isFound)?
    onReplyPressed,
  }) async {
    await pumpInApp(
      tester,
      OhmyuiChatThread(
        messages: messages,
        unreadFrom: unreadFrom,
        loading: loading,
        height: height,
        controller: controller,
        onStartReached: onStartReached,
        onAtEndChanged: onAtEndChanged,
        onReplyPressed: onReplyPressed,
      ),
    );
    await tester.pump();
  }

  /// Goes to a message at once.
  Future<void> goTo(WidgetTester tester, int id) async {
    expect(controller.scrollToMessage(id, animated: false), isTrue);
    await tester.pump();
    await tester.pump();
  }

  testWidgets('should stay at the end as messages arrive', (
    WidgetTester tester,
  ) async {
    await pumpThread(tester, _messages(1, 40));
    expect(find.text('Message 40'), findsOne);
    expect(left(tester), isNear(0));
    await pumpThread(tester, _messages(1, 41));
    expect(find.text('Message 41'), findsOne);
    expect(left(tester), isNear(0));
    // Also when it becomes lower, as with the keyboard of a phone.
    await pumpThread(tester, _messages(1, 41), height: 150);
    expect(left(tester), isNear(0));
    expect(endButton, findsNothing);
  });

  testWidgets('should keep its place higher up, and count the new messages', (
    WidgetTester tester,
  ) async {
    final List<bool> ends = <bool>[];
    await pumpThread(tester, _messages(1, 40), onAtEndChanged: ends.add);
    await goTo(tester, 20);
    expect(ends, <bool>[false]);
    expect(
      find.semantics.byLabel('Go to the latest message'),
      isSemantics(isButton: true),
    );
    final double top = topOf(tester, 'Message 20');
    await pumpThread(tester, _messages(1, 42), onAtEndChanged: ends.add);
    expect(topOf(tester, 'Message 20'), isNear(top));
    expect(find.text('2'), findsOne);
    expect(
      find.semantics.byLabel('Go to the latest messages, 2 new'),
      findsOne,
    );
    // The older messages are of the same day, so its separator goes up.
    await pumpThread(tester, _messages(-20, 42), onAtEndChanged: ends.add);
    expect(topOf(tester, 'Message 20'), isNear(top));
    await tester.tap(endButton);
    await tester.pumpAndSettle();
    expect(left(tester), isNear(0));
    expect(endButton, findsNothing);
    expect(ends, <bool>[false, true]);
  });

  testWidgets('should go to the end when the user sends a message', (
    WidgetTester tester,
  ) async {
    await pumpThread(tester, _messages(1, 40));
    await goTo(tester, 10);
    await pumpThread(tester, <OhmyuiChatThreadMessage>[
      ..._messages(1, 40),
      _message(41, direction: .outgoing),
    ]);
    expect(find.text('Message 41'), findsOne);
    expect(left(tester), isNear(0));
  });

  testWidgets('should open at the new messages', (WidgetTester tester) async {
    await pumpThread(tester, _messages(1, 40), unreadFrom: 30);
    // Under its space and the one of its label.
    expect(topOf(tester, 'New messages'), isNear(16 + 4));
    expect(find.text('11'), findsOne);
    // Another conversation.
    await pumpThread(tester, _messages(100, 140));
    expect(find.text('Message 140'), findsOne);
    expect(left(tester), isNear(0));
  });

  testWidgets('should ask for older messages near the start', (
    WidgetTester tester,
  ) async {
    int asks = 0;
    void ask() => asks++;
    await pumpThread(tester, _messages(1, 40), onStartReached: ask);
    expect(asks, 0);
    await goTo(tester, 1);
    expect(asks, 1);
    await pumpThread(
      tester,
      _messages(1, 40),
      loading: true,
      onStartReached: ask,
    );
    expect(find.text('Loading earlier messages'), findsOne);
    expect(
      find.semantics.byLabel('Loading earlier messages'),
      isSemantics(isLiveRegion: true),
    );
    await pumpThread(tester, _messages(-20, 40), onStartReached: ask);
    expect(find.text('Loading earlier messages'), findsNothing);
    expect(find.text('Message 1'), findsOne);
    expect(asks, 1);
    await goTo(tester, -20);
    expect(asks, 2);
  });

  testWidgets('should go to the message of a quote', (
    WidgetTester tester,
  ) async {
    final List<(Object, bool)> replies = <(Object, bool)>[];
    await pumpThread(
      tester,
      <OhmyuiChatThreadMessage>[
        ..._messages(1, 38),
        _message(
          39,
          reply: const OhmyuiChatReply(id: 'old', author: 'Leo', text: 'Lost'),
        ),
        _message(
          40,
          reply: const OhmyuiChatReply(id: 5, author: 'Anna', text: 'Quoted'),
        ),
      ],
      onReplyPressed: (OhmyuiChatThreadMessage message, bool isFound) =>
          replies.add((message.id, isFound)),
    );
    await tester.tap(find.text('Lost'));
    await tester.pumpAndSettle();
    expect(left(tester), isNear(0));
    await tester.tap(find.text('Quoted'));
    await tester.pumpAndSettle();
    expect(replies, <(Object, bool)>[(39, false), (40, true)]);
    expect(messageWith(tester, 'Message 5').highlighted, isTrue);
    await tester.pump(const Duration(seconds: 2));
    expect(messageWith(tester, 'Message 5').highlighted, isFalse);
  });

  testWidgets('should put a message in the middle, or show its start', (
    WidgetTester tester,
  ) async {
    await pumpThread(tester, <OhmyuiChatThreadMessage>[
      ..._messages(1, 20),
      _message(21, text: List<String>.filled(30, 'line').join('\n')),
      ..._messages(22, 40),
    ]);
    await goTo(tester, 10);
    expect(
      tester
          .getCenter(
            find.ancestor(
              of: find.text('Message 10'),
              matching: find.byType(OhmyuiChatMessage),
            ),
          )
          .dy,
      isNear(tester.getCenter(threadFinder).dy),
    );
    await goTo(tester, 21);
    expect(
      tester.getTopLeft(find.textContaining('line')).dy,
      greaterThan(tester.getTopLeft(threadFinder).dy),
    );
    expect(controller.scrollToMessage(99), isFalse);
  });

  testWidgets('should tell the application what the user does', (
    WidgetTester tester,
  ) async {
    final List<Object> calls = <Object>[];
    await pumpInApp(
      tester,
      OhmyuiChatThread(
        height: 500,
        messages: <OhmyuiChatThreadMessage>[
          _message(
            1,
            reactions: const <OhmyuiReaction>[
              OhmyuiReaction(emoji: '🎉', count: 1),
            ],
          ),
          _message(2, direction: .outgoing, status: .failed),
        ],
        actionsBuilder: (
          BuildContext context,
          OhmyuiChatThreadMessage message,
        ) => <Widget>[Text('Act ${message.id}')],
        onReactionToggled: (
          OhmyuiChatThreadMessage message,
          String emoji,
          bool isReacted,
        ) => calls.add((message.id, emoji, isReacted)),
        onRetried: (OhmyuiChatThreadMessage message) => calls.add(message.id),
      ),
    );
    expect(find.text('Act 1'), findsOne);
    await tester.tap(find.text('🎉'));
    await tester.tap(find.text('Retry'));
    expect(calls, <Object>[(1, '🎉', true), 2]);
  });

  testWidgets('should draw the messages of the application', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatThread(
        messages: _messages(1, 3),
        messageBuilder: (
          BuildContext context,
          OhmyuiChatThreadMessage message,
          OhmyuiChatGroupPosition position,
        ) => Text('${message.id} ${position.name}'),
        typing: const Text('Leo is typing'),
      ),
    );
    for (final String text in <String>[
      'Today',
      '1 first',
      '2 middle',
      '3 last',
      'Leo is typing',
    ]) {
      expect(find.text(text), findsOne);
    }
    expect(find.byType(OhmyuiChatMessage), findsNothing);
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
          OhmyuiChatThread(height: 300, messages: _messages(1, 40)),
        ],
      ),
    );
    await tester.pump();
    await press(LogicalKeyboardKey.tab);
    await press(LogicalKeyboardKey.home);
    expect(find.text('Message 1'), findsOne);
    // The button goes away, and the messages take the focus again.
    await press(LogicalKeyboardKey.tab);
    await press(LogicalKeyboardKey.enter);
    expect(left(tester), isNear(0));
    await press(LogicalKeyboardKey.arrowUp);
    expect(left(tester), isNear(40));
  });

  testWidgets('should read the messages that arrive', (
    WidgetTester tester,
  ) async {
    await pumpThread(tester, _messages(1, 2));
    expect(find.semantics.byLabel('Messages'), findsOne);
    expect(find.semantics.byLabel('Anna: Message 3'), findsNothing);
    await pumpThread(tester, _messages(1, 3));
    expect(
      find.semantics.byLabel('Anna: Message 3'),
      isSemantics(isLiveRegion: true),
    );
  });

  testWidgets('should have a text in place of the messages', (
    WidgetTester tester,
  ) async {
    await pumpThread(tester, <OhmyuiChatThreadMessage>[]);
    expect(find.text('No messages yet'), findsOne);
    await pumpThread(tester, <OhmyuiChatThreadMessage>[], loading: true);
    expect(find.text('No messages yet'), findsNothing);
    expect(find.text('Loading earlier messages'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiChatThread(
        messages: <OhmyuiChatThreadMessage>[],
        empty: Text('Say hello'),
      ),
    );
    expect(find.text('Say hello'), findsOne);
    await pumpThread(tester, _messages(1, 40));
    expect(left(tester), isNear(0));
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatThread(messages: _messages(1, 3), unreadFrom: 3),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.semantics.byLabel('Messaggi'), findsOne);
    expect(find.text('Oggi'), findsOne);
    expect(find.text('Nuovi messaggi'), findsOne);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpThread(tester, _messages(1, 40));
      await goTo(tester, 20);
      expect(endButton, findsOne);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable, ${brightness.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiChatThread(messages: _messages(1, 3), unreadFrom: 3),
        brightness: brightness,
      );
      expect(find.semantics.byLabel('New messages'), findsOne);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
