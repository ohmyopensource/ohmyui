// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_message.dart
// @description Use cases of OhmyuiChatMessage.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../landscape.dart';
import '../showcase.dart';
import 'reactions.dart';

/// Use cases of the message of a conversation.
final WidgetbookComponent chatMessageComponent = WidgetbookComponent(
  name: 'ChatMessage',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Conversation',
      child: _Messages(<Widget>[
        _incoming('Hi! Did you finish the exercise on graphs?', .first),
        _incoming('I am stuck on the second part.', .middle),
        _incoming('The one with the shortest paths.', .last),
        _outgoing('Yes, use Dijkstra from every node.', .first),
        _outgoing('I can send you my notes after lunch 🙂', .last),
        OhmyuiChatMessage(
          text: 'Can I have them too?',
          author: 'Marco Verdi',
          time: _time,
        ),
      ]),
    ),
    WidgetbookUseCase.child(
      name: 'Reply and attachments',
      child: const _Messages(<Widget>[_AttachmentsExample()]),
    ),
    WidgetbookUseCase.child(
      name: 'Reactions and actions',
      child: _Messages(<Widget>[
        OhmyuiChatMessage(
          text: 'The exam results are online!',
          author: _author,
          time: _time,
          reactions: const ReactionsExample(size: OhmyuiReactionsSize.sm),
          actions: <Widget>[
            for (final (String label, IconData icon) in <(String, IconData)>[
              ('Reply', OhmyuiIcons.reply),
              ('Copy', OhmyuiIcons.copy),
            ])
              OhmyuiButton(
                label: label,
                icon: Icon(icon),
                iconOnly: true,
                variant: .ghost,
                size: .xs,
                rounded: .full,
                onPressed: () {},
              ),
          ],
        ),
      ]),
    ),
    WidgetbookUseCase.child(
      name: 'Delivery',
      child: _Messages(<Widget>[
        for (final OhmyuiChatMessageStatus status
            in OhmyuiChatMessageStatus.values)
          OhmyuiChatMessage(
            text: 'This message is ${status.name}.',
            direction: OhmyuiChatMessageDirection.outgoing,
            time: _time,
            status: status,
            onRetried: () => ohmyuiToast.info('Sending again'),
          ),
      ]),
    ),
    WidgetbookUseCase.child(
      name: 'Edited, deleted and highlighted',
      child: _Messages(<Widget>[
        OhmyuiChatMessage(
          text: 'The lecture starts at 10:15, not at 10.',
          author: _author,
          time: _time,
          edited: true,
        ),
        OhmyuiChatMessage(author: 'Marco Verdi', time: _time, deleted: true),
        OhmyuiChatMessage(
          direction: OhmyuiChatMessageDirection.outgoing,
          time: _time,
          deleted: true,
        ),
        OhmyuiChatMessage(
          text: 'The one that you were looking for.',
          author: _author,
          time: _time,
          highlighted: true,
        ),
      ]),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: _Messages(<Widget>[
        for (final OhmyuiChatMessageVariant variant
            in OhmyuiChatMessageVariant.values)
          OhmyuiChatMessage(
            text: 'A message in ${variant.name}.',
            direction: OhmyuiChatMessageDirection.outgoing,
            time: _time,
            status: OhmyuiChatMessageStatus.read,
            variant: variant,
          ),
      ]),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: _Messages(<Widget>[
        for (final OhmyuiChatMessageSize size
            in OhmyuiChatMessageSize.values) ...<Widget>[
          OhmyuiChatMessage(
            text: 'A message in size ${size.name}.',
            author: _author,
            time: _time,
            size: size,
          ),
          OhmyuiChatMessage(
            text: 'An answer in size ${size.name}.',
            direction: OhmyuiChatMessageDirection.outgoing,
            time: _time,
            status: OhmyuiChatMessageStatus.sent,
            size: size,
          ),
        ],
      ]),
    ),
  ],
);

const String _author = 'Anna Bianchi';

final DateTime _time = DateTime(2026, 12, 5, 9, 30);

