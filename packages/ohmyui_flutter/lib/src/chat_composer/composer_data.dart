// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file composer_data.dart
// @description Data of OhmyuiChatComposer: the files attached to the message
// being written, and the message that the user sends.

import 'package:flutter/widgets.dart';

import '../file_upload/upload_file.dart';

/// File attached to the message being written, with the state of its upload.
@immutable
class OhmyuiChatComposerAttachment extends OhmyuiFileUploadItem {
  /// Creates an attachment.
  const OhmyuiChatComposerAttachment({
    required super.file,
    super.status,
    super.progress,
    super.errorMessage,
    this.preview,
  });

  /// Image to show in place of the icon. A small copy is enough.
  final ImageProvider<Object>? preview;
}

/// Message that the user sends.
@immutable
class OhmyuiChatComposerMessage {
  /// Creates a message.
  const OhmyuiChatComposerMessage({
    required this.text,
    required this.attachments,
  });

  /// Text of the message, without spaces and empty lines at its ends.
  final String text;

  /// Files attached to the message.
  final List<OhmyuiChatComposerAttachment> attachments;
}
