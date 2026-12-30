// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file initials_test.dart
// @description Unit tests of the initials of a name: one word, several words,
// extra spaces, no name and characters of more code units.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/avatar/initials.dart';

void main() {
  test('should take the first letters of the first and of the last word', () {
    expect(initialsOf('  Ada   King Lovelace '), 'AL');
    expect(initialsOf('ada'), 'A');
  });

  test('should be empty without a name', () {
    expect(initialsOf(''), '');
    expect(initialsOf('   '), '');
  });

  test('should not split a character', () {
    expect(initialsOf('🚀Rocket Team'), '🚀T');
    expect(initialsOf('E\u0301milie Noether'), 'E\u0301N');
  });
}
