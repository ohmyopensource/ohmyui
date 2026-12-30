// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_thread.dart
// @description Use cases of OhmyuiChatThread, also with the field to write the
// messages.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the messages of a conversation.
final WidgetbookComponent chatThreadComponent = WidgetbookComponent(
  name: 'ChatThread',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(name: 'Whole chat', child: const _LiveChat()),
    WidgetbookUseCase(
      name: 'New messages',
      builder: (BuildContext context) => _Frame(
        child: OhmyuiChatThread(
          height: 300,
          messages: _conversation(),
          unreadFrom: 5,
        ),
      ),
    ),
    WidgetbookUseCase(
      name: 'Ten thousand messages',
      builder: (BuildContext context) => _Frame(
        child: OhmyuiChatThread(
          height: 420,
          messages: <OhmyuiChatThreadMessage>[
            for (int index = 0; index < 10000; index++)
              OhmyuiChatThreadMessage(
                id: index,
                time: _ago(3 * (10000 - index)),
                author: index % 7 < 4 ? 'Anna Bianchi' : 'Marco Verdi',
                text: 'Message ${index + 1}',
              ),
          ],
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Empty and loading',
      child: const Showcase(width: 320, <String, Widget>{
        'empty': _Frame(
          child: OhmyuiChatThread(
            height: 260,
            messages: <OhmyuiChatThreadMessage>[],
          ),
        ),
        'loading': _Frame(
          child: OhmyuiChatThread(
            height: 260,
            messages: <OhmyuiChatThreadMessage>[],
            loading: true,
          ),
        ),
      }),
    ),
  ],
);

/// The time some [minutes] ago.
DateTime _ago(int minutes) =>
    DateTime.now().subtract(Duration(minutes: minutes));

/// Conversation of a course over yesterday and today.
List<OhmyuiChatThreadMessage> _conversation() => <OhmyuiChatThreadMessage>[
  OhmyuiChatThreadMessage(
    id: 1,
    author: 'Anna Bianchi',
    text: 'Does anyone have the notes of the lecture on graphs?',
    time: _ago(26 * 60),
  ),
  OhmyuiChatThreadMessage(
    id: 2,
    author: 'Marco Verdi',
    text: 'I do, I will upload them tonight.',
    time: _ago(25 * 60),
  ),
  OhmyuiChatThreadMessage(
    id: 3,
    direction: OhmyuiChatMessageDirection.outgoing,
    text: 'Thanks Marco!',
    time: _ago(25 * 60 - 1),
    status: OhmyuiChatMessageStatus.read,
  ),
  OhmyuiChatThreadMessage(
    id: 4,
    author: 'Marco Verdi',
    text: 'Here they are.',
    time: _ago(40),
    attachments: const <OhmyuiChatAttachment>[
      OhmyuiChatAttachment(name: 'graphs-lecture-12.pdf', size: 3150000),
    ],
    reactions: const <OhmyuiReaction>[
      OhmyuiReaction(
        emoji: '🙏',
        count: 2,
        reacted: true,
        label: 'Anna and you',
      ),
    ],
  ),
  OhmyuiChatThreadMessage(
    id: 5,
    author: 'Anna Bianchi',
    text: 'You are a hero.',
    time: _ago(38),
  ),
  OhmyuiChatThreadMessage(
    id: 6,
    author: 'Anna Bianchi',
    text: 'Is the exercise on shortest paths in there too?',
    time: _ago(37),
  ),
  OhmyuiChatThreadMessage(
    id: 7,
    direction: OhmyuiChatMessageDirection.outgoing,
    text: 'Yes, page 14. Use Dijkstra from every node.',
    time: _ago(30),
    status: OhmyuiChatMessageStatus.read,
    reply: const OhmyuiChatReply(
      id: 6,
      author: 'Anna Bianchi',
      text: 'Is the exercise on shortest paths in there too?',
    ),
  ),
  OhmyuiChatThreadMessage(
    id: 8,
    author: 'Giulia Neri',
    text: 'Can we meet at the library at 3 to go through it?',
    time: _ago(12),
  ),
  OhmyuiChatThreadMessage(
    id: 9,
    direction: OhmyuiChatMessageDirection.outgoing,
    text: 'Sure, see you there.',
    time: _ago(2),
    status: OhmyuiChatMessageStatus.delivered,
  ),
];

Widget _buildPlayground(BuildContext context) {
  return _Frame(
    child: OhmyuiChatThread(
      messages: _conversation(),
      unreadFrom: context.knobs.boolean(label: 'unreadFrom') ? 8 : null,
      loading: context.knobs.boolean(label: 'loading'),
      height: context.knobs.double.slider(
        label: 'height',
        initialValue: 420,
        min: 200,
        max: 700,
      ),
      showAvatars: context.knobs.boolean(
        label: 'showAvatars',
        initialValue: true,
      ),
      variant: enumKnob(context, 'variant', OhmyuiChatMessageVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiChatMessageSize.values,
        initial: OhmyuiChatMessageSize.md,
      ),
      onReactionToggled: (
        OhmyuiChatThreadMessage message,
        String emoji,
        bool isReacted,
      ) => ohmyuiToast.info('$emoji on the message ${message.id}'),
    ),
  );
}

/// Border around a conversation.
class _Frame extends StatelessWidget {
  const _Frame({required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: 560,
    child: DecoratedBox(
      decoration: BoxDecoration(
        border: Border.all(color: OhmyuiTheme.of(context).colors.borderDefault),
        borderRadius: BorderRadius.circular(OhmyuiTokens.radiusLg),
      ),
      child: child,
    ),
  );
}

/// Chat that sends, receives, replies and loads older messages, as an
/// application does.
class _LiveChat extends StatefulWidget {
  const _LiveChat();

  @override
  State<_LiveChat> createState() => _LiveChatState();
}

class _LiveChatState extends State<_LiveChat> {
  static const List<String> _answers = <String>[
    'Did you see the new exam dates?',
    'The lab moves to room B12.',
    'I am on my way.',
    'Who brings the projector?',
  ];

  List<OhmyuiChatThreadMessage> _messages = _conversation();
  OhmyuiChatReply? _replyTo;
  int _batches = 0;
  int _nextId = 100;
  bool _isLoading = false;
  bool _isTyping = false;
  final List<Timer> _timers = <Timer>[];

  @override
  void dispose() {
    for (final Timer timer in _timers) {
      timer.cancel();
    }
    super.dispose();
  }

  void _later(int milliseconds, VoidCallback change) => _timers.add(
    Timer(Duration(milliseconds: milliseconds), () => setState(change)),
  );

  void _add({
    required String text,
    String author = '',
    OhmyuiChatReply? reply,
  }) {
    _messages = <OhmyuiChatThreadMessage>[
      ..._messages,
      OhmyuiChatThreadMessage(
        id: _nextId++,
        time: DateTime.now(),
        text: text,
        author: author,
        direction: author == ''
            ? OhmyuiChatMessageDirection.outgoing
            : OhmyuiChatMessageDirection.incoming,
        status: author == '' ? OhmyuiChatMessageStatus.sent : null,
        reply: reply,
      ),
    ];
  }

  /// Sends a message, and Giulia writes an answer.
  void _send(OhmyuiChatComposerMessage message) {
    setState(() {
      _add(text: message.text, reply: _replyTo);
      _replyTo = null;
    });
    _later(800, () => _isTyping = true);
    _later(2800, () {
      _isTyping = false;
      _add(text: _answers[_nextId % _answers.length], author: 'Giulia Neri');
    });
  }

  /// Loads six older messages, three times.
  void _loadOlder() {
    if (_batches == 3) return;
    setState(() => _isLoading = true);
    _later(800, () {
      _isLoading = false;
      _batches++;
      _messages = <OhmyuiChatThreadMessage>[
        for (int index = 0; index < 6; index++)
          OhmyuiChatThreadMessage(
            id: 'older-$_batches-$index',
            time: _ago(3 * 24 * 60 + _batches * 60 - index * 3),
            author: index.isEven ? 'Marco Verdi' : 'Anna Bianchi',
            text: 'An older message ($_batches.${index + 1}).',
          ),
        ..._messages,
      ];
    });
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 560,
      child: Column(
        spacing: OhmyuiTokens.spacing3,
        children: <Widget>[
          _Frame(
            child: OhmyuiChatThread(
              height: 420,
              messages: _messages,
              loading: _isLoading,
              onStartReached: _loadOlder,
              typing: OhmyuiTypingIndicator(
                active: _isTyping,
                names: const <String>['Giulia'],
                size: OhmyuiTypingIndicatorSize.sm,
              ),
              actionsBuilder:
                  (
                    BuildContext context,
                    OhmyuiChatThreadMessage message,
                  ) => <Widget>[
                    OhmyuiButton(
                      label: 'Reply',
                      icon: const Icon(OhmyuiIcons.reply),
                      iconOnly: true,
                      variant: .ghost,
                      size: .xs,
                      rounded: .full,
                      onPressed: () => setState(
                        () => _replyTo = OhmyuiChatReply(
                          id: message.id,
                          author: message.author == '' ? 'You' : message.author,
                          text: message.text,
                        ),
                      ),
                    ),
                  ],
            ),
          ),
          OhmyuiChatComposer(
            replyTo: _replyTo,
            onCancelled: () => setState(() => _replyTo = null),
            onSent: _send,
          ),
        ],
      ),
    );
  }
}