OhmyuiChatMessage _incoming(String text, OhmyuiChatGroupPosition position) =>
    OhmyuiChatMessage(
      text: text,
      author: _author,
      time: _time,
      groupPosition: position,
    );

OhmyuiChatMessage _outgoing(String text, OhmyuiChatGroupPosition position) =>
    OhmyuiChatMessage(
      text: text,
      direction: OhmyuiChatMessageDirection.outgoing,
      time: _time,
      status: OhmyuiChatMessageStatus.read,
      groupPosition: position,
    );

Widget _buildPlayground(BuildContext context) {
  return _Messages(<Widget>[
    OhmyuiChatMessage(
      text: context.knobs.string(
        label: 'text',
        initialValue: 'The lab moves to room B12 tomorrow. Bring your laptop!',
      ),
      direction: enumKnob(
        context,
        'direction',
        OhmyuiChatMessageDirection.values,
      ),
      author: context.knobs.string(label: 'author', initialValue: _author),
      showAvatar: context.knobs.boolean(
        label: 'showAvatar',
        initialValue: true,
      ),
      time: _time,
      status: enumKnob(context, 'status', OhmyuiChatMessageStatus.values),
      edited: context.knobs.boolean(label: 'edited'),
      deleted: context.knobs.boolean(label: 'deleted'),
      reply: context.knobs.boolean(label: 'reply') ? _reply : null,
      groupPosition: enumKnob(
        context,
        'groupPosition',
        OhmyuiChatGroupPosition.values,
      ),
      highlighted: context.knobs.boolean(label: 'highlighted'),
      variant: enumKnob(context, 'variant', OhmyuiChatMessageVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiChatMessageSize.values,
        initial: OhmyuiChatMessageSize.md,
      ),
      onRetried: () => ohmyuiToast.info('Sending again'),
    ),
  ]);
}

const OhmyuiChatReply _reply = OhmyuiChatReply(
  author: 'Marco Verdi',
  text:
      'Can someone share the exercise from this morning? I missed the first '
      'hour of the lecture.',
);

/// Messages one below the other.
class _Messages extends StatelessWidget {
  const _Messages(this.messages);

  final List<Widget> messages;

  @override
  Widget build(BuildContext context) =>
      SizedBox(width: 560, child: Column(children: messages));
}

/// Message with images, which open in a lightbox, and a file.
class _AttachmentsExample extends StatelessWidget {
  const _AttachmentsExample();

  static const List<OhmyuiChatAttachment> _attachments = <OhmyuiChatAttachment>[
    OhmyuiChatAttachment(
      name: 'morning.png',
      preview: Landscape(),
      semanticLabel: 'Hills in the morning',
    ),
    OhmyuiChatAttachment(
      name: 'sunset.png',
      preview: Landscape(1),
      semanticLabel: 'Hills at sunset',
    ),
    OhmyuiChatAttachment(name: 'exercise-3.pdf', size: 2480000),
  ];

  void _open(BuildContext context, OhmyuiChatAttachment attachment, int index) {
    if (attachment.preview == null) {
      ohmyuiToast.info('Opening ${attachment.name}');
      return;
    }
    showOhmyuiLightbox(
      context: context,
      images: <OhmyuiLightboxImage>[
        for (final OhmyuiChatAttachment photo in _attachments)
          if (photo.preview case final ImageProvider<Object> image)
            OhmyuiLightboxImage(
              image: image,
              semanticLabel: photo.semanticLabel,
            ),
      ],
      initialIndex: index,
    );
  }

  @override
  Widget build(BuildContext context) {
    return OhmyuiChatMessage(
      text: 'Here are the photos and the text of the exercise.',
      author: _author,
      time: _time,
      reply: _reply,
      attachments: _attachments,
      onReplyPressed: () => ohmyuiToast.info('Going to the message'),
      onAttachmentPressed: (OhmyuiChatAttachment attachment, int index) =>
          _open(context, attachment, index),
    );
  }
}
