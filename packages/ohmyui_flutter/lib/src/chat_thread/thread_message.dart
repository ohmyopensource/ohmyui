// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file thread_message.dart
// @description Data of a message of OhmyuiChatThread.

import 'package:flutter/widgets.dart';

import '../chat_message/message_data.dart';
import '../reactions/reaction_list.dart';

/// Message of an `OhmyuiChatThread`.
@immutable
class OhmyuiChatThreadMessage {
  /// Creates a message.
  const OhmyuiChatThreadMessage({
    required this.id,
    required this.time,
    this.text = '',
    this.direction = OhmyuiChatMessageDirection.incoming,
    this.author = '',
    this.authorId,
    this.avatar,
    this.status,
    this.edited = false,
    this.deleted = false,
    this.reply,
    this.attachments = const <OhmyuiChatAttachment>[],
    this.reactions = const <OhmyuiReaction>[],
  });

  /// Key of the message, different for each one of the thread.
  final Object id;

  /// When the message was written.
  final DateTime time;

  /// Text of the message.
  final String text;

  /// Who wrote the message.
  final OhmyuiChatMessageDirection direction;

  /// Name of the author.
  final String author;

  /// Key of the author, to tell apart two people with the same name. When null,
  /// the name.
  final Object? authorId;

  /// Picture of the author.
  final ImageProvider<Object>? avatar;

  /// Delivery of a message of the user.
  final OhmyuiChatMessageStatus? status;

  /// Whether the message was edited.
  final bool edited;

  /// Whether the message was deleted.
  final bool deleted;

  /// Message that this one replies to. With its `id`, a press on the quote goes
  /// to it.
  final OhmyuiChatReply? reply;

  /// Files attached to the message.
  final List<OhmyuiChatAttachment> attachments;

  /// Reactions to the message.
  final List<OhmyuiReaction> reactions;
}
