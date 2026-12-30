// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file conversation_item.dart
// @description Use cases of OhmyuiConversationItem.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the conversation of a list.
final WidgetbookComponent conversationItemComponent = WidgetbookComponent(
  name: 'ConversationItem',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(name: 'List of chats', child: const _Chats()),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiConversationItemVariant variant
            in OhmyuiConversationItemVariant.values)
          variant.name: Column(
            children: <Widget>[
              for (final bool active in <bool>[false, true])
                OhmyuiConversationItem(
                  name: 'Anna Bianchi',
                  preview: 'See you at the library',
                  time: _ago(12),
                  unread: 2,
                  active: active,
                  variant: variant,
                  onPressed: () {},
                ),
            ],
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiConversationItemSize size
            in OhmyuiConversationItemSize.values)
          size.name: OhmyuiConversationItem(
            name: 'Anna Bianchi',
            presence: OhmyuiAvatarDotStatus.online,
            preview: 'See you at the library',
            time: _ago(12),
            unread: 2,
            size: size,
            onPressed: () {},
          ),
      }),
    ),
  ],
);

/// The time some [minutes] ago.
DateTime _ago(int minutes) =>
    DateTime.now().subtract(Duration(minutes: minutes));

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: OhmyuiConversationItem(
      name: context.knobs.string(label: 'name', initialValue: 'Anna Bianchi'),
      presence: enumKnob(context, 'presence', OhmyuiAvatarDotStatus.values),
      preview: context.knobs.string(
        label: 'preview',
        initialValue: 'Can we meet at the library at 3?',
      ),
      previewAuthor: context.knobs.string(label: 'previewAuthor'),
      outgoing: context.knobs.boolean(label: 'outgoing'),
      time: _ago(
        context.knobs.int.slider(
          label: 'minutes ago',
          initialValue: 12,
          min: 0,
          max: 14400,
        ),
      ),
      unread: context.knobs.int.slider(
        label: 'unread',
        initialValue: 3,
        min: 0,
        max: 120,
      ),
      muted: context.knobs.boolean(label: 'muted'),
      typing: context.knobs.boolean(label: 'typing'),
      active: context.knobs.boolean(label: 'active'),
      variant: enumKnob(
        context,
        'variant',
        OhmyuiConversationItemVariant.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiConversationItemSize.values,
        initial: OhmyuiConversationItemSize.md,
      ),
      onPressed: () {},
    ),
  );
}

/// Chats of an application, one of them open.
class _Chats extends StatefulWidget {
  const _Chats();

  @override
  State<_Chats> createState() => _ChatsState();
}

class _ChatsState extends State<_Chats> {
  int _open = 0;

  @override
  Widget build(BuildContext context) {
    OhmyuiConversationItem chat(
      int index, {
      required String name,
      OhmyuiAvatarDotStatus presence = OhmyuiAvatarDotStatus.none,
      String preview = '',
      String author = '',
      bool outgoing = false,
      int? minutes,
      int unread = 0,
      bool muted = false,
      bool typing = false,
    }) => OhmyuiConversationItem(
      name: name,
      presence: presence,
      preview: preview,
      previewAuthor: author,
      outgoing: outgoing,
      time: minutes == null ? null : _ago(minutes),
      unread: index == _open ? 0 : unread,
      muted: muted,
      typing: typing,
      active: index == _open,
      onPressed: () => setState(() => _open = index),
    );
    return SizedBox(
      width: 360,
      child: Column(
        spacing: OhmyuiTokens.spacing0_5,
        children: <Widget>[
          chat(
            0,
            name: 'Anna Bianchi',
            presence: OhmyuiAvatarDotStatus.online,
            preview: 'Perfect, thanks!',
            minutes: 4,
          ),
          chat(
            1,
            name: 'Algorithms 2026',
            preview: 'The exam results are online!',
            author: 'Marco',
            minutes: 38,
            unread: 12,
          ),
          chat(
            2,
            name: 'Giulia Neri',
            presence: OhmyuiAvatarDotStatus.away,
            typing: true,
            minutes: 95,
            unread: 1,
          ),
          chat(
            3,
            name: 'Football on Thursdays',
            preview: 'Who brings the ball?',
            author: 'Leo',
            minutes: 1500,
            unread: 140,
            muted: true,
          ),
          chat(
            4,
            name: 'Marco Verdi',
            preview: 'I will send you the notes tonight',
            outgoing: true,
            minutes: 4 * 24 * 60,
          ),
          chat(5, name: 'Sara Russo'),
        ],
      ),
    );
  }
}
