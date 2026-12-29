// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typing_text.dart
// @description Text that says who is writing a message: one or two names, the
// number of people, or "Someone is typing".

import '../i18n/interpolate.dart';
import '../i18n/messages.dart';

/// Text that says who is writing. The empty [names] are skipped.
String typingText(List<String> names, OhmyuiTypingIndicatorMessages texts) {
  final List<String> known = <String>[
    for (final String name in names)
      if (name.trim() != '') name.trim(),
  ];
  return switch (known) {
    [] => texts.someone,
    [final String name] => interpolate(texts.one, <String, Object>{
      'name': name,
    }),
    [final String first, final String second] => interpolate(
      texts.two,
      <String, Object>{'first': first, 'second': second},
    ),
    _ => interpolate(texts.many, <String, Object>{'count': known.length}),
  };
}
