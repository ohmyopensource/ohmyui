// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file announcement.dart
// @description Text that screen readers read for a message with a kind and a
// title, such as a toast or an alert.

/// The [kind], the [title] and the text of a [message] as one text, with a full
/// stop after a title that has none.
String announcementOf({
  required String kind,
  required String title,
  required String message,
}) {
  final String heading = title.trim();
  if (heading == '' && message == '') return kind;
  if (heading == '' || message == '') return '$kind: $heading$message';
  final String end = heading.contains(RegExp(r'[.!?:;…]$')) ? '' : '.';
  return '$kind: $heading$end $message';
}
