// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file message_data.dart
// @description Data of a message of a conversation: who wrote it, its place in
// the group of its author, its delivery, the message that it replies to and its
// attachments.

import 'package:flutter/widgets.dart';

/// Who wrote a message.
enum OhmyuiChatMessageDirection {
  /// Someone else.
  incoming,

  /// The current user.
  outgoing,
}

/// Place of a message among the ones of the same author in a row.
enum OhmyuiChatGroupPosition {
  /// Alone.
  single,

  /// First, with the name of the author.
  first,

  /// Neither the first nor the last.
  middle,

  /// Last, with the avatar of the author.
  last;

  /// Whether the message starts its group.
  bool get isStart => this == single || this == first;

  /// Whether the message ends its group.
  bool get isEnd => this == single || this == last;
}

/// Delivery of a message of the current user.
enum OhmyuiChatMessageStatus {
  /// On its way.
  sending,

  /// Sent.
  sent,

  /// On the device of the others.
  delivered,

  /// Read by the others.
  read,

  /// Not sent.
  failed,
}

/// Message quoted by a reply.
@immutable
class OhmyuiChatReply {
  /// Creates a quote.
  const OhmyuiChatReply({this.id, required this.author, required this.text});

  /// Key of the quoted message in its thread. With it, an `OhmyuiChatThread`
  /// goes to the message when the quote is pressed.
  final Object? id;

  /// Author of the quoted message.
  final String author;

  /// Text of the quoted message.
  final String text;
}

/// File attached to a message.
@immutable
class OhmyuiChatAttachment {
  /// Creates an attachment.
  const OhmyuiChatAttachment({
    required this.name,
    this.type = '',
    this.size,
    this.url = '',
    this.preview,
    this.semanticLabel = '',
  });

  /// Name of the file with its extension, such as "exercise.pdf".
  final String name;

  /// MIME type, such as `application/pdf`. When empty, the one of the extension
  /// of the [name].
  final String type;

  /// Size in bytes, or null when nobody knows it.
  final int? size;

  /// Address of the file, opened outside the application when the attachment is
  /// pressed.
  final String url;

  /// Image to show in place of the icon and of the name. A small copy is
  /// enough.
  final ImageProvider<Object>? preview;

  /// What the [preview] shows, for screen readers. When empty, the [name].
  final String semanticLabel;
}
