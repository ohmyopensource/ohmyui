// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file selection_test.dart
// @description Unit tests of the keys of the chosen rows.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/selection.dart';

void main() {
  test('should add a key, or remove it', () {
    const Set<String> selection = <String>{'a'};
    expect(toggleKey(selection, 'b'), <String>{'a', 'b'});
    expect(toggleKey(selection, 'a'), isEmpty);
    expect(selection, <String>{'a'});
  });

  test('should add or remove all the keys, and keep the other ones', () {
    const Set<String> keys = <String>{'a', 'b'};
    expect(toggleAllKeys(<String>{'a', 'x'}, keys), <String>{'a', 'x', 'b'});
    expect(toggleAllKeys(<String>{'a', 'x', 'b'}, keys), <String>{'x'});
  });
}
