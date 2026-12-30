// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file initials.dart
// @description Initials of a name, for the avatars without an image.

import 'package:flutter/widgets.dart';

/// First letters of the first and of the last word of a name, uppercase, or an
/// empty text without a name.
String initialsOf(String name) {
  final List<String> words = name.trim().split(RegExp(r'\s+'));
  // An emoji, or a letter with its accent, is one character.
  return <String>[
    words.first.characters.take(1).string,
    if (words.length > 1) words.last.characters.take(1).string,
  ].join().toUpperCase();
}
